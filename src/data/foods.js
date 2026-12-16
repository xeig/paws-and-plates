// Menu items. `staff` is the profession badge that speeds this dish up.
export const FOODS = {
  fish: { name: 'Fish', price: 8, prep: 1.6, cost: 0, staff: 'fishing' },
  carrot: { name: 'Carrot', price: 6, prep: 1.2, cost: 0, staff: 'farming' },
  berries: { name: 'Berries', price: 7, prep: 1.4, cost: 0, staff: 'farming' },
  tea: { name: 'Herb Tea', price: 8, prep: 1.8, cost: 0, staff: 'alchemy' },
  milk: { name: 'Frothy Milk', price: 10, prep: 1.6, cost: 150, staff: 'farming' },
  grain: { name: 'Grain Bowl', price: 9, prep: 1.5, cost: 180, staff: 'farming' },
  stew: { name: 'Hearty Stew', price: 14, prep: 2.4, cost: 320, staff: 'hunting' },
  roast: { name: 'Roast', price: 16, prep: 2.6, cost: 380, staff: 'hunting' },
  potion: { name: 'Magic Potion', price: 24, prep: 3.0, cost: 600, staff: 'alchemy' },
};

export const FOOD_ORDER = ['fish', 'carrot', 'berries', 'tea', 'milk', 'grain', 'stew', 'roast', 'potion'];
export const STARTER_MENU = ['fish', 'carrot', 'berries', 'tea'];

// Daily special: one dish a calendar day pays more; the first cafÃ© day played
// each calendar day gives bonus coins (see rules.dailySpecial / dailyBonus).
export const DAILY = { specialMult: 1.3, bonusBase: 15, bonusPerDay: 5 };
