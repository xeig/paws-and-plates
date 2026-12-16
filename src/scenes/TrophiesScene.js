// Trophy list: every trophy with its progress, grouped in tabs.
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { TROPHIES, TROPHY_TABS } from '../data/achievements.js';
import { trophyProgress } from '../sim/achievements.js';
import { state } from '../systems/state.js';
import { text, ink, panel, button, fit } from '../ui.js';

const ROW_H = 150;

export default class TrophiesScene extends Phaser.Scene {
  constructor() {
    super('Trophies');
  }

  create() {
    this.meta = state.meta;
    this.tab = this.tab || TROPHY_TABS[0];
    this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, 0x1e120b, 0.6).setOrigin(0);
    this.add.graphics().fillStyle(0x2e1c12).fillRect(0, 0, W, 230);
    text(this, 40, 70, 'Trophies', 72, C.cream, { ox: 0 });
    const got = TROPHIES.filter((t) => this.meta.trophies?.[t.id]).length;
    fit(this.add.image(760, 70, 'trophy'), 80, 80);
    text(this, 810, 70, `${got}/${TROPHIES.length}`, 56, C.gold, { ox: 0 });
    text(this, 40, 170, 'Each trophy pays pawprints once. Progress counts every café.', 34, C.cream, { ox: 0, bold: false });
    this.tabBtns = TROPHY_TABS.map((t, i) => button(this, 190 + i * 350, 320, 320, 110, t, () => this.showTab(t), { size: 42 }));
    this.list = this.add.container(0, 0);
    button(this, W / 2, 1810, 520, 140, 'Back', () => this.scene.start('Menu'), { color: C.redHex });
    this.showTab(this.tab);
    this.cameras.main.fadeIn(250);
  }

  showTab(tab) {
    this.tab = tab;
    this.tabBtns.forEach((b, i) => b.setAlpha(TROPHY_TABS[i] === tab ? 1 : 0.55));
    this.list.removeAll(true);
    TROPHIES.filter((t) => t.tab === tab).forEach((t, i) => this.drawRow(t, 470 + i * ROW_H));
  }

  drawRow(t, y) {
    const done = !!this.meta.trophies?.[t.id];
    const items = [panel(this, W / 2, y, 1020, ROW_H - 16, done ? 0xf3e2a6 : 0xf6e7c8, { r: 24, borderWidth: 4, border: done ? C.goldHex : C.darkHex })];
    const icon = fit(this.add.image(96, y, t.icon), 96, 96);
    if (!done) icon.setTint(0x9a8f86).setAlpha(0.75);
    items.push(icon);
    items.push(ink(this, 170, y - 34, t.name, 40, { ox: 0 }));
    items.push(ink(this, 170, y + 14, t.desc, 30, { ox: 0, bold: false }));
    // right side: reward, then a check mark or the progress
    items.push(fit(this.add.image(850, y - 30, 'paw'), 48, 48));
    items.push(ink(this, 880, y - 30, `+${t.paw}`, 36, { ox: 0, color: done ? '#3f7f32' : C.ink }));
    if (done) items.push(ink(this, 905, y + 28, 'Earned ✔', 32, { color: '#3f7f32' }));
    else {
      const p = trophyProgress(this.meta, t);
      const g = this.add.graphics();
      g.fillStyle(0x3b2416, 0.25).fillRoundedRect(820, y + 14, 170, 24, 10);
      g.fillStyle(C.greenHex).fillRoundedRect(820, y + 14, Math.max(0, 170 * (p / t.target)), 24, 10);
      items.push(g);
      items.push(ink(this, 905, y + 52, `${p.toLocaleString('en-US')}/${t.target.toLocaleString('en-US')}`, 26, { bold: false }));
    }
    this.list.add(items);
  }

  onBack() {
    this.scene.start('Menu');
  }
}
