// Pet Album: every pet as a card, set medals, pet details.
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { PETS, traitText } from '../data/pets.js';
import { FOODS } from '../data/foods.js';
import { SETS, SET_ORDER } from '../data/shop.js';
import { state, setProgress, discoveredCount } from '../systems/state.js';
import { audio } from '../systems/audio.js';
import { text, ink, panel, button, fit } from '../ui.js';
import { t } from '../i18n.js';

const PER_PAGE = 9;
const PAGES = Math.ceil(PETS.length / PER_PAGE);

export default class AlbumScene extends Phaser.Scene {
  constructor() {
    super('Album');
  }

  init(data) {
    this.from = data?.from || 'Menu';
    this.page = 0;
  }

  create() {
    this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, 0x1e120b, 0.55).setOrigin(0);
    const g = this.add.graphics();
    g.fillStyle(0x2e1c12).fillRect(0, 0, W, 380);
    text(this, 40, 70, 'Pet Album', 72, C.cream, { ox: 0 });
    text(this, 1040, 70, `${discoveredCount()} / ${PETS.length}`, 56, C.gold, { ox: 1 });

    SET_ORDER.forEach((set, i) => {
      const x = 90 + i * 150;
      const p = setProgress(set);
      const m = fit(this.add.image(x, 210, `medal_${set}`), 120, 120);
      if (!p.done) m.setAlpha(0.35);
      else this.add.circle(x, 210, 64).setStrokeStyle(6, C.goldHex);
      text(this, x, 305, `${p.found}/${p.total}`, 32, p.done ? C.gold : C.cream);
      m.setInteractive().on('pointerdown', () => this.toast(t('{set}: {found}/{total}. Complete it for +5% coins.', { set: t(SETS[set].name), found: p.found, total: p.total })));
    });

    this.grid = this.add.container(0, 0);
    this.pageText = text(this, W / 2, 1655, '', 40);
    button(this, 140, 1800, 200, 140, '', () => this.turn(-1), { icon: 'ui_prev', color: C.blueHex });
    button(this, 940, 1800, 200, 140, '', () => this.turn(1), { icon: 'ui_next', color: C.blueHex });
    button(this, W / 2, 1800, 460, 140, 'Back', () => this.back(), { color: C.redHex });
    this.drawPage();
  }

  turn(d) {
    this.page = (this.page + d + PAGES) % PAGES;
    this.drawPage();
  }

  drawPage() {
    this.grid.removeAll(true);
    this.pageText.setText(t('Page {n} / {total}', { n: this.page + 1, total: PAGES }));
    PETS.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE).forEach((pet, i) => {
      const x = 200 + (i % 3) * 340;
      const y = 640 + Math.floor(i / 3) * 400;
      const known = !!state.meta.discovered[pet.id];
      const card = this.add.image(x, y, 'ui_card_bg').setDisplaySize(270, 378);
      const img = fit(this.add.image(x, y - 30, `pet_${pet.id}`), 210, 210);
      if (!known) img.setTintFill(0x5a4636).setAlpha(0.55);
      const name = ink(this, x, y + 135, known ? pet.name : '???', 36);
      this.grid.add([card, img, name]);
      card.setInteractive().on('pointerup', () => {
        if (known) this.details(pet);
        else this.toast(pet.quirk === 'onion' ? 'A very rare secret guest…' : 'Not met yet. Keep the café open!');
      });
    });
  }

  details(pet) {
    audio.play('tap');
    const layer = this.add.container(0, 0).setDepth(100);
    const shade = this.add.rectangle(0, 0, W, H, 0x000000, 0.7).setOrigin(0).setInteractive();
    const page = this.add.image(W / 2, 900, 'ui_page').setDisplaySize(940, 1220);
    const img = fit(this.add.image(W / 2, 560, `pet_${pet.id}`), 440, 380);
    const name = ink(this, W / 2, 810, pet.name, 72);
    const medal = fit(this.add.image(W / 2 - 200, 900, `medal_${pet.set}`), 80, 80);
    const set = ink(this, W / 2 - 150, 900, SETS[pet.set].name, 38, { ox: 0, bold: false });
    const loves = ink(this, W / 2, 990, 'Loves', 40);
    layer.add([shade, page, img, name, medal, set, loves]);
    pet.likes.forEach((f, i) => {
      const x = W / 2 + (i - (pet.likes.length - 1) / 2) * 150;
      layer.add(fit(this.add.image(x, 1080, `food_${f}`), 110, 110));
      layer.add(ink(this, x, 1160, FOODS[f].name, 32, { bold: false }));
    });
    layer.add(ink(this, W / 2, 1300, traitText(pet), 36, { wrap: 780, bold: false }));
    if (pet.set === 'mythic') layer.add(ink(this, W / 2, 1420, 'Visits cafés with a Dragon Hearth.', 30, { color: '#7a3f1c' }));
    const close = button(this, W / 2, 1640, 420, 130, 'Close', () => layer.destroy(), { color: C.redHex });
    layer.add(close);
    shade.on('pointerup', () => layer.destroy());
    layer.setAlpha(0);
    this.tweens.add({ targets: layer, alpha: 1, duration: 160 });
  }

  toast(msg) {
    this.toastObj?.destroy();
    const c = this.add.container(W / 2, 1520).setDepth(200);
    const t = text(this, 0, 0, msg, 36, C.cream, { wrap: 880 });
    c.add([panel(this, 0, 0, 960, t.height + 60, 0x2e1c12, { border: C.goldHex, r: 24 }), t]);
    this.toastObj = c;
    this.tweens.add({ targets: c, alpha: 0, delay: 2000, duration: 400, onComplete: () => c.destroy() });
  }

  back() {
    this.scene.start(this.from);
  }

  onBack() {
    this.back();
  }
}
