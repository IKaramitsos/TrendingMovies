import { useTranslation } from "react-i18next";

import noMovieImage from "../assets/no-movie.png";
import starIcon from "../assets/star.svg";

import { getPrimaryGenreKey } from "../constants/genres.js";

const MovieCard = ({ movie, activeGenreId, onSelect }) => {
  const { t } = useTranslation();

  const { title, vote_average, poster_path, release_date, genre_ids } = movie;

  const posterUrl = poster_path
    ? `https://image.tmdb.org/t/p/w500${poster_path}`
    : noMovieImage;

  const releaseYear = release_date ? release_date.split("-")[0] : "N/A";
  const rating = vote_average ? vote_average.toFixed(1) : "N/A";

  const genreKey = getPrimaryGenreKey(genre_ids, activeGenreId);
  const genreLabel = genreKey ? t(`filters.genres.${genreKey}`) : null;

  return (
    <li className="h-full overflow-hidden rounded-xl border border-white/10 bg-dark-100 shadow-inner shadow-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-lg focus-within:-translate-y-1 focus-within:border-white focus-within:shadow-lg focus-within:ring-2 focus-within:ring-white/80 focus-within:ring-offset-2 focus-within:ring-offset-black">
      <button
        type="button"
        className="flex h-full w-full flex-col text-left focus-visible:outline-none"
        onClick={onSelect}
        aria-label={`Open details for ${title}`}
      >
        <img
          src={posterUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          className="aspect-[2/3] w-full object-cover"
        />

        <div className="flex w-full min-w-0 flex-col gap-2 px-3 pb-3 pt-3">
          {/* Row 1: title on the left, rating chip on the right.
              The title always reserves exactly 2 lines (2 x 1.375em line
              height), so every card has the same layout. */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 h-[2.75em] min-w-0 flex-1 break-words text-sm font-bold leading-snug text-white sm:text-base">
              {title}
            </h3>

            <span className="inline-flex h-6 min-w-[3.25rem] shrink-0 items-center justify-center gap-1 rounded-md bg-white/10 px-1.5 text-xs font-bold text-white sm:text-sm">
              <img src={starIcon} alt="" className="size-3.5 object-contain" />

              {rating}
            </span>
          </div>

          {/* Row 2: genre next to year. The genre truncates, the year never does. */}
          <p className="flex h-5 min-w-0 items-center gap-1.5 text-xs font-medium text-light-200 sm:text-sm">
            {genreLabel && (
              <>
                <span className="truncate">{genreLabel}</span>

                <span
                  aria-hidden="true"
                  className="size-1 shrink-0 rounded-full bg-white/30"
                />
              </>
            )}

            <span className="shrink-0 tabular-nums">{releaseYear}</span>
          </p>
        </div>
      </button>
    </li>
  );
};

export default MovieCard;
