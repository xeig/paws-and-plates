// Guided first day: freezes the clock until the player has served once.
import { W, C } from '../../config.js';
import { PET_BY_ID } from '../../data/pets.js';
import { saveMeta } from '../../systems/state.js';
import { text, panel, button } from '../../ui.js';

export default class Tutorial {
  constructor(scene) {
    this.s = scene;
    this.sim = scene.sim;
    this.sim.frozen = true;
    this.step = -1;
    this.layer = scene.add.container(0, 0).setDepth(9000);
    this.sim.seat(PET_BY_ID.frog, this.sim.tables[0], { order: ['fish'] });
    scene.time.delayedCall(1000, () => this.show(0));
  }

  show(step) {
    if (step === 1 && this.sim.tray.includes('fish')) step = 2; // already cooked it
    this.step = step;
    this.layer.removeAll(true);
    const s = this.s;
    const msgs = [
      'Welcome to your café!\nRibbit just sat down. The bubble shows what Ribbit wants.',
      'Tap the Fish station\nto cook it.',
      'Fish is on your tray.\nNow tap Ribbit to serve it!',
      'Serve fast for bigger tips and combos.\nIf the ring runs out, they leave angry.\nThe café closes when the timer ends.',
    ];
    const hasBtn = step === 0 || step === 3;
    const h = hasBtn ? 360 : 220;
    this.layer.add(panel(s, W / 2, 1010, 940, h, 0x2e1c12, { border: C.goldHex, alpha: 0.95 }));
    this.layer.add(text(s, W / 2, hasBtn ? 945 : 1010, msgs[step], 42, C.cream, { wrap: 860 }));
    if (hasBtn) {
      this.layer.add(button(s, W / 2, 1115, 360, 120, step === 0 ? 'Got it' : "Let's open!", () => (step === 0 ? this.show(1) : this.finish())));
    }
    const st = s.kitchen.views[0];
    const tb = s.guests.tableViews[0].t;
    if (step === 1) this.arrow(st.x, st.y - 170);
    if (step === 2) this.arrow(tb.x + 30, tb.y - 330);
  }

  arrow(x, y) {
    const g = this.s.add.graphics({ x, y });
    g.fillStyle(0x000000, 0.3).fillTriangle(-42, 6, 42, 6, 0, 66);
    g.fillStyle(C.goldHex).fillTriangle(-40, 0, 40, 0, 0, 60).fillRect(-16, -70, 32, 72);
    g.lineStyle(5, C.darkHex).strokeTriangle(-40, 0, 40, 0, 0, 60);
    this.layer.add(g);
    this.s.tweens.add({ targets: g, y: y + 24, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  onTray() {
    if (this.step === 1 && this.sim.tray.includes('fish')) this.show(2);
  }

  onServe() {
    if (this.step === 2) this.show(3);
  }

  finish() {
    this.sim.frozen = false;
    this.layer.destroy();
    this.s.tutorial = null;
    this.s.meta.tutorialDone = true;
    saveMeta();
  }
}
