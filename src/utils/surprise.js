import noMovieImage from "../assets/no-movie.png";

/* Reel layout */
export const REEL_LENGTH = 56;
export const WINNER_INDEX = 46;

/* Timing (ms) */
export const COUNTDOWN_FROM = 3;
export const COUNTDOWN_STEP_MS = 1000;
export const SPIN_MS = 6500;
export const REDUCED_SPIN_MS = 900;
export const SETTLE_MS = 450;
export const PRELOAD_TIMEOUT_MS = 3000;

// Rarity is decided by the TMDB rating, so a "Legendary" pull really is
// a great movie. `confetti` is how many pieces the reveal throws.
const RARITIES = [
  { key: "legendary", min: 8, confetti: 44 },
  { key: "mythic", min: 7.5, confetti: 30 },
  { key: "epic", min: 7, confetti: 20 },
  { key: "rare", min: 6, confetti: 10 },
  { key: "common", min: 0, confetti: 0 },
];

export const getRarity = (voteAverage) => {
  const rating = voteAverage || 0;

  return RARITIES.find((rarity) => rating >= rarity.min);
};

export const getReelPoster = (movie) =>
  movie.poster_path
    ? `https://image.tmdb.org/t/p/w185${movie.poster_path}`
    : noMovieImage;

const shuffle = (list) => {
  const copy = [...list];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));

    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
};

// Everything random happens here, once per run, never during render.
export const buildPlan = (movies) => {
  const shuffled = shuffle(movies);

  const winner = shuffled[0];

  const fillers = shuffled.length > 1 ? shuffled.slice(1) : [winner];

  const reel = [];

  let queue = [];

  for (let index = 0; index < REEL_LENGTH; index += 1) {
    if (index === WINNER_INDEX) {
      reel.push(winner);

      continue;
    }

    if (queue.length === 0) {
      queue = shuffle(fillers);
    }

    reel.push(queue.pop());
  }

  const rarity = getRarity(winner.vote_average);

  const confetti = Array.from({ length: rarity.confetti }, () => ({
    x: (Math.random() - 0.5) * 560,
    y: -(90 + Math.random() * 190),
    r: Math.round((Math.random() - 0.5) * 900),
    delay: Math.random() * 0.2,
  }));

  return {
    winner,
    reel,
    rarity: rarity.key,
    // Like a real case opening, the reel stops somewhere on the winning
    // card, not always dead center. It then settles to the center.
    offsetRatio: (Math.random() - 0.5) * 0.7,
    confetti,
    movies: shuffled,
  };
};
