// Loads every image, then draws the generated textures (see art.js).
import Phaser from 'phaser';
import { W, H, C } from '../config.js';
import { PETS } from '../data/pets.js';
import { FOOD_ORDER } from '../data/foods.js';
import { STAFF, DECOR, SET_ORDER } from '../data/shop.js';
import { text } from '../ui.js';
import { makeTextures } from '../art.js';
import { state } from '../systems/state.js';

const ICONS = ['gold', 'table', 'tray', 'oven', 'chest', 'rent', 'cafe', 'book', 'star', 'fire', 'moonnight', 'comet'];
const UI = ['card_bg', 'book', 'page', 'ring', 'cross', 'hourglass', 'alert', 'question', 'next', 'prev', 'quill', 'skull', 'divider', 'book_icon',
  'btn_green', 'btn_gold', 'btn_blue', 'btn_red', 'btn_grey',
  'tg_sound', 'tg_sound_off', 'tg_music', 'tg_music_off', 'tg_vibra', 'tg_vibra_off'];

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const bar = this.add.graphics();
    const label = text(this, W / 2, H / 2 - 80, 'Opening the café…', 56);
    this.load.on('progress', (p) => {
      bar.clear();
      bar.fillStyle(C.darkHex).fillRoundedRect(W / 2 - 300, H / 2, 600, 40, 20);
      bar.fillStyle(C.goldHex).fillRoundedRect(W / 2 - 296, H / 2 + 4, 592 * p, 32, 16);
    });
    this.load.on('complete', () => label.destroy());

    const base = 'assets/';
    PETS.forEach((p) => this.load.image(`pet_${p.id}`, `${base}pets/${p.id}.webp`));
    FOOD_ORDER.forEach((f) => this.load.image(`food_${f}`, `${base}food/${f}.webp`));
    Object.keys(DECOR).forEach((d) => this.load.image(`decor_${d}`, `${base}decor/${d}.webp`));
    Object.keys(STAFF).forEach((s) => this.load.image(`staff_${s}`, `${base}staff/${s}.webp`));
    SET_ORDER.forEach((s) => this.load.image(`medal_${s}`, `${base}medals/${s}.webp`));
    ICONS.forEach((i) => this.load.image(`icon_${i}`, `${base}icons/${i}.webp`));
    UI.forEach((u) => this.load.image(`ui_${u}`, `${base}ui/${u}.webp`));
  }

  create() {
    makeTextures(this, state.meta.theme);
    this.scene.start('Menu');
  }
}
