export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A timeout that ends early (instead of throwing) when the signal is aborted,
// so callers can simply check `signal.aborted` afterwards.
export const wait = (ms, signal) =>
  new Promise((resolve) => {
    const timeoutId = setTimeout(resolve, ms);

    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timeoutId);
        resolve();
      },
      { once: true },
    );
  });
