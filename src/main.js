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
import { setupLifecycle } from './systems/lifecycle.js';
import { audio } from './systems/audio.js';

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
  scene: [BootScene, MenuScene, CafeScene, PauseScene, ReportScene, ShopScene, AlbumScene, EndScene],
});

// Browsers only allow audio after a user gesture.
window.addEventListener('pointerdown', () => audio.unlock(), { capture: true });

setupLifecycle(game);
window.__game = game; // handy for debugging in the browser console
