// End-of-day journal: results, new pets, rent. Saves the run.
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { settleDay, bonusTipsAmount, applyBonusTips, rentHelpAmount, applyRentHelp } from '../sim/rules.js';
import { state, saveRun, saveMeta } from '../systems/state.js';
import { audio } from '../systems/audio.js';
import { buzz } from '../systems/haptics.js';
import { ink, button, fit, floatText } from '../ui.js';
import { claimReward, rewardAvailable, isSupporter } from '../systems/monetise.js';
import { recordDay, checkTrophies } from '../sim/achievements.js';
import { trophyToasts } from '../trophyUI.js';
import { t } from '../i18n.js';

export default class ReportScene extends Phaser.Scene {
  constructor() {
    super('Report');
  }

  init(data) {
    this.stats = data.stats;
    this.goals = data.goals || [];
  }

  create() {
    const run = state.run;
    const s = this.stats;
    const day = run.day;
    this.busy = false;

    // --- rent (applied once, right here, then saved) ---
    const { outcome, rentLine, rent } = settleDay(run, state.meta);
    this.endDay = day;
    this.outcome = outcome;
    this.rent = rent;
    // --- lifetime stats and trophies (once per day, saved with the meta) ---
    recordDay(state.meta, s, outcome !== 'lose' && rent > 0);
    const trophies = checkTrophies(state.meta);
    if (outcome !== 'lose') saveRun();
    saveMeta();

    // --- draw ---
    this.add.image(0, 0, 'floor').setOrigin(0).setScale(1, 2);
    this.add.rectangle(0, 0, W, H, 0x1e120b, 0.55).setOrigin(0);
    const page = this.add.image(W / 2, 860, 'ui_page');
    page.setDisplaySize(1000, 1420);

    ink(this, W / 2, 250, t('Day {n}', { n: day }), 84);
    ink(this, W / 2, 330, 'Café Journal', 44, { bold: false });
    this.add.image(W / 2, 385, 'ui_divider').setDisplaySize(700, 50).setTint(0x4a2e1c);

    const rows = [
      ['Customers served', s.served],
      ['Left angry', s.angry],
      s.dashed && ['Dined & dashed', s.dashed],
      s.burnt && ['Tables burnt', s.burnt],
      s.stolen && ['Stolen by the Imp', `-${s.stolen}`],
      s.eggs && ['Eggs found', s.eggs],
      s.bestCombo >= 2 && ['Best combo', `×${s.bestCombo}`],
      s.specials && ['Daily specials served', s.specials],
      ['Tips', s.tips],
      ['Coins earned', s.earned],
    ].filter(Boolean);
    let y = 460;
    for (const [label, val] of rows) {
      ink(this, 150, y, label, 42, { ox: 0, bold: false });
      ink(this, 930, y, `${val}`, 46, { ox: 1 });
      y += 62;
    }
    // daily goals
    for (const g of this.goals) {
      const mark = g.done ? '✔' : '✘';
      ink(this, 150, y, `${mark}  ${g.text}`, 36, { ox: 0, bold: false, color: g.done ? '#3f7f32' : '#8a6a52' });
      ink(this, 930, y, g.done ? `+${g.reward}` : '', 40, { ox: 1, color: '#3f7f32' });
      y += 56;
    }
    // reputation
    y += 10;
    ink(this, 150, y, 'Reputation', 42, { ox: 0, bold: false });
    for (let i = 0; i < 5; i++) {
      this.add.image(690 + i * 54, y, run.rep >= i + 0.5 ? 'star_on' : 'star_off');
    }
    y += 80;

    if (s.newPets.length) {
      ink(this, W / 2, y, t('New friends ({n})', { n: s.newPets.length }), 42);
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
    this.coinsText = ink(this, W / 2, y, t('Coins: {n}', { n: run.coins }), 52);
    y += 70;
    this.rentText = ink(this, W / 2, y, rentLine, 38, { color: outcome === 'lose' ? '#a8321f' : C.ink, wrap: 820 });

    if (outcome === 'next') audio.play('discover');
    else {
      audio.play(outcome === 'win' ? 'fanfare' : 'fail');
      buzz('heavy');
    }
    this.actions = this.add.container(0, 0);
    this.drawActions();
    trophyToasts(this, trophies);
    // An ad may finish loading just after the page opens: look again for 10 s.
    this.time.addEvent({ delay: 1000, repeat: 9, callback: () => {
      if (!this.rewardShown && !this.busy && this.rewardWanted && this.rewardWanted()) this.drawActions();
    } });
  }

  // Bottom of the page: the optional reward (R1 bonus tips, or R2 rent help
  // when the rent can't be paid) and the way on.
  drawActions() {
    const run = state.run;
    this.actions.removeAll(true);
    const add = (o) => this.actions.add(o);
    const BY = 1790;
    this.rewardShown = false;
    this.rewardWanted = null;
    if (this.outcome === 'lose') {
      const help = rentHelpAmount(run, this.rent);
      this.rewardWanted = help ? () => rewardAvailable('rent_help') : null;
      if (help && rewardAvailable('rent_help')) add(this.rewardButton('rent_help', t('Rent help +{n}', { n: help }), () => this.takeRentHelp()));
      add(button(this, W / 2, BY, 600, 140, 'Continue', () => this.go('End', { result: this.outcome }), { color: help ? C.redHex : C.greenHex }));
      return;
    }
    const tips = bonusTipsAmount(run, this.stats, this.endDay);
    this.rewardWanted = tips && state.meta.tutorialDone ? () => rewardAvailable('bonus_tips') : null;
    if (tips && state.meta.tutorialDone && rewardAvailable('bonus_tips')) {
      add(this.rewardButton('bonus_tips', t('Bonus tips +{n}', { n: tips }), () => this.takeBonusTips()));
    }
    if (this.outcome === 'next') {
      add(button(this, 290, BY, 400, 140, 'Shop', () => this.go('Shop'), { color: C.blueHex, icon: 'icon_chest' }));
      add(button(this, 790, BY, 400, 140, 'Next day', () => this.go('Cafe')));
    } else add(button(this, W / 2, BY, 600, 140, 'Continue', () => this.go('End', { result: this.outcome })));
  }

  rewardButton(placement, label, onEarned) {
    this.rewardShown = true;
    const icon = isSupporter() ? 'paw' : 'ad_play';
    const b = button(this, W / 2, 1630, 760, 130, label, async () => {
      if (this.busy) return;
      this.busy = true;
      b.setEnabled(false);
      const ok = await claimReward(placement);
      this.busy = false;
      if (!this.sys.isActive()) return;
      if (ok) onEarned();
      else b.setEnabled(true);
    }, { color: C.goldHex, icon, size: 46 });
    return b;
  }

  takeBonusTips() {
    const n = applyBonusTips(state.run, this.stats, this.endDay);
    saveRun();
    audio.play('coin');
    buzz('medium');
    this.coinsText.setText(t('Coins: {n}', { n: state.run.coins }));
    floatText(this, W / 2, 1600, t('+{n} coins', { n }), C.gold, 60);
    this.drawActions();
  }

  takeRentHelp() {
    const r = applyRentHelp(state.run, state.meta, this.rent);
    if (!r) return;
    this.outcome = r.outcome;
    state.meta.life.rents++;
    const trophies = checkTrophies(state.meta);
    saveRun();
    saveMeta();
    trophyToasts(this, trophies, 900);
    audio.play(r.outcome === 'win' ? 'fanfare' : 'buy');
    buzz('medium');
    this.coinsText.setText(t('Coins: {n}', { n: state.run.coins }));
    this.rentText.setText(`${r.rentLine} ${t('(rent help +{n})', { n: r.help })}`).setColor(C.ink);
    floatText(this, W / 2, 1600, t('+{n} coins', { n: r.help }), C.gold, 60);
    this.drawActions();
  }

  go(scene, data) {
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(scene, { ...data, from: 'Report', day: this.endDay }));
  }

  onBack() {
    if (this.outcome === 'next') this.go('Shop');
  }
}
