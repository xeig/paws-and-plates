// Title screen: continue, new café, album, settings.
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { PETS } from '../data/pets.js';
import { state, startRun } from '../systems/state.js';
import { exitApp } from '../systems/lifecycle.js';
import { text, panel, button, fit } from '../ui.js';
import { settingsToggles } from '../settingsUI.js';
import pkg from '../../package.json';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.add.image(0, 330, 'floor').setOrigin(0);
    this.add.image(0, 1330, 'floor').setOrigin(0);
    this.add.image(0, 150, 'wall').setOrigin(0);
    this.add.rectangle(0, 0, W, 150, 0x2e1c12).setOrigin(0);

    // title sign
    panel(this, W / 2, 520, 900, 300, 0x2e1c12, { border: C.goldHex, r: 50 });
    text(this, W / 2, 470, 'Pet Café', 120, C.gold);
    text(this, W / 2, 590, 'TYCOON', 72, C.cream);

    // a little parade of pets
    const known = PETS.filter((p) => state.meta.discovered[p.id] && p.quirk !== 'onion');
    const pool = known.length >= 5 ? known : PETS.filter((p) => p.unlock === 1);
    Phaser.Utils.Array.Shuffle([...pool]).slice(0, 5).forEach((p, i) => {
      const x = 140 + i * 200;
      const img = fit(this.add.image(x, 880, `pet_${p.id}`), 190, 170).setOrigin(0.5, 1);
      this.add.image(x, 880, 'shadow').setScale(0.9, 0.7).setDepth(-1);
      this.tweens.add({ targets: img, y: 850, duration: 380 + i * 50, yoyo: true, repeat: -1, ease: 'Sine.easeOut', delay: i * 120 });
    });

    let y = 1080;
    if (state.run) {
      button(this, W / 2, y, 760, 150, `Continue · Day ${state.run.day}`, () => this.continueRun(), { size: 56 });
      y += 185;
    }
    button(this, W / 2, y, 760, 150, 'New café', () => this.newRun(), { color: state.run ? C.goldHex : C.greenHex, size: 56 });
    y += 185;
    button(this, W / 2, y, 760, 150, 'Pet Album', () => this.scene.start('Album', { from: 'Menu' }), { color: C.blueHex, size: 56, icon: 'ui_book_icon' });

    settingsToggles(this, 1700);
    const wins = state.meta.wins ? `  ·  Cafés saved: ${state.meta.wins}` : '';
    text(this, W / 2, 1850, `v${pkg.version}${wins}`, 30, C.cream, { bold: false });
    this.cameras.main.fadeIn(300);
  }

  continueRun() {
    // A fresh run that never opened goes straight to the café.
    this.scene.start(state.run.day === 1 ? 'Cafe' : 'Shop');
  }

  newRun() {
    if (!state.run && !state.meta.endlessUnlocked) {
      this.begin(false);
      return;
    }
    const layer = this.add.container(0, 0).setDepth(100);
    const shade = this.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0).setInteractive();
    layer.add([shade, panel(this, W / 2, 1000, 960, 800, 0x2e1c12, { border: C.goldHex })]);
    layer.add(text(this, W / 2, 700, 'Start a new café?', 60, C.gold));
    if (state.run) layer.add(text(this, W / 2, 790, 'Your current café will be lost.', 38, C.cream, { bold: false }));
    let y = 920;
    layer.add(button(this, W / 2, y, 700, 140, 'Classic (4 weeks)', () => this.begin(false)));
    y += 170;
    if (state.meta.endlessUnlocked) {
      layer.add(button(this, W / 2, y, 700, 140, 'Endless', () => this.begin(true), { color: C.blueHex }));
      y += 170;
    }
    layer.add(button(this, W / 2, y, 700, 130, 'Cancel', () => layer.destroy(), { color: C.redHex }));
  }

  begin(endless) {
    startRun(endless);
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Cafe'));
  }

  onBack() {
    exitApp();
  }
}
