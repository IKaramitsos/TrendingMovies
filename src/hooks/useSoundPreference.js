import { useState } from "react";

import { playTick } from "../utils/sound.js";

const STORAGE_KEY = "surpriseSound";

const readPreference = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
};

// Sound is opt-in and remembered between visits.
export const useSoundPreference = () => {
  const [isSoundOn, setIsSoundOn] = useState(readPreference);

  const toggleSound = () => {
    const nextValue = !isSoundOn;

    setIsSoundOn(nextValue);

    try {
      localStorage.setItem(STORAGE_KEY, nextValue ? "on" : "off");
    } catch {
      // Storage can be blocked; the toggle still works for this session.
    }

    if (nextValue) {
      // Gives instant feedback and unlocks audio inside a user gesture.
      playTick();
    }
  };

  return { isSoundOn, toggleSound };
};
