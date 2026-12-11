// Global constants. Base resolution is portrait 1080x1920, scaled to fit.
export const W = 1080;
export const H = 1920;

export const FONT = '"Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif';

export const DAY_LENGTH = 100; // seconds the café is open each day
export const DAYS_PER_WEEK = 7;
export const RUN_WEEKS = 4; // classic run length
export const BASE_PATIENCE = 26; // seconds before an average pet gets angry
export const BASE_EAT = 4; // seconds an average pet takes to eat
export const START_COINS = 40;

export const C = {
  ink: '#4a2e1c',
  cream: '#fff3dc',
  gold: '#ffd54a',
  red: '#e0553f',
  green: '#6cbf4f',
  stroke: '#3b2416',
  woodHex: 0x8a5a36,
  darkHex: 0x3b2416,
  creamHex: 0xfff3dc,
  greenHex: 0x5fa84f,
  redHex: 0xd65745,
  goldHex: 0xf0b62e,
  greyHex: 0x9a8f86,
  blueHex: 0x4f8fbf,
};

// Table spots on the café floor, in the order they are unlocked.
export const TABLE_SLOTS = [
  [220, 560], [860, 560], [220, 870], [860, 870],
  [540, 560], [540, 870], [220, 1170], [860, 1170], [540, 1170],
];

export const HUD_H = 150;
export const WALL_Y = 150; // wall strip 150..330
export const FLOOR_Y = 330; // floor 330..1270
export const KITCHEN_Y = 1270;
export const DOOR = { x: 540, y: 330 };

// Kitchen: 2 rows x 5 stations at the bottom (thumb zone).
export const STATION_W = 200;
export const STATION_H = 220;
export const stationPos = (i) => [108 + 216 * (i % 5), 1568 + 232 * Math.floor(i / 5)];

export const TRAY_Y = 1350;
export const PET_H = 180; // drawn pet height at size 1
