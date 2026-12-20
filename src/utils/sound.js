// Tiny Web Audio helpers, so the feature needs no audio files.

const REVEAL_NOTES = {
  common: [440],
  rare: [523, 659],
  epic: [523, 659, 784],
  mythic: [523, 659, 784, 1047],
  legendary: [523, 659, 784, 1047, 1319],
};

let audioContext = null;

const getAudioContext = () => {
  if (audioContext) {
    return audioContext;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  audioContext = new AudioContextClass();

  return audioContext;
};

const playTone = ({
  frequency,
  duration = 0.05,
  type = "square",
  volume = 0.03,
  delay = 0,
}) => {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  if (context.state === "suspended") {
    context.resume();
  }

  const oscillator = context.createOscillator();
  const gain = context.createGain();

  const startTime = context.currentTime + delay;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
};

export const playTick = () => playTone({ frequency: 880, duration: 0.035 });

export const playReveal = (rarityKey) => {
  REVEAL_NOTES[rarityKey].forEach((frequency, index) => {
    playTone({
      frequency,
      duration: 0.25,
      type: "triangle",
      volume: 0.06,
      delay: index * 0.09,
    });
  });
};
