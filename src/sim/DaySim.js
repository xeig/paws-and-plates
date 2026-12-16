// One café day as a pure simulation: no Phaser, no drawing, no storage.
// The CafeScene drives it with taps and update(dt) and draws what it reports
// through emit(type, data). The balance bot (tests/balance.mjs) drives the
// same class in Node.
import { DAY_LENGTH, BASE_PATIENCE, BASE_EAT, TABLE_SLOTS } from '../config.js';
import { FOODS, FOOD_ORDER, DAILY } from '../data/foods.js';
import { PETS, PET_BY_ID } from '../data/pets.js';
import { SETS } from '../data/shop.js';
import {
  has, coinMult, patienceMult, prepTime, spawnInterval, orderSize, setProgress, discoveredCount,
} from './rules.js';
import { makeGoals } from './goals.js';

export const WALK_TIME = 0.7; // seconds from the door to a table
export const CAT_NAP = 25; // seconds a cat naps if nobody wakes it
export const CAT_TAPS = 3;
export const EGG_LIFE = 8;
export const BURN_TIME = 10;
export const COMBO_WINDOW = 5; // seconds between happy guests to keep a combo
export const COMBO_STEP = 0.05; // +5% pay per combo step
export const COMBO_MAX = 4;
const STINK_RANGE = 420;

export default class DaySim {
  constructor({ run, meta, rng = Math.random, emit = () => {}, special = null }) {
    this.run = run;
    this.meta = meta;
    this.rng = rng;
    this.emit = emit;
    this.special = special && run.menu.includes(special) ? special : null; // daily special dish
    this.timeLeft = DAY_LENGTH;
    this.closing = false;
    this.finished = false;
    this.frozen = false; // the tutorial freezes clock, patience and arrivals
    this.nextId = 1;
    this.customers = [];
    this.tray = [];
    this.eggs = [];
    this.spawnTimer = 1.5;
    this.combo = { count: 0, timer: 0, best: 0 };
    this.stats = {
      served: 0, angry: 0, earned: 0, tips: 0, eggs: 0, dashed: 0, burnt: 0, stolen: 0,
      goalCoins: 0, bestCombo: 0, specials: 0, newPets: [], setsCompleted: [], repStart: run.rep,
    };
    this.tables = TABLE_SLOTS.slice(0, run.tables).map(([x, y], i) => ({ i, x, y, pet: null, burnt: 0 }));
    this.stations = FOOD_ORDER.filter((f) => run.menu.includes(f))
      .map((food, i) => ({ i, food, cooking: null, queue: 0, cat: null }));
    this.goals = makeGoals(run, rng);
    this.coinMult = coinMult(run, meta);
  }

  rand(a) {
    return a[Math.floor(this.rng() * a.length)];
  }

  isEvening() {
    return this.timeLeft < DAY_LENGTH / 3;
  }

  changeRep(d) {
    this.run.rep = Math.min(5, Math.max(0, this.run.rep + d));
    this.emit('rep', { rep: this.run.rep });
  }

  freeTables() {
    return this.tables.filter((t) => !t.pet && t.burnt <= 0);
  }

  // Dishes in flight: on the tray, cooking or queued. The tray limit counts all.
  pending() {
    return this.tray.length + this.stations.reduce((n, s) => n + (s.cooking ? 1 : 0) + s.queue, 0);
  }

  // ---------------------------------------------------------------- arrivals
  pickPet() {
    const present = new Set([
      ...this.customers.map((c) => c.def.id),
      ...this.stations.filter((s) => s.cat).map((s) => s.cat.def.id),
    ]);
    if (discoveredCount(this.meta) >= 25 && !present.has('onion') && this.rng() < 0.03) return PET_BY_ID.onion;
    const evening = this.isEvening() || has(this.run, 'decor', 'moon');
    const pool = PETS.filter((p) =>
      p.quirk !== 'onion' &&
      p.unlock <= this.run.day &&
      !present.has(p.id) &&
      (p.set !== 'mythic' || has(this.run, 'decor', 'hearth')) &&
      (p.quirk !== 'night' || evening));
    if (!pool.length) return null;
    const weights = pool.map((p) => {
      let w = 1;
      if (!this.meta.discovered[p.id]) w *= 1.8;
      if (p.set !== 'mythic' && has(this.run, 'decor', SETS[p.set].decor)) w *= 2.5;
      return w;
    });
    let r = this.rng() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  trySpawn() {
    const def = this.pickPet();
    if (!def) return false;
    if (def.quirk === 'nap' && this.rng() < 0.5) {
      const free = this.stations.filter((s) => !s.cat && !s.cooking && !s.queue);
      if (free.length) {
        this.catNap(def, this.rand(free));
        return true;
      }
    }
    const free = this.freeTables();
    if (!free.length) return false;
    this.seat(def, this.rand(free));
    return true;
  }

  // from: null = the door, or a station (a cat that was woken up)
  seat(def, table, { from = null, order = null } = {}) {
    const c = {
      id: this.nextId++, def, table, state: 'walking', walk: WALK_TIME, from,
      order: [], served: [], parrotDone: false, burned: false, dash: false,
    };
    c.maxP = BASE_PATIENCE * def.p * patienceMult(this.run, this.meta);
    c.patience = c.maxP;
    if (order) c.order = [...order];
    else {
      let n = orderSize(this.run, this.rng);
      if (def.quirk === 'hungry') n = Math.min(3, n + 1);
      if (def.quirk === 'picky') n = 1;
      if (def.quirk === 'goat') c.order = Array(n).fill('any');
      else {
        let pool = def.likes.filter((f) => this.run.menu.includes(f));
        if (!pool.length) pool = this.run.menu;
        for (let i = 0; i < n; i++) c.order.push(this.rand(pool));
      }
    }
    table.pet = c;
    this.customers.push(c);
    this.emit('seat', { c });
    this.discover(def);
    return c;
  }

  arrive(c) {
    c.state = 'waiting';
    this.emit('arrive', { c });
    if (c.def.quirk === 'onion') {
      const victims = this.customers.filter((o) => o !== c && o.state === 'waiting');
      for (const o of victims) o.patience -= o.maxP * 0.2;
      this.emit('onion', { c, victims });
    }
  }

  discover(def) {
    if (this.meta.discovered[def.id]) return;
    this.meta.discovered[def.id] = true;
    this.stats.newPets.push(def.id);
    const setDone = setProgress(this.meta, def.set).done;
    if (setDone) {
      this.stats.setsCompleted.push(def.set);
      this.coinMult = coinMult(this.run, this.meta);
    }
    this.emit('discover', { def, setDone });
  }

  // ---------------------------------------------------------------- taps
  tapStation(i) {
    const s = this.stations[i];
    if (!s) return false;
    if (s.cat) {
      s.cat.taps++;
      this.emit('catPoke', { s });
      if (s.cat.taps >= CAT_TAPS) this.wakeCat(s);
      return true;
    }
    if (this.pending() >= this.run.tray) {
      this.emit('trayFull', { s });
      return false;
    }
    if (s.cooking) {
      s.queue++;
      this.emit('queue', { s });
    } else this.startCooking(s);
    return true;
  }

  startCooking(s) {
    s.cooking = { t: 0, dur: prepTime(this.run, s.food) };
    this.emit('cook', { s });
  }

  tapTable(i) {
    const t = this.tables[i];
    const c = t?.pet;
    if (!c || c.state !== 'waiting') return false;
    let count = 0;
    for (let k = this.tray.length - 1; k >= 0; k--) {
      const f = this.tray[k];
      const j = c.order.findIndex((o) => o === f || o === 'any');
      if (j >= 0) {
        c.order.splice(j, 1);
        c.served.push(f);
        this.tray.splice(k, 1);
        count++;
      }
    }
    if (!count) {
      this.emit('nope', { c });
      return false;
    }
    this.emit('serve', { c, count });
    this.emit('tray', {});
    if (c.order.length === 0) this.startEating(c);
    else this.emit('order', { c });
    return true;
  }

  tapTray(k) {
    if (k < 0 || k >= this.tray.length) return false;
    const food = this.tray.splice(k, 1)[0];
    this.emit('discard', { k, food });
    this.emit('tray', {});
    return true;
  }

  tapEgg(id) {
    const e = this.eggs.find((x) => x.id === id);
    if (!e) return false;
    this.eggs.splice(this.eggs.indexOf(e), 1);
    this.stats.eggs++;
    const coins = Math.round(12 * this.coinMult);
    this.addCoins(coins);
    this.emit('eggTaken', { e, coins });
    return true;
  }

  // ---------------------------------------------------------------- cats
  catNap(def, s) {
    s.cat = { def, taps: 0, life: CAT_NAP };
    this.emit('catNap', { s });
    this.discover(def);
  }

  wakeCat(s) {
    const { def } = s.cat;
    s.cat = null;
    const free = this.freeTables();
    const seated = free.length > 0 && !this.closing;
    this.emit('catWake', { s, def, seated });
    if (seated) this.seat(def, this.rand(free), { from: s });
  }

  // ---------------------------------------------------------------- eating & paying
  startEating(c) {
    c.state = 'eating';
    c.payFrac = Math.min(1, Math.max(0, c.patience / c.maxP));
    if (c.def.quirk === 'dash' && c.payFrac < 0.5) c.dash = true;
    c.eatLeft = BASE_EAT * c.def.eat * (has(this.run, 'staff', 'tailoring') ? 0.7 : 1);
    this.bumpCombo(c);
    this.emit('eat', { c });
  }

  bumpCombo(c) {
    if (c.payFrac < 0.5 || c.dash) {
      this.combo.count = 0;
      return;
    }
    this.combo.count = this.combo.timer > 0 ? this.combo.count + 1 : 1;
    this.combo.timer = COMBO_WINDOW;
    c.combo = this.combo.count;
    this.combo.best = Math.max(this.combo.best, this.combo.count);
    this.stats.bestCombo = this.combo.best;
    if (this.combo.count >= 2) this.emit('combo', { count: this.combo.count, c });
    this.goalEvent('combo', this.combo.count, true);
  }

  finishEating(c) {
    if (c.dash) {
      this.stats.dashed++;
      this.changeRep(-0.1);
      this.emit('dash', { c });
      this.leave(c);
      return;
    }
    const specials = c.served.filter((f) => f === this.special).length;
    this.stats.specials += specials;
    const base = c.served.reduce((s, f) => s + FOODS[f].price * (f === this.special ? DAILY.specialMult : 1), 0);
    const comboMult = 1 + COMBO_STEP * Math.min(COMBO_MAX, Math.max(0, (c.combo || 1) - 1));
    const pay = Math.round(base * c.def.tip * (c.def.quirk === 'dragon' ? 3 : 1) * this.coinMult * comboMult);
    const tip = Math.round(base * 0.5 * c.payFrac * c.def.tip);
    this.stats.served++;
    this.stats.tips += tip;
    this.changeRep(c.payFrac > 0.6 ? 0.08 : 0.04);
    this.addCoins(pay + tip);
    this.emit('pay', { c, pay, tip, combo: c.combo || 0 });
    this.goalEvent('serve', 1);
    this.goalEvent('tips', tip);
    if (c.def.set) this.goalEvent('set', 1, false, c.def.set);
    if (c.def.quirk === 'egg' && this.rng() < 0.5) this.spawnEgg(c.table);
    this.leave(c);
  }

  addCoins(n) {
    this.run.coins += n;
    this.stats.earned += n;
    this.goalEvent('earn', n);
  }

  spawnEgg(table) {
    const e = { id: this.nextId++, table, life: EGG_LIFE };
    this.eggs.push(e);
    this.emit('egg', { e });
  }

  angryLeave(c) {
    this.stats.angry++;
    this.combo.count = 0;
    this.combo.timer = 0;
    this.changeRep(-0.25);
    let stolen = 0;
    if (c.def.quirk === 'devil' && this.run.coins > 0) {
      stolen = Math.min(25, this.run.coins);
      this.run.coins -= stolen;
      this.stats.stolen += stolen;
    }
    this.emit('angry', { c, stolen });
    this.failGoal('calm');
    this.leave(c);
  }

  burnTable(c) {
    c.burned = true;
    this.stats.burnt++;
    const saved = has(this.run, 'staff', 'carpentry');
    if (!saved) c.table.burnt = BURN_TIME;
    this.emit('burn', { c, saved });
    this.angryLeave(c);
  }

  leave(c) {
    c.state = 'leaving';
    c.table.pet = null;
    this.customers.splice(this.customers.indexOf(c), 1);
    this.emit('leave', { c });
  }

  // ---------------------------------------------------------------- goals
  goalEvent(kind, amount, isMax = false, set = null) {
    for (const g of this.goals) {
      if (g.kind !== kind || g.done || g.failed) continue;
      if (kind === 'set' && g.set !== set) continue;
      g.progress = isMax ? Math.max(g.progress, amount) : g.progress + amount;
      if (g.progress >= g.target) this.completeGoal(g);
      else this.emit('goalProgress', { g });
    }
  }

  failGoal(kind) {
    for (const g of this.goals) {
      if (g.kind === kind && !g.done && !g.failed) {
        g.failed = true;
        this.emit('goalFailed', { g });
      }
    }
  }

  completeGoal(g) {
    g.done = true;
    g.progress = g.target;
    this.stats.goalCoins += g.reward;
    this.run.coins += g.reward;
    this.stats.earned += g.reward;
    this.emit('goalDone', { g });
  }

  // ---------------------------------------------------------------- loop
  update(dt) {
    if (this.finished) return;
    const frozen = this.frozen;

    for (const s of this.stations) {
      if (s.cooking) {
        s.cooking.t += dt;
        if (s.cooking.t >= s.cooking.dur) {
          s.cooking = null;
          this.tray.push(s.food);
          this.emit('cooked', { s, food: s.food });
          this.emit('tray', {});
          if (s.queue > 0) {
            s.queue--;
            this.startCooking(s);
          }
        }
      }
      if (s.cat && !frozen) {
        s.cat.life -= dt;
        if (s.cat.life <= 0 || this.closing) {
          s.cat = null;
          this.emit('catGone', { s });
        }
      }
    }

    if (!frozen) {
      this.timeLeft -= dt;
      if (this.combo.timer > 0) this.combo.timer -= dt;
      if (!this.closing && this.timeLeft <= 0) {
        this.closing = true;
        this.emit('closing', {});
      }
      if (!this.closing) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) this.spawnTimer = this.trySpawn() ? spawnInterval(this.run, this.rng) : 1;
      }
      for (const t of this.tables) {
        if (t.burnt > 0) {
          t.burnt -= dt;
          if (t.burnt <= 0) this.emit('tableFixed', { t });
        }
      }
      for (const e of [...this.eggs]) {
        e.life -= dt;
        if (e.life <= 0) {
          this.eggs.splice(this.eggs.indexOf(e), 1);
          this.emit('eggGone', { e });
        }
      }
    }

    const stinkers = this.customers.filter((c) => (c.def.quirk === 'stink' || c.def.quirk === 'spooky') && c.state !== 'walking');
    for (const c of [...this.customers]) {
      if (c.state === 'walking') {
        c.walk -= dt;
        if (c.walk <= 0) this.arrive(c);
      } else if (c.state === 'waiting' && !frozen) {
        const near = stinkers.some((s) => s !== c && Math.hypot(s.table.x - c.table.x, s.table.y - c.table.y) < STINK_RANGE);
        c.patience -= dt * (near ? 1.5 : 1);
        const f = c.patience / c.maxP;
        if (c.def.quirk === 'parrot' && !c.parrotDone && f < 0.6 && c.order.length) {
          c.parrotDone = true;
          const k = Math.floor(this.rng() * c.order.length);
          const others = this.run.menu.filter((m) => m !== c.order[k]);
          if (others.length) {
            c.order[k] = this.rand(others);
            this.emit('parrot', { c });
            this.emit('order', { c });
          }
        }
        if (c.def.quirk === 'dragon' && !c.burned && f < 0.25) this.burnTable(c);
        else if (c.patience <= 0) this.angryLeave(c);
      } else if (c.state === 'eating') {
        c.eatLeft -= dt;
        if (c.eatLeft <= 0) this.finishEating(c);
      }
    }

    if (this.closing && this.customers.length === 0) {
      this.finished = true;
      // a calm day only counts once the café has closed with no angry guests
      for (const g of this.goals) if (g.kind === 'calm' && !g.done && !g.failed) this.completeGoal(g);
      this.emit('done', {});
    }
  }
}
