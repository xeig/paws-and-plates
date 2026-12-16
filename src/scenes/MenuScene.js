// Title screen: continue, new café (classic / relaxed / endless), album,
// perks and settings.
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { PETS } from '../data/pets.js';
import { state, startRun, saveMeta } from '../systems/state.js';
import { checkTrophies } from '../sim/achievements.js';
import { trophyToasts } from '../trophyUI.js';
import { exitApp } from '../systems/lifecycle.js';
import { text, panel, button, fit } from '../ui.js';
import { settingsToggles } from '../settingsUI.js';
import { supporterBadge } from '../supporterUI.js';
import { initMonetise, privacyOptions } from '../systems/monetise.js';
import pkg from '../../package.json';
import { t } from '../i18n.js';

export const GAME_NAME = 'Paws & Plates';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.add.image(0, 330, 'floor').setOrigin(0);
    this.add.image(0, 1330, 'floor').setOrigin(0);
    this.add.image(0, 150, 'wall').setOrigin(0);
    this.add.rectangle(0, 0, W, 150, 0x2e1c12).setOrigin(0);
    // Trophies already reached (e.g. album or wins from before 0.8.0) pay out here.
    const trophies = checkTrophies(state.meta);
    if (trophies.length) {
      saveMeta();
      trophyToasts(this, trophies, 900);
    }

    supporterBadge(this, W - 200, 75, () => this.scene.restart());
    // Ad consent form (only where required) and ad loading start here, once.
    initMonetise().then(() => {
      if (!this.sys.isActive() || !privacyOptions.required()) return;
      button(this, 200, 75, 330, 110, 'Privacy', () => privacyOptions.show(), { color: C.blueHex, size: 40 });
    });

    // title sign
    panel(this, W / 2, 520, 940, 300, 0x2e1c12, { border: C.goldHex, r: 50 });
    const title = text(this, W / 2, 478, GAME_NAME, 112, C.gold);
    this.tweens.add({ targets: title, scale: 1.03, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    text(this, W / 2, 592, 'a pet café tycoon', 48, C.cream, { bold: false });

    // a little parade of pets
    const known = PETS.filter((p) => state.meta.discovered[p.id] && p.quirk !== 'onion');
    const pool = known.length >= 5 ? known : PETS.filter((p) => p.unlock === 1);
    Phaser.Utils.Array.Shuffle([...pool]).slice(0, 5).forEach((p, i) => {
      const x = 140 + i * 200;
      const img = fit(this.add.image(x, 880, `pet_${p.id}`), 190, 170).setOrigin(0.5, 1);
      this.add.image(x, 880, 'shadow').setScale(0.9, 0.7).setDepth(-1);
      this.tweens.add({ targets: img, y: 850, duration: 380 + i * 50, yoyo: true, repeat: -1, ease: 'Sine.easeOut', delay: i * 120 });
    });

    let y = 1060;
    if (state.run) {
      const mode = state.run.relaxed ? ` (${t('Relaxed')})` : state.run.endless ? ` (${t('Endless')})` : '';
      button(this, W / 2, y, 760, 150, t('Continue · Day {n}', { n: state.run.day }) + mode, () => this.continueRun(), { size: 50 });
      y += 180;
    }
    button(this, W / 2, y, 760, 150, 'New café', () => this.newRun(), { color: state.run ? C.goldHex : C.greenHex, size: 56 });
    y += 180;
    // Album · Perks · Trophies in one row
    button(this, 190, y, 320, 140, 'Album', () => this.scene.start('Album', { from: 'Menu' }), { color: C.blueHex, size: 40, icon: 'ui_book_icon' });
    button(this, 540, y, 320, 140, t('Perks {n}', { n: state.meta.pawprints }), () => this.scene.start('Perks'), { color: C.blueHex, size: 38, icon: 'paw' });
    button(this, 890, y, 320, 140, 'Trophies', () => this.scene.start('Trophies'), { color: C.blueHex, size: 38, icon: 'trophy' });

    settingsToggles(this, 1690, { lang: true });
    const wins = state.meta.wins ? `  ·  ${t('Cafés saved: {n}', { n: state.meta.wins })}` : '';
    text(this, W / 2, 1860, `v${pkg.version}${wins}`, 30, C.cream, { bold: false });
    this.cameras.main.fadeIn(300);
  }

  continueRun() {
    // A fresh run that never opened goes straight to the café.
    this.scene.start(state.run.day === 1 ? 'Cafe' : 'Shop');
  }

  newRun() {
    const layer = this.add.container(0, 0).setDepth(100);
    const shade = this.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0).setInteractive();
    const endless = state.meta.endlessUnlocked;
    const h = (state.run ? 1000 : 920) + (endless ? 170 : 0);
    layer.add([shade, panel(this, W / 2, 1000, 980, h, 0x2e1c12, { border: C.goldHex })]);
    let y = 1000 - h / 2 + 100;
    layer.add(text(this, W / 2, y, 'Start a new café', 60, C.gold));
    y += 80;
    if (state.run) {
      layer.add(text(this, W / 2, y, 'Your current café will be lost.', 38, C.cream, { bold: false }));
      y += 80;
    }
    y += 60;
    const opt = (label, sub, mode, color) => {
      layer.add(button(this, W / 2, y, 760, 140, label, () => this.begin(mode), { color, size: 50 }));
      layer.add(text(this, W / 2, y + 100, sub, 32, C.cream, { bold: false }));
      y += 230;
    };
    opt('Classic', 'Pay the rent for 4 weeks.', 'classic', C.greenHex);
    opt('Relaxed', 'Rent never closes your café. Half pawprints.', 'relaxed', C.goldHex);
    if (endless) opt('Endless', 'Rent keeps rising. How long can you last?', 'endless', C.blueHex);
    layer.add(button(this, W / 2, y - 20, 500, 120, 'Cancel', () => layer.destroy(), { color: C.redHex }));
  }

  begin(mode) {
    startRun(mode);
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Cafe'));
  }

  onBack() {
    exitApp();
  }
}
