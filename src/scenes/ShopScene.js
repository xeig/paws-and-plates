// Between days: buy upgrades, menu items, staff and decorations.
import Phaser from 'phaser';
import { W, H, C, DAYS_PER_WEEK } from '../config.js';
import { FOODS, FOOD_ORDER } from '../data/foods.js';
import { PETS } from '../data/pets.js';
import { UPGRADES, STAFF, DECOR, rentForWeek } from '../data/shop.js';
import { state, saveRun } from '../systems/state.js';
import { audio } from '../systems/audio.js';
import { buzz } from '../systems/haptics.js';
import { text, ink, panel, button, fit, floatText, shrinkToFit } from '../ui.js';
import { t } from '../i18n.js';

const TABS = ['Upgrades', 'Menu', 'Staff', 'Decor'];
const ROW_H = 146;

export default class ShopScene extends Phaser.Scene {
  constructor() {
    super('Shop');
  }

  init(data) {
    this.tab = data?.tab || this.tab || 'Upgrades';
  }

  create() {
    this.run = state.run;
    this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, 0x1e120b, 0.6).setOrigin(0);

    const g = this.add.graphics();
    g.fillStyle(0x2e1c12).fillRect(0, 0, W, 230);
    text(this, 40, 70, 'Shop', 72, C.cream, { ox: 0 });
    fit(this.add.image(700, 70, 'icon_gold'), 80, 80);
    this.coinText = text(this, 750, 70, '', 60, C.gold, { ox: 0 });
    const week = Math.ceil(this.run.day / DAYS_PER_WEEK);
    const rentDay = week * DAYS_PER_WEEK;
    text(this, 40, 170, t('Next: Day {day}  ·  Rent {rent} due after day {due}', { day: this.run.day, rent: rentForWeek(week), due: rentDay }), 38, C.cream, { ox: 0, bold: false });

    this.tabBtns = TABS.map((t, i) => button(this, 140 + i * 267, 320, 250, 110, t, () => this.showTab(t), { size: 38 }));
    this.list = this.add.container(0, 0);

    button(this, 190, 1810, 300, 140, 'Album', () => this.scene.start('Album', { from: 'Shop' }), { color: C.blueHex, icon: 'ui_book_icon', size: 40 });
    button(this, 700, 1810, 620, 150, 'Open café', () => this.openCafe(), { size: 58, icon: 'icon_cafe' });

    this.showTab(this.tab);
    this.cameras.main.fadeIn(250);
  }

  showTab(tab) {
    this.tab = tab;
    this.tabBtns.forEach((b, i) => b.setEnabled(true).setAlpha(TABS[i] === tab ? 1 : 0.55));
    this.coinText.setText(`${this.run.coins}`);
    this.list.removeAll(true);
    this.rows(tab).forEach((row, i) => this.drawRow(row, 470 + i * ROW_H));
  }

  rows(tab) {
    const r = this.run;
    if (tab === 'Upgrades') {
      return Object.entries(UPGRADES).map(([key, u]) => {
        const level = r[key];
        const idx = level - u.base;
        const max = key === 'tables' ? u.max : u.base + u.costs.length;
        const shown = key === 'oven' ? t('Level {n}/{max}', { n: level, max }) : `${level}/${max}`;
        return {
          icon: `icon_${u.icon}`, name: u.name, desc: `${t(u.desc)} (${shown})`,
          cost: level >= max ? null : u.costs[idx], status: level >= max ? 'Max' : null,
          buy: () => { r[key]++; },
        };
      });
    }
    if (tab === 'Menu') {
      return FOOD_ORDER.filter((f) => FOODS[f].cost > 0).map((f) => {
        const fans = PETS.filter((p) => p.likes.includes(f)).length;
        const owned = r.menu.includes(f);
        return {
          icon: `food_${f}`, name: FOODS[f].name, desc: t('Sells for {price}. {fans} pets love it.', { price: FOODS[f].price, fans }),
          cost: owned ? null : FOODS[f].cost, status: owned ? 'On menu' : null,
          buy: () => { r.menu.push(f); },
        };
      });
    }
    if (tab === 'Staff') {
      return Object.entries(STAFF).map(([key, s]) => {
        const owned = r.staff.includes(key);
        return {
          icon: `staff_${key}`, name: s.name, desc: s.desc,
          cost: owned ? null : s.cost, status: owned ? 'Hired' : null,
          buy: () => { r.staff.push(key); },
        };
      });
    }
    return Object.entries(DECOR).map(([key, d]) => {
      const owned = r.decor.includes(key);
      return {
        icon: `decor_${key}`, name: d.name, desc: `${t(d.desc)} ${t('+4% patience.')}`,
        cost: owned ? null : d.cost, status: owned ? 'Placed' : null,
        buy: () => { r.decor.push(key); },
      };
    });
  }

  drawRow(row, y) {
    const items = [];
    items.push(panel(this, W / 2, y, 1020, ROW_H - 14, 0xf6e7c8, { r: 24, borderWidth: 4 }));
    items.push(fit(this.add.image(100, y, row.icon), 112, 112));
    const name = ink(this, 180, y - 34, row.name, 42, { ox: 0 });
    const desc = ink(this, 180, y + 6, row.desc, 33, { ox: 0, oy: 0, bold: false, wrap: 560, align: 'left', lineSpacing: 0 });
    if (desc.height > 50) { // two lines: lift the text and fit it in the row
      name.y = y - 44;
      desc.y = y - 20;
      shrinkToFit(desc, 78);
    }
    items.push(name, desc);
    if (row.status) {
      items.push(ink(this, 905, y, row.status, 36, { color: '#3f7f32' }));
    } else {
      const afford = this.run.coins >= row.cost;
      const b = button(this, 905, y, 220, 104, `${row.cost}`, () => this.buy(row, b), { icon: 'icon_gold', size: 40 });
      b.setEnabled(afford);
      items.push(b);
    }
    this.list.add(items);
  }

  buy(row, btn) {
    if (this.run.coins < row.cost) return;
    this.run.coins -= row.cost;
    row.buy();
    saveRun();
    audio.play('buy');
    buzz('medium');
    floatText(this, btn.x, btn.y - 40, `-${row.cost}`, C.gold, 44);
    this.showTab(this.tab);
  }

  openCafe() {
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Cafe'));
  }

  onBack() {
    this.scene.start('Menu');
  }
}
