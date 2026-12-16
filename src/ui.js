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

// Shrink a (wrapped) text's font until it is at most maxH tall. Longer
// translations use this to stay inside fixed-height list rows.
export function shrinkToFit(t, maxH, minSize = 24) {
  let size = parseInt(t.style.fontSize, 10);
  while (t.height > maxH && size > minSize) t.setFontSize(--size);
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

// Button art from the sushi kit, picked by colour. Each is 128 px tall with
// rounded ends, so it is 3-sliced: the ends keep their shape, the middle stretches.
const SKIN = {
  [C.greenHex]: 'ui_btn_green', [C.goldHex]: 'ui_btn_gold', [C.blueHex]: 'ui_btn_blue',
  [C.redHex]: 'ui_btn_red', [C.greyHex]: 'ui_btn_grey',
};
const CAP = 44; // width of each rounded end in the 128 px art

// Tap button with press feedback, sound and haptics.
export function button(scene, x, y, w, h, label, onClick, o = {}) {
  const c = scene.add.container(x, y);
  const k = h / 128;
  const bg = scene.add.nineslice(0, 0, 'ui_btn_green', undefined, w / k, 128, CAP, CAP).setScale(k);
  const draw = (fill) => bg.setTexture(SKIN[fill] || 'ui_btn_green');
  c.add(bg);
  const color = o.color ?? C.greenHex;
  draw(color);
  const items = [];
  if (o.icon) {
    const img = scene.add.image(0, 0, o.icon);
    img.setScale((h * 0.62) / Math.max(img.width, img.height));
    items.push(img);
  }
  const t = text(scene, 0, -h * 0.04, label, o.size || Math.min(56, h * 0.42), C.cream); // art has a lip at the bottom
  items.push(t);
  // lay out icon + label side by side
  const gap = 14;
  // A label too long for the button (often a translation) gets a smaller font.
  const room = w - h * 0.5 - (items.length > 1 ? items[0].displayWidth + gap : 0);
  let size = parseInt(t.style.fontSize, 10);
  while (t.width > room && size > 24) t.setFontSize(--size);
  const total = items.reduce((s, i) => s + i.displayWidth, 0) + gap * (items.length - 1);
  let cx = -total / 2;
  for (const i of items) {
    i.x = cx + i.displayWidth / 2;
    i.y = -h * 0.04;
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
