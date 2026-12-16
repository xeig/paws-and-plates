// Daily goals: two small targets per day for bonus coins.
// Each goal: { id, text, target, progress, done, reward, kind, set? }
import { PETS } from '../data/pets.js';
import { SETS } from '../data/shop.js';
import { t } from '../i18n.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];

export function makeGoals(run, rng) {
  if (run.day === 1) return []; // the tutorial day has enough going on
  const d = run.day;
  const reward = 10 + 3 * d;
  const expected = Math.round(100 / Math.max(3.4, 7.2 - 0.16 * (d - 1)) * 0.75);
  const sets = [...new Set(PETS.filter((p) => p.unlock <= d && p.set !== 'mythic' && !p.quirk?.match(/night|onion/)).map((p) => p.set))];
  const pool = [
    { kind: 'serve', target: Math.max(6, expected), text: (n) => t('Serve {n} guests', { n }) },
    { kind: 'earn', target: Math.round(expected * 10 * (1 + d / 14) / 10) * 10, text: (n) => t('Earn {n} coins', { n }) },
    { kind: 'tips', target: Math.max(15, Math.round(expected * 2.2 * (1 + d / 20))), text: (n) => t('Collect {n} coins in tips', { n }) },
    { kind: 'combo', target: d < 6 ? 3 : 4, text: (n) => t('Reach a ×{n} combo', { n }) },
    { kind: 'set', target: 3, text: (n, g) => t('Serve {n} {set}', { n, set: t(SETS[g.set].name) }) },
  ];
  if (d >= 3) pool.push({ kind: 'calm', target: 1, text: () => t('No angry guests all day') });
  const chosen = [];
  while (chosen.length < 2) {
    const g = pick(rng, pool);
    if (chosen.some((c) => c.kind === g.kind)) continue;
    const goal = { kind: g.kind, target: g.target, progress: 0, done: false, failed: false, reward };
    if (g.kind === 'set') goal.set = pick(rng, sets);
    goal.text = g.text(g.target, goal);
    chosen.push(goal);
  }
  return chosen;
}
