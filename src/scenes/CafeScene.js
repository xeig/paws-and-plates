// One café day: pets arrive, order, wait, eat, pay and leave.
import Phaser from 'phaser';
import {
  W, C, DAY_LENGTH, BASE_PATIENCE, BASE_EAT, TABLE_SLOTS, DOOR, HUD_H, WALL_Y, FLOOR_Y,
  KITCHEN_Y, STATION_H, stationPos, TRAY_Y, PET_H,
} from '../config.js';
import { FOODS, FOOD_ORDER } from '../data/foods.js';
import { PETS, PET_BY_ID } from '../data/pets.js';
import { SETS, SET_BONUS, DECOR, DECOR_PATIENCE } from '../data/shop.js';
import { state, saveMeta, has, discoveredCount, completedSets, setProgress } from '../systems/state.js';
import { audio } from '../systems/audio.js';
import { buzz } from '../systems/haptics.js';
import { text, panel, button, floatText, fit, MIN_TOUCH } from '../ui.js';

const BUBBLE_ICON = 74;
const rand = (a) => a[Math.floor(Math.random() * a.length)];

export default class CafeScene extends Phaser.Scene {
  constructor() {
    super('Cafe');
  }

  create() {
    this.run = state.run;
    this.meta = state.meta;
    this.timeLeft = DAY_LENGTH;
    this.closing = false;
    this.ended = false;
    this.ending = false; // scene objects are reused between days: reset every flag
    this.stats = {
      served: 0, angry: 0, earned: 0, tips: 0, eggs: 0, dashed: 0, burnt: 0, stolen: 0,
      newPets: [], setsCompleted: [], repStart: this.run.rep,
    };
    this.customers = [];
    this.tray = [];
    this.spawnTimer = 1.5;
    this.shownCoins = this.run.coins;
    this.updateCoinMult();

    this.drawRoom();
    this.makeTables();
    this.makeStations();
    this.makeTray();
    this.makeHUD();

    this.tutorial = !this.meta.tutorialDone && this.run.day === 1 ? new Tutorial(this) : null;

    this.cameras.main.fadeIn(350);
    audio.play('bell');
    audio.startMusic();
    this.events.once('shutdown', () => audio.stopMusic());
  }

  // ---------------------------------------------------------------- modifiers
  updateCoinMult() {
    this.coinMult = (1 + SET_BONUS * completedSets()) * (has('staff', 'mining') ? 1.1 : 1);
  }

  patienceMult() {
    return (1 + DECOR_PATIENCE * this.run.decor.length) * (has('staff', 'diplomacy') ? 1.2 : 1);
  }

  prepTime(food) {
    let t = FOODS[food].prep * Math.pow(0.85, this.run.oven);
    if (has('staff', FOODS[food].staff)) t *= food === 'fish' || ['tea', 'potion', 'stew', 'roast'].includes(food) ? 0.5 : 0.6;
    if (has('staff', 'blacksmith')) t *= 0.85;
    return t;
  }

  spawnInterval() {
    const base = Math.max(3.4, 7.2 - 0.16 * (this.run.day - 1));
    const repF = 1.25 - 0.1 * this.run.rep;
    return base * repF * Phaser.Math.FloatBetween(0.8, 1.2);
  }

  orderSize() {
    const d = this.run.day;
    const r = Math.random();
    if (d <= 2) return 1;
    if (d <= 6) return r < 0.3 ? 2 : 1;
    if (d <= 13) return r < 0.55 ? 2 : 1;
    return r < 0.25 ? 3 : r < 0.7 ? 2 : 1;
  }

  isEvening() {
    return this.timeLeft < DAY_LENGTH / 3;
  }

  changeRep(d) {
    this.run.rep = Phaser.Math.Clamp(this.run.rep + d, 0, 5);
    this.drawStars();
  }

  // ---------------------------------------------------------------- layout
  drawRoom() {
    this.add.image(0, FLOOR_Y, 'floor').setOrigin(0, 0);
    this.add.image(0, WALL_Y, 'wall').setOrigin(0, 0);
    // decorations along the wall
    const spots = [65, 170, 275, 380, 700, 805, 910, 1015];
    this.run.decor.forEach((d, i) => {
      if (i >= spots.length) return;
      const img = fit(this.add.image(spots[i], WALL_Y + 95, `decor_${d}`), 96, 96);
      this.tweens.add({ targets: img, y: img.y - 6, duration: 1400 + i * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    // kitchen counter
    const g = this.add.graphics();
    g.fillStyle(0x4a2e1c).fillRect(0, KITCHEN_Y, W, 1920 - KITCHEN_Y);
    g.fillStyle(0x8a5a36).fillRect(0, KITCHEN_Y, W, 26);
    g.fillStyle(0xa8743f).fillRect(0, KITCHEN_Y, W, 8);
    g.setDepth(1500);
  }

  makeTables() {
    this.tables = [];
    for (let i = 0; i < this.run.tables; i++) {
      const [x, y] = TABLE_SLOTS[i];
      const t = { i, x, y, pet: null, burnt: 0 };
      t.img = this.add.image(x, y + 30, 'table').setDepth(y + 10);
      t.fire = fit(this.add.image(x, y + 10, 'icon_fire'), 150, 150).setDepth(y + 20).setVisible(false);
      t.zone = this.add.zone(x, y - 60, 300, 290).setInteractive().setDepth(y + 30);
      t.zone.on('pointerdown', () => this.onTableTap(t));
      this.tables.push(t);
    }
  }

  makeStations() {
    this.stations = [];
    const foods = FOOD_ORDER.filter((f) => this.run.menu.includes(f));
    foods.forEach((food, i) => {
      const [x, y] = stationPos(i);
      const s = { food, x, y, cooking: null, cat: null };
      s.img = this.add.image(x, y, 'station').setDepth(1600).setInteractive();
      s.icon = fit(this.add.image(x, y - 28, `food_${food}`), 128, 128).setDepth(1601);
      s.label = text(this, x, y + 66, FOODS[food].name, 31, C.ink, { stroke: null }).setDepth(1602);
      s.bar = this.add.graphics().setDepth(1603);
      s.img.on('pointerdown', () => this.onStationTap(s));
      this.stations.push(s);
    });
  }

  makeTray() {
    const n = this.run.tray;
    const g = this.add.graphics().setDepth(1600);
    const w = 160 + n * 150;
    g.fillStyle(0x2e1c12, 0.6).fillRoundedRect(W / 2 - w / 2, TRAY_Y - 75, w, 150, 30);
    text(this, W / 2 - w / 2 + 75, TRAY_Y, 'Tray', 36).setDepth(1601);
    this.traySlots = [];
    for (let i = 0; i < n; i++) {
      const x = W / 2 - w / 2 + 185 + i * 150;
      g.fillStyle(0xf6e7c8, 0.9).fillRoundedRect(x - 62, TRAY_Y - 62, 124, 124, 22);
      g.lineStyle(4, C.darkHex).strokeRoundedRect(x - 62, TRAY_Y - 62, 124, 124, 22);
      this.traySlots.push(x);
    }
    this.trayGfx = g;
    this.trayItems = [];
    this.trayZones = [];
  }

  refreshTray() {
    this.trayItems.forEach((i) => i.destroy());
    this.trayZones?.forEach((z) => z.destroy());
    this.trayItems = this.tray.map((food, i) => fit(this.add.image(this.traySlots[i], TRAY_Y, `food_${food}`), 104, 104).setDepth(1610));
    // tap areas are bigger than the icons (48dp)
    this.trayZones = this.tray.map((_, i) => {
      const z = this.add.zone(this.traySlots[i], TRAY_Y, 146, MIN_TOUCH).setInteractive().setDepth(1611);
      z.on('pointerdown', () => this.discardTrayItem(i));
      return z;
    });
  }

  makeHUD() {
    const g = this.add.graphics().setDepth(6000);
    g.fillStyle(0x2e1c12).fillRect(0, 0, W, HUD_H);
    g.fillStyle(0x5b3a22).fillRect(0, HUD_H - 8, W, 8);
    this.coinIcon = fit(this.add.image(62, 75, 'icon_gold'), 84, 84).setDepth(6001);
    this.coinText = text(this, 116, 75, `${this.run.coins}`, 60, C.gold, { ox: 0 }).setDepth(6001);
    this.dayText = text(this, 540, 46, `Day ${this.run.day}`, 48).setDepth(6001);
    this.stars = [];
    for (let i = 0; i < 5; i++) this.stars.push(this.add.image(460 + i * 40, 108, 'star_off').setScale(0.75).setDepth(6001));
    this.drawStars();
    fit(this.add.image(760, 75, 'ui_hourglass'), 60, 60).setDepth(6001).setTint(0xfff3dc);
    this.timeText = text(this, 800, 75, '', 52, C.cream, { ox: 0 }).setDepth(6001);
    this.timeBar = this.add.graphics().setDepth(6002);
    const pb = this.add.container(1010, 75).setDepth(6003);
    const pg = this.add.graphics();
    pg.fillStyle(0x5b3a22).fillRoundedRect(-55, -55, 110, 110, 26);
    pg.lineStyle(4, 0x8a5a36).strokeRoundedRect(-55, -55, 110, 110, 26);
    pb.add([pg, this.add.image(0, 0, 'pause_icon').setScale(0.75)]);
    pb.setSize(MIN_TOUCH, MIN_TOUCH).setInteractive({ useHandCursor: true });
    pb.on('pointerup', () => {
      audio.play('tap');
      this.requestPause();
    });
  }

  drawStars() {
    if (!this.stars) return;
    this.stars.forEach((s, i) => s.setTexture(this.run.rep >= i + 0.5 ? 'star_on' : 'star_off'));
  }

  updateHUD(dt) {
    if (this.shownCoins !== this.run.coins) {
      const diff = this.run.coins - this.shownCoins;
      const step = Math.sign(diff) * Math.max(1, Math.ceil(Math.abs(diff) * dt * 6));
      this.shownCoins = Math.abs(step) >= Math.abs(diff) ? this.run.coins : this.shownCoins + step;
      this.coinText.setText(`${this.shownCoins}`);
    }
    const t = Math.max(0, Math.ceil(this.timeLeft));
    this.timeText.setText(this.closing ? 'Closed' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
    const frac = Math.max(0, this.timeLeft / DAY_LENGTH);
    this.timeBar.clear();
    this.timeBar.fillStyle(0x000000, 0.4).fillRect(0, HUD_H - 8, W, 8);
    this.timeBar.fillStyle(frac < 1 / 3 ? 0xf08a3c : 0xf0d27a).fillRect(0, HUD_H - 8, W * frac, 8);
  }

  // ---------------------------------------------------------------- pets
  pickPet() {
    const present = new Set([
      ...this.customers.map((c) => c.def.id),
      ...this.stations.filter((s) => s.cat).map((s) => s.cat.def.id),
    ]);
    if (discoveredCount() >= 25 && !present.has('onion') && Math.random() < 0.03) return PET_BY_ID.onion;
    const evening = this.isEvening() || has('decor', 'moon');
    const pool = PETS.filter((p) =>
      p.quirk !== 'onion' &&
      p.unlock <= this.run.day &&
      !present.has(p.id) &&
      (p.set !== 'mythic' || has('decor', 'hearth')) &&
      (p.quirk !== 'night' || evening));
    if (!pool.length) return null;
    const weights = pool.map((p) => {
      let w = 1;
      if (!this.meta.discovered[p.id]) w *= 1.8;
      if (p.set !== 'mythic' && has('decor', SETS[p.set].decor)) w *= 2.5;
      return w;
    });
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  freeTables() {
    return this.tables.filter((t) => !t.pet && t.burnt <= 0);
  }

  trySpawn() {
    const def = this.pickPet();
    if (!def) return false;
    if (def.quirk === 'nap' && Math.random() < 0.5) {
      const st = this.stations.filter((s) => !s.cat && !s.cooking);
      if (st.length) {
        this.catNap(def, rand(st));
        return true;
      }
    }
    const free = this.freeTables();
    if (!free.length) return false;
    this.seat(def, rand(free), DOOR);
    return true;
  }

  seat(def, table, from, forcedOrder = null) {
    const c = {
      def, table, state: 'walking', order: [], served: [], parrotDone: false, burned: false, dash: false,
    };
    c.maxP = BASE_PATIENCE * def.p * this.patienceMult();
    c.patience = c.maxP;
    if (forcedOrder) c.order = [...forcedOrder];
    else {
      let n = this.orderSize();
      if (def.quirk === 'hungry') n = Math.min(3, n + 1);
      if (def.quirk === 'goat') c.order = Array(n).fill('any');
      else {
        let pool = def.likes.filter((f) => this.run.menu.includes(f));
        if (!pool.length) pool = this.run.menu;
        for (let i = 0; i < n; i++) c.order.push(rand(pool));
      }
    }
    table.pet = c;
    this.customers.push(c);
    this.discover(def);

    const img = this.add.image(from.x, from.y, `pet_${def.id}`).setOrigin(0.5, 1).setDepth(table.y);
    fit(img, PET_H * 1.25 * def.size, PET_H * def.size);
    c.baseScale = img.scale;
    img.setScale(c.baseScale * 0.55).setAlpha(0);
    c.sprite = img;
    this.tweens.add({
      targets: img, x: table.x, y: table.y + 32, alpha: 1, scale: c.baseScale, duration: 700, ease: 'Sine.easeInOut',
      onComplete: () => this.onArrive(c),
    });
    // little hops while walking
    this.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 140, yoyo: true, repeat: 2 });
  }

  onArrive(c) {
    if (c.state !== 'walking') return;
    c.state = 'waiting';
    c.sprite.setAngle(0);
    this.tweens.add({ targets: c.sprite, scaleY: c.baseScale * 0.88, scaleX: c.baseScale * 1.08, duration: 110, yoyo: true });
    audio.play('pop');
    this.makeBubble(c);
    if (c.def.quirk === 'onion') {
      floatText(this, c.table.x, c.table.y - 300, 'Everyone is crying!', '#b8e0ff', 44);
      for (const o of this.customers) {
        if (o !== c && o.state === 'waiting') {
          o.patience -= o.maxP * 0.2;
          floatText(this, o.table.x, o.table.y - 160, 'sniff…', '#b8e0ff', 38);
        }
      }
    }
  }

  makeBubble(c) {
    if (c.bubble) c.bubble.destroy();
    const n = c.order.length;
    const w = 100 + n * 84;
    const b = this.add.container(c.table.x, c.table.y - 205).setDepth(4000);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillRoundedRect(-w / 2 + 4, -50 + 6, w, 100, 30);
    g.fillStyle(0xffffff).fillRoundedRect(-w / 2, -50, w, 100, 30);
    g.fillTriangle(-16, 48, 16, 48, 0, 72);
    g.lineStyle(4, C.darkHex).strokeRoundedRect(-w / 2, -50, w, 100, 30);
    b.add(g);
    c.ringX = -w / 2 + 48;
    c.ring = this.add.graphics();
    b.add(c.ring);
    c.order.forEach((f, i) => {
      const key = f === 'any' ? 'ui_question' : `food_${f}`;
      b.add(fit(this.add.image(-w / 2 + 130 + i * 84, 0, key), BUBBLE_ICON, BUBBLE_ICON));
    });
    c.bubble = b;
    b.setScale(0.2);
    this.tweens.add({ targets: b, scale: 1, duration: 220, ease: 'Back.easeOut' });
    this.drawRing(c);
  }

  drawRing(c) {
    if (!c.ring) return;
    const f = Phaser.Math.Clamp(c.patience / c.maxP, 0, 1);
    const color = f > 0.6 ? 0x5fbf4f : f > 0.3 ? 0xf0b62e : 0xe0553f;
    c.ring.clear();
    c.ring.lineStyle(11, 0xe4d8c6).strokeCircle(c.ringX, 0, 28);
    c.ring.lineStyle(11, color);
    c.ring.beginPath();
    c.ring.arc(c.ringX, 0, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f, false);
    c.ring.strokePath();
  }

  discover(def) {
    if (this.meta.discovered[def.id]) return;
    this.meta.discovered[def.id] = true;
    this.stats.newPets.push(def.id);
    saveMeta();
    audio.play('discover');
    this.banner(`New pet: ${def.name}!`, `pet_${def.id}`);
    if (setProgress(def.set).done) {
      this.stats.setsCompleted.push(def.set);
      this.updateCoinMult();
      this.time.delayedCall(1700, () => this.banner(`${SETS[def.set].name} set complete! +5% coins`, `medal_${def.set}`));
    }
  }

  banner(msg, icon) {
    const y = 420;
    const c = this.add.container(W / 2, y - 40).setDepth(7000).setAlpha(0);
    const t = text(this, 50, 0, msg, 44, C.cream, { wrap: 760 });
    const w = Math.min(1000, t.width + 210);
    const g = this.add.graphics();
    g.fillStyle(0x2e1c12, 0.92).fillRoundedRect(-w / 2, -70, w, 140, 36);
    g.lineStyle(5, C.goldHex).strokeRoundedRect(-w / 2, -70, w, 140, 36);
    const img = fit(this.add.image(-w / 2 + 80, 0, icon), 110, 110);
    t.x = -w / 2 + 150 + t.width / 2;
    c.add([g, img, t]);
    this.tweens.add({
      targets: c, y, alpha: 1, duration: 260, ease: 'Back.easeOut',
      onComplete: () => this.tweens.add({ targets: c, alpha: 0, y: y - 30, delay: 1500, duration: 300, onComplete: () => c.destroy() }),
    });
  }

  // ---------------------------------------------------------------- input
  onTableTap(t) {
    const c = t.pet;
    if (!c || c.state !== 'waiting') return;
    let served = 0;
    for (let i = this.tray.length - 1; i >= 0; i--) {
      const f = this.tray[i];
      const k = c.order.findIndex((o) => o === f || o === 'any');
      if (k >= 0) {
        c.order.splice(k, 1);
        c.served.push(f);
        this.tray.splice(i, 1);
        served++;
      }
    }
    if (!served) {
      audio.play('nope');
      if (c.bubble) this.tweens.add({ targets: c.bubble, x: c.bubble.x + 12, duration: 50, yoyo: true, repeat: 3 });
      return;
    }
    audio.play('serve');
    buzz('medium');
    this.refreshTray();
    if (c.order.length === 0) this.startEating(c);
    else this.makeBubble(c);
    this.tutorial?.onServe();
  }

  onStationTap(s) {
    if (s.cat) {
      s.cat.taps++;
      audio.play('pop');
      buzz('light');
      this.tweens.add({ targets: s.cat.sprite, angle: { from: -10, to: 10 }, duration: 70, yoyo: true, repeat: 1 });
      if (s.cat.taps >= 3) this.wakeCat(s);
      return;
    }
    if (s.cooking) return;
    const cooking = this.stations.filter((x) => x.cooking).length;
    if (this.tray.length + cooking >= this.run.tray) {
      audio.play('nope');
      floatText(this, W / 2, TRAY_Y - 80, 'Tray full!', C.red, 44);
      this.tweens.add({ targets: this.trayGfx, alpha: 0.4, duration: 80, yoyo: true, repeat: 2 });
      return;
    }
    s.cooking = { t: 0, dur: this.prepTime(s.food) };
    audio.play('cook');
    buzz('light');
    this.tweens.add({ targets: [s.img, s.icon], scaleY: '*=0.92', duration: 70, yoyo: true });
  }

  discardTrayItem(i) {
    const img = this.trayItems[i];
    if (!img) return;
    this.tray.splice(i, 1);
    audio.play('pop');
    const ghost = this.add.image(img.x, img.y, img.texture.key).setScale(img.scale).setDepth(1700);
    this.tweens.add({ targets: ghost, alpha: 0, scale: 0, angle: 90, duration: 250, onComplete: () => ghost.destroy() });
    this.refreshTray();
  }

  // ---------------------------------------------------------------- cats
  catNap(def, s) {
    this.discover(def);
    const sprite = fit(this.add.image(s.x, s.y - 34, `pet_${def.id}`), 190, 150).setDepth(1650);
    const zzz = text(this, s.x + 70, s.y - 110, 'z z z', 34, C.cream).setDepth(1651);
    this.tweens.add({ targets: zzz, y: zzz.y - 16, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 });
    s.cat = { def, sprite, zzz, taps: 0, life: 25 };
    audio.play('pop');
  }

  removeCat(s) {
    s.cat.sprite.destroy();
    s.cat.zzz.destroy();
    s.cat = null;
  }

  wakeCat(s) {
    const { def } = s.cat;
    this.removeCat(s);
    const free = this.freeTables();
    if (free.length && !this.closing) this.seat(def, rand(free), { x: s.x, y: s.y - 30 });
    else floatText(this, s.x, s.y - 100, 'Mew!', C.cream, 44);
  }

  // ---------------------------------------------------------------- eating & paying
  startEating(c) {
    c.state = 'eating';
    c.payFrac = Phaser.Math.Clamp(c.patience / c.maxP, 0, 1);
    if (c.def.quirk === 'dash' && c.payFrac < 0.5) c.dash = true;
    c.bubble?.destroy();
    c.bubble = null;
    c.ring = null;
    c.eatLeft = BASE_EAT * c.def.eat * (has('staff', 'tailoring') ? 0.7 : 1);
    c.eatTween = this.tweens.add({ targets: c.sprite, angle: { from: -4, to: 4 }, duration: 260, yoyo: true, repeat: -1 });
    floatText(this, c.table.x, c.table.y - 200, 'Yum!', C.cream, 40);
  }

  finishEating(c) {
    const { table } = c;
    if (c.dash) {
      this.stats.dashed++;
      this.changeRep(-0.1);
      audio.play('angry');
      floatText(this, table.x, table.y - 220, 'Dine & dash!', C.red, 46);
      this.leave(c);
      return;
    }
    const base = c.served.reduce((s, f) => s + FOODS[f].price, 0);
    const pay = Math.round(base * c.def.tip * (c.def.quirk === 'dragon' ? 3 : 1) * this.coinMult);
    const tip = Math.round(base * 0.5 * c.payFrac * c.def.tip);
    this.stats.served++;
    this.stats.tips += tip;
    this.changeRep(c.payFrac > 0.6 ? 0.08 : 0.04);
    this.addCoins(pay + tip, table.x, table.y - 120);
    if (tip > 0) floatText(this, table.x, table.y - 280, `+${pay + tip}  (tip ${tip})`, C.gold, 42);
    else floatText(this, table.x, table.y - 280, `+${pay}`, C.gold, 46);
    if (c.def.quirk === 'egg' && Math.random() < 0.5) this.spawnEgg(table);
    this.leave(c);
  }

  addCoins(n, x, y) {
    this.run.coins += n;
    this.stats.earned += n;
    audio.play('coin');
    const coin = fit(this.add.image(x, y, 'icon_gold'), 80, 80).setDepth(6500);
    this.tweens.add({
      targets: coin, x: 62, y: 75, scale: coin.scale * 0.6, duration: 650, ease: 'Cubic.easeIn',
      onComplete: () => {
        coin.destroy();
        this.tweens.add({ targets: this.coinIcon, scale: '*=1.2', duration: 80, yoyo: true });
      },
    });
  }

  spawnEgg(table) {
    const egg = this.add.image(table.x + 100, table.y + 40, 'egg').setDepth(4500).setInteractive();
    this.tweens.add({ targets: egg, y: egg.y - 12, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    egg.on('pointerdown', () => {
      if (!egg.active) return;
      this.stats.eggs++;
      this.addCoins(Math.round(12 * this.coinMult), egg.x, egg.y);
      floatText(this, egg.x, egg.y - 60, 'Egg!', C.cream, 40);
      buzz('light');
      egg.destroy();
    });
    this.time.delayedCall(8000, () => {
      if (egg.active) this.tweens.add({ targets: egg, alpha: 0, duration: 300, onComplete: () => egg.destroy() });
    });
  }

  angryLeave(c) {
    this.stats.angry++;
    this.changeRep(-0.25);
    audio.play('angry');
    buzz('medium');
    floatText(this, c.table.x, c.table.y - 220, 'Hmph!', C.red, 50);
    if (c.def.quirk === 'devil' && this.run.coins > 0) {
      const s = Math.min(25, this.run.coins);
      this.run.coins -= s;
      this.stats.stolen += s;
      floatText(this, c.table.x, c.table.y - 300, `Imp stole ${s} coins!`, C.red, 42);
    }
    this.leave(c);
  }

  burnTable(c) {
    c.burned = true;
    this.stats.burnt++;
    audio.play('fire');
    buzz('heavy');
    const t = c.table;
    this.cameras.main.shake(200, 0.006);
    if (has('staff', 'carpentry')) {
      floatText(this, t.x, t.y - 300, 'Carpenter saved the table!', C.cream, 38);
    } else {
      t.burnt = 10;
      t.fire.setVisible(true).setAlpha(1);
      t.fireTween = this.tweens.add({ targets: t.fire, scale: '*=1.1', duration: 200, yoyo: true, repeat: -1 });
    }
    this.angryLeave(c);
  }

  leave(c) {
    c.state = 'leaving';
    c.table.pet = null;
    c.bubble?.destroy();
    c.bubble = null;
    c.ring = null;
    c.eatTween?.stop();
    Phaser.Utils.Array.Remove(this.customers, c);
    c.sprite.setAngle(0);
    this.tweens.add({
      targets: c.sprite, x: DOOR.x, y: DOOR.y, alpha: 0, scale: c.baseScale * 0.5, duration: 650, ease: 'Sine.easeIn',
      onComplete: () => c.sprite.destroy(),
    });
  }

  // ---------------------------------------------------------------- loop
  update(_, deltaMs) {
    if (this.ended) return;
    const dt = Math.min(deltaMs / 1000, 0.1);
    const frozen = this.tutorial?.freezes;

    for (const s of this.stations) {
      if (s.cooking) {
        s.cooking.t += dt;
        const f = Math.min(1, s.cooking.t / s.cooking.dur);
        s.bar.clear();
        s.bar.fillStyle(0x3b2416, 0.6).fillRoundedRect(s.x - 80, s.y - STATION_H / 2 + 14, 160, 26, 10);
        s.bar.fillStyle(0x6cbf4f).fillRoundedRect(s.x - 78, s.y - STATION_H / 2 + 16, 156 * f, 22, 9);
        if (f >= 1) {
          s.cooking = null;
          s.bar.clear();
          this.tray.push(s.food);
          this.refreshTray();
          audio.play('ready');
          this.tutorial?.onTray();
        }
      }
      if (s.cat && !frozen) {
        s.cat.life -= dt;
        if (s.cat.life <= 0 || this.closing) this.removeCat(s);
      }
    }

    if (!frozen) {
      this.timeLeft -= dt;
      if (!this.closing && this.timeLeft <= 0) {
        this.closing = true;
        audio.play('bell');
        this.banner('Closing time! Finish serving.', 'ui_hourglass');
      }
      if (!this.closing) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) this.spawnTimer = this.trySpawn() ? this.spawnInterval() : 1;
      }
      for (const t of this.tables) {
        if (t.burnt > 0) {
          t.burnt -= dt;
          if (t.burnt <= 0) {
            t.fireTween?.stop();
            this.tweens.add({ targets: t.fire, alpha: 0, duration: 300, onComplete: () => t.fire.setVisible(false) });
          }
        }
      }
    }

    const stinkers = this.customers.filter((c) => (c.def.quirk === 'stink' || c.def.quirk === 'spooky') && c.state !== 'walking');
    for (const c of [...this.customers]) {
      if (c.state === 'waiting' && !frozen) {
        const near = stinkers.some((s) => s !== c && Phaser.Math.Distance.Between(s.table.x, s.table.y, c.table.x, c.table.y) < 420);
        c.patience -= dt * (near ? 1.5 : 1);
        const f = c.patience / c.maxP;
        if (c.def.quirk === 'parrot' && !c.parrotDone && f < 0.6 && c.order.length) {
          c.parrotDone = true;
          const k = Math.floor(Math.random() * c.order.length);
          const others = this.run.menu.filter((m) => m !== c.order[k]);
          if (others.length) {
            c.order[k] = rand(others);
            this.makeBubble(c);
            floatText(this, c.table.x, c.table.y - 300, 'Squawk! New order!', C.cream, 38);
          }
        }
        if (c.def.quirk === 'dragon' && !c.burned && f < 0.25) this.burnTable(c);
        else if (c.patience <= 0) this.angryLeave(c);
        else this.drawRing(c);
      } else if (c.state === 'eating') {
        c.eatLeft -= dt;
        if (c.eatLeft <= 0) this.finishEating(c);
      }
    }

    this.updateHUD(dt);

    if (this.closing && this.customers.length === 0 && !this.ending) {
      this.ending = true;
      this.time.delayedCall(900, () => this.endDay());
    }
  }

  endDay() {
    this.ended = true;
    this.run.totalServed += this.stats.served;
    this.run.totalEarned += this.stats.earned;
    if (this.tutorial) this.meta.tutorialDone = true;
    saveMeta();
    this.cameras.main.fadeOut(400);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Report', { stats: this.stats }));
  }

  // ---------------------------------------------------------------- pause
  requestPause() {
    if (this.ended || this.scene.isPaused()) return;
    this.scene.pause();
    this.scene.launch('Pause');
    audio.stopMusic();
  }

  onBack() {
    this.requestPause();
  }
}

// Guided first day: freezes the clock until the player has served once.
class Tutorial {
  constructor(scene) {
    this.s = scene;
    this.freezes = true;
    this.step = -1;
    this.layer = scene.add.container(0, 0).setDepth(9000);
    scene.seat(PET_BY_ID.frog, scene.tables[0], DOOR, ['fish']);
    scene.time.delayedCall(1000, () => this.show(0));
  }

  show(step) {
    if (step === 1 && this.s.tray.includes('fish')) step = 2; // already cooked it
    this.step = step;
    this.layer.removeAll(true);
    const s = this.s;
    const msgs = [
      'Welcome to your café!\nRibbit just sat down. The bubble shows what Ribbit wants.',
      'Tap the Fish station\nto cook it.',
      'Fish is on your tray.\nNow tap Ribbit to serve it!',
      'Serve fast for bigger tips.\nIf the ring runs out, they leave angry.\nThe café closes when the timer ends.',
    ];
    const hasBtn = step === 0 || step === 3;
    const h = hasBtn ? 340 : 220;
    this.layer.add(panel(s, W / 2, 1010, 940, h, 0x2e1c12, { border: C.goldHex, alpha: 0.95 }));
    this.layer.add(text(s, W / 2, hasBtn ? 950 : 1010, msgs[step], 42, C.cream, { wrap: 860 }));
    if (hasBtn) {
      this.layer.add(button(s, W / 2, 1110, 360, 120, step === 0 ? 'Got it' : "Let's open!", () => (step === 0 ? this.show(1) : this.finish())));
    }
    if (step === 1) this.arrow(s.stations[0].x, s.stations[0].y - 170);
    if (step === 2) this.arrow(s.tables[0].x + 30, s.tables[0].y - 330);
  }

  arrow(x, y) {
    const g = this.s.add.graphics({ x, y });
    g.fillStyle(0x000000, 0.3).fillTriangle(-42, 6, 42, 6, 0, 66);
    g.fillStyle(C.goldHex).fillTriangle(-40, 0, 40, 0, 0, 60).fillRect(-16, -70, 32, 72);
    g.lineStyle(5, C.darkHex).strokeTriangle(-40, 0, 40, 0, 0, 60);
    this.layer.add(g);
    this.s.tweens.add({ targets: g, y: y + 24, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  onTray() {
    if (this.step === 1 && this.s.tray.includes('fish')) this.show(2);
  }

  onServe() {
    if (this.step === 2) this.show(3);
  }

  finish() {
    this.freezes = false;
    this.layer.destroy();
    this.s.tutorial = null;
    this.s.meta.tutorialDone = true;
    saveMeta();
  }
}
