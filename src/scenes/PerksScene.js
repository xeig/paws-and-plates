// Spend pawprints on permanent perks and café colour themes.
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { PERKS, PERK_ORDER, THEMES, THEME_ORDER, PAW } from '../data/perks.js';
import { state, saveMeta } from '../systems/state.js';
import { audio } from '../systems/audio.js';
import { buzz } from '../systems/haptics.js';
import { makeRoomTextures } from '../art.js';
import { text, ink, panel, button, fit, floatText, shrinkToFit } from '../ui.js';
import { openSupporter } from '../supporterUI.js';
import { store } from '../systems/monetise.js';
import { t } from '../i18n.js';

const TABS = ['Perks', 'Themes'];
const ROW_H = 170;

export default class PerksScene extends Phaser.Scene {
  constructor() {
    super('Perks');
  }

  create() {
    this.meta = state.meta;
    this.tab = this.tab || 'Perks';
    this.bg = this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, 0x1e120b, 0.6).setOrigin(0);
    const g = this.add.graphics();
    g.fillStyle(0x2e1c12).fillRect(0, 0, W, 230);
    text(this, 40, 70, 'Perks', 72, C.cream, { ox: 0 });
    fit(this.add.image(700, 70, 'paw'), 80, 80);
    this.pawText = text(this, 750, 70, '', 60, C.gold, { ox: 0 });
    text(this, 40, 170, t('Earn pawprints: {day} per day, {rent} per rent paid, {win} for a win.', { day: PAW.perDay, rent: PAW.perRent, win: PAW.win }), 34, C.cream, { ox: 0, bold: false });
    this.tabBtns = TABS.map((t, i) => button(this, 280 + i * 520, 320, 480, 110, t, () => this.showTab(t), { size: 42 }));
    this.list = this.add.container(0, 0);
    button(this, W / 2, 1800, 520, 140, 'Back', () => this.scene.start('Menu'), { color: C.redHex });
    this.showTab(this.tab);
    this.cameras.main.fadeIn(250);
  }

  showTab(tab) {
    this.tab = tab;
    this.tabBtns.forEach((b, i) => b.setEnabled(true).setAlpha(TABS[i] === tab ? 1 : 0.55));
    this.pawText.setText(`${this.meta.pawprints}`);
    this.list.removeAll(true);
    this.rows(tab).forEach((row, i) => this.drawRow(row, 480 + i * ROW_H));
  }

  rows(tab) {
    const m = this.meta;
    if (tab === 'Perks') {
      return PERK_ORDER.map((id) => {
        const p = PERKS[id];
        const lvl = m.perks[id] || 0;
        const max = p.costs.length;
        return {
          icon: 'paw', name: max > 1 ? `${t(p.name)} (${lvl}/${max})` : p.name, desc: p.desc,
          cost: lvl >= max ? null : p.costs[lvl], status: lvl >= max ? (max > 1 ? 'Max' : 'Owned') : null,
          buy: () => { m.perks[id] = lvl + 1; },
        };
      });
    }
    return THEME_ORDER.map((id) => {
      const t = THEMES[id];
      const owned = m.themes.includes(id);
      const active = m.theme === id;
      if (t.supporter && !owned) {
        if (!store.available()) return { swatch: t, name: t.name, desc: 'Comes with the Supporter Pack.', status: 'Soon' };
        return { swatch: t, name: t.name, desc: 'Comes with the Supporter Pack.', get: () => openSupporter(this, () => this.scene.restart()) };
      }
      return {
        swatch: t, name: t.name, desc: active ? 'Your café looks like this now.' : owned ? 'Tap Use to switch.' : 'A new look for your café.',
        cost: owned ? null : t.cost, status: active ? 'In use' : null,
        use: owned && !active ? () => this.useTheme(id) : null,
        buy: () => { m.themes.push(id); this.useTheme(id, true); },
      };
    });
  }

  drawRow(row, y) {
    const items = [panel(this, W / 2, y, 1020, ROW_H - 18, 0xf6e7c8, { r: 24, borderWidth: 4 })];
    if (row.swatch) {
      const g = this.add.graphics();
      g.fillStyle(row.swatch.wall).fillRoundedRect(40, y - 56, 112, 56, { tl: 14, tr: 14, bl: 0, br: 0 });
      g.fillStyle(row.swatch.floor[0]).fillRoundedRect(40, y, 112, 56, { tl: 0, tr: 0, bl: 14, br: 14 });
      g.lineStyle(4, C.darkHex).strokeRoundedRect(40, y - 56, 112, 112, 14);
      items.push(g);
    } else items.push(fit(this.add.image(96, y, row.icon), 100, 100));
    items.push(ink(this, 180, y - 38, row.name, 42, { ox: 0 }));
    items.push(shrinkToFit(ink(this, 180, y + 2, row.desc, 33, { ox: 0, oy: 0, bold: false, wrap: 560, align: 'left', lineSpacing: 0 }), 70));
    if (row.status) items.push(ink(this, 905, y, row.status, 36, { color: '#3f7f32' }));
    else if (row.use) items.push(button(this, 905, y, 220, 104, 'Use', row.use, { size: 40, color: C.blueHex }));
    else if (row.get) items.push(button(this, 905, y, 220, 104, 'See', row.get, { size: 40, color: C.goldHex, icon: 'heart' }));
    else {
      const b = button(this, 905, y, 220, 104, `${row.cost}`, () => this.buy(row, b), { icon: 'paw', size: 40 });
      b.setEnabled(this.meta.pawprints >= row.cost);
      items.push(b);
    }
    this.list.add(items);
  }

  buy(row, btn) {
    if (this.meta.pawprints < row.cost) return;
    this.meta.pawprints -= row.cost;
    row.buy();
    saveMeta();
    audio.play('buy');
    buzz('medium');
    floatText(this, btn.x, btn.y - 40, `-${row.cost}`, C.gold, 44);
    this.showTab(this.tab);
  }

  useTheme(id, quiet = false) {
    this.meta.theme = id;
    saveMeta();
    this.children.removeAll(true); // nothing may still use the old floor texture
    makeRoomTextures(this, id);
    if (!quiet) audio.play('tap');
    this.scene.restart();
  }

  onBack() {
    this.scene.start('Menu');
  }
}
