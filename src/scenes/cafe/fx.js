// Little bits of "juice": hearts, sparkles, steam, puffs, flying dishes.
import Phaser from 'phaser';
import { fit } from '../../ui.js';

const R = Phaser.Math.FloatBetween;

export function hearts(scene, x, y, n = 4) {
  for (let i = 0; i < n; i++) {
    const h = scene.add.image(x + R(-50, 50), y + R(-10, 20), 'heart').setDepth(5200).setScale(R(0.6, 1));
    scene.tweens.add({
      targets: h, y: h.y - R(110, 170), x: h.x + R(-30, 30), alpha: 0, scale: h.scale * 1.2,
      duration: R(800, 1100), delay: i * 70, ease: 'Sine.easeOut', onComplete: () => h.destroy(),
    });
  }
}

export function sparkles(scene, x, y, n = 6, tint = 0xffe07a) {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + R(-0.3, 0.3);
    const s = scene.add.image(x, y, 'sparkle').setDepth(6600).setTint(tint).setScale(R(0.7, 1.2));
    scene.tweens.add({
      targets: s, x: x + Math.cos(a) * R(60, 110), y: y + Math.sin(a) * R(60, 110), alpha: 0, angle: 180,
      duration: R(450, 650), ease: 'Cubic.easeOut', onComplete: () => s.destroy(),
    });
  }
}

export function puffs(scene, x, y, n = 5, tint = 0xffffff, depth = 4600) {
  for (let i = 0; i < n; i++) {
    const p = scene.add.image(x + R(-40, 40), y + R(-10, 10), 'puff').setDepth(depth).setTint(tint).setAlpha(0.7).setScale(R(0.6, 1));
    scene.tweens.add({
      targets: p, y: p.y - R(30, 70), x: p.x + R(-40, 40), alpha: 0, scale: p.scale * 1.8,
      duration: R(500, 800), ease: 'Sine.easeOut', onComplete: () => p.destroy(),
    });
  }
}

// One small steam wisp rising from a cooking station.
export function steam(scene, x, y) {
  const p = scene.add.image(x + R(-30, 30), y, 'puff').setDepth(1605).setAlpha(0.45).setScale(R(0.35, 0.55));
  scene.tweens.add({
    targets: p, y: y - R(60, 100), alpha: 0, scale: p.scale * 1.8, duration: R(700, 1000), onComplete: () => p.destroy(),
  });
}

// A dish arcs from its station into a tray slot, then calls done().
export function flyDish(scene, key, from, to, done) {
  const img = fit(scene.add.image(from.x, from.y, key), 110, 110).setDepth(1700);
  const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 120 };
  const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(from.x, from.y), new Phaser.Math.Vector2(mid.x, mid.y), new Phaser.Math.Vector2(to.x, to.y));
  const t = { v: 0 };
  scene.tweens.add({
    targets: t, v: 1, duration: 260, ease: 'Sine.easeInOut',
    onUpdate: () => {
      const p = curve.getPoint(t.v);
      img.setPosition(p.x, p.y);
    },
    onComplete: () => {
      img.destroy();
      done?.();
    },
  });
}
