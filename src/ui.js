// Small UI helpers shared by every scene.
import { FONT, C } from './config.js';
import { audio } from './systems/audio.js';
import { buzz } from './systems/haptics.js';

export function text(scene, x, y, str, size = 48, color = C.cream, o = {}) {
  const t = scene.add.text(x, y, str, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color,
    fontStyle: o.bold === false ? 'normal' : 'bold',
    stroke: o.stroke === null ? undefined : o.stroke || C.stroke,
    strokeThickness: o.stroke === null ? 0 : o.strokeThickness ?? Math.max(3, Math.round(size / 7)),
    align: o.align || 'center',
    wordWrap: o.wrap ? { width: o.wrap, useAdvancedWrap: true } : undefined,
    lineSpacing: o.lineSpacing ?? 4,
  });
  t.setOrigin(o.ox ?? 0.5, o.oy ?? 0.5);
  return t;
}

// Ink text for drawing on parchment (no stroke).
export const ink = (scene, x, y, str, size = 44, o = {}) =>
  text(scene, x, y, str, size, o.color || C.ink, { stroke: null, ...o });

export function panel(scene, x, y, w, h, color = C.creamHex, o = {}) {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.25).fillRoundedRect(x - w / 2 + 6, y - h / 2 + 10, w, h, o.r ?? 28);
  g.fillStyle(color, o.alpha ?? 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, o.r ?? 28);
  if (o.border !== false) g.lineStyle(o.borderWidth ?? 6, o.border ?? C.darkHex, 1).strokeRoundedRect(x - w / 2, y - h / 2, w, h, o.r ?? 28);
  return g;
}

// 48dp on a typical 375dp-wide phone: 1080 / 375 * 48 ≈ 138 game pixels.
export const MIN_TOUCH = 138;

// Tap button with press feedback, sound and haptics.
export function button(scene, x, y, w, h, label, onClick, o = {}) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const draw = (fill) => {
    g.clear();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2, -h / 2 + 10, w, h, h * 0.3);
    g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h * 0.3);
    g.fillStyle(0xffffff, 0.18).fillRoundedRect(-w / 2 + 8, -h / 2 + 6, w - 16, h * 0.4, h * 0.2);
    g.lineStyle(5, C.darkHex, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h * 0.3);
  };
  const color = o.color ?? C.greenHex;
  draw(color);
  c.add(g);
  const items = [];
  if (o.icon) {
    const img = scene.add.image(0, 0, o.icon);
    img.setScale((h * 0.62) / Math.max(img.width, img.height));
    items.push(img);
  }
  const t = text(scene, 0, 0, label, o.size || Math.min(56, h * 0.42), C.cream);
  items.push(t);
  // lay out icon + label side by side
  const gap = 14;
  const total = items.reduce((s, i) => s + i.displayWidth, 0) + gap * (items.length - 1);
  let cx = -total / 2;
  for (const i of items) {
    i.x = cx + i.displayWidth / 2;
    cx += i.displayWidth + gap;
    c.add(i);
  }
  c.label = t;
  // Touch area is at least MIN_TOUCH tall even when the drawn button is smaller.
  c.setSize(w + 12, Math.max(h, MIN_TOUCH));
  c.setInteractive({ useHandCursor: true });
  c.enabled = true;
  c.on('pointerdown', () => {
    if (!c.enabled) return;
    scene.tweens.add({ targets: c, scale: 0.94, duration: 60, yoyo: true });
  });
  c.on('pointerup', () => {
    if (!c.enabled) {
      audio.play('nope');
      return;
    }
    audio.play('tap');
    buzz('light');
    onClick();
  });
  c.setEnabled = (on) => {
    c.enabled = on;
    draw(on ? color : C.greyHex);
    return c;
  };
  return c;
}

// Floating text that rises and fades.
export function floatText(scene, x, y, str, color = C.gold, size = 52) {
  const t = text(scene, x, y, str, size, color).setDepth(5000);
  scene.tweens.add({ targets: t, y: y - 110, alpha: 0, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  return t;
}

// Fit an image inside a box of w x h.
export function fit(img, w, h) {
  img.setScale(Math.min(w / img.width, h / img.height));
  return img;
}

export function coinsLabel(n) {
  return n.toLocaleString('en-US');
}
