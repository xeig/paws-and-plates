import { t as tr } from '../i18n.js';
// All 50 customers.
// p = patience multiplier, tip = pay multiplier, eat = eating-time multiplier,
// size = sprite scale, unlock = first run day the pet can visit.
const P = (id, name, set, likes, unlock, o = {}) => ({
  id, name, set, likes, unlock, p: 1, tip: 1, eat: 1, size: 1, quirk: null, ...o,
});

export const PETS = [
  // Farm Friends
  P('a_hen1', 'Henrietta', 'farm', ['berries', 'grain'], 1, { quirk: 'egg', size: 0.75 }),
  P('a_hen2', 'Clucky', 'farm', ['grain', 'carrot'], 6, { quirk: 'egg', size: 0.75 }),
  P('pitech', 'Rooster', 'farm', ['grain', 'tea'], 4, { p: 0.75, tip: 1.2, size: 0.85 }),
  P('cow', 'Daisy', 'farm', ['carrot', 'grain'], 1, { p: 1.3, size: 1.05 }),
  P('goat', 'Billy', 'farm', ['carrot', 'berries'], 5, { quirk: 'goat', size: 0.9 }),
  P('pig', 'Truffle', 'farm', ['carrot', 'berries', 'stew'], 1, { quirk: 'hungry', size: 0.9 }),
  P('sheep', 'Woolly', 'farm', ['tea', 'grain'], 1, { p: 1.25, size: 0.9 }),
  P('pony', 'Pepper', 'farm', ['carrot', 'grain'], 7, { tip: 1.2 }),
  // House Pets
  P('cat1', 'Tabby', 'house', ['fish', 'milk'], 2, { quirk: 'nap', size: 0.85 }),
  P('cat2', 'Snowball', 'house', ['fish', 'milk'], 8, { quirk: 'nap', size: 0.85 }),
  P('cat3', 'Ginger', 'house', ['fish', 'tea'], 12, { quirk: 'nap', size: 0.85 }),
  P('dachshund', 'Frank', 'house', ['carrot', 'roast'], 1, { size: 0.9 }),
  P('a_parrot', 'Polly', 'house', ['berries', 'grain'], 9, { quirk: 'parrot', size: 0.8 }),
  P('tortoise', 'Shelly', 'house', ['carrot', 'berries'], 10, { p: 2, eat: 2, size: 0.8 }),
  // Forest Folk
  P('wolf', 'Lobo', 'forest', ['roast', 'fish'], 11, { p: 0.75, tip: 1.3 }),
  P('fox', 'Rusty', 'forest', ['berries', 'fish'], 1, { size: 0.9 }),
  P('bear', 'Bruno', 'forest', ['fish', 'berries'], 6, { quirk: 'hungry', size: 1.1 }),
  P('grizzly', 'Grizz', 'forest', ['roast', 'stew', 'fish'], 14, { quirk: 'hungry', tip: 1.4, size: 1.15 }),
  P('boar', 'Tusk', 'forest', ['carrot', 'stew'], 9, { p: 0.8 }),
  P('hedgehog', 'Spike', 'forest', ['berries', 'tea'], 4, { p: 1.3, size: 0.75 }),
  P('squirrel', 'Nutty', 'forest', ['berries', 'grain'], 3, { eat: 0.5, size: 0.75 }),
  P('owl', 'Hoot', 'forest', ['tea', 'fish'], 3, { quirk: 'night', size: 0.8 }),
  P('raccoon', 'Bandit', 'forest', ['fish', 'stew'], 2, { quirk: 'dash', size: 0.85 }),
  P('marten', 'Slinky', 'forest', ['fish', 'berries'], 10, { p: 0.75, size: 0.8 }),
  P('skunk', 'Stinky', 'forest', ['carrot', 'berries'], 2, { quirk: 'stink', size: 0.8 }),
  P('corbie', 'Corvus', 'forest', ['grain', 'berries'], 13, { quirk: 'night', size: 0.8 }),
  // Water Pals
  P('frog', 'Ribbit', 'water', ['tea', 'berries'], 1, { size: 0.7 }),
  P('crocodile', 'Snap', 'water', ['fish', 'roast'], 12, { p: 0.7, tip: 1.5, size: 1.1 }),
  P('seal', 'Splash', 'water', ['fish'], 7, { quirk: 'picky' }),
  P('penguin', 'Waddles', 'water', ['fish'], 5, { quirk: 'picky', size: 0.8 }),
  P('hippo', 'Bubbles', 'water', ['carrot', 'grain', 'stew'], 8, { quirk: 'hungry', eat: 1.5, size: 1.1 }),
  // Wild Ones
  P('leo', 'Leo', 'wild', ['roast'], 15, { quirk: 'royal', p: 0.6, tip: 2, size: 1.1 }),
  P('baboon', 'Bongo', 'wild', ['berries', 'grain'], 11),
  P('lemur', 'Ringo', 'wild', ['berries', 'tea'], 10, { quirk: 'night', size: 0.85 }),
  P('koala', 'Eucy', 'wild', ['tea'], 13, { quirk: 'picky', p: 1.5, eat: 2 }),
  P('panda', 'Bao', 'wild', ['carrot', 'tea'], 3, { quirk: 'slow', eat: 2.5, tip: 2 }),
  P('ostrich', 'Dash', 'wild', ['grain', 'carrot'], 8, { p: 0.55, tip: 1.25 }),
  P('coyote', 'Wiley', 'wild', ['roast', 'fish'], 14, { quirk: 'dash' }),
  P('battleship', 'Dillo', 'wild', ['berries', 'carrot'], 12, { p: 1.4, size: 0.8 }),
  P('lizard', 'Iggy', 'wild', ['berries', 'tea'], 9, { eat: 0.5, size: 0.8 }),
  P('snake', 'Hiss', 'wild', ['milk', 'potion'], 16, { p: 1.2, size: 0.85 }),
  // Creepy Crawlies
  P('spider', 'Itsy', 'bugs', ['tea', 'berries'], 6, { p: 1.3, size: 0.6 }),
  P('spider1', 'Tara', 'bugs', ['stew', 'berries'], 15, { quirk: 'spooky', size: 0.8 }),
  P('rhinoceros_beetle', 'Rhino', 'bugs', ['grain', 'carrot'], 4, { p: 1.3, size: 0.65 }),
  P('snail', 'Escar', 'bugs', ['carrot', 'tea'], 1, { quirk: 'snail', p: 3, eat: 3, size: 0.7 }),
  // Mythic Guests (need the Dragon Hearth)
  P('dragon1', 'Ember', 'mythic', ['roast', 'fish'], 5, { quirk: 'dragon' }),
  P('dragon2', 'Jade', 'mythic', ['stew', 'potion'], 11, { quirk: 'dragon' }),
  P('dragon3', 'Violet', 'mythic', ['potion', 'berries'], 17, { quirk: 'dragon' }),
  P('devil', 'Imp', 'mythic', ['potion', 'roast'], 13, { quirk: 'devil', tip: 2, size: 0.85 }),
  P('onion', 'Sir Onion', 'mythic', ['tea', 'potion'], 99, { quirk: 'onion', tip: 2, size: 0.8 }),
];

export const PET_BY_ID = Object.fromEntries(PETS.map((p) => [p.id, p]));

export const QUIRKS = {
  egg: 'Sometimes leaves an egg. Tap it for coins.',
  nap: 'May nap on a kitchen station. Tap it 3 times to wake it.',
  dash: 'Dines and dashes without paying if served slowly.',
  stink: 'Neighbours lose patience faster.',
  spooky: 'So spooky that neighbours lose patience faster.',
  night: 'Only visits in the evening, unless you have a Moon Lantern.',
  dragon: 'Pays 3×, but burns the table if kept waiting.',
  snail: 'Endless patience, but eats very slowly.',
  slow: 'Very slow eater, very big tipper.',
  onion: 'Secret guest. Makes everyone cry.',
  parrot: 'Changes its mind once while waiting.',
  goat: 'Eats anything. Any dish counts.',
  devil: 'Big tips, but steals coins if left angry.',
  picky: 'Only ever orders one dish.',
  hungry: 'Always orders an extra dish.',
  royal: 'Pays double, very impatient.',
};

export function traitText(pet) {
  const t = [];
  if (pet.quirk) t.push(tr(QUIRKS[pet.quirk]));
  if (pet.p >= 1.25 && pet.quirk !== 'snail') t.push(tr('Patient.'));
  if (pet.p <= 0.8 && pet.quirk !== 'royal') t.push(tr('Impatient.'));
  if (pet.eat <= 0.6) t.push(tr('Fast eater.'));
  if (pet.tip >= 1.2 && !['royal', 'slow', 'devil'].includes(pet.quirk)) t.push(tr('Good tipper.'));
  return t.join(' ') || tr('An easy-going regular.');
}
