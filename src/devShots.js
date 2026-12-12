// Dev-only store-screenshot mode: open http://localhost:5173/?shot=<name> and
// the game sets up that scene with sample progress, then sets
// document.title = 'shot-ready'. Never bundled in release builds (main.js only
// imports it when import.meta.env.DEV). Used by docs/store/make-screenshots.ps1.
import { state, startRun, saveMeta } from './systems/state.js';
import { PETS } from './data/pets.js';
import { makeRoomTextures } from './art.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function progress(theme, petCount) {
  const m = state.meta;
  m.tutorialDone = true;
  m.discovered = {};
  m.settings = { sound: true, music: true, haptics: true }; // shown as 'on' in shots
  PETS.slice(0, petCount).forEach((p) => (m.discovered[p.id] = true));
  Object.keys(m.discovered).forEach((id) => (m.seenQuirks[PETS.find((p) => p.id === id)?.quirk] = true));
  m.pawprints = 23;
  m.perks = { savings: 2, patience: 1, milk: 1 };
  m.themes = ['mint', 'rose', 'sunny', 'night'];
  m.theme = theme;
  m.bestDay = 19;
  m.wins = 1;
  saveMeta();
  // swap the room art now, before any scene that shows it starts; the menu
  // must drop its images first or it would draw a deleted texture
  window.__game.scene.getScene('Menu').children.removeAll(true);
  makeRoomTextures(window.__game.scene.getScene('Boot'), theme);
}

function richRun(day, extra = {}) {
  startRun('classic');
  const r = state.run;
  Object.assign(r, {
    day, coins: 1840, rep: 4.4, tables: 6, tray: 3, oven: 1,
    menu: ['fish', 'carrot', 'berries', 'tea', 'milk', 'grain'],
    staff: ['fishing', 'diplomacy'], decor: ['hay', 'flowers', 'pond', 'pines', 'moon'],
    ...extra,
  });
  r.awarded.days = day - 1;
  return r;
}

// A light-handed helper that serves sometimes, so guests pile up for the photo.
function act(c) {
  const sim = c.sim;
  const waiting = sim.customers.filter((x) => x.state === 'waiting');
  for (const w of waiting) if (w.order.some((o) => (o === 'any' ? sim.tray.length : sim.tray.includes(o)))) return c.tapTable(w.table.i);
  for (const w of waiting) {
    const s = sim.stations.find((x) => w.order.includes(x.food) && !x.cooking && !x.cat);
    if (s && sim.pending() < sim.run.tray) return c.tapStation(s.i);
  }
}

async function playFor(game, seconds, skill, { calm = true } = {}) {
  const c = game.scene.getScene('Cafe');
  while (!game.scene.isActive('Cafe') || !c.hud) await wait(50);
  if (calm) c.hud.banner = () => {}; // keep the photo clear of pop-ups
  // Only this loop moves the day forward; the scene's own frames just animate.
  if (!c.step) {
    c.step = c.update.bind(c);
    c.update = () => {};
  }
  for (let i = 0; i < seconds * 10 && !c.ended; i++) {
    if (Math.random() < skill) act(c);
    c.step(0, 100);
    if (i % 40 === 0) await wait(0);
  }
  return c;
}

// Seat a guest at every free table (natural orders), start a couple of dishes,
// then step a moment so everyone has sat down.
async function fill(game, leaveFree = 1) {
  const c = game.scene.getScene('Cafe');
  const sim = c.sim;
  const free = sim.tables.filter((t) => !t.pet && !t.burnt && !sim.customers.some((x) => x.table === t));
  free.slice(leaveFree).forEach((t) => {
    const def = sim.pickPet();
    if (def.quirk !== 'cat' && def.quirk !== 'onion') sim.seat(def, t);
  });
  sim.stations.slice(1, 3).forEach((st) => c.tapStation(st.i));
  for (let i = 0; i < 12; i++) c.step(0, 100);
  // drain patience a little, unevenly, so the rings show different colours
  sim.customers.forEach((x, i) => (x.patience = x.maxP * (1 - 0.18 * (i % 4))));
}

const SHOTS = {
  async menu(game) {
    progress('mint', 40);
    richRun(12);
    game.scene.getScene('Menu').scene.restart();
  },
  async cafe(game) {
    progress('sunny', 30);
    richRun(9);
    game.scene.getScene('Menu').scene.start('Cafe');
    await wait(600);
    await playFor(game, 24, 0.35);
    await fill(game, 1);
  },
  async busy(game) {
    progress('night', 50);
    richRun(19, { tables: 8, menu: ['fish', 'carrot', 'berries', 'tea', 'milk', 'grain', 'stew', 'potion'], decor: ['hearth', 'moon', 'pond', 'pines', 'gazebo', 'hay'] });
    game.scene.getScene('Menu').scene.start('Cafe');
    await wait(600);
    await playFor(game, 30, 0.35);
    await fill(game, 0);
  },
  async report(game) {
    progress('rose', 35);
    richRun(6, { tables: 5 });
    game.scene.getScene('Menu').scene.start('Cafe');
    await wait(600);
    await playFor(game, 130, 0.55, { calm: false });
    while (!game.scene.isActive('Report')) await wait(100);
  },
  async album(game) {
    progress('mint', 44);
    game.scene.getScene('Menu').scene.start('Album', { from: 'Menu' });
  },
  async perks(game) {
    progress('rose', 20);
    game.scene.getScene('Menu').scene.start('Perks');
  },
};

export async function runShot(game, name) {
  localStorage.clear();
  while (!game.scene.isActive('Menu')) await wait(50);
  const shot = SHOTS[name];
  if (!shot) return;
  await shot(game);
  await wait(1500);
  game.scene.getScenes(true).forEach((s) => {
    s.cameras.main.resetFX(); // no half-finished fade in the picture
    if (s.scene.key === 'Cafe') s.scene.pause();
  });
  document.title = 'shot-ready';
}
