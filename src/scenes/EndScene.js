// Win (rent paid for 4 weeks) or lose (couldn't pay rent).
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { PETS } from '../data/pets.js';
import { state, clearRun, startRun, discoveredCount, saveMeta, saveRun } from '../systems/state.js';
import { awardPawprints, canDoublePaw, applyDoublePaw } from '../sim/rules.js';
import { text, panel, button, fit, floatText } from '../ui.js';
import { claimReward, rewardAvailable, isSupporter } from '../systems/monetise.js';
import { audio } from '../systems/audio.js';
import { buzz } from '../systems/haptics.js';
import { t } from '../i18n.js';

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
    this.busy = false;
    this.doubleShown = false;
    this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, win ? 0x1e3a1b : 0x2a0f0a, 0.65).setOrigin(0);
    panel(this, W / 2, 1000, 980, 1560, 0x2e1c12, { border: C.goldHex });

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
      t('Days open: {n}', { n: this.day }),
      t('Customers served: {n}', { n: run.totalServed }),
      t('Coins earned: {n}', { n: run.totalEarned }),
      t('Pets in album: {n} / {total}', { n: discoveredCount(), total: PETS.length }),
    ];
    lines.forEach((l, i) => text(this, W / 2, 840 + i * 74, l, 44, C.cream));
    const pawText = text(this, W / 2, 1160, t('+{n} pawprints  (you have {have})', { n: paw, have: state.meta.pawprints }), 44, C.gold);
    const hint = text(this, W / 2, 1230, 'Spend them on Perks in the main menu.', 34, C.cream, { bold: false });
    // R3: double the pawprints (ad, or free for supporters). An ad may load a
    // moment after the screen opens, so look again for 10 s.
    const offer = () => {
      if (this.doubleShown || !canDoublePaw(run, paw) || !rewardAvailable('double_paw')) return;
      this.doubleShown = true;
      hint.setVisible(false);
      const b = button(this, W / 2, 1265, 760, 120, t('Double pawprints +{n}', { n: paw }), async () => {
        if (this.busy) return;
        this.busy = true;
        b.setEnabled(false);
        const ok = await claimReward('double_paw');
        this.busy = false;
        if (!this.sys.isActive()) return;
        if (!ok) return b.setEnabled(true);
        const extra = applyDoublePaw(run, state.meta, paw);
        saveMeta();
        if (win) saveRun();
        audio.play('buy');
        buzz('medium');
        pawText.setText(t('+{n} pawprints  (you have {have})', { n: paw + extra, have: state.meta.pawprints }));
        floatText(this, W / 2, 1200, `+${extra}`, C.gold, 60);
        b.destroy();
      }, { color: C.goldHex, icon: isSupporter() ? 'paw' : 'ad_play', size: 44 });
    };
    offer();
    this.time.addEvent({ delay: 1000, repeat: 9, callback: offer });

    if (win) {
      text(this, W / 2, 1380, 'Endless mode unlocked!', 46, C.gold);
      button(this, W / 2, 1520, 760, 150, 'Keep going (Endless)', () => this.scene.start('Shop'), { size: 52 });
      button(this, W / 2, 1690, 760, 140, 'Main menu', () => this.scene.start('Menu'), { color: C.blueHex });
    } else {
      const mode = run.relaxed ? 'relaxed' : 'classic';
      clearRun();
      text(this, W / 2, 1380, 'Your album and pawprints are kept.', 40, C.cream, { bold: false });
      button(this, W / 2, 1520, 760, 150, 'Try again', () => {
        startRun(mode);
        this.scene.start('Cafe');
      }, { size: 56 });
      button(this, W / 2, 1690, 760, 140, 'Main menu', () => this.scene.start('Menu'), { color: C.blueHex });
    }
    this.cameras.main.fadeIn(400);
  }

  onBack() {
    this.scene.start('Menu');
  }
}
