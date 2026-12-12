// The café room: floor, wall, decorations and ambience that grows with
// reputation (fairy lights at 3 stars, potted plants at 4).
import { W, WALL_Y, FLOOR_Y, KITCHEN_Y } from '../../config.js';
import { fit } from '../../ui.js';

const DECOR_SPOTS = [65, 170, 275, 380, 700, 805, 910, 1015];

export default class Room {
  constructor(scene, run) {
    this.s = scene;
    this.run = run;
    scene.add.image(0, FLOOR_Y, 'floor').setOrigin(0, 0);
    scene.add.image(0, WALL_Y, 'wall').setOrigin(0, 0);
    this.decor();
    this.counter();
    this.lights = [];
    this.plants = [];
    this.ambience(run.rep, true);
  }

  decor() {
    this.run.decor.forEach((d, i) => {
      if (i >= DECOR_SPOTS.length) return;
      const img = fit(this.s.add.image(DECOR_SPOTS[i], WALL_Y + 92, `decor_${d}`), 96, 96);
      this.s.tweens.add({ targets: img, y: img.y - 6, duration: 1400 + i * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  counter() {
    const g = this.s.add.graphics().setDepth(1500);
    g.fillStyle(0x4a2e1c).fillRect(0, KITCHEN_Y, W, 1920 - KITCHEN_Y);
    g.fillStyle(0x8a5a36).fillRect(0, KITCHEN_Y, W, 26);
    g.fillStyle(0xa8743f).fillRect(0, KITCHEN_Y, W, 8);
    // tiled kitchen backsplash behind the stations
    for (let y = KITCHEN_Y + 160; y < 1920; y += 60) {
      for (let x = (y / 60) % 2 ? 0 : -30; x < W; x += 60) g.fillStyle(0x553522).fillRect(x + 2, y + 2, 56, 56);
    }
  }

  // Called whenever reputation changes.
  ambience(rep, instant = false) {
    const s = this.s;
    const wantLights = rep >= 3;
    if (wantLights && !this.lights.length) {
      const g = s.add.graphics().setDepth(50);
      g.lineStyle(3, 0x3b2416, 0.8);
      g.beginPath();
      const pts = [];
      // below the goals strip, above the decorations
      for (let x = 0; x <= W; x += 54) pts.push({ x, y: WALL_Y + 66 + Math.sin((x / W) * Math.PI * 4) * 10 });
      g.moveTo(pts[0].x, pts[0].y);
      pts.forEach((p) => g.lineTo(p.x, p.y));
      g.strokePath();
      this.lights.push(g);
      const colors = [0xffd54a, 0xff8f6b, 0x9fe3a3, 0x8fc8ff];
      pts.slice(1, -1).forEach((p, i) => {
        if (Math.abs(p.x - W / 2) < 110) return; // keep the door clear
        const b = s.add.image(p.x, p.y + 10, 'bulb').setDepth(51).setTint(colors[i % colors.length]).setAlpha(instant ? 1 : 0);
        s.tweens.add({ targets: b, alpha: { from: 1, to: 0.45 }, duration: 700 + (i % 5) * 160, yoyo: true, repeat: -1, delay: (i % 7) * 120 });
        this.lights.push(b);
      });
    } else if (!wantLights && this.lights.length) {
      this.lights.forEach((l) => l.destroy());
      this.lights = [];
    }

    const wantPlants = rep >= 4;
    if (wantPlants && !this.plants.length) {
      for (const [x, y] of [[48, KITCHEN_Y - 10], [W - 48, KITCHEN_Y - 10]]) {
        const key = this.s.textures.exists('room_plant') ? 'room_plant' : 'decor_flowers';
        const p = fit(s.add.image(x, y, key), 120, 150).setOrigin(0.5, 1).setDepth(y);
        if (!instant) {
          const sc = p.scale;
          p.setScale(0);
          s.tweens.add({ targets: p, scale: sc, duration: 400, ease: 'Back.easeOut' });
        }
        this.plants.push(p);
      }
    } else if (!wantPlants && this.plants.length) {
      this.plants.forEach((p) => p.destroy());
      this.plants = [];
    }
  }
}
