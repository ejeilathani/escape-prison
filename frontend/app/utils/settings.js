export const DEFAULT_SETTINGS = {
  sens: 1,            // 0.2 .. 3 (multiplier on the base mouse sensitivity)
  volume: 1,          // 0 .. 1
  chatSkip: 'normal', // 'fast' = line appears instantly | 'normal' = typed letter by letter
  aim: '#ffffff',     // crosshair color
};

const KEY = 'prisonbreak-settings';

export const loadSettings = () => {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = (s) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
};

// same as `new Audio(src)` but with the saved volume
export const makeAudio = (src) => {
  const a = new Audio(src);
  a.volume = Math.min(1, Math.max(0, Number(loadSettings().volume)));
  return a;
};
