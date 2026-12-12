// Pure game rules: everything here depends only on the run / meta objects
// passed in, so it runs in the game, in Node (balance bot) and in tests.
import { STARTER_MENU, FOODS } from '../data/foods.js';
import { UPGRADES, SET_ORDER, SET_BONUS, DECOR_PATIENCE, rentForWeek } from '../data/shop.js';
import { PETS } from '../data/pets.js';
import { PAW } from '../data/perks.js';
import { START_COINS, DAYS_PER_WEEK, RUN_WEEKS } from '../config.js';

export const SAVE_VERSION = 2;

export const has = (run, list, id) => !!run && run[list].includes(id);
export const perk = (meta, id) => meta?.perks?.[id] || 0;

// ------------------------------------------------------------------ album
export function setProgress(meta, set) {
  const pets = PETS.filter((p) => p.set === set);
  const found = pets.filter((p) => meta.discovered[p.id]).length;
  return { found, total: pets.length, done: found === pets.length };
}
export const completedSets = (meta) => SET_ORDER.filter((s) => setProgress(meta, s).done).length;
export const discoveredCount = (meta) => Object.keys(meta.discovered).length;

// ------------------------------------------------------------------ new run
// mode: 'classic' | 'relaxed' | 'endless'
export function newRun(mode = 'classic', meta = null) {
  const run = {
    v: SAVE_VERSION,
    day: 1,
    coins: START_COINS + 60 * perk(meta, 'savings'),
    rep: 3, // reputation, 0..5 stars
    tables: UPGRADES.tables.base + perk(meta, 'table'),
    tray: UPGRADES.tray.base,
    oven: UPGRADES.oven.base,
    menu: [...STARTER_MENU],
    staff: [],
    decor: [],
    endless: mode === 'endless',
    relaxed: mode === 'relaxed',
    totalServed: 0,
    totalEarned: 0,
    rentsPaid: 0,
    awarded: { days: 0, rents: 0, win: false },
  };
  if (perk(meta, 'milk')) run.menu.push('milk');
  return run;
}

// ------------------------------------------------------------------ modifiers
export function coinMult(run, meta) {
  return (1 + SET_BONUS * completedSets(meta)) * (has(run, 'staff', 'mining') ? 1.1 : 1) * (1 + 0.04 * perk(meta, 'charm'));
}

export function patienceMult(run, meta) {
  return (1 + DECOR_PATIENCE * run.decor.length) *
    (has(run, 'staff', 'diplomacy') ? 1.2 : 1) *
    (1 + 0.05 * perk(meta, 'patience')) *
    (run.relaxed ? 1.4 : 1);
}

const FAST_STAFF = ['fish', 'tea', 'potion', 'stew', 'roast'];
export function prepTime(run, food) {
  let t = FOODS[food].prep * Math.pow(0.85, run.oven);
  if (has(run, 'staff', FOODS[food].staff)) t *= FAST_STAFF.includes(food) ? 0.5 : 0.6;
  if (has(run, 'staff', 'blacksmith')) t *= 0.85;
  return t;
}

export function spawnInterval(run, rng) {
  const base = Math.max(3.4, 7.2 - 0.16 * (run.day - 1));
  const repF = 1.25 - 0.1 * run.rep;
  return base * repF * (0.8 + rng() * 0.4);
}

export function orderSize(run, rng) {
  const d = run.day;
  const r = rng();
  if (d <= 2) return 1;
  if (d <= 6) return r < 0.3 ? 2 : 1;
  if (d <= 13) return r < 0.55 ? 2 : 1;
  return r < 0.25 ? 3 : r < 0.7 ? 2 : 1;
}

// ------------------------------------------------------------------ end of day
// Applies rent (every 7th day) and advances the day. Returns what happened.
export function settleDay(run, meta) {
  const day = run.day;
  let outcome = 'next';
  let rent = 0;
  let rentLine;
  if (day % DAYS_PER_WEEK === 0) {
    const week = day / DAYS_PER_WEEK;
    rent = rentForWeek(week);
    if (run.coins >= rent) {
      run.coins -= rent;
      run.rentsPaid++;
      rentLine = `Week ${week} rent paid: -${rent} coins`;
      if (week === RUN_WEEKS && !run.endless) {
        outcome = 'win';
        run.endless = true;
        meta.endlessUnlocked = true;
        meta.wins++;
      }
    } else if (run.relaxed) {
      rentLine = `Week ${week} rent was ${rent}. The landlord took your ${run.coins} coins and let the rest slide.`;
      run.coins = 0;
      run.rentsPaid++;
      if (week === RUN_WEEKS && !run.endless) {
        outcome = 'win';
        run.endless = true;
        meta.endlessUnlocked = true;
        meta.wins++;
      }
    } else {
      outcome = 'lose';
      rentLine = `Rent due: ${rent} coins. You only have ${run.coins}!`;
    }
  } else {
    const week = Math.floor(day / DAYS_PER_WEEK) + 1;
    const left = DAYS_PER_WEEK - (day % DAYS_PER_WEEK);
    rentLine = `Rent ${rentForWeek(week)} coins due in ${left} day${left > 1 ? 's' : ''}`;
  }
  meta.bestDay = Math.max(meta.bestDay || 0, day);
  if (outcome !== 'lose') run.day++;
  return { outcome, rent, rentLine, day };
}

// Pawprints for days and rents not yet rewarded (called when a café ends or
// is won). Relaxed cafés earn half.
export function awardPawprints(run, meta, won) {
  const daysDone = run.day - 1;
  const a = run.awarded;
  let paw = (daysDone - a.days) * PAW.perDay + (run.rentsPaid - a.rents) * PAW.perRent;
  if (won && !a.win) {
    paw += PAW.win;
    a.win = true;
  }
  if (run.relaxed) paw = Math.floor(paw / 2);
  a.days = daysDone;
  a.rents = run.rentsPaid;
  meta.pawprints = (meta.pawprints || 0) + Math.max(0, paw);
  return Math.max(0, paw);
}
