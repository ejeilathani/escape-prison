export const DEFAULT_SETTINGS = {
  sens: 1,            // 0.2 .. 3 (multiplier on the base mouse sensitivity)
  volume: 1,          // 0 .. 1
  chatSkip: 'normal', // 'fast' = line appears instantly | 'normal' = typed letter by letter
  graphics: 'auto',
  aim: '#ffffff',     // crosshair color
};

const KEY = 'prisonbreak-settings';

export const loadSettings = () => {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    const previousGraphics = localStorage.getItem('oneRoom.graphics');
    const graphics = previousGraphics === 'low' || previousGraphics === 'full' ? previousGraphics : 'auto';
    return { ...DEFAULT_SETTINGS, graphics, ...saved };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = (s) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
};

export const graphicsMode = (settings = loadSettings()) => {
  if (settings.graphics === 'low' || settings.graphics === 'full') return settings.graphics;
  const touch = globalThis.matchMedia?.('(pointer: coarse)').matches;
  return touch || (globalThis.navigator?.deviceMemory ?? 4) <= 4 ? 'low' : 'full';
};

// Save volume and avoid decoding unused sound effects on memory-limited PCs.
export const makeAudio = (src) => {
  const settings = loadSettings();
  const a = new Audio();
  if (graphicsMode(settings) === 'low') a.preload = 'none';
  a.volume = Math.min(1, Math.max(0, Number(settings.volume)));
  a.src = src;
  return a;
};
