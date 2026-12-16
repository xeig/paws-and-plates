// Balance bot: plays whole runs with the real game rules (src/sim) and prints
// how players of different speeds do. Run: npm run balance [-- --runs 20]
//
// The "player" gets a chance to act every 0.2 s; `skill` is the chance they
// act on a given tick (0.35 ≈ 1.75 taps/s, a fast player; 0.15 ≈ 0.75 taps/s).
// Each action is a sensible one: serve a waiting guest whose dish is on the
// tray, else cook the most urgent missing dish, else wake a cat / grab an egg.
// Real players make mistakes a bot does not, so treat the bot as optimistic.
//
// --rewards: the player takes every optional reward (bonus tips, rent help,
// double pawprints), as if they watched every ad or own the Supporter Pack.
import DaySim from '../src/sim/DaySim.js';
import { newRun, settleDay, awardPawprints, applyBonusTips, applyRentHelp, applyDoublePaw } from '../src/sim/rules.js';
import { FOODS, FOOD_ORDER } from '../src/data/foods.js';
import { UPGRADES, STAFF, DECOR } from '../src/data/shop.js';
import { PETS } from '../src/data/pets.js';
import { DAYS_PER_WEEK, RUN_WEEKS } from '../src/config.js';

const TICK = 0.2;
const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter((s) => s.trim())
  .map((s) => s.trim().split(/\s+/)).map(([k, ...v]) => [k, v]));
const RUNS = Number(args.runs?.[0] || 12);
const SKILLS = (args.skills || ['0.15', '0.25', '0.35']).map(Number);
const MODE = args.mode?.[0] || 'classic';
const REWARDS = 'rewards' in args;

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function freshMeta() {
  return { discovered: {}, tutorialDone: true, endlessUnlocked: false, wins: 0, bestDay: 0, perks: {}, pawprints: 0 };
}

// ------------------------------------------------------------------ player
function act(sim) {
  const waiting = sim.customers.filter((c) => c.state === 'waiting').sort((a, b) => a.patience / a.maxP - b.patience / b.maxP);
  // 1. serve someone whose dish is ready
  for (const c of waiting) {
    if (c.order.some((o) => o === 'any' ? sim.tray.length : sim.tray.includes(o))) return sim.tapTable(c.table.i);
  }
  // 2. grab an egg
  if (sim.eggs.length) return sim.tapEgg(sim.eggs[0].id);
  // 3. cook the most urgent missing dish
  const inFlight = [...sim.tray];
  for (const s of sim.stations) {
    if (s.cooking) inFlight.push(s.food);
    for (let q = 0; q < s.queue; q++) inFlight.push(s.food);
  }
  for (const c of waiting) {
    for (const o of c.order) {
      const food = o === 'any' ? sim.stations.find((s) => !s.cat)?.food : o;
      const k = inFlight.indexOf(food);
      if (k >= 0) {
        inFlight.splice(k, 1);
        continue;
      }
      const s = sim.stations.find((x) => x.food === food);
      if (!s) continue;
      if (s.cat) return sim.tapStation(s.i); // poke the cat off the station
      if (sim.pending() >= sim.run.tray) {
        // tray clogged with dishes nobody wants: throw one away
        const want = new Set(waiting.flatMap((w) => w.order));
        const junk = sim.tray.findIndex((f) => !want.has(f) && !want.has('any'));
        if (junk >= 0) return sim.tapTray(junk);
        return false;
      }
      return sim.tapStation(s.i);
    }
  }
  // 4. wake any napping cat
  const napped = sim.stations.find((s) => s.cat);
  if (napped) return sim.tapStation(napped.i);
  return false;
}

function playDay(run, meta, rng, skill) {
  const menu = run.menu;
  const sim = new DaySim({ run, meta, rng, special: menu[Math.floor(rng() * menu.length)] });
  let guard = 0;
  while (!sim.finished && guard++ < 20000) {
    if (rng() < skill) act(sim);
    sim.update(TICK);
  }
  run.totalServed += sim.stats.served;
  run.totalEarned += sim.stats.earned;
  return sim.stats;
}

// ------------------------------------------------------------------ shop bot
// Greedy but sensible: keep a rent reserve, then buy in a fixed priority.
function shop(run) {
  const week = Math.ceil(run.day / DAYS_PER_WEEK);
  const daysToRent = week * DAYS_PER_WEEK - run.day + 1;
  const rentSoon = daysToRent <= 2 ? [700, 2000, 4500, 7500][Math.min(week, RUN_WEEKS) - 1] || 10500 : 0;
  const reserve = rentSoon;
  const buy = (cost, fn) => {
    if (run.coins - cost < reserve) return false;
    run.coins -= cost;
    fn();
    return true;
  };
  const wishes = [];
  const lvl = (k) => run[k] - UPGRADES[k].base;
  if (run.tables < 6) wishes.push([UPGRADES.tables.costs[lvl('tables')], () => run.tables++]);
  if (run.tray < 3) wishes.push([UPGRADES.tray.costs[lvl('tray')], () => run.tray++]);
  for (const f of ['milk', 'grain', 'stew', 'roast']) if (!run.menu.includes(f)) wishes.push([FOODS[f].cost, () => run.menu.push(f)]);
  if (run.oven < 2) wishes.push([UPGRADES.oven.costs[lvl('oven')], () => run.oven++]);
  for (const s of ['diplomacy', 'fishing', 'farming', 'tailoring']) if (!run.staff.includes(s)) wishes.push([STAFF[s].cost, () => run.staff.push(s)]);
  if (run.tables < UPGRADES.tables.max) wishes.push([UPGRADES.tables.costs[lvl('tables')], () => run.tables++]);
  if (run.tray < UPGRADES.tray.max) wishes.push([UPGRADES.tray.costs[lvl('tray')], () => run.tray++]);
  for (const d of ['flowers', 'pines', 'hay']) if (!run.decor.includes(d)) wishes.push([DECOR[d].cost, () => run.decor.push(d)]);
  for (const [cost, fn] of wishes) {
    if (cost === undefined) continue;
    if (!buy(cost, fn)) break; // stop at the first thing we can't afford: save up for it
  }
}

// ------------------------------------------------------------------ run
function playRun(seed, skill) {
  const rng = mulberry32(seed);
  const meta = freshMeta();
  const run = newRun(MODE, meta);
  let served = 0, angry = 0, combo = 0, goals = 0, bonus = 0, helped = 0;
  for (;;) {
    const st = playDay(run, meta, rng, skill);
    served += st.served;
    angry += st.angry;
    combo = Math.max(combo, st.bestCombo);
    goals += st.goalCoins;
    let r = settleDay(run, meta);
    if (REWARDS && r.outcome === 'lose') {
      const h = applyRentHelp(run, meta, r.rent);
      if (h) { r = h; helped++; }
    }
    if (REWARDS && r.outcome !== 'lose') bonus += applyBonusTips(run, st, r.day);
    const end = (won) => {
      let paw = awardPawprints(run, meta, won);
      if (REWARDS) paw += applyDoublePaw(run, meta, paw);
      return { won, day: r.day, coins: run.coins, served, angry, combo, goals, bonus, helped, paw, pets: Object.keys(meta.discovered).length };
    };
    if (r.outcome === 'lose') return end(false);
    if (r.outcome === 'win') return end(true);
    shop(run);
  }
}

const pad = (s, n) => String(s).padStart(n);
console.log(`Balance bot · mode ${MODE}${REWARDS ? ' · takes every reward' : ''} · ${RUNS} runs per skill level · ${PETS.length} pets`);
console.log('skill  taps/s  win%  lost-on-day(avg)  coins-left(avg win)  angry/day  best-combo  goal-coins  pawprints' + (REWARDS ? '  bonus-tips  rent-helped' : ''));
for (const skill of SKILLS) {
  const res = [];
  for (let i = 0; i < RUNS; i++) res.push(playRun(1000 + i * 7919, skill));
  const wins = res.filter((r) => r.won);
  const losses = res.filter((r) => !r.won);
  const avg = (a, f) => (a.length ? a.reduce((s, r) => s + f(r), 0) / a.length : NaN);
  console.log([
    pad(skill.toFixed(2), 5), pad((skill / TICK).toFixed(2), 7), pad(Math.round((wins.length / RUNS) * 100), 5),
    pad(losses.length ? avg(losses, (r) => r.day).toFixed(1) : '-', 17), pad(wins.length ? Math.round(avg(wins, (r) => r.coins)) : '-', 20),
    pad(avg(res, (r) => r.angry / r.day).toFixed(1), 10), pad(avg(res, (r) => r.combo).toFixed(1), 11),
    pad(Math.round(avg(res, (r) => r.goals)), 11), pad(Math.round(avg(res, (r) => r.paw)), 10),
    ...(REWARDS ? [pad(Math.round(avg(res, (r) => r.bonus)), 11), pad(`${Math.round((res.filter((r) => r.helped).length / RUNS) * 100)}%`, 12)] : []),
  ].join(' '));
}
