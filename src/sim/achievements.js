// Trophies (pure rules, no Phaser): lifetime counters in meta.life, and the
// check that unlocks trophies and pays their pawprints. Called once at the
// end of every café day (ReportScene) and by the balance bot.
import { TROPHIES } from '../data/achievements.js';
import { discoveredCount, completedSets } from './rules.js';

export const CALM_MIN_SERVED = 10;

export const emptyLife = () => ({ served: 0, earned: 0, tips: 0, eggs: 0, specials: 0, calmDays: 0, bestCombo: 0, rents: 0 });

// Every value a trophy can count, from the lifetime counters and the save.
export function trophyStats(meta) {
  return {
    ...emptyLife(),
    ...meta.life,
    wins: meta.wins || 0,
    bestDay: meta.bestDay || 0,
    pets: discoveredCount(meta),
    sets: completedSets(meta),
  };
}

// Add one finished day to the lifetime counters. `rentPaid`: the day ended
// with a rent payment.
export function recordDay(meta, stats, rentPaid = false) {
  const l = (meta.life = { ...emptyLife(), ...meta.life });
  l.served += stats.served;
  l.earned += stats.earned;
  l.tips += stats.tips;
  l.eggs += stats.eggs;
  l.specials += stats.specials || 0;
  l.bestCombo = Math.max(l.bestCombo, stats.bestCombo || 0);
  if (stats.angry === 0 && stats.served >= CALM_MIN_SERVED) l.calmDays++;
  if (rentPaid) l.rents++;
}

// Unlock every trophy whose target is reached; returns the new ones.
export function checkTrophies(meta) {
  meta.trophies = meta.trophies || {};
  const st = trophyStats(meta);
  const fresh = TROPHIES.filter((t) => !meta.trophies[t.id] && st[t.stat] >= t.target);
  for (const t of fresh) {
    meta.trophies[t.id] = true;
    meta.pawprints = (meta.pawprints || 0) + t.paw;
  }
  return fresh;
}

export const trophyProgress = (meta, t) => Math.min(t.target, trophyStats(meta)[t.stat] || 0);
