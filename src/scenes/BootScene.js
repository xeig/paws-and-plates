// Loads every image and draws the generated textures (room, tables, stations).
import Phaser from 'phaser';
import { W, H, C, STATION_W, STATION_H } from '../config.js';
import { PETS } from '../data/pets.js';
import { FOOD_ORDER } from '../data/foods.js';
import { STAFF, DECOR, SET_ORDER } from '../data/shop.js';
import { text } from '../ui.js';

const ICONS = ['gold', 'table', 'tray', 'oven', 'chest', 'rent', 'cafe', 'book', 'star', 'fire', 'moonnight', 'comet'];
const UI = ['card_bg', 'book', 'page', 'ring', 'cross', 'hourglass', 'alert', 'question', 'next', 'prev', 'quill', 'skull', 'divider', 'book_icon'];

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
    this.makeTextures();
    this.scene.start('Menu');
  }

  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // Wooden floor planks
    const fw = W, fh = 1000;
    g.fillStyle(0xc08a57).fillRect(0, 0, fw, fh);
    for (let row = 0; row < fh / 100; row++) {
      const off = (row % 2) * 180;
      for (let x = -off; x < fw; x += 360) {
        const shade = [0xc89462, 0xb98350, 0xc48d5b][(row + x / 360) % 3 | 0];
        g.fillStyle(shade).fillRect(x + 3, row * 100 + 3, 354, 94);
        g.fillStyle(0xffffff, 0.06).fillRect(x + 3, row * 100 + 3, 354, 12);
      }
    }
    g.generateTexture('floor', fw, fh);
    g.clear();

    // Wall with wallpaper stripes and a door
    g.fillStyle(0x7d9b76).fillRect(0, 0, W, 180);
    for (let x = 0; x < W; x += 60) g.fillStyle(0x88a681).fillRect(x, 0, 30, 180);
    g.fillStyle(0x5b3a22).fillRect(0, 160, W, 20);
    g.fillStyle(0x4a2e1c).fillRoundedRect(W / 2 - 95, 30, 190, 150, { tl: 90, tr: 90, bl: 0, br: 0 });
    g.fillStyle(0x7a4b2a).fillRoundedRect(W / 2 - 80, 44, 160, 136, { tl: 80, tr: 80, bl: 0, br: 0 });
    g.fillStyle(0xf0b62e).fillCircle(W / 2 + 50, 120, 9);
    g.generateTexture('wall', W, 180);
    g.clear();

    // Round café table
    g.fillStyle(0x000000, 0.22).fillEllipse(130, 92, 250, 110);
    g.fillStyle(0x6b4226).fillEllipse(130, 78, 240, 110);
    g.fillStyle(0x9a6a3f).fillEllipse(130, 70, 236, 100);
    g.fillStyle(0xb98350).fillEllipse(130, 66, 200, 78);
    g.fillStyle(0xffffff, 0.12).fillEllipse(110, 56, 120, 30);
    g.generateTexture('table', 260, 150);
    g.clear();

    // Kitchen station panel
    const sw = STATION_W, sh = STATION_H;
    g.fillStyle(0x000000, 0.25).fillRoundedRect(4, 10, sw - 8, sh - 12, 26);
    g.fillStyle(0xf6e7c8).fillRoundedRect(0, 0, sw - 8, sh - 14, 26);
    g.fillStyle(0xe5cfa4).fillRoundedRect(10, sh - 80, sw - 28, 52, 16);
    g.lineStyle(6, C.darkHex).strokeRoundedRect(3, 3, sw - 14, sh - 20, 24);
    g.generateTexture('station', sw, sh);
    g.clear();

    // Egg
    g.fillStyle(0x000000, 0.2).fillEllipse(34, 82, 54, 16);
    g.fillStyle(0xfdf6e6).fillEllipse(34, 44, 56, 72);
    g.fillStyle(0xffffff).fillEllipse(26, 32, 18, 24);
    g.lineStyle(4, 0xb59a72).strokeEllipse(34, 44, 56, 72);
    g.generateTexture('egg', 70, 92);
    g.clear();

    // Soft shadow
    g.fillStyle(0x000000, 0.25).fillEllipse(80, 20, 160, 40);
    g.generateTexture('shadow', 160, 40);
    g.clear();

    // Star
    const star = (cx, cy, r, color) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.45 : r;
        pts.push(new Phaser.Geom.Point(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr));
      }
      g.fillStyle(color).fillPoints(pts, true);
    };
    star(24, 26, 24, 0x3b2416);
    star(24, 24, 19, 0xffd54a);
    g.generateTexture('star_on', 48, 50);
    g.clear();
    star(24, 26, 24, 0x3b2416);
    star(24, 24, 19, 0x7a6a5e);
    g.generateTexture('star_off', 48, 50);
    g.clear();

    // Pause icon
    g.fillStyle(C.creamHex).fillRoundedRect(18, 12, 20, 66, 6).fillRoundedRect(52, 12, 20, 66, 6);
    g.generateTexture('pause_icon', 90, 90);
    g.destroy();
  }
}
