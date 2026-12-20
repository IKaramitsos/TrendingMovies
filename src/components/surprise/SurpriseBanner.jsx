import { useTranslation } from "react-i18next";

const SurpriseBanner = ({ buttonRef, onOpen }) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div>
        <h3 className="text-base font-bold text-white sm:text-lg">
          {t("surprise.bannerTitle")}
        </h3>

        <p className="mt-1 text-sm text-light-200">
          {t("surprise.bannerText")}
        </p>
      </div>

      <button
        ref={buttonRef}
        type="button"
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-transparent px-5 text-sm font-bold text-white transition-all duration-200 hover:border-white/40 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
        onClick={onOpen}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 12v9H4v-9" />
          <path d="M2 7h20v5H2z" />
          <path d="M12 21V7" />
          <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
        </svg>

        {t("surprise.button")}
      </button>
    </div>
  );
};

export default SurpriseBanner;
