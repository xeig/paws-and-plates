// Kitchen stations (with cooking bars, queue badges and napping cats) and the
// tray. Taps are forwarded to the simulation; drawing follows its events.
import { W, C, STATION_H, stationPos, TRAY_Y } from '../../config.js';
import { FOODS, DAILY } from '../../data/foods.js';
import { text, fit, MIN_TOUCH } from '../../ui.js';
import { steam, flyDish } from './fx.js';

export default class Kitchen {
  constructor(scene, sim) {
    this.s = scene;
    this.sim = sim;
    this.views = sim.stations.map((st) => this.makeStation(st));
    this.makeTray();
    this.steamT = 0;
  }

  makeStation(st) {
    const s = this.s;
    const [x, y] = stationPos(st.i);
    const v = { st, x, y };
    v.img = s.add.image(x, y, 'station').setDepth(1600).setInteractive();
    v.icon = fit(s.add.image(x, y - 28, `food_${st.food}`), 128, 128).setDepth(1601);
    v.label = text(s, x, y + 66, FOODS[st.food].name, 31, C.ink, { stroke: null }).setDepth(1602);
    v.bar = s.add.graphics().setDepth(1603);
    v.badge = s.add.container(x + 74, y - 86).setDepth(1620).setVisible(false);
    const bg = s.add.graphics();
    bg.fillStyle(C.redHex).fillCircle(0, 0, 30).lineStyle(4, C.darkHex).strokeCircle(0, 0, 30);
    v.badgeText = text(s, 0, 0, '', 32, C.cream, { strokeThickness: 3 });
    v.badge.add([bg, v.badgeText]);
    if (st.food === this.sim.special) {
      const tag = s.add.container(x - 58, y - 92).setDepth(1621);
      const tg = s.add.graphics();
      tg.fillStyle(C.goldHex).fillRoundedRect(-56, -24, 112, 48, 18).lineStyle(4, C.darkHex).strokeRoundedRect(-56, -24, 112, 48, 18);
      tag.add([tg, text(s, 0, 0, `+${Math.round((DAILY.specialMult - 1) * 100)}%`, 30, C.cream, { strokeThickness: 4 })]);
      s.tweens.add({ targets: tag, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    v.img.on('pointerdown', () => s.tapStation(st.i));
    return v;
  }

  view(st) {
    return this.views[st.i];
  }

  press(st) {
    const v = this.view(st);
    this.s.tweens.add({ targets: [v.img, v.icon], scaleY: '*=0.92', duration: 70, yoyo: true });
  }

  refreshBadge(st) {
    const v = this.view(st);
    const n = st.queue;
    v.badge.setVisible(n > 0);
    if (n > 0) {
      v.badgeText.setText(`+${n}`);
      this.s.tweens.add({ targets: v.badge, scale: { from: 1.4, to: 1 }, duration: 160 });
    }
  }

  update(dt) {
    this.steamT -= dt;
    const puff = this.steamT <= 0;
    if (puff) this.steamT = 0.25;
    for (const v of this.views) {
      const ck = v.st.cooking;
      v.bar.clear();
      if (!ck) continue;
      const f = Math.min(1, ck.t / ck.dur);
      v.bar.fillStyle(0x3b2416, 0.6).fillRoundedRect(v.x - 80, v.y - STATION_H / 2 + 14, 160, 26, 10);
      v.bar.fillStyle(0x6cbf4f).fillRoundedRect(v.x - 78, v.y - STATION_H / 2 + 16, 156 * f, 22, 9);
      if (puff) steam(this.s, v.x, v.y - 70);
    }
  }

  // ---------------------------------------------------------------- cats
  catNap(st) {
    const s = this.s;
    const v = this.view(st);
    v.cat = fit(s.add.image(v.x, v.y - 34, `pet_${st.cat.def.id}`), 190, 150).setDepth(1650);
    v.zzz = text(s, v.x + 70, v.y - 110, 'z z z', 34, C.cream).setDepth(1651);
    s.tweens.add({ targets: v.zzz, y: v.zzz.y - 16, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 });
  }

  catPoke(st) {
    const v = this.view(st);
    if (v.cat) this.s.tweens.add({ targets: v.cat, angle: { from: -10, to: 10 }, duration: 70, yoyo: true, repeat: 1 });
  }

  catGone(st) {
    const v = this.view(st);
    v.cat?.destroy();
    v.zzz?.destroy();
    v.cat = v.zzz = null;
  }

  // ---------------------------------------------------------------- tray
  makeTray() {
    const s = this.s;
    const n = this.sim.run.tray;
    const g = s.add.graphics().setDepth(1600);
    const w = 160 + n * 150;
    g.fillStyle(0x2e1c12, 0.6).fillRoundedRect(W / 2 - w / 2, TRAY_Y - 75, w, 150, 30);
    const label = text(s, W / 2 - w / 2 + 75, TRAY_Y, 'Tray', 36).setDepth(1601);
    if (label.width > 120) label.setScale(120 / label.width); // longer translations
    this.slots = [];
    for (let i = 0; i < n; i++) {
      const x = W / 2 - w / 2 + 185 + i * 150;
      g.fillStyle(0xf6e7c8, 0.9).fillRoundedRect(x - 62, TRAY_Y - 62, 124, 124, 22);
      g.lineStyle(4, C.darkHex).strokeRoundedRect(x - 62, TRAY_Y - 62, 124, 124, 22);
      this.slots.push(x);
    }
    this.trayGfx = g;
    this.items = [];
    this.zones = [];
    this.flying = 0;
  }

  trayFull() {
    this.s.tweens.add({ targets: this.trayGfx, alpha: 0.4, duration: 80, yoyo: true, repeat: 2 });
  }

  // A finished dish flies from its station to the tray, then the tray redraws.
  cooked(st) {
    const v = this.view(st);
    const slot = Math.min(this.sim.tray.length - 1, this.slots.length - 1);
    this.flying++;
    flyDish(this.s, `food_${st.food}`, { x: v.x, y: v.y - 28 }, { x: this.slots[slot], y: TRAY_Y }, () => {
      this.flying--;
      this.refreshTray();
    });
  }

  refreshTray() {
    const s = this.s;
    this.items.forEach((i) => i.destroy());
    this.zones.forEach((z) => z.destroy());
    // while a dish is in the air, its slot stays empty until it lands
    const shown = this.sim.tray.slice(0, this.sim.tray.length - this.flying);
    this.items = shown.map((food, i) => fit(s.add.image(this.slots[i], TRAY_Y, `food_${food}`), 104, 104).setDepth(1610));
    // tap areas are bigger than the icons (48dp)
    this.zones = shown.map((_, i) => {
      const z = s.add.zone(this.slots[i], TRAY_Y, 146, MIN_TOUCH).setInteractive().setDepth(1611);
      z.on('pointerdown', () => s.tapTray(i));
      return z;
    });
  }

  discard(k, food) {
    const s = this.s;
    const x = this.slots[k];
    const ghost = fit(s.add.image(x, TRAY_Y, `food_${food}`), 104, 104).setDepth(1700);
    s.tweens.add({ targets: ghost, alpha: 0, scale: 0, angle: 90, duration: 250, onComplete: () => ghost.destroy() });
  }

  slotPos(k) {
    return { x: this.slots[Math.min(k, this.slots.length - 1)], y: TRAY_Y };
  }
}
