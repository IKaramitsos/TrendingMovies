const TMDB_BASE_URL = "https://api.themoviedb.org/3";

// Random pages are picked from the most popular titles only, so the
// "surprise" is a movie people have actually heard of.
const MAX_RANDOM_PAGE = 60;
const PAGES_TO_FETCH = 2;
const MINIMUM_VOTES = 300;
const MAX_MOVIES = 40;

const ALLOWED_GENRES = new Set([
  "28",
  "12",
  "16",
  "35",
  "80",
  "99",
  "18",
  "10751",
  "14",
  "36",
  "27",
  "10402",
  "9648",
  "10749",
  "878",
  "53",
  "10752",
  "37",
]);

const ALLOWED_RATINGS = new Set(["", "6", "7", "8", "9"]);

const fetchDiscoverPage = async ({
  genre,
  year,
  rating,
  page,
  accessToken,
}) => {
  const params = new URLSearchParams({
    language: "en-US",
    page: String(page),
    include_adult: "false",
    include_video: "false",
    sort_by: "popularity.desc",
    "vote_count.gte": String(MINIMUM_VOTES),
  });

  if (genre) {
    params.set("with_genres", genre);
  }

  if (year) {
    params.set("primary_release_year", year);
  }

  if (rating) {
    params.set("vote_average.gte", rating);
  }

  const response = await fetch(
    `${TMDB_BASE_URL}/discover/movie?${params.toString()}`,
    {
      method: "GET",
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!response.ok) {
    const error = new Error(
      `TMDB request failed with status ${response.status}`,
    );

    error.status = response.status;

    throw error;
  }

  return response.json();
};

const pickDistinctPages = (maxPage, count) => {
  const pages = new Set();

  const target = Math.min(count, maxPage);

  while (pages.size < target) {
    pages.add(1 + Math.floor(Math.random() * maxPage));
  }

  return [...pages];
};

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const accessToken = process.env.TMDB_ACCESS_TOKEN;

  if (!accessToken) {
    console.error("TMDB_ACCESS_TOKEN is not configured.");

    return res.status(500).json({
      error: "Server configuration error",
    });
  }

  try {
    const url = new URL(req.url, "http://localhost");

    const genre = url.searchParams.get("genre")?.trim() || "";

    const year = url.searchParams.get("year")?.trim() || "";

    const rating = url.searchParams.get("rating")?.trim() || "";

    if (genre && !ALLOWED_GENRES.has(genre)) {
      return res.status(400).json({
        error: "Invalid genre.",
      });
    }

    if (!ALLOWED_RATINGS.has(rating)) {
      return res.status(400).json({
        error: "Invalid rating.",
      });
    }

    if (year) {
      const parsedYear = Number(year);
      const currentYear = new Date().getFullYear();

      if (
        !Number.isInteger(parsedYear) ||
        parsedYear < 1888 ||
        parsedYear > currentYear + 1
      ) {
        return res.status(400).json({
          error: "Invalid year.",
        });
      }
    }

    const requestOptions = { genre, year, rating, accessToken };

    // Page 1 tells us how many pages exist for these filters.
    const firstPage = await fetchDiscoverPage({ ...requestOptions, page: 1 });

    const availablePages = Math.max(
      1,
      Math.min(firstPage.total_pages || 1, MAX_RANDOM_PAGE),
    );

    let pages = [firstPage];

    if (availablePages > 1) {
      const pageNumbers = pickDistinctPages(availablePages, PAGES_TO_FETCH);

      pages = await Promise.all(
        pageNumbers.map((page) =>
          page === 1
            ? firstPage
            : fetchDiscoverPage({ ...requestOptions, page }),
        ),
      );
    }

    const combinedMovies = pages
      .flatMap((page) => page.results || [])
      .filter((movie) => movie.poster_path);

    const uniqueMovies = Array.from(
      new Map(combinedMovies.map((movie) => [movie.id, movie])).values(),
    );

    // Every call must be a fresh draw, so never cache this response.
    res.setHeader("Cache-Control", "no-store");

    return res.status(200).json({
      results: uniqueMovies.slice(0, MAX_MOVIES),
    });
  } catch (error) {
    console.error("Error fetching surprise movies:", error);

    if (error.status === 429) {
      return res.status(429).json({
        error: "TMDB request limit reached. Please try again shortly.",
      });
    }

    return res.status(502).json({
      error: "Unable to fetch movies.",
    });
  }
}
