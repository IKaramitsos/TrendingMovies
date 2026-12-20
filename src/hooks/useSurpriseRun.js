import { useCallback, useEffect, useRef, useState } from "react";

import API_BASE_URL from "../tmdb.js";

import {
  COUNTDOWN_FROM,
  COUNTDOWN_STEP_MS,
  PRELOAD_TIMEOUT_MS,
  buildPlan,
  getReelPoster,
} from "../utils/surprise.js";
import { wait } from "../utils/timing.js";

const fetchSurpriseMovies = async (filters, signal) => {
  const params = new URLSearchParams();

  ["genre", "year", "rating"].forEach((key) => {
    if (filters[key]) {
      params.set(key, filters[key]);
    }
  });

  const queryString = params.toString();

  const response = await fetch(
    `${API_BASE_URL}/surprise${queryString ? `?${queryString}` : ""}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch surprise movies.");
  }

  const data = await response.json();

  return Array.isArray(data.results) ? data.results : [];
};

// Warm the cache so posters never pop in while the reel is spinning.
const preloadPosters = (movies) =>
  Promise.all(
    movies.map(
      (movie) =>
        new Promise((resolve) => {
          const image = new Image();

          image.onload = resolve;
          image.onerror = resolve;
          image.src = getReelPoster(movie);
        }),
    ),
  );

// Fetches the movies and builds the reel. Resolves to `null` when there is
// nothing to draw from. It never rejects.
const loadPlan = async ({ filters, fallbackMovies }, signal) => {
  let movies = [];

  try {
    movies = await fetchSurpriseMovies(filters, signal);
  } catch (error) {
    if (error.name === "AbortError") {
      return null;
    }

    console.error("Surprise endpoint failed, using loaded movies:", error);
  }

  // Fallback: if the endpoint is down, draw from what is on screen.
  if (movies.length === 0) {
    movies = fallbackMovies.filter((movie) => movie.poster_path);
  }

  if (movies.length === 0) {
    return null;
  }

  const plan = buildPlan(movies);

  await Promise.race([
    preloadPosters(plan.movies),
    wait(PRELOAD_TIMEOUT_MS, signal),
  ]);

  return plan;
};

/**
 * Owns the lifecycle of one "open the case" run:
 *
 *   countdown (3, 2, 1) -> spinning -> revealed        (or: error)
 *
 * The movies load while the countdown plays. The reel animation itself lives
 * in useReelSpin; it calls `reveal` when the reel has stopped.
 */
export const useSurpriseRun = ({ filters, fallbackMovies }) => {
  const [phase, setPhase] = useState("countdown");

  const [count, setCount] = useState(COUNTDOWN_FROM);

  const [plan, setPlan] = useState(null);

  const [runId, setRunId] = useState(0);

  // A run uses the inputs from the moment the dialog opened.
  const inputsRef = useRef({ filters, fallbackMovies });

  useEffect(() => {
    const controller = new AbortController();

    const { signal } = controller;

    const run = async () => {
      // Start loading right away; the countdown hides the wait.
      const planPromise = loadPlan(inputsRef.current, signal);

      // The count already shows COUNTDOWN_FROM, so wait one step first.
      await wait(COUNTDOWN_STEP_MS, signal);

      for (let number = COUNTDOWN_FROM - 1; number >= 1; number -= 1) {
        if (signal.aborted) {
          return;
        }

        setCount(number);

        await wait(COUNTDOWN_STEP_MS, signal);
      }

      if (signal.aborted) {
        return;
      }

      // 0 means "countdown is over, still waiting for the movies".
      setCount(0);

      const nextPlan = await planPromise;

      if (signal.aborted) {
        return;
      }

      if (!nextPlan) {
        setPhase("error");

        return;
      }

      setPlan(nextPlan);
      setPhase("spinning");
    };

    run();

    return () => controller.abort();
  }, [runId]);

  const reveal = useCallback(() => {
    setPhase("revealed");
  }, []);

  const restart = useCallback(() => {
    setPlan(null);
    setCount(COUNTDOWN_FROM);
    setPhase("countdown");
    setRunId((current) => current + 1);
  }, []);

  return { phase, plan, count, reveal, restart };
};
