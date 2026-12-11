// Game state + save/load. `run` = the current café run, `meta` = permanent
// progress (album, settings, tutorial). Both live in localStorage, which the
// Capacitor WebView keeps on the device until the app's data is cleared.
import { STARTER_MENU } from '../data/foods.js';
import { UPGRADES, SET_ORDER } from '../data/shop.js';
import { PETS } from '../data/pets.js';
import { START_COINS } from '../config.js';

const RUN_KEY = 'petcafe.run.v1';
const META_KEY = 'petcafe.meta.v1';

export function newRun(endless = false) {
  return {
    v: 1,
    day: 1,
    coins: START_COINS,
    rep: 3, // reputation, 0..5 stars
    tables: UPGRADES.tables.base,
    tray: UPGRADES.tray.base,
    oven: UPGRADES.oven.base,
    menu: [...STARTER_MENU],
    staff: [],
    decor: [],
    endless,
    totalServed: 0,
    totalEarned: 0,
  };
}

function defaultMeta() {
  return {
    v: 1,
    discovered: {},
    tutorialDone: false,
    endlessUnlocked: false,
    wins: 0,
    bestDay: 0,
    settings: { sound: true, music: true, haptics: true },
  };
}

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const state = {
  run: read(RUN_KEY),
  meta: { ...defaultMeta(), ...(read(META_KEY) || {}) },
};
state.meta.settings = { ...defaultMeta().settings, ...state.meta.settings };

export function saveRun() {
  if (state.run) localStorage.setItem(RUN_KEY, JSON.stringify(state.run));
}
// Throw away unsaved changes (e.g. quitting in the middle of a day).
export function reloadRun() {
  state.run = read(RUN_KEY);
}
export function clearRun() {
  state.run = null;
  localStorage.removeItem(RUN_KEY);
}
export function saveMeta() {
  localStorage.setItem(META_KEY, JSON.stringify(state.meta));
}
export function startRun(endless) {
  state.run = newRun(endless);
  saveRun();
}

export const has = (list, id) => state.run && state.run[list].includes(id);

export function discoveredCount() {
  return Object.keys(state.meta.discovered).length;
}

export function setProgress(set) {
  const pets = PETS.filter((p) => p.set === set);
  const found = pets.filter((p) => state.meta.discovered[p.id]).length;
  return { found, total: pets.length, done: found === pets.length };
}

export function completedSets() {
  return SET_ORDER.filter((s) => setProgress(s).done).length;
}
