// Tables and guests: pet sprites, order bubbles with patience rings, eggs,
// burnt tables, and every reaction (happy hop + hearts, angry steam…).
import Phaser from 'phaser';
import { C, DOOR, PET_H } from '../../config.js';
import { text, fit, floatText } from '../../ui.js';
import { hearts, puffs, sparkles } from './fx.js';
import { t } from '../../i18n.js';

const BUBBLE_ICON = 74;

export default class Guests {
  constructor(scene, sim) {
    this.s = scene;
    this.sim = sim;
    this.views = new Map(); // customer id -> view
    this.eggViews = new Map();
    this.tableViews = sim.tables.map((t) => this.makeTable(t));
  }

  makeTable(t) {
    const s = this.s;
    const v = { t };
    v.img = s.add.image(t.x, t.y + 30, 'table').setDepth(t.y + 10);
    v.fire = fit(s.add.image(t.x, t.y + 10, 'icon_fire'), 150, 150).setDepth(t.y + 20).setVisible(false);
    v.zone = s.add.zone(t.x, t.y - 60, 300, 290).setInteractive().setDepth(t.y + 30);
    v.zone.on('pointerdown', () => s.tapTable(t.i));
    return v;
  }

  // ---------------------------------------------------------------- arrive / leave
  seat(c) {
    const s = this.s;
    const v = { c };
    const from = c.from ? { x: s.kitchen.view(c.from).x, y: s.kitchen.view(c.from).y - 30 } : DOOR;
    v.shadow = s.add.image(c.table.x, c.table.y + 36, 'shadow').setDepth(c.table.y - 1).setScale(0.8 * c.def.size, 0.6).setAlpha(0);
    const img = s.add.image(from.x, from.y, `pet_${c.def.id}`).setOrigin(0.5, 1).setDepth(c.table.y);
    fit(img, PET_H * 1.25 * c.def.size, PET_H * c.def.size);
    v.baseScale = img.scale;
    img.setScale(v.baseScale * 0.55).setAlpha(0);
    v.sprite = img;
    s.tweens.add({ targets: img, x: c.table.x, y: c.table.y + 32, alpha: 1, scale: v.baseScale, duration: 700, ease: 'Sine.easeInOut' });
    s.tweens.add({ targets: v.shadow, alpha: 1, delay: 400, duration: 300 });
    s.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 140, yoyo: true, repeat: 2 });
    this.views.set(c.id, v);
  }

  arrive(c) {
    const v = this.views.get(c.id);
    if (!v) return;
    v.sprite.setAngle(0).setPosition(c.table.x, c.table.y + 32).setScale(v.baseScale);
    this.s.tweens.add({ targets: v.sprite, scaleY: v.baseScale * 0.88, scaleX: v.baseScale * 1.08, duration: 110, yoyo: true });
    // gentle idle bob while waiting
    v.idle = this.s.tweens.add({ targets: v.sprite, scaleY: v.baseScale * 0.97, duration: 900 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.makeBubble(c);
  }

  leave(c, mood) {
    const s = this.s;
    const v = this.views.get(c.id);
    if (!v) return;
    this.views.delete(c.id);
    v.bubble?.destroy();
    v.eat?.stop();
    v.idle?.stop();
    v.sprite.setAngle(0);
    if (mood === 'angry') v.sprite.setTint(0xff9a8a);
    s.tweens.add({ targets: v.shadow, alpha: 0, duration: 200, onComplete: () => v.shadow.destroy() });
    s.tweens.add({
      targets: v.sprite, x: DOOR.x, y: DOOR.y, alpha: 0, scale: v.baseScale * 0.5, duration: 650, ease: 'Sine.easeIn',
      delay: mood === 'angry' ? 250 : 180, onComplete: () => v.sprite.destroy(),
    });
  }

  // ---------------------------------------------------------------- bubble
  makeBubble(c) {
    const s = this.s;
    const v = this.views.get(c.id);
    if (!v) return;
    v.bubble?.destroy();
    const n = c.order.length;
    const w = 100 + n * 84;
    const b = s.add.container(c.table.x, c.table.y - 205).setDepth(4000);
    const g = s.add.graphics();
    g.fillStyle(0x000000, 0.2).fillRoundedRect(-w / 2 + 4, -50 + 6, w, 100, 30);
    g.fillStyle(0xffffff).fillRoundedRect(-w / 2, -50, w, 100, 30);
    g.fillTriangle(-16, 48, 16, 48, 0, 72);
    g.lineStyle(4, C.darkHex).strokeRoundedRect(-w / 2, -50, w, 100, 30);
    b.add(g);
    v.ringX = -w / 2 + 48;
    v.ring = s.add.graphics();
    b.add(v.ring);
    c.order.forEach((f, i) => {
      const key = f === 'any' ? 'ui_question' : `food_${f}`;
      b.add(fit(s.add.image(-w / 2 + 130 + i * 84, 0, key), BUBBLE_ICON, BUBBLE_ICON));
    });
    v.bubble = b;
    b.setScale(0.2);
    s.tweens.add({ targets: b, scale: 1, duration: 220, ease: 'Back.easeOut' });
    this.drawRing(c);
  }

  drawRing(c) {
    const v = this.views.get(c.id);
    if (!v?.ring) return;
    const f = Phaser.Math.Clamp(c.patience / c.maxP, 0, 1);
    const color = f > 0.6 ? 0x5fbf4f : f > 0.3 ? 0xf0b62e : 0xe0553f;
    v.ring.clear();
    v.ring.lineStyle(11, 0xe4d8c6).strokeCircle(v.ringX, 0, 28);
    v.ring.lineStyle(11, color);
    v.ring.beginPath();
    v.ring.arc(v.ringX, 0, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f, false);
    v.ring.strokePath();
    // nervous wobble when nearly out of patience
    if (f < 0.25 && !v.nervous) {
      v.nervous = this.s.tweens.add({ targets: v.bubble, angle: { from: -3, to: 3 }, duration: 90, yoyo: true, repeat: -1 });
    }
  }

  update() {
    for (const c of this.sim.customers) if (c.state === 'waiting') this.drawRing(c);
  }

  // ---------------------------------------------------------------- reactions
  nope(c) {
    const v = this.views.get(c.id);
    if (v?.bubble) this.s.tweens.add({ targets: v.bubble, x: v.bubble.x + 12, duration: 50, yoyo: true, repeat: 3 });
  }

  served(c) {
    const v = this.views.get(c.id);
    if (!v) return;
    this.s.tweens.add({ targets: v.sprite, y: v.sprite.y - 26, duration: 120, yoyo: true, ease: 'Quad.easeOut' });
  }

  startEating(c) {
    const s = this.s;
    const v = this.views.get(c.id);
    if (!v) return;
    v.bubble?.destroy();
    v.bubble = null;
    v.ring = null;
    v.nervous?.stop();
    v.idle?.stop();
    v.sprite.setScale(v.baseScale);
    v.eat = s.tweens.add({ targets: v.sprite, angle: { from: -4, to: 4 }, duration: 260, yoyo: true, repeat: -1 });
    hearts(s, c.table.x, c.table.y - 150, c.payFrac > 0.6 ? 4 : 2);
    floatText(s, c.table.x, c.table.y - 200, c.payFrac > 0.6 ? 'Yum!' : 'Finally…', C.cream, 40);
  }

  paid(c, pay, tip) {
    const s = this.s;
    const { x, y } = c.table;
    const label = tip > 0 ? t('+{n}  (tip {tip})', { n: pay + tip, tip }) : `+${pay}`;
    floatText(s, x, y - 280, label, C.gold, tip > 0 ? 42 : 46);
    sparkles(s, x, y - 140, 6);
    // happy little jump before leaving
    const v = this.views.get(c.id);
    if (v) s.tweens.add({ targets: v.sprite, y: v.sprite.y - 40, duration: 150, yoyo: true, ease: 'Quad.easeOut' });
  }

  angry(c, stolen) {
    const s = this.s;
    const v = this.views.get(c.id);
    floatText(s, c.table.x, c.table.y - 220, 'Hmph!', C.red, 50);
    puffs(s, c.table.x, c.table.y - 170, 6, 0xd9d0c7);
    if (v) s.tweens.add({ targets: v.sprite, x: v.sprite.x + 10, duration: 45, yoyo: true, repeat: 4 });
    if (stolen) floatText(s, c.table.x, c.table.y - 300, t('Imp stole {n} coins!', { n: stolen }), C.red, 42);
  }

  dash(c) {
    floatText(this.s, c.table.x, c.table.y - 220, 'Dine & dash!', C.red, 46);
    puffs(this.s, c.table.x, c.table.y, 5, 0xd9c7a8);
  }

  burn(c, saved) {
    const s = this.s;
    const tv = this.tableViews[c.table.i];
    s.cameras.main.shake(200, 0.006);
    puffs(s, c.table.x, c.table.y - 60, 8, 0x6b5a50);
    if (saved) {
      floatText(s, c.table.x, c.table.y - 300, 'Carpenter saved the table!', C.cream, 38);
      return;
    }
    tv.fire.setVisible(true).setAlpha(1);
    tv.fireTween = s.tweens.add({ targets: tv.fire, scale: '*=1.1', duration: 200, yoyo: true, repeat: -1 });
    tv.img.setTint(0x6b5a50);
  }

  tableFixed(t) {
    const tv = this.tableViews[t.i];
    tv.fireTween?.stop();
    tv.img.clearTint();
    this.s.tweens.add({ targets: tv.fire, alpha: 0, duration: 300, onComplete: () => tv.fire.setVisible(false) });
  }

  onion(c, victims) {
    floatText(this.s, c.table.x, c.table.y - 300, 'Everyone is crying!', '#b8e0ff', 44);
    for (const o of victims) floatText(this.s, o.table.x, o.table.y - 160, 'sniff…', '#b8e0ff', 38);
  }

  parrot(c) {
    floatText(this.s, c.table.x, c.table.y - 300, 'Squawk! New order!', C.cream, 38);
  }

  // ---------------------------------------------------------------- eggs
  egg(e) {
    const s = this.s;
    const img = s.add.image(e.table.x + 100, e.table.y + 40, 'egg').setDepth(4500).setInteractive();
    s.tweens.add({ targets: img, y: img.y - 12, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    img.on('pointerdown', () => s.tapEgg(e.id));
    this.eggViews.set(e.id, img);
  }

  eggTaken(e) {
    const img = this.eggViews.get(e.id);
    if (!img) return;
    this.eggViews.delete(e.id);
    floatText(this.s, img.x, img.y - 60, 'Egg!', C.cream, 40);
    sparkles(this.s, img.x, img.y, 6);
    img.destroy();
  }

  eggGone(e) {
    const img = this.eggViews.get(e.id);
    if (!img) return;
    this.eggViews.delete(e.id);
    this.s.tweens.add({ targets: img, alpha: 0, duration: 300, onComplete: () => img.destroy() });
  }

  coinFrom(c) {
    return { x: c.table.x, y: c.table.y - 120 };
  }
}

