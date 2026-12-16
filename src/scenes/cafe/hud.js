// Top bar (coins, day, stars, clock, pause), the daily-goals strip and the
// banner queue (new pets, sets, tips, combos) for the café scene.
import { W, C, DAY_LENGTH, HUD_H, TRAY_Y } from '../../config.js';
import { COMBO_WINDOW, COMBO_STEP, COMBO_MAX } from '../../sim/DaySim.js';
import { audio } from '../../systems/audio.js';
import { text, fit, MIN_TOUCH } from '../../ui.js';
import { sparkles } from './fx.js';
import { t as tr } from '../../i18n.js';

const COMBO_BADGE = { x: 1000, r: 62 }; // right of the tray (max tray ends at x 920)
const COMBO_WARN = 1.5; // seconds left when the ring turns red

export default class Hud {
  constructor(scene, run) {
    this.s = scene;
    this.run = run;
    this.shownCoins = run.coins;
    this.queue = [];
    this.bannerBusy = false;
    this.draw();
    this.makeComboBadge();
  }

  draw() {
    const s = this.s;
    const g = s.add.graphics().setDepth(6000);
    g.fillStyle(0x2e1c12).fillRect(0, 0, W, HUD_H);
    g.fillStyle(0x5b3a22).fillRect(0, HUD_H - 8, W, 8);
    this.coinIcon = fit(s.add.image(62, 75, 'icon_gold'), 84, 84).setDepth(6001);
    this.coinText = text(s, 116, 75, `${this.run.coins}`, 60, C.gold, { ox: 0 }).setDepth(6001);
    const mode = this.run.relaxed ? ` · ${tr('Relaxed')}` : '';
    this.dayText = text(s, 540, 46, tr('Day {n}', { n: this.run.day }) + mode, mode ? 40 : 48).setDepth(6001);
    this.stars = [];
    for (let i = 0; i < 5; i++) this.stars.push(s.add.image(460 + i * 40, 108, 'star_off').setScale(0.75).setDepth(6001));
    this.drawStars();
    fit(s.add.image(760, 75, 'ui_hourglass'), 60, 60).setDepth(6001).setTint(0xfff3dc);
    this.timeText = text(s, 800, 75, '', 52, C.cream, { ox: 0 }).setDepth(6001);
    this.timeBar = s.add.graphics().setDepth(6002);
    const pb = s.add.container(1010, 75).setDepth(6003);
    const pg = s.add.graphics();
    pg.fillStyle(0x5b3a22).fillRoundedRect(-55, -55, 110, 110, 26);
    pg.lineStyle(4, 0x8a5a36).strokeRoundedRect(-55, -55, 110, 110, 26);
    pb.add([pg, s.add.image(0, 0, 'pause_icon').setScale(0.75)]);
    pb.setSize(MIN_TOUCH, MIN_TOUCH).setInteractive({ useHandCursor: true });
    pb.on('pointerup', () => {
      audio.play('tap');
      s.requestPause();
    });
  }

  drawStars() {
    this.stars.forEach((st, i) => st.setTexture(this.run.rep >= i + 0.5 ? 'star_on' : 'star_off'));
  }

  bumpCoins() {
    this.s.tweens.add({ targets: this.coinIcon, scale: '*=1.2', duration: 80, yoyo: true });
  }

  update(dt, sim) {
    if (this.shownCoins !== this.run.coins) {
      const diff = this.run.coins - this.shownCoins;
      const step = Math.sign(diff) * Math.max(1, Math.ceil(Math.abs(diff) * dt * 6));
      this.shownCoins = Math.abs(step) >= Math.abs(diff) ? this.run.coins : this.shownCoins + step;
      this.coinText.setText(`${this.shownCoins}`);
    }
    const t = Math.max(0, Math.ceil(sim.timeLeft));
    this.timeText.setText(sim.closing ? 'Closed' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
    const frac = Math.max(0, sim.timeLeft / DAY_LENGTH);
    this.timeBar.clear();
    this.timeBar.fillStyle(0x000000, 0.4).fillRect(0, HUD_H - 8, W, 8);
    this.timeBar.fillStyle(frac < 1 / 3 ? 0xf08a3c : 0xf0d27a).fillRect(0, HUD_H - 8, W * frac, 8);
    this.updateComboBadge(sim.combo);
  }

  // ---------------------------------------------------------------- combo badge
  // Round badge right of the tray while a combo (×2 or more) is running: the
  // count, its pay bonus and a ring that drains over the combo window. The
  // ring turns red and the badge pulses in the last COMBO_WARN seconds.
  makeComboBadge() {
    const s = this.s;
    const b = s.add.container(COMBO_BADGE.x, TRAY_Y).setDepth(1650).setAlpha(0).setScale(0.6);
    const bg = s.add.graphics();
    bg.fillStyle(0x2e1c12, 0.85).fillCircle(0, 0, COMBO_BADGE.r);
    this.comboRing = s.add.graphics();
    this.comboCount = text(s, 0, -12, '', 50, C.gold);
    this.comboBonus = text(s, 0, 28, '', 30, C.cream, { strokeThickness: 4 });
    b.add([bg, this.comboRing, this.comboCount, this.comboBonus]);
    this.comboBadge = b;
    this.comboShown = 0;
  }

  updateComboBadge(combo) {
    const s = this.s;
    const b = this.comboBadge;
    const live = combo.count >= 2 && combo.timer > 0;
    if (!live) {
      if (this.comboShown) {
        this.comboShown = 0;
        s.tweens.killTweensOf(b);
        s.tweens.add({ targets: b, alpha: 0, scale: 0.6, duration: 220 });
      }
      return;
    }
    if (combo.count !== this.comboShown) {
      const first = !this.comboShown;
      this.comboShown = combo.count;
      const pct = Math.round(COMBO_STEP * Math.min(COMBO_MAX, combo.count - 1) * 100);
      this.comboCount.setText(`×${combo.count}`);
      this.comboBonus.setText(`+${pct}%`);
      s.tweens.killTweensOf(b);
      b.setAlpha(1).setScale(first ? 0.6 : 1.25);
      s.tweens.add({ targets: b, scale: 1, duration: 240, ease: 'Back.easeOut' });
    }
    const f = Math.min(1, Math.max(0, combo.timer / COMBO_WINDOW));
    const warn = combo.timer <= COMBO_WARN;
    const r = COMBO_BADGE.r - 8;
    this.comboRing.clear();
    this.comboRing.lineStyle(10, 0x5b3a22).strokeCircle(0, 0, r);
    this.comboRing.lineStyle(10, warn ? C.redHex : C.goldHex);
    this.comboRing.beginPath();
    this.comboRing.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f, false);
    this.comboRing.strokePath();
    // quick heartbeat while it is about to run out
    if (warn && !s.tweens.isTweening(b)) b.setScale(1 + 0.06 * Math.abs(Math.sin(combo.timer * Math.PI * 3)));
  }

  // ---------------------------------------------------------------- goals strip
  makeGoals(goals) {
    this.goalItems = [];
    if (!goals.length) return;
    const s = this.s;
    const g = s.add.graphics().setDepth(5900);
    g.fillStyle(0x1e120b, 0.72).fillRect(0, HUD_H, W, 54);
    goals.forEach((goal, i) => {
      const x = 16 + i * 540;
      const t = text(s, x, HUD_H + 27, '', 28, C.cream, { ox: 0, bold: false, strokeThickness: 3 }).setDepth(5901);
      this.goalItems.push({ goal, t, x });
    });
    this.refreshGoals();
  }

  refreshGoals() {
    for (const { goal, t } of this.goalItems) {
      const mark = goal.done ? '✔' : goal.failed ? '✘' : '○';
      const prog = goal.done || goal.failed || goal.kind === 'calm' ? '' : `  ${Math.min(goal.progress, goal.target)}/${goal.target}`;
      t.setText(`${mark} ${goal.text}${prog}`);
      t.setColor(goal.done ? C.gold : goal.failed ? '#c9a891' : C.cream);
      t.setAlpha(goal.failed ? 0.7 : 1);
      if (t.width > 520) t.setScale(520 / t.width);
    }
  }

  goalDone(goal) {
    this.refreshGoals();
    const item = this.goalItems.find((i) => i.goal === goal);
    if (item) sparkles(this.s, item.x + 200, HUD_H + 27, 8);
    this.banner(tr('Goal complete! +{n} coins', { n: goal.reward }), 'icon_chest', { sound: 'fanfareSmall' });
  }

  // ---------------------------------------------------------------- banners
  // Banners queue up so a new pet, a set and a tip never overlap.
  banner(msg, icon, o = {}) {
    this.queue.push({ msg, icon, ...o });
    if (!this.bannerBusy) this.nextBanner();
  }

  nextBanner() {
    const b = this.queue.shift();
    if (!b) {
      this.bannerBusy = false;
      return;
    }
    this.bannerBusy = true;
    const s = this.s;
    if (b.sound) audio.play(b.sound);
    const y = b.y ?? 430;
    const c = s.add.container(W / 2, y - 40).setDepth(7000).setAlpha(0);
    const t = text(s, 50, 0, b.msg, b.size || 42, C.cream, { wrap: 760 });
    const w = Math.min(1040, t.width + 210);
    const h = Math.max(140, t.height + 50);
    const g = s.add.graphics();
    g.fillStyle(0x2e1c12, 0.94).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.lineStyle(5, b.border ?? C.goldHex).strokeRoundedRect(-w / 2, -h / 2, w, h, 36);
    const img = fit(s.add.image(-w / 2 + 80, 0, b.icon), 110, 110);
    t.x = -w / 2 + 150 + t.width / 2;
    c.add([g, img, t]);
    const hold = b.hold ?? 1500;
    s.tweens.add({
      targets: c, y, alpha: 1, duration: 260, ease: 'Back.easeOut',
      onComplete: () => s.tweens.add({
        targets: c, alpha: 0, y: y - 30, delay: hold, duration: 280,
        onComplete: () => {
          c.destroy();
          this.nextBanner();
        },
      }),
    });
  }

  // Big centred "Combo ×3!" pop, separate from the banner queue.
  combo(n) {
    const s = this.s;
    this.comboText?.destroy();
    const t = text(s, W / 2, 1000, tr('Combo ×{n}!', { n }), 64 + Math.min(4, n) * 6, C.gold).setDepth(6800).setScale(0.3);
    this.comboText = t;
    s.tweens.add({ targets: t, scale: 1, duration: 220, ease: 'Back.easeOut' });
    s.tweens.add({ targets: t, alpha: 0, y: 930, delay: 650, duration: 350, onComplete: () => t.destroy() });
    sparkles(s, W / 2, 1000, 10);
  }
}
