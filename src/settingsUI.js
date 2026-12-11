// Sound / music / vibration toggles, used by the menu and the pause screen.
import { C } from './config.js';
import { state, saveMeta } from './systems/state.js';
import { audio } from './systems/audio.js';
import { button } from './ui.js';

const LABELS = { sound: 'Sound', music: 'Music', haptics: 'Vibration' };

export function settingsToggles(scene, y, { musicLive = false } = {}) {
  const keys = Object.keys(LABELS);
  return keys.map((key, i) => {
    const x = 540 + (i - 1) * 330;
    const label = () => `${LABELS[key]}: ${state.meta.settings[key] ? 'On' : 'Off'}`;
    const b = button(scene, x, y, 310, 120, label(), () => {
      state.meta.settings[key] = !state.meta.settings[key];
      saveMeta();
      b.label.setText(label());
      if (key === 'music' && musicLive) {
        if (state.meta.settings.music) audio.startMusic();
        else audio.stopMusic();
      }
    }, { color: C.blueHex, size: 38 });
    return b;
  });
}
