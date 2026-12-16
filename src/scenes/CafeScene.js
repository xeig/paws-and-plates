// One café day. The rules live in sim/DaySim.js; this scene forwards taps to
// it and turns its events into pictures, sounds and vibration. Drawing is
// split into cafe/room.js, cafe/kitchen.js, cafe/guests.js and cafe/hud.js.
import Phaser from 'phaser';
import { W, C, TRAY_Y } from '../config.js';
import { SETS } from '../data/shop.js';
import { QUIRK_TIPS } from '../data/tips.js';
import DaySim from '../sim/DaySim.js';
import { dailySpecial, dailyBonus } from '../sim/rules.js';
import { FOODS, DAILY } from '../data/foods.js';
import { state, saveMeta, saveRun } from '../systems/state.js';
import { todayKey } from '../systems/daily.js';
import { audio } from '../systems/audio.js';
import { buzz } from '../systems/haptics.js';
import { fit, floatText } from '../ui.js';
import Room from './cafe/room.js';
import Kitchen from './cafe/kitchen.js';
import Guests from './cafe/guests.js';
import Hud from './cafe/hud.js';
import Tutorial from './cafe/tutorial.js';
import { t } from '../i18n.js';

export default class CafeScene extends Phaser.Scene {
  constructor() {
    super('Cafe');
  }

  create() {
    // Phaser reuses this object every day: everything is (re)set here.
    this.run = state.run;
    this.meta = state.meta;
    this.ended = false;
    this.ending = false;
    const tutorialDay = !this.meta.tutorialDone && this.run.day === 1;
    const today = todayKey();
    // no special on the tutorial day: it has enough going on
    const special = tutorialDay ? null : dailySpecial(this.run, today);
    this.sim = new DaySim({ run: this.run, meta: this.meta, special, emit: (type, data) => this.onSim(type, data) });

    this.room = new Room(this, this.run);
    this.guests = new Guests(this, this.sim);
    this.kitchen = new Kitchen(this, this.sim);
    this.hud = new Hud(this, this.run);
    this.hud.makeGoals(this.sim.goals);

    this.tutorial = tutorialDay ? new Tutorial(this) : null;
    if (!tutorialDay) this.dailyBanners(today);

    this.cameras.main.fadeIn(350);
    audio.play('bell');
    audio.startMusic();
    this.events.once('shutdown', () => audio.stopMusic());
  }

  // ---------------------------------------------------------------- input → sim
  tapStation(i) {
    if (this.ended) return;
    this.sim.tapStation(i);
  }

  tapTable(i) {
    if (this.ended) return;
    this.sim.tapTable(i);
  }

  tapTray(k) {
    if (this.ended) return;
    this.sim.tapTray(k);
  }

  tapEgg(id) {
    if (this.ended) return;
    this.sim.tapEgg(id);
  }

  // ---------------------------------------------------------------- sim → view
  onSim(type, d) {
    const g = this.guests;
    const k = this.kitchen;
    switch (type) {
      case 'seat': g.seat(d.c); break;
      case 'arrive':
        g.arrive(d.c);
        audio.play('pop');
        this.quirkTip(d.c.def);
        break;
      case 'onion': g.onion(d.c, d.victims); audio.play('sad'); break;
      case 'order': g.makeBubble(d.c); break;
      case 'parrot': g.parrot(d.c); audio.play('squawk'); break;
      case 'discover': this.discovered(d.def, d.setDone); break;
      case 'cook': k.press(d.s); k.refreshBadge(d.s); audio.play('cook'); buzz('light'); break;
      case 'queue': k.press(d.s); k.refreshBadge(d.s); audio.play('queue'); buzz('light'); break;
      case 'cooked':
        k.cooked(d.s);
        k.refreshBadge(d.s);
        audio.play('ready');
        this.time.delayedCall(280, () => this.tutorial?.onTray());
        break;
      case 'trayFull':
        audio.play('nope');
        floatText(this, W / 2, TRAY_Y - 80, 'Tray full!', C.red, 44);
        k.trayFull();
        break;
      case 'tray': k.refreshTray(); break;
      case 'discard': k.discard(d.k, d.food); audio.play('pop'); break;
      case 'nope': g.nope(d.c); audio.play('nope'); break;
      case 'serve':
        g.served(d.c);
        audio.play('serve');
        buzz('medium');
        this.tutorial?.onServe();
        break;
      case 'eat': g.startEating(d.c); break;
      case 'combo': this.hud.combo(d.count); audio.play('combo', d.count); buzz('light'); break;
      case 'pay':
        g.paid(d.c, d.pay, d.tip);
        this.flyCoin(g.coinFrom(d.c));
        break;
      case 'dash': g.dash(d.c); audio.play('angry'); break;
      case 'angry':
        g.angry(d.c, d.stolen);
        audio.play('angry');
        buzz('medium');
        break;
      case 'burn': g.burn(d.c, d.saved); audio.play('fire'); buzz('heavy'); break;
      case 'tableFixed': g.tableFixed(d.t); break;
      case 'leave': g.leave(d.c, d.c.patience <= 0 || d.c.burned ? 'angry' : 'happy'); break;
      case 'egg': g.egg(d.e); break;
      case 'eggTaken':
        g.eggTaken(d.e);
        this.flyCoin({ x: d.e.table.x + 100, y: d.e.table.y });
        buzz('light');
        break;
      case 'eggGone': g.eggGone(d.e); break;
      case 'catNap': k.catNap(d.s); audio.play('pop'); break;
      case 'catPoke': k.catPoke(d.s); audio.play('pop'); buzz('light'); break;
      case 'catWake':
        k.catGone(d.s);
        if (!d.seated) floatText(this, k.view(d.s).x, k.view(d.s).y - 100, 'Mew!', C.cream, 44);
        audio.play('meow');
        break;
      case 'catGone': k.catGone(d.s); break;
      case 'rep':
        this.hud.drawStars();
        this.room.ambience(d.rep);
        break;
      case 'goalProgress':
      case 'goalFailed': this.hud.refreshGoals(); break;
      case 'goalDone':
        this.hud.goalDone(d.g);
        this.flyCoin({ x: W / 2, y: 430 });
        break;
      case 'closing':
        audio.play('bell');
        this.hud.banner('Closing time! Finish serving.', 'ui_hourglass');
        break;
      case 'done':
        if (!this.ending) {
          this.ending = true;
          this.time.delayedCall(900, () => this.endDay());
        }
        break;
      default:
    }
  }

  // First café day of each calendar day: bonus coins. Every day: the special.
  dailyBanners(today) {
    if (this.meta.lastDaily !== today) {
      const n = dailyBonus(this.run);
      this.run.coins += n;
      this.meta.lastDaily = today;
      saveRun();
      saveMeta();
      this.hud.banner(t('Daily bonus! +{n} coins', { n }), 'icon_gold', { sound: 'fanfareSmall' });
    }
    if (this.sim.special) {
      const pct = Math.round((DAILY.specialMult - 1) * 100);
      this.hud.banner(t("Today's special: {food} pays +{pct}%", { food: t(FOODS[this.sim.special].name), pct }), `food_${this.sim.special}`, { sound: 'tip' });
    }
  }

  discovered(def, setDone) {
    saveMeta();
    this.hud.banner(t('New pet: {name}!', { name: def.name }), `pet_${def.id}`, { sound: 'discover' });
    if (setDone) this.hud.banner(t('{set} set complete! +5% coins', { set: t(SETS[def.set].name) }), `medal_${def.set}`, { sound: 'fanfareSmall' });
  }

  // Explain a quirk the first time a pet with it visits (after the tutorial).
  quirkTip(def) {
    const q = def.quirk;
    if (!q || !QUIRK_TIPS[q] || this.meta.seenQuirks[q] || this.tutorial) return;
    this.meta.seenQuirks[q] = true;
    saveMeta();
    this.hud.banner(QUIRK_TIPS[q], `pet_${def.id}`, { size: 36, hold: 2800, border: 0x8fc8ff, sound: 'tip' });
  }

  flyCoin(from) {
    audio.play('coin');
    const coin = fit(this.add.image(from.x, from.y, 'icon_gold'), 80, 80).setDepth(6500);
    this.tweens.add({
      targets: coin, x: 62, y: 75, scale: coin.scale * 0.6, duration: 650, ease: 'Cubic.easeIn',
      onComplete: () => {
        coin.destroy();
        this.hud.bumpCoins();
      },
    });
  }

  // ---------------------------------------------------------------- loop
  update(_, deltaMs) {
    if (this.ended) return;
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.sim.update(dt);
    this.kitchen.update(dt);
    this.guests.update();
    this.hud.update(dt, this.sim);
  }

  endDay() {
    this.ended = true;
    this.run.totalServed += this.sim.stats.served;
    this.run.totalEarned += this.sim.stats.earned;
    if (this.tutorial) this.meta.tutorialDone = true;
    saveMeta();
    this.cameras.main.fadeOut(400);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Report', { stats: this.sim.stats, goals: this.sim.goals }));
  }

  // ---------------------------------------------------------------- pause
  requestPause() {
    if (this.ended || this.scene.isPaused()) return;
    this.scene.pause();
    this.scene.launch('Pause');
    audio.stopMusic();
  }

  onBack() {
    this.requestPause();
  }
}
