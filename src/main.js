import Phaser from 'phaser';
import { W, H } from './config.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import CafeScene from './scenes/CafeScene.js';
import PauseScene from './scenes/PauseScene.js';
import ReportScene from './scenes/ReportScene.js';
import ShopScene from './scenes/ShopScene.js';
import AlbumScene from './scenes/AlbumScene.js';
import EndScene from './scenes/EndScene.js';
import PerksScene from './scenes/PerksScene.js';
import TrophiesScene from './scenes/TrophiesScene.js';
import { setupLifecycle } from './systems/lifecycle.js';
import { audio } from './systems/audio.js';
import { store } from './systems/monetise.js';
import { state } from './systems/state.js';
import { setLang, deviceLang, installTextHook } from './i18n.js';

installTextHook(Phaser);
setLang(state.meta.settings.lang || deviceLang());

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#3b2a20',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: W,
    height: H,
  },
  input: { activePointers: 2 },
  scene: [BootScene, MenuScene, CafeScene, PauseScene, ReportScene, ShopScene, AlbumScene, EndScene, PerksScene, TrophiesScene],
});

// Browsers only allow audio after a user gesture.
window.addEventListener('pointerdown', () => audio.unlock(), { capture: true });

setupLifecycle(game);
store.sync(); // Supporter Pack: bring the save in step with the store (reinstalls, refunds)
window.__game = game; // handy for debugging in the browser console

// Store screenshots (dev server only): ?shot=menu|cafe|busy|report|album|perks
const shot = new URLSearchParams(location.search).get('shot');
if (import.meta.env.DEV && shot) import('./devShots.js').then((m) => m.runShot(game, shot));
