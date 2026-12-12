// Win (rent paid for 4 weeks) or lose (couldn't pay rent).
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { PETS } from '../data/pets.js';
import { state, clearRun, startRun, discoveredCount, saveMeta, saveRun } from '../systems/state.js';
import { awardPawprints } from '../sim/rules.js';
import { text, panel, button, fit } from '../ui.js';

export default class EndScene extends Phaser.Scene {
  constructor() {
    super('End');
  }

  init(data) {
    this.result = data.result;
    this.day = data.day;
  }

  create() {
    const win = this.result === 'win';
    const run = state.run;
    this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, win ? 0x1e3a1b : 0x2a0f0a, 0.65).setOrigin(0);
    panel(this, W / 2, 900, 980, 1300, 0x2e1c12, { border: C.goldHex });

    text(this, W / 2, 360, win ? 'You saved the café!' : 'The café closed…', 72, win ? C.gold : C.red, { wrap: 900 });
    text(this, W / 2, 470, win ? 'Four weeks of rent, all paid.' : "You couldn't pay the rent.", 42, C.cream, { bold: false });

    const pets = PETS.filter((p) => state.meta.discovered[p.id] && p.quirk !== 'onion').slice(-5);
    pets.forEach((p, i) => {
      const img = fit(this.add.image(W / 2 + (i - (pets.length - 1) / 2) * 170, 680, `pet_${p.id}`), 160, 150);
      if (win) this.tweens.add({ targets: img, y: 650, duration: 300, yoyo: true, repeat: -1, delay: i * 90 });
      else img.setAngle(-8 + i * 4).setAlpha(0.8);
    });

    const paw = awardPawprints(run, state.meta, win);
    saveMeta();
    if (win) saveRun();
    const lines = [
      `Days open: ${this.day}`,
      `Customers served: ${run.totalServed}`,
      `Coins earned: ${run.totalEarned}`,
      `Pets in album: ${discoveredCount()} / ${PETS.length}`,
    ];
    lines.forEach((l, i) => text(this, W / 2, 840 + i * 74, l, 44, C.cream));
    text(this, W / 2, 1160, `+${paw} pawprints  (you have ${state.meta.pawprints})`, 44, C.gold);
    text(this, W / 2, 1220, 'Spend them on Perks in the main menu.', 34, C.cream, { bold: false });

    if (win) {
      text(this, W / 2, 1300, 'Endless mode unlocked!', 46, C.gold);
      button(this, W / 2, 1450, 760, 150, 'Keep going (Endless)', () => this.scene.start('Shop'), { size: 52 });
      button(this, W / 2, 1620, 760, 140, 'Main menu', () => this.scene.start('Menu'), { color: C.blueHex });
    } else {
      const mode = run.relaxed ? 'relaxed' : 'classic';
      clearRun();
      text(this, W / 2, 1300, 'Your album and pawprints are kept.', 40, C.cream, { bold: false });
      button(this, W / 2, 1450, 760, 150, 'Try again', () => {
        startRun(mode);
        this.scene.start('Cafe');
      }, { size: 56 });
      button(this, W / 2, 1620, 760, 140, 'Main menu', () => this.scene.start('Menu'), { color: C.blueHex });
    }
    this.cameras.main.fadeIn(400);
  }

  onBack() {
    this.scene.start('Menu');
  }
}
