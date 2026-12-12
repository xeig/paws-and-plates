// Permanent upgrades bought with pawprints, which every finished café earns.
// Perks change how each new café starts; themes only change the look.
export const PERKS = {
  savings: { name: 'Nest Egg', desc: 'Start every café with +60 coins.', costs: [5, 10, 15] },
  patience: { name: 'Cozy Chairs', desc: '+5% patience for every guest.', costs: [8, 14, 20] },
  charm: { name: 'Famous Recipes', desc: '+4% coins from every sale.', costs: [10, 16, 24] },
  milk: { name: 'Dairy Deal', desc: 'Start with Frothy Milk on the menu.', costs: [12] },
  table: { name: 'Bigger Room', desc: 'Start with 5 tables instead of 4.', costs: [20] },
};
export const PERK_ORDER = Object.keys(PERKS);

// Café colour themes (floor and wallpaper tints).
export const THEMES = {
  mint: { name: 'Mint', cost: 0, wall: 0x7d9b76, stripe: 0x88a681, floor: [0xc89462, 0xb98350, 0xc48d5b], base: 0xc08a57 },
  rose: { name: 'Rose', cost: 6, wall: 0xc98a8f, stripe: 0xd49aa0, floor: [0xd4a27a, 0xc59168, 0xcf9c72], base: 0xc8946a },
  sunny: { name: 'Sunny', cost: 8, wall: 0xd9b75a, stripe: 0xe3c46c, floor: [0xb98a5c, 0xab7c4f, 0xb48556], base: 0xa87a4e },
  night: { name: 'Night', cost: 10, wall: 0x4c5d86, stripe: 0x566996, floor: [0x8f6a4f, 0x825e44, 0x8a654b], base: 0x7a5840 },
  // Supporter Pack only (not bought with pawprints)
  golden: { name: 'Golden Hour', supporter: true, wall: 0xe39a55, stripe: 0xeeab68, floor: [0xa8703f, 0x996335, 0xa26a3b], base: 0x8f5d31 },
};
export const THEME_ORDER = Object.keys(THEMES);

// Pawprints earned when a café ends (win or lose).
export const PAW = { perDay: 1, perRent: 3, win: 15 };

// Optional rewards (watch an ad, or claim free with the Supporter Pack).
// See docs/planning/monetisation.md.
export const REWARDS = {
  bonusTips: 0.15, // R1: share of the day's dish + tip coins (not goal coins), once per day, from day 2
  rentHelp: 0.5, // R2: covers a rent shortfall up to this share of the rent, once per run
  pawMult: 2, // R3: pawprints from this run ×2, once per run
};

// One-time purchase. Product id must match Play Console.
export const SUPPORTER = { id: 'supporter_pack', paw: 30, theme: 'golden' };
