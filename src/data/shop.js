// Shop catalogue: upgrades, staff, decorations, album sets, rent.
import { RUN_WEEKS } from '../config.js';

export const SETS = {
  farm: { name: 'Farm Friends', decor: 'hay' },
  house: { name: 'House Pets', decor: 'flowers' },
  forest: { name: 'Forest Folk', decor: 'pines' },
  water: { name: 'Water Pals', decor: 'pond' },
  wild: { name: 'Wild Ones', decor: 'gazebo' },
  bugs: { name: 'Creepy Crawlies', decor: 'bugjar' },
  mythic: { name: 'Mythic Guests', decor: 'hearth' },
};
export const SET_ORDER = Object.keys(SETS);
export const SET_BONUS = 0.05; // +5% coins per completed album set

export const UPGRADES = {
  tables: { name: 'Extra Table', icon: 'table', desc: 'Seat one more customer.', max: 9, base: 4, costs: [150, 250, 400, 600, 850] },
  tray: { name: 'Bigger Tray', icon: 'tray', desc: 'Carry one more dish.', max: 4, base: 2, costs: [300, 700] },
  oven: { name: 'Better Stoves', icon: 'oven', desc: 'All dishes cook 15% faster.', max: 3, base: 0, costs: [200, 450, 800] },
};

export const STAFF = {
  fishing: { name: 'Fisher', desc: 'Fish cooks twice as fast.', cost: 250 },
  farming: { name: 'Farmer', desc: 'Carrot, berries, milk and grain cook faster.', cost: 300 },
  alchemy: { name: 'Alchemist', desc: 'Tea and potions brew twice as fast.', cost: 350 },
  hunting: { name: 'Hunter', desc: 'Stew and roast cook twice as fast.', cost: 400 },
  blacksmith: { name: 'Smith', desc: 'Sturdier pans: every dish 15% faster.', cost: 450 },
  diplomacy: { name: 'Host', desc: 'Greets guests: +20% patience for everyone.', cost: 400 },
  tailoring: { name: 'Tailor', desc: 'Comfy cushions: guests eat 30% faster.', cost: 350 },
  carpentry: { name: 'Carpenter', desc: 'Fixes burnt tables instantly.', cost: 200 },
  mining: { name: 'Prospector', desc: '+10% coins from every sale.', cost: 500 },
};

export const DECOR = {
  hay: { name: 'Hay Bales', desc: 'Farm animals visit more often.', cost: 220 },
  flowers: { name: 'Herb Garden', desc: 'House pets visit more often.', cost: 220 },
  pines: { name: 'Pine Corner', desc: 'Forest folk visit more often.', cost: 260 },
  pond: { name: 'Little Pond', desc: 'Water pals visit more often.', cost: 260 },
  gazebo: { name: 'Sun Gazebo', desc: 'Wild ones visit more often.', cost: 300 },
  bugjar: { name: 'Compost Bowl', desc: 'Creepy crawlies visit more often.', cost: 200 },
  hearth: { name: 'Dragon Hearth', desc: 'Dragons and other mythic guests start to visit.', cost: 450 },
  moon: { name: 'Moon Lantern', desc: 'Night pets visit all day long.', cost: 280 },
};
export const DECOR_PATIENCE = 0.04; // each decoration: +4% patience

const RENT = [600, 1500, 3000, 5000];
export function rentForWeek(week) {
  if (week <= RUN_WEEKS) return RENT[week - 1];
  return RENT[RUN_WEEKS - 1] + (week - RUN_WEEKS) * 2500;
}
