import { useCallback, useEffect, useRef } from "react";

import {
  REDUCED_SPIN_MS,
  SETTLE_MS,
  SPIN_MS,
  WINNER_INDEX,
} from "../utils/surprise.js";
import { playReveal, playTick } from "../utils/sound.js";
import { prefersReducedMotion } from "../utils/timing.js";

/**
 * Drives the reel with the Web Animations API:
 * spin (decelerating) -> settle on the exact center -> `onFinished`.
 *
 * Also plays a tick each time a card crosses the marker, keeps the winner
 * centered if the window is resized, and exposes `skip`.
 */
export const useReelSpin = ({
  phase,
  plan,
  viewportRef,
  reelRef,
  isSoundOn,
  onFinished,
}) => {
  const animationRef = useRef(null);

  const soundRef = useRef(isSoundOn);

  useEffect(() => {
    soundRef.current = isSoundOn;
  }, [isSoundOn]);

  useEffect(() => {
    if (phase !== "spinning" || !plan) {
      return undefined;
    }

    const viewport = viewportRef.current;
    const reel = reelRef.current;

    if (!viewport || !reel) {
      return undefined;
    }

    const items = reel.children;

    const winnerItem = items[WINNER_INDEX];

    const stride = items[1].offsetLeft - items[0].offsetLeft;

    const winnerCenter = winnerItem.offsetLeft + winnerItem.offsetWidth / 2;

    const exactTarget = winnerCenter - viewport.clientWidth / 2;

    const spinTarget = exactTarget + plan.offsetRatio * winnerItem.offsetWidth;

    let isCancelled = false;
    let frameId = 0;
    let lastIndex = -1;
    let settleAnimation = null;

    const spinAnimation = reel.animate(
      [
        { transform: "translateX(0px)" },
        { transform: `translateX(${-spinTarget}px)` },
      ],
      {
        duration: prefersReducedMotion() ? REDUCED_SPIN_MS : SPIN_MS,
        easing: "cubic-bezier(0.1, 0.75, 0.12, 1)",
        fill: "forwards",
      },
    );

    animationRef.current = spinAnimation;

    const trackTicks = () => {
      const { m41 } = new DOMMatrixReadOnly(getComputedStyle(reel).transform);

      const index = Math.floor((-m41 + viewport.clientWidth / 2) / stride);

      if (index !== lastIndex) {
        if (lastIndex !== -1 && soundRef.current) {
          playTick();
        }

        lastIndex = index;
      }

      frameId = requestAnimationFrame(trackTicks);
    };

    frameId = requestAnimationFrame(trackTicks);

    const finish = async () => {
      try {
        await spinAnimation.finished;

        if (isCancelled) {
          return;
        }

        cancelAnimationFrame(frameId);

        settleAnimation = reel.animate(
          [
            { transform: `translateX(${-spinTarget}px)` },
            { transform: `translateX(${-exactTarget}px)` },
          ],
          { duration: SETTLE_MS, easing: "ease-out", fill: "forwards" },
        );

        await settleAnimation.finished;

        if (isCancelled) {
          return;
        }

        // Keep the final position after the animations are cancelled.
        reel.style.transform = `translateX(${-exactTarget}px)`;

        if (soundRef.current) {
          playReveal(plan.rarity);
        }

        onFinished();
      } catch {
        // Animation was cancelled (dialog closed or run restarted).
      }
    };

    finish();

    return () => {
      isCancelled = true;

      cancelAnimationFrame(frameId);

      spinAnimation.cancel();
      settleAnimation?.cancel();
    };
  }, [phase, plan, viewportRef, reelRef, onFinished]);

  // Keep the winner centered if the window is resized or rotated.
  useEffect(() => {
    if (phase !== "revealed") {
      return undefined;
    }

    const recenter = () => {
      const viewport = viewportRef.current;
      const reel = reelRef.current;
      const winnerItem = reel?.children[WINNER_INDEX];

      if (!viewport || !winnerItem) {
        return;
      }

      const target =
        winnerItem.offsetLeft +
        winnerItem.offsetWidth / 2 -
        viewport.clientWidth / 2;

      reel.style.transform = `translateX(${-target}px)`;
    };

    window.addEventListener("resize", recenter);

    return () => window.removeEventListener("resize", recenter);
  }, [phase, viewportRef, reelRef]);

  const skip = useCallback(() => {
    animationRef.current?.finish();
  }, []);

  return { skip };
};
