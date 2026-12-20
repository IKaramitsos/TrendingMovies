import { useEffect, useRef } from "react";

import { useTranslation } from "react-i18next";

import starIcon from "../../assets/star.svg";

const SurpriseResult = ({ plan, onViewDetails, onAnother }) => {
  const { t } = useTranslation();

  const detailsButtonRef = useRef(null);

  const { winner } = plan;

  const releaseYear = winner.release_date?.split("-")[0];

  const rating = winner.vote_average ? winner.vote_average.toFixed(1) : null;

  // The result appears when the reel stops: move focus to the main action.
  useEffect(() => {
    detailsButtonRef.current?.focus();
  }, []);

  return (
    <section className="surprise-result">
      <p className="surprise-result-label">{t("surprise.revealedPrefix")}</p>

      <h3 className="text-xl font-extrabold text-white sm:text-2xl">
        {winner.title}
      </h3>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="surprise-badge">
          {t(`surprise.rarity.${plan.rarity}`)}
        </span>

        {rating && (
          <span className="inline-flex items-center gap-1 text-sm font-bold text-white">
            <img src={starIcon} alt="" className="size-4" />

            {rating}
          </span>
        )}

        {releaseYear && (
          <span className="text-sm font-medium text-gray-100">
            {releaseYear}
          </span>
        )}
      </div>

      {winner.overview && (
        <p className="mt-3 line-clamp-3 text-sm text-light-200">
          {winner.overview}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          ref={detailsButtonRef}
          type="button"
          className="surprise-btn"
          onClick={() => onViewDetails(winner)}
        >
          {t("surprise.viewDetails")}
        </button>

        <button
          type="button"
          className="surprise-btn surprise-btn--ghost"
          onClick={onAnother}
        >
          {t("surprise.another")}
        </button>
      </div>
    </section>
  );
};

export default SurpriseResult;
