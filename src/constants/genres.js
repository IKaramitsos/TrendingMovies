// TMDB movie genres we support. `key` maps to `filters.genres.<key>` in the
// translation files. Shared by the filters and the movie cards.
export const GENRES = [
  { id: "28", key: "action" },
  { id: "12", key: "adventure" },
  { id: "16", key: "animation" },
  { id: "35", key: "comedy" },
  { id: "80", key: "crime" },
  { id: "99", key: "documentary" },
  { id: "18", key: "drama" },
  { id: "10751", key: "family" },
  { id: "14", key: "fantasy" },
  { id: "36", key: "history" },
  { id: "27", key: "horror" },
  { id: "10402", key: "music" },
  { id: "9648", key: "mystery" },
  { id: "10749", key: "romance" },
  { id: "878", key: "scienceFiction" },
  { id: "53", key: "thriller" },
  { id: "10752", key: "war" },
  { id: "37", key: "western" },
];

const GENRE_KEY_BY_ID = Object.fromEntries(
  GENRES.map((genre) => [genre.id, genre.key]),
);

// TMDB list results carry `genre_ids` (numbers). Returns the translation key
// of the genre to show on a card, or undefined (e.g. for "TV Movie").
//
// When the user filtered by a genre, that genre wins (if the movie has it),
// so a "Comedy" filter never shows a card labelled "Science Fiction".
// Otherwise the first genre we know is used.
export const getPrimaryGenreKey = (genreIds = [], preferredId = "") => {
  if (preferredId && genreIds.includes(Number(preferredId))) {
    return GENRE_KEY_BY_ID[String(preferredId)];
  }

  const knownId = genreIds.find((id) => GENRE_KEY_BY_ID[String(id)]);

  return knownId === undefined ? undefined : GENRE_KEY_BY_ID[String(knownId)];
};
