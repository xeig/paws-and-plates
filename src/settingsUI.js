// Sound / music / vibration toggles (sushi-kit icon buttons), used by the
// menu and the pause screen.
import { C } from './config.js';
import { state, saveMeta } from './systems/state.js';
import { audio } from './systems/audio.js';
import { buzz } from './systems/haptics.js';
import { text, MIN_TOUCH } from './ui.js';
import { LANGS, getLang, setLang } from './i18n.js';

const TOGGLES = [
  ['sound', 'tg_sound', 'Sound'],
  ['music', 'tg_music', 'Music'],
  ['haptics', 'tg_vibra', 'Vibration'],
];
const SIZE = 150;

// `lang`: add the language switch (menu only: it restarts the scene).
export function settingsToggles(scene, y, { musicLive = false, lang = false } = {}) {
  const n = TOGGLES.length + (lang ? 1 : 0);
  const xAt = (i) => 540 + (i - (n - 1) / 2) * 240;
  if (lang) langToggle(scene, xAt(n - 1), y);
  return TOGGLES.map(([key, tex, name], i) => {
    const x = xAt(i);
    const on = () => state.meta.settings[key];
    const img = scene.add.image(x, y, `ui_${tex}`);
    const paint = () => {
      img.setTexture(`ui_${tex}${on() ? '' : '_off'}`);
      img.setScale(SIZE / img.width);
    };
    paint();
    const label = text(scene, x, y + SIZE / 2 + 30, name, 30, C.cream, { bold: false });
    img.setInteractive({ useHandCursor: true, hitArea: undefined });
    img.input.hitArea.setSize(Math.max(img.width, MIN_TOUCH / img.scaleX), Math.max(img.height, MIN_TOUCH / img.scaleY));
    img.on('pointerup', () => {
      state.meta.settings[key] = !on();
      saveMeta();
      paint();
      scene.tweens.add({ targets: img, scale: img.scale * 0.9, duration: 60, yoyo: true });
      audio.play('tap');
      if (key === 'haptics' && on()) buzz('light');
      if (key === 'music' && musicLive) {
        if (on()) audio.startMusic();
        else audio.stopMusic();
      }
    });
    return { img, label };
  });
}

// Language switch: shows the current language's code; a tap moves to the next.
function langToggle(scene, x, y) {
  const codes = Object.keys(LANGS);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.25).fillRoundedRect(x - SIZE / 2 + 4, y - SIZE / 2 + 8, SIZE, SIZE, 34);
  g.fillStyle(0xf2a33a).fillRoundedRect(x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, 34);
  g.lineStyle(6, 0x5a2e12).strokeRoundedRect(x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, 34);
  const code = text(scene, x, y, getLang().toUpperCase(), 64, C.cream);
  text(scene, x, y + SIZE / 2 + 30, 'Language', 30, C.cream, { bold: false });
  const zone = scene.add.zone(x, y, Math.max(SIZE, MIN_TOUCH), Math.max(SIZE, MIN_TOUCH)).setInteractive({ useHandCursor: true });
  zone.on('pointerup', () => {
    const next = codes[(codes.indexOf(getLang()) + 1) % codes.length];
    state.meta.settings.lang = next;
    saveMeta();
    setLang(next);
    audio.play('tap');
    scene.tweens.add({ targets: code, scale: 0.85, duration: 60, yoyo: true, onComplete: () => scene.scene.restart() });
  });
}
