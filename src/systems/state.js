// Game state + save/load. `run` = the current café run, `meta` = permanent
// progress (album, perks, settings, tutorial). Both live in localStorage,
// which the Capacitor WebView keeps until the app's data is cleared.
//
// Save versioning: every save has `v`. Older saves are upgraded by the
// MIGRATIONS below, so updates never wipe a player's progress. A save from a
// newer version (or one that can't be read) is copied to a backup key first.
import { PETS } from '../data/pets.js';
import * as rules from '../sim/rules.js';
import { emptyLife } from '../sim/achievements.js';

const { SAVE_VERSION } = rules;
const RUN_KEY = 'petcafe.run.v1'; // key names stay fixed; the version is inside
const META_KEY = 'petcafe.meta.v1';

function defaultMeta() {
  return {
    v: SAVE_VERSION,
    discovered: {},
    tutorialDone: false,
    endlessUnlocked: false,
    wins: 0,
    bestDay: 0,
    settings: { sound: true, music: true, haptics: true, lang: '' }, // lang '' = follow the phone
    pawprints: 0,
    perks: {},
    theme: 'mint',
    themes: ['mint'],
    seenQuirks: {},
    supporter: false, // Supporter Pack owned (synced with Google Play at start)
    supporterPaw: false, // its one-time pawprints were given
    life: emptyLife(), // lifetime counters for trophies (sim/achievements.js)
    trophies: {}, // trophy id -> true once earned
    lastDaily: '', // local date (YYYY-MM-DD) of the last daily bonus
  };
}

// MIGRATIONS[n] upgrades a save from version n to n + 1.
const RUN_MIGRATIONS = {
  1: (r) => ({ ...r, relaxed: false, rentsPaid: Math.floor((r.day - 1) / 7), awarded: { days: 0, rents: 0, win: false } }),
  2: (r) => ({ ...r, rewards: { tipsDay: 0, rentHelp: false, pawDouble: false } }),
  3: (r) => r, // v4 only changed the meta save
};
const META_MIGRATIONS = {
  1: (m) => ({ ...m, pawprints: 0, perks: {}, theme: 'mint', themes: ['mint'], seenQuirks: {} }),
  2: (m) => ({ ...m, supporter: false, supporterPaw: false }),
  // v4: trophies. Past wins, the rents of saved cafés and the album count at
  // once; the other counters start now.
  3: (m) => ({ ...m, life: { ...emptyLife(), rents: 4 * (m.wins || 0) }, trophies: {}, lastDaily: '' }),
};

function migrate(data, migrations, key) {
  let d = data;
  if (!d.v) d.v = 1;
  if (d.v > SAVE_VERSION) {
    // Saved by a newer version of the game: keep a copy, use it as-is.
    localStorage.setItem(`${key}.newer-backup`, JSON.stringify(d));
    return d;
  }
  while (d.v < SAVE_VERSION) {
    const step = migrations[d.v];
    d = step ? step(d) : d;
    d.v++;
  }
  return d;
}

function read(key, migrations) {
  let raw = null;
  try {
    raw = localStorage.getItem(key);
    return raw ? migrate(JSON.parse(raw), migrations, key) : null;
  } catch {
    if (raw) localStorage.setItem(`${key}.corrupt-backup`, raw);
    return null;
  }
}

function loadMeta() {
  const m = { ...defaultMeta(), ...(read(META_KEY, META_MIGRATIONS) || {}) };
  m.settings = { ...defaultMeta().settings, ...m.settings };
  m.life = { ...emptyLife(), ...m.life };
  // drop album entries for pets that no longer exist
  m.discovered = Object.fromEntries(Object.entries(m.discovered).filter(([id]) => PETS.some((p) => p.id === id)));
  return m;
}

export const state = {
  run: read(RUN_KEY, RUN_MIGRATIONS),
  meta: loadMeta(),
};

export function saveRun() {
  if (state.run) localStorage.setItem(RUN_KEY, JSON.stringify(state.run));
}
// Throw away unsaved changes (e.g. quitting in the middle of a day).
export function reloadRun() {
  state.run = read(RUN_KEY, RUN_MIGRATIONS);
}
export function clearRun() {
  state.run = null;
  localStorage.removeItem(RUN_KEY);
}
export function saveMeta() {
  localStorage.setItem(META_KEY, JSON.stringify(state.meta));
}
export function startRun(mode = 'classic') {
  state.run = rules.newRun(mode, state.meta);
  saveRun();
}

// Convenience wrappers over the pure rules, bound to the live state.
export const has = (list, id) => rules.has(state.run, list, id);
export const discoveredCount = () => rules.discoveredCount(state.meta);
export const setProgress = (set) => rules.setProgress(state.meta, set);
export const completedSets = () => rules.completedSets(state.meta);

// Exposed for tests: run the migrations on a plain object.
export const _migrate = { run: (d) => migrate(d, RUN_MIGRATIONS, RUN_KEY), meta: (d) => migrate(d, META_MIGRATIONS, META_KEY) };
