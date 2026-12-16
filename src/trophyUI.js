// "Trophy earned" pop-ups, shown one after another at the top of a screen.
import { W, C } from './config.js';
import { text, fit } from './ui.js';
import { audio } from './systems/audio.js';
import { buzz } from './systems/haptics.js';

export function trophyToasts(scene, trophies, startDelay = 600) {
  trophies.forEach((t, i) => scene.time.delayedCall(startDelay + i * 2300, () => toast(scene, t)));
}

function toast(scene, t) {
  if (!scene.sys.isActive()) return;
  audio.play('fanfareSmall');
  buzz('medium');
  const y = 120;
  const c = scene.add.container(W / 2, y - 60).setDepth(9000).setAlpha(0);
  const g = scene.add.graphics();
  g.fillStyle(0x2e1c12, 0.96).fillRoundedRect(-500, -85, 1000, 170, 36);
  g.lineStyle(6, C.goldHex).strokeRoundedRect(-500, -85, 1000, 170, 36);
  const icon = fit(scene.add.image(-410, 0, t.icon), 120, 120);
  const head = text(scene, -330, -34, 'Trophy earned!', 34, C.gold, { ox: 0 });
  const name = text(scene, -330, 24, t.name, 46, C.cream, { ox: 0 });
  const paw = fit(scene.add.image(380, 0, 'paw'), 64, 64);
  const n = text(scene, 420, 0, `+${t.paw}`, 46, C.gold, { ox: 0 });
  c.add([g, icon, head, name, paw, n]);
  scene.tweens.add({
    targets: c, y, alpha: 1, duration: 280, ease: 'Back.easeOut',
    onComplete: () => scene.tweens.add({ targets: c, alpha: 0, y: y - 40, delay: 1700, duration: 280, onComplete: () => c.destroy() }),
  });
}
