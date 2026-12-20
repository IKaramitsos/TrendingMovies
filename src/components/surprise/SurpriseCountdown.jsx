import { useTranslation } from "react-i18next";

// "3 ... 2 ... 1" before the reel starts. A count of 0 means the countdown
// is over but the movies are still loading.
const SurpriseCountdown = ({ count }) => {
  const { t } = useTranslation();

  const label =
    count > 0 ? t("surprise.phases.getReady") : t("surprise.phases.shuffling");

  return (
    <div className="surprise-countdown">
      {/* `key` restarts the animation every time the number changes */}
      <div key={count} className="surprise-countdown-ring" aria-hidden="true">
        {count > 0 ? (
          <span className="surprise-countdown-number">{count}</span>
        ) : (
          <span className="surprise-dots">
            <span />
            <span />
            <span />
          </span>
        )}
      </div>

      <p key={label} className="surprise-status">
        {label}
      </p>
    </div>
  );
};

export default SurpriseCountdown;
