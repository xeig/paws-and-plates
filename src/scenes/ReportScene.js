// End-of-day journal: results, new pets, rent. Saves the run.
import Phaser from 'phaser';
import { W, H, C, DAYS_PER_WEEK, RUN_WEEKS } from '../config.js';
import { rentForWeek } from '../data/shop.js';
import { state, saveRun, saveMeta } from '../systems/state.js';
import { audio } from '../systems/audio.js';
import { buzz } from '../systems/haptics.js';
import { ink, button, fit } from '../ui.js';

export default class ReportScene extends Phaser.Scene {
  constructor() {
    super('Report');
  }

  init(data) {
    this.stats = data.stats;
  }

  create() {
    const run = state.run;
    const s = this.stats;
    const day = run.day;

    // --- rent (applied once, right here, then saved) ---
    let outcome = 'next';
    let rentLine = '';
    if (day % DAYS_PER_WEEK === 0) {
      const week = day / DAYS_PER_WEEK;
      const rent = rentForWeek(week);
      if (run.coins >= rent) {
        run.coins -= rent;
        rentLine = `Week ${week} rent paid: -${rent} coins`;
        if (week === RUN_WEEKS && !run.endless) {
          outcome = 'win';
          run.endless = true;
          state.meta.endlessUnlocked = true;
          state.meta.wins++;
        }
      } else {
        outcome = 'lose';
        rentLine = `Rent due: ${rent} coins. You only have ${run.coins}!`;
      }
    } else {
      const week = Math.floor(day / DAYS_PER_WEEK) + 1;
      const left = DAYS_PER_WEEK - (day % DAYS_PER_WEEK);
      rentLine = `Rent ${rentForWeek(week)} coins due in ${left} day${left > 1 ? 's' : ''}`;
    }
    state.meta.bestDay = Math.max(state.meta.bestDay, day);
    this.endDay = day;
    this.outcome = outcome;
    if (outcome !== 'lose') {
      run.day++;
      saveRun();
    }
    saveMeta();

    // --- draw ---
    this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, 0x1e120b, 0.55).setOrigin(0);
    const page = this.add.image(W / 2, 860, 'ui_page');
    page.setDisplaySize(1000, 1420);

    ink(this, W / 2, 250, `Day ${day}`, 84);
    ink(this, W / 2, 330, 'Café Journal', 44, { bold: false });
    this.add.image(W / 2, 385, 'ui_divider').setDisplaySize(700, 50).setTint(0x4a2e1c);

    const rows = [
      ['Customers served', s.served],
      ['Left angry', s.angry],
      s.dashed && ['Dined & dashed', s.dashed],
      s.burnt && ['Tables burnt', s.burnt],
      s.stolen && ['Stolen by the Imp', `-${s.stolen}`],
      s.eggs && ['Eggs found', s.eggs],
      ['Tips', s.tips],
      ['Coins earned', s.earned],
    ].filter(Boolean);
    let y = 460;
    for (const [label, val] of rows) {
      ink(this, 150, y, label, 42, { ox: 0, bold: false });
      ink(this, 930, y, `${val}`, 46, { ox: 1 });
      y += 66;
    }
    // reputation
    y += 10;
    ink(this, 150, y, 'Reputation', 42, { ox: 0, bold: false });
    for (let i = 0; i < 5; i++) {
      this.add.image(690 + i * 54, y, run.rep >= i + 0.5 ? 'star_on' : 'star_off');
    }
    y += 80;

    if (s.newPets.length) {
      ink(this, W / 2, y, `New friends (${s.newPets.length})`, 42);
      y += 90;
      const shown = s.newPets.slice(0, 6);
      shown.forEach((id, i) => {
        const x = W / 2 + (i - (shown.length - 1) / 2) * 140;
        const img = fit(this.add.image(x, y, `pet_${id}`), 130, 120);
        this.tweens.add({ targets: img, y: y - 10, duration: 500 + i * 60, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      });
      y += 90;
    }

    this.add.image(W / 2, y, 'ui_divider').setDisplaySize(700, 50).setTint(0x4a2e1c);
    y += 60;
    ink(this, W / 2, y, `Coins: ${run.coins}`, 52);
    y += 70;
    ink(this, W / 2, y, rentLine, 38, { color: outcome === 'lose' ? '#a8321f' : C.ink, wrap: 820 });

    if (outcome === 'next') {
      audio.play('discover');
      button(this, 290, 1720, 400, 150, 'Shop', () => this.go('Shop'), { color: C.blueHex, icon: 'icon_chest' });
      button(this, 790, 1720, 400, 150, 'Next day', () => this.go('Cafe'));
    } else {
      audio.play(outcome === 'win' ? 'fanfare' : 'fail');
      buzz('heavy');
      button(this, W / 2, 1720, 600, 150, 'Continue', () => this.go('End', { result: outcome }));
    }
  }

  go(scene, data) {
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(scene, { ...data, from: 'Report', day: this.endDay }));
  }

  onBack() {
    if (this.outcome === 'next') this.go('Shop');
  }
}
