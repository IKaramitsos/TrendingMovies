import { useId, useRef } from "react";

import { useTranslation } from "react-i18next";

import { useModalDialog } from "../../hooks/useModalDialog.js";
import { useReelSpin } from "../../hooks/useReelSpin.js";
import { useSoundPreference } from "../../hooks/useSoundPreference.js";
import { useSurpriseRun } from "../../hooks/useSurpriseRun.js";

import SurpriseCountdown from "./SurpriseCountdown.jsx";
import SurpriseReel from "./SurpriseReel.jsx";
import SurpriseResult from "./SurpriseResult.jsx";

const SoundIcon = ({ isOn }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />

    {isOn ? (
      <path
        d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    ) : (
      <path
        d="M16 9l5 6M21 9l-5 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    )}
  </svg>
);

// The dialog: a thin layer that wires the hooks to the presentational parts.
const SurpriseCase = ({ filters, fallbackMovies, onClose, onViewDetails }) => {
  const { t } = useTranslation();

  const titleId = useId();

  const viewportRef = useRef(null);
  const reelRef = useRef(null);

  const dialogRef = useModalDialog(onClose);

  const { isSoundOn, toggleSound } = useSoundPreference();

  const { phase, plan, count, reveal, restart } = useSurpriseRun({
    filters,
    fallbackMovies,
  });

  const { skip } = useReelSpin({
    phase,
    plan,
    viewportRef,
    reelRef,
    isSoundOn,
    onFinished: reveal,
  });

  const handleClose = () => {
    dialogRef.current?.close();
  };

  const handleBackdropClick = (event) => {
    const canDismiss = phase === "revealed" || phase === "error";

    if (canDismiss && event.target === event.currentTarget) {
      handleClose();
    }
  };

  const isReelVisible = plan && (phase === "spinning" || phase === "revealed");

  let liveMessage = "";

  if (phase === "countdown") {
    liveMessage = t("surprise.phases.getReady");
  } else if (phase === "spinning") {
    liveMessage = t("surprise.phases.spinning");
  } else if (phase === "revealed") {
    liveMessage = t("surprise.announce", {
      title: plan.winner.title,
      rarity: t(`surprise.rarity.${plan.rarity}`),
    });
  } else if (phase === "error") {
    liveMessage = t("surprise.error");
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={handleBackdropClick}
      className="surprise-dialog"
    >
      <div className="surprise-panel" data-rarity={plan?.rarity}>
        <header className="flex items-center justify-between gap-3">
          <h2
            id={titleId}
            className="text-lg font-extrabold tracking-wide text-white sm:text-xl"
          >
            {t("surprise.dialogTitle")}
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="surprise-icon-button"
              aria-pressed={isSoundOn}
              aria-label={t("surprise.sound")}
              onClick={toggleSound}
            >
              <SoundIcon isOn={isSoundOn} />
            </button>

            <button
              type="button"
              className="surprise-icon-button"
              aria-label={t("surprise.close")}
              onClick={handleClose}
            >
              ✕
            </button>
          </div>
        </header>

        <div className="surprise-stage">
          {phase === "countdown" && <SurpriseCountdown count={count} />}

          {phase === "error" && (
            <div className="grid justify-items-center gap-4 text-center">
              <p className="text-light-100">{t("surprise.error")}</p>

              <button type="button" className="surprise-btn" onClick={restart}>
                {t("surprise.retry")}
              </button>
            </div>
          )}

          {isReelVisible && (
            <SurpriseReel
              plan={plan}
              isRevealed={phase === "revealed"}
              viewportRef={viewportRef}
              reelRef={reelRef}
            />
          )}
        </div>

        <div className="surprise-footer">
          {phase === "spinning" && (
            <div className="flex justify-center">
              <button
                type="button"
                className="surprise-btn surprise-btn--ghost"
                onClick={skip}
              >
                {t("surprise.skip")}
              </button>
            </div>
          )}

          {phase === "revealed" && (
            <SurpriseResult
              plan={plan}
              onViewDetails={onViewDetails}
              onAnother={restart}
            />
          )}
        </div>

        <p role="status" className="sr-only">
          {liveMessage}
        </p>
      </div>
    </dialog>
  );
};

export default SurpriseCase;
