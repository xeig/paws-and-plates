// Trophies: long-term goals across every café, each paying pawprints once.
// `stat` names a value from trophyStats() in sim/achievements.js; the trophy
// unlocks when that value reaches `target`. Tabs group them on the screen.
export const TROPHY_TABS = ['Café', 'Guests', 'Album'];

export const TROPHIES = [
  // Café: running and saving cafés
  { id: 'rent1', tab: 'Café', icon: 'icon_rent', name: 'Landlord Happy', desc: 'Pay the rent for the first time.', stat: 'rents', target: 1, paw: 2 },
  { id: 'earn2k', tab: 'Café', icon: 'icon_gold', name: 'Pocket Money', desc: 'Earn 2,000 coins in total.', stat: 'earned', target: 2000, paw: 2 },
  { id: 'earn10k', tab: 'Café', icon: 'icon_gold', name: 'Busy Till', desc: 'Earn 10,000 coins in total.', stat: 'earned', target: 10000, paw: 4 },
  { id: 'earn50k', tab: 'Café', icon: 'icon_chest', name: 'Café Fortune', desc: 'Earn 50,000 coins in total.', stat: 'earned', target: 50000, paw: 8 },
  { id: 'win1', tab: 'Café', icon: 'icon_cafe', name: 'Café Saved', desc: 'Pay all 4 weeks of rent in one café.', stat: 'wins', target: 1, paw: 8 },
  { id: 'day35', tab: 'Café', icon: 'icon_comet', name: 'Endless Spirit', desc: 'Reach day 35 (Endless mode).', stat: 'bestDay', target: 35, paw: 6 },

  // Guests: serving well
  { id: 'serve50', tab: 'Guests', icon: 'icon_tray', name: 'First Regulars', desc: 'Serve 50 guests in total.', stat: 'served', target: 50, paw: 2 },
  { id: 'serve250', tab: 'Guests', icon: 'icon_tray', name: 'Full House', desc: 'Serve 250 guests in total.', stat: 'served', target: 250, paw: 4 },
  { id: 'serve1000', tab: 'Guests', icon: 'icon_table', name: 'Local Legend', desc: 'Serve 1,000 guests in total.', stat: 'served', target: 1000, paw: 8 },
  { id: 'combo3', tab: 'Guests', icon: 'icon_fire', name: 'On a Roll', desc: 'Reach a ×3 combo.', stat: 'bestCombo', target: 3, paw: 2 },
  { id: 'combo5', tab: 'Guests', icon: 'icon_fire', name: 'Unstoppable', desc: 'Reach a ×5 combo.', stat: 'bestCombo', target: 5, paw: 4 },
  { id: 'calm', tab: 'Guests', icon: 'heart', name: 'Happy Crowd', desc: 'Finish a day (10+ guests) with no angry guests.', stat: 'calmDays', target: 1, paw: 3 },
  { id: 'tips1k', tab: 'Guests', icon: 'icon_gold', name: 'Tip Jar', desc: 'Collect 1,000 coins in tips.', stat: 'tips', target: 1000, paw: 3 },
  { id: 'special25', tab: 'Guests', icon: 'icon_oven', name: 'Chef’s Choice', desc: 'Serve the daily special 25 times.', stat: 'specials', target: 25, paw: 3 },

  // Album: meeting pets
  { id: 'pets10', tab: 'Album', icon: 'icon_book', name: 'New Friends', desc: 'Meet 10 different pets.', stat: 'pets', target: 10, paw: 2 },
  { id: 'pets25', tab: 'Album', icon: 'icon_book', name: 'Pet Pal', desc: 'Meet 25 different pets.', stat: 'pets', target: 25, paw: 4 },
  { id: 'pets50', tab: 'Album', icon: 'icon_book', name: 'Know Them All', desc: 'Meet all 50 pets.', stat: 'pets', target: 50, paw: 10 },
  { id: 'set1', tab: 'Album', icon: 'medal_farm', name: 'Collector', desc: 'Complete a pet set.', stat: 'sets', target: 1, paw: 3 },
  { id: 'eggs10', tab: 'Album', icon: 'egg', name: 'Egg Hunter', desc: 'Find 10 surprise eggs.', stat: 'eggs', target: 10, paw: 3 },
];
