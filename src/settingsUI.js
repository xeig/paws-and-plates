// Sound / music / vibration toggles (sushi-kit icon buttons), used by the
// menu and the pause screen.
import { C } from './config.js';
import { state, saveMeta } from './systems/state.js';
import { audio } from './systems/audio.js';
import { buzz } from './systems/haptics.js';
import { text, MIN_TOUCH } from './ui.js';

const TOGGLES = [
  ['sound', 'tg_sound', 'Sound'],
  ['music', 'tg_music', 'Music'],
  ['haptics', 'tg_vibra', 'Vibration'],
];
const SIZE = 150;

export function settingsToggles(scene, y, { musicLive = false } = {}) {
  return TOGGLES.map(([key, tex, name], i) => {
    const x = 540 + (i - 1) * 240;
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
