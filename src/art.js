// Textures drawn in code at start-up: the café room (in the chosen colour
// theme), tables, stations, eggs, stars and small effect sprites.
import Phaser from 'phaser';
import { W, C, STATION_W, STATION_H } from './config.js';
import { THEMES } from './data/perks.js';

// Floor and wallpaper depend on the café theme; call again after a change.
export function makeRoomTextures(scene, themeKey = 'mint') {
  const th = THEMES[themeKey] || THEMES.mint;
  for (const key of ['floor', 'wall']) if (scene.textures.exists(key)) scene.textures.remove(key);
  const g = scene.make.graphics({ x: 0, y: 0 }, false);

  // Wooden floor planks
  const fw = W, fh = 1000;
  g.fillStyle(th.base).fillRect(0, 0, fw, fh);
  for (let row = 0; row < fh / 100; row++) {
    const off = (row % 2) * 180;
    for (let x = -off; x < fw; x += 360) {
      const shade = th.floor[(row + x / 360) % 3 | 0];
      g.fillStyle(shade).fillRect(x + 3, row * 100 + 3, 354, 94);
      g.fillStyle(0xffffff, 0.06).fillRect(x + 3, row * 100 + 3, 354, 12);
      g.fillStyle(0x000000, 0.05).fillCircle(x + 40, row * 100 + 50, 4).fillCircle(x + 320, row * 100 + 50, 4);
    }
  }
  // a soft rug under the middle of the room
  g.fillStyle(0x000000, 0.06).fillRoundedRect(150, 140, fw - 300, fh - 260, 60);
  g.lineStyle(10, 0xffffff, 0.07).strokeRoundedRect(180, 170, fw - 360, fh - 320, 50);
  g.generateTexture('floor', fw, fh);
  g.clear();

  // Wall: wallpaper stripes, wainscot, picture rail, door with a little awning
  g.fillStyle(th.wall).fillRect(0, 0, W, 180);
  for (let x = 0; x < W; x += 60) g.fillStyle(th.stripe).fillRect(x, 0, 30, 180);
  g.fillStyle(0x000000, 0.1).fillRect(0, 0, W, 10);
  g.fillStyle(0x6b4226).fillRect(0, 118, W, 62);
  for (let x = 10; x < W; x += 90) g.fillStyle(0x5b3a22).fillRect(x, 128, 70, 42);
  g.fillStyle(0x8a5a36).fillRect(0, 112, W, 10);
  g.fillStyle(0x3b2416).fillRect(0, 170, W, 10);
  // door
  g.fillStyle(0x3b2416).fillRoundedRect(W / 2 - 100, 22, 200, 158, { tl: 96, tr: 96, bl: 0, br: 0 });
  g.fillStyle(0x7a4b2a).fillRoundedRect(W / 2 - 84, 36, 168, 144, { tl: 84, tr: 84, bl: 0, br: 0 });
  g.fillStyle(0xffe9a8, 0.55).fillRoundedRect(W / 2 - 60, 52, 120, 50, { tl: 60, tr: 60, bl: 4, br: 4 });
  g.fillStyle(0x5b3a22).fillRect(W / 2 - 2, 52, 4, 50);
  g.fillStyle(0xf0b62e).fillCircle(W / 2 + 54, 124, 9);
  g.generateTexture('wall', W, 180);
  g.destroy();
}

export function makeTextures(scene, themeKey) {
  makeRoomTextures(scene, themeKey);
  const g = scene.make.graphics({ x: 0, y: 0 }, false);

  // Round café table with a tablecloth edge
  g.fillStyle(0x000000, 0.22).fillEllipse(130, 96, 250, 110);
  g.fillStyle(0x6b4226).fillEllipse(130, 80, 240, 110);
  g.fillStyle(0x9a6a3f).fillEllipse(130, 70, 236, 100);
  g.fillStyle(0xf6e7c8).fillEllipse(130, 66, 196, 76);
  g.lineStyle(5, 0xd65745, 0.8).strokeEllipse(130, 66, 180, 66);
  g.fillStyle(0xffffff, 0.18).fillEllipse(110, 56, 110, 26);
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

  // Stars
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

  // Sparkle (4-point star)
  g.fillStyle(0xffffff).fillPoints([
    new Phaser.Geom.Point(16, 0), new Phaser.Geom.Point(20, 12), new Phaser.Geom.Point(32, 16), new Phaser.Geom.Point(20, 20),
    new Phaser.Geom.Point(16, 32), new Phaser.Geom.Point(12, 20), new Phaser.Geom.Point(0, 16), new Phaser.Geom.Point(12, 12),
  ], true);
  g.generateTexture('sparkle', 32, 32);
  g.clear();

  // Heart
  g.fillStyle(0x3b2416).fillCircle(15, 16, 13).fillCircle(35, 16, 13).fillTriangle(3, 22, 47, 22, 25, 46);
  g.fillStyle(0xff6b7d).fillCircle(15, 16, 10).fillCircle(35, 16, 10).fillTriangle(6, 21, 44, 21, 25, 42);
  g.fillStyle(0xffffff, 0.6).fillCircle(12, 12, 4);
  g.generateTexture('heart', 50, 48);
  g.clear();

  // Steam puff / dust cloud
  g.fillStyle(0xffffff).fillCircle(24, 24, 22);
  g.generateTexture('puff', 48, 48);
  g.clear();

  // Fairy-light bulb
  g.fillStyle(0xffffff, 0.35).fillCircle(14, 14, 14);
  g.fillStyle(0xffffff).fillCircle(14, 14, 7);
  g.generateTexture('bulb', 28, 28);
  g.clear();

  // Pawprint (perk currency)
  const paw = (ox, oy, col) => {
    g.fillStyle(col).fillEllipse(ox + 40, oy + 52, 44, 36);
    g.fillEllipse(ox + 16, oy + 28, 16, 22).fillEllipse(ox + 32, oy + 16, 16, 22);
    g.fillEllipse(ox + 50, oy + 16, 16, 22).fillEllipse(ox + 65, oy + 28, 16, 22);
  };
  paw(2, 4, 0x3b2416);
  paw(0, 0, 0xf0b62e);
  g.generateTexture('paw', 84, 80);
  g.clear();

  // "Watch an ad" icon: a little screen with a play triangle
  g.fillStyle(0x3b2416).fillRoundedRect(2, 6, 84, 64, 14);
  g.fillStyle(0xfff6e3).fillRoundedRect(0, 2, 84, 64, 14);
  g.fillStyle(0xe0573a).fillTriangle(32, 16, 32, 52, 60, 34);
  g.generateTexture('ad_play', 88, 72);
  g.clear();

  // Trophy cup (Trophies screen, menu button, trophy pop-ups)
  g.fillStyle(0x3b2416);
  g.fillRoundedRect(14, 6, 72, 54, { tl: 6, tr: 6, bl: 30, br: 30 }); // cup outline
  g.fillCircle(14, 24, 16).fillCircle(86, 24, 16); // handles
  g.fillRect(40, 56, 20, 20).fillRoundedRect(24, 72, 52, 22, 6); // stem, base
  g.fillStyle(0xf0b62e);
  g.fillRoundedRect(19, 10, 62, 46, { tl: 4, tr: 4, bl: 26, br: 26 });
  g.fillStyle(0x3b2416).fillCircle(14, 24, 8).fillCircle(86, 24, 8); // handle holes
  g.fillStyle(0xf0b62e).fillRect(44, 56, 12, 18).fillRoundedRect(28, 76, 44, 14, 4);
  g.fillStyle(0xffe08a).fillRoundedRect(27, 14, 12, 30, 5); // shine
  g.fillStyle(0xfff6e3).fillCircle(50, 32, 9);
  g.generateTexture('trophy', 100, 96);
  g.clear();

  // Potted plant (café decoration at 4 stars; room.js 'room_plant').
  // Leaves are rotated ellipses drawn as polygons, dark outline first.
  const leaf = (cx, cy, len, wid, ang, col, grow = 0, alpha = 1) => {
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const t = (i / 20) * Math.PI * 2;
      const x = Math.cos(t) * (len / 2 + grow);
      const y = Math.sin(t) * (wid / 2 + grow);
      pts.push({
        x: cx + x * Math.cos(ang) - y * Math.sin(ang),
        y: cy + x * Math.sin(ang) + y * Math.cos(ang),
      });
    }
    g.fillStyle(col, alpha).fillPoints(pts, true);
  };
  const leaves = [ // [angle (rad from right), length, colour]
    [-2.55, 58, 0x4f9a3e], [-0.6, 58, 0x4f9a3e], [-2.15, 66, 0x5fb04a],
    [-1.0, 66, 0x5fb04a], [-1.85, 72, 0x6cc255], [-1.3, 72, 0x6cc255], [-1.57, 76, 0x7ed264],
  ];
  const at = (a, l) => [60 + Math.cos(a) * l * 0.5, 90 + Math.sin(a) * l * 0.5];
  for (const [a, l] of leaves) { const [x, y] = at(a, l); leaf(x, y, l, 26, a, 0x2e4a1e, 3); }
  for (const [a, l, col] of leaves) {
    const [x, y] = at(a, l);
    leaf(x, y, l, 26, a, col);
    leaf(x + Math.cos(a) * 4, y + Math.sin(a) * 4, l * 0.55, 5, a, 0xffffff, 0, 0.35); // vein highlight
  }
  // clay pot: outline, body, rim, shine
  g.fillStyle(0x3b2416).fillPoints([{ x: 14, y: 94 }, { x: 106, y: 94 }, { x: 94, y: 149 }, { x: 26, y: 149 }], true);
  g.fillStyle(0xc4673d).fillPoints([{ x: 22, y: 104 }, { x: 98, y: 104 }, { x: 89, y: 145 }, { x: 31, y: 145 }], true);
  g.fillStyle(0xdd8150).fillRoundedRect(17, 97, 86, 14, 5);
  g.fillStyle(0xffffff, 0.22).fillRect(34, 114, 9, 26);
  g.generateTexture('room_plant', 120, 150);
  g.clear();

  // Pause icon
  g.fillStyle(C.creamHex).fillRoundedRect(18, 12, 20, 66, 6).fillRoundedRect(52, 12, 20, 66, 6);
  g.generateTexture('pause_icon', 90, 90);
  g.destroy();
}
