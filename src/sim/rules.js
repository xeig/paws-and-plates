// Pure game rules: everything here depends only on the run / meta objects
// passed in, so it runs in the game, in Node (balance bot) and in tests.
import { STARTER_MENU, FOODS, FOOD_ORDER, DAILY } from '../data/foods.js';
import { UPGRADES, SET_ORDER, SET_BONUS, DECOR_PATIENCE, rentForWeek } from '../data/shop.js';
import { PETS } from '../data/pets.js';
import { PAW, REWARDS, SUPPORTER } from '../data/perks.js';
import { START_COINS, DAYS_PER_WEEK, RUN_WEEKS } from '../config.js';
import { t } from '../i18n.js';

export const SAVE_VERSION = 4;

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
    rewards: { tipsDay: 0, rentHelp: false, pawDouble: false },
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

// ------------------------------------------------------------------ daily special
// `dateKey` is the player's local date, e.g. '2026-12-16'. The same date picks
// the same dish from the café's menu; a bigger menu can move the pick.
export function dailySpecial(run, dateKey) {
  if (!dateKey) return null;
  const menu = FOOD_ORDER.filter((f) => run.menu.includes(f));
  let h = 7;
  for (const ch of dateKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return menu[h % menu.length];
}
export const dailyBonus = (run) => DAILY.bonusBase + DAILY.bonusPerDay * run.day;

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
      rentLine = t('Week {week} rent paid: -{rent} coins', { week, rent });
      if (week === RUN_WEEKS && !run.endless) {
        outcome = 'win';
        run.endless = true;
        meta.endlessUnlocked = true;
        meta.wins++;
      }
    } else if (run.relaxed) {
      rentLine = t('Week {week} rent was {rent}. The landlord took your {coins} coins and let the rest slide.', { week, rent, coins: run.coins });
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
      rentLine = t('Rent due: {rent} coins. You only have {coins}!', { rent, coins: run.coins });
    }
  } else {
    const week = Math.floor(day / DAYS_PER_WEEK) + 1;
    const left = DAYS_PER_WEEK - (day % DAYS_PER_WEEK);
    rentLine = t(left > 1 ? 'Rent {rent} coins due in {n} days' : 'Rent {rent} coins due in 1 day', { rent: rentForWeek(week), n: left });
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

// ------------------------------------------------------------------ rewards
// Optional bonuses (rewarded ad, or free with the Supporter Pack). Each has
// a "how much" function (0 = not offered) and an "apply" function.

// R1: bonus tips on the Day Report. `day` is the day that just ended.
export function bonusTipsAmount(run, stats, day) {
  if (day < 2 || run.rewards.tipsDay === day) return 0;
  return Math.round(REWARDS.bonusTips * Math.max(0, stats.earned - stats.goalCoins));
}
export function applyBonusTips(run, stats, day) {
  const n = bonusTipsAmount(run, stats, day);
  run.coins += n;
  run.rewards.tipsDay = day;
  return n;
}

// R2: rent help when the rent can't be paid. Call after settleDay() said
// 'lose'; applyRentHelp() pays the shortfall and settles the day again.
export function rentHelpAmount(run, rent) {
  if (run.relaxed || run.rewards.rentHelp) return 0;
  const short = rent - run.coins;
  return short > 0 && short <= REWARDS.rentHelp * rent ? short : 0;
}
export function applyRentHelp(run, meta, rent) {
  const n = rentHelpAmount(run, rent);
  if (!n) return null;
  run.coins += n;
  run.rewards.rentHelp = true;
  return { help: n, ...settleDay(run, meta) };
}

// R3: double the pawprints just awarded (`paw` from awardPawprints).
export const canDoublePaw = (run, paw) => paw > 0 && !run.rewards.pawDouble;
export function applyDoublePaw(run, meta, paw) {
  if (!canDoublePaw(run, paw)) return 0;
  const extra = paw * (REWARDS.pawMult - 1);
  meta.pawprints += extra;
  run.rewards.pawDouble = true;
  return extra;
}

// ------------------------------------------------------------------ supporter pack
// Google Play is the source of truth; these keep the save in step with it.
export function grantSupporter(meta) {
  meta.supporter = true;
  if (!meta.themes.includes(SUPPORTER.theme)) meta.themes.push(SUPPORTER.theme);
  if (!meta.supporterPaw) {
    meta.supporterPaw = true;
    meta.pawprints = (meta.pawprints || 0) + SUPPORTER.paw;
  }
}
export function revokeSupporter(meta) {
  meta.supporter = false;
  meta.themes = meta.themes.filter((t) => t !== SUPPORTER.theme);
  if (meta.theme === SUPPORTER.theme) meta.theme = 'mint';
}
