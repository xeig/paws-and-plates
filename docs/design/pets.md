# Pets, Album, Staff and Decor

All 50 pets, their names, loved dishes, unlock day and stats are in
`src/data/pets.js`. New pets join the visitor pool as the run's days pass
(8 on day 1, the rest by day 17). Pets you have never met are 1.8× more likely
to visit.

## Quirks
| Quirk | Pets | Effect |
|---|---|---|
| egg | Henrietta, Clucky (hens) | 50% chance to leave an egg; tap it within 8 s for 12 coins |
| nap | Tabby, Snowball, Ginger (cats) | 50% chance to nap on a free kitchen station, blocking it. Tap 3× to wake; it then takes a table |
| dash | Bandit (raccoon), Wiley (coyote) | Served after half its patience is gone → eats and leaves without paying |
| stink / spooky | Stinky (skunk), Tara (tarantula) | Pets at nearby tables lose patience 1.5× faster |
| night | Hoot (owl), Corvus (raven), Ringo (lemur) | Only arrive in the last third of the day, unless you own the Moon Lantern |
| dragon | Ember, Jade, Violet | Pay 3×. Below 25% patience they burn the table (out of use for 10 s) and leave |
| devil | Imp | Big tips; if it leaves angry it steals up to 25 coins |
| onion | Sir Onion (secret) | Only after 25 pets are discovered, 3% chance per arrival. Everyone waiting loses 20% patience |
| parrot | Polly | Changes one dish in its order once, at 60% patience |
| goat | Billy | Orders "anything" (? bubble): any dish counts |
| snail | Escar | 3× patience, 3× eating time |
| slow | Bao (panda) | 2.5× eating time, 2× pay |
| royal | Leo (lion) | 2× pay, very impatient |
| hungry | Truffle, Bruno, Grizz, Bubbles | Always one extra dish |
| picky | Splash, Waddles, Eucy | Only one loved dish, and always orders exactly one |

Other pets have plain traits (patient, impatient, fast eater, good tipper).
The first time each quirk shows up (after the tutorial) the game explains it
in a tip banner; the lines are in `src/data/tips.js`.
Mythic guests (dragons, Imp) only visit once you own the **Dragon Hearth**.

## Pet Album
- First visit (or first nap) adds the pet's card. Tap a card for its loved
  dishes, quirk and set.
- 7 sets, each with a stone medal from `assets/icons/coinsicons`:

| Set | Medal | Pets | Decor that attracts it |
|---|---|---|---|
| Farm Friends | ram | 8 | Hay Bales |
| House Pets | clover | 6 | Herb Garden |
| Forest Folk | wolf | 12 | Pine Corner |
| Water Pals | fish | 5 | Little Pond |
| Wild Ones | lion | 10 | Sun Gazebo |
| Creepy Crawlies | scarab | 4 | Compost Bowl |
| Mythic Guests | dragon | 5 | Dragon Hearth (required) |

- Each completed set: **+5% coins** from every sale, forever (album persists
  across runs).

## Staff (profession badges)
| Badge | Staff | Effect | Cost |
|---|---|---|---|
| Fishing | Fisher | Fish cooks 2× faster | 250 |
| Farming | Farmer | Carrot, berries, milk, grain cook faster (×0.6) | 300 |
| Alchemy | Alchemist | Tea and potions 2× faster | 350 |
| Hunting | Hunter | Stew and roast 2× faster | 400 |
| Blacksmith | Smith | Every dish 15% faster | 450 |
| Diplomacy | Host | +20% patience for everyone | 400 |
| Tailoring | Tailor | Guests eat 30% faster | 350 |
| Carpentry | Carpenter | Dragons can't burn tables | 200 |
| Mining | Prospector | +10% coins from every sale | 500 |

## Decor
Each decoration hangs on the café wall, gives **+4% patience** to everyone, and
makes its set 2.5× more likely to visit.

| Decor | Effect | Cost |
|---|---|---|
| Hay Bales | Farm Friends | 220 |
| Herb Garden | House Pets | 220 |
| Pine Corner | Forest Folk | 260 |
| Little Pond | Water Pals | 260 |
| Sun Gazebo | Wild Ones | 300 |
| Compost Bowl | Creepy Crawlies | 200 |
| Dragon Hearth | Mythic guests start visiting | 450 |
| Moon Lantern | Night pets visit all day | 280 |
