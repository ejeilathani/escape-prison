// Save slots. Desktop (Tauri): one JSON file per slot in <AppData>/com.hani.prisonbreakout/saves/.
// Browser (next dev): falls back to localStorage so the game still works there.

export const SLOT_IDS = ['auto', '1', '2', '3'];
export const SAVE_VERSION = 1;

const isTauri = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
const lsKey = (id) => `prisonbreak-save-${id}`;
const valid = (id) => SLOT_IDS.includes(String(id));

const invoke = async (cmd, args) => {
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke(cmd, args);
};

// raw JSON string (or null) for one slot
const readRaw = async (id) => {
  if (isTauri()) return invoke('load_slot', { id });
  try { return localStorage.getItem(lsKey(id)); } catch { return null; }
};

const parse = (raw) => {
  if (!raw) return null;
  try {
    const f = JSON.parse(raw);
    return f && typeof f === 'object' && f.data ? f : null;
  } catch { return null; }
};

export const saveSlot = async (id, label, data) => {
  id = String(id);
  if (!valid(id)) return false;
  const json = JSON.stringify({ version: SAVE_VERSION, savedAt: Date.now(), label, data });
  try {
    if (isTauri()) await invoke('save_slot', { id, json });
    else localStorage.setItem(lsKey(id), json);
    return true;
  } catch { return false; }
};

// the saved `data` of a slot, or null
export const loadSlot = async (id) => {
  id = String(id);
  if (!valid(id)) return null;
  try { return parse(await readRaw(id))?.data ?? null; } catch { return null; }
};

export const deleteSlot = async (id) => {
  id = String(id);
  if (!valid(id)) return false;
  try {
    if (isTauri()) await invoke('delete_slot', { id });
    else localStorage.removeItem(lsKey(id));
    return true;
  } catch { return false; }
};

// [{ id, empty, label, savedAt }] for the slot list (autosave first)
export const listSlots = async () =>
  Promise.all(SLOT_IDS.map(async (id) => {
    let f = null;
    try { f = parse(await readRaw(id)); } catch {}
    return { id, empty: !f, label: f?.label ?? '', savedAt: f?.savedAt ?? 0 };
  }));

// id of the most recently written slot (for "Continue"), or null
export const latestSlot = async () => {
  const slots = (await listSlots()).filter((s) => !s.empty);
  if (!slots.length) return null;
  return slots.sort((a, b) => b.savedAt - a.savedAt)[0].id;
};
