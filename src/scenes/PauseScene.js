import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { reloadRun } from '../systems/state.js';
import { audio } from '../systems/audio.js';
import { text, panel, button } from '../ui.js';
import { settingsToggles } from '../settingsUI.js';

export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create() {
    this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive();
    panel(this, W / 2, 900, 1000, 1000, 0x2e1c12, { border: C.goldHex });
    text(this, W / 2, 500, 'Paused', 90, C.gold);
    button(this, W / 2, 700, 600, 150, 'Resume', () => this.resume(), { size: 60 });
    settingsToggles(this, 900);
    this.confirming = false;
    this.quitBtn = button(this, W / 2, 1110, 600, 130, 'Quit to menu', () => this.quit(), { color: C.redHex });
    this.hint = text(this, W / 2, 1250, '', 36, C.cream, { wrap: 880 });
  }

  resume() {
    this.scene.stop();
    this.scene.resume('Cafe');
    audio.startMusic();
  }

  quit() {
    if (!this.confirming) {
      this.confirming = true;
      this.quitBtn.label.setText('Tap again to quit');
      this.hint.setText("Today's progress will be lost.\nYour café resumes from the start of this day.");
      return;
    }
    reloadRun();
    this.scene.stop('Cafe');
    this.scene.start('Menu');
  }

  onBack() {
    this.resume();
  }
}
