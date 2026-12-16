# Game Overview

## Pitch
A cozy, one-thumb café game. Animals are the customers: each species orders
different food, has its own patience and a funny quirk. Serve fast, earn coins,
upgrade the café, and collect all 50 pets in your Pet Album.

## Core loop
**One day (100 s, real time)**
1. A pet walks in from the door and sits at a free table.
2. A bubble shows its order: 1 dish on days 1–2, up to 2 from day 3, up to 3
   from day 14. Hungry pets order one extra.
3. Tap a kitchen station → the dish cooks (1.2–3 s) → it flies onto your tray.
   Tap a busy station again to **queue** another of the same dish (a red `+N`
   badge shows the queue); it starts as soon as the first one is done. The
   tray holds 2 dishes (upgradable to 4), and dishes cooking or queued count
   towards that limit. Tap a tray dish to throw it away.
4. Tap the pet's table → every matching dish on the tray is served at once.
5. A patience ring drains green → yellow → red (26 s for an average pet).
   Empty = the pet leaves angry.
6. When the timer runs out the café closes: no new guests, finish serving.
7. The **Day Report** opens in the quest-journal page: served, angry, tips,
   best combo, goals, coins, reputation, new pets, rent.

The first day is a guided tutorial (the clock is frozen until you have served
Ribbit the frog once). After that, the first time a pet with a quirk visits, a
blue-bordered tip explains what it does and what to do about it (once per
quirk, remembered between runs).

**Combos:** each guest you start serving within 5 s of the previous one adds
to a combo (shown as "Combo ×N!", then a badge right of the tray with the
count, the bonus and a ring that drains over the 5 s window, turning red in
the last 1.5 s). Each step adds +5% to that guest's
payment, up to +20% (×5). An angry guest, or one served with less than half
their patience left, breaks the combo.

**Daily goals:** from day 2, two goals appear under the top bar, e.g. serve
N guests, earn N coins, collect N in tips, reach a ×3/×4 combo, serve 3 pets
of one album set, or (from day 3) no angry guests all day. Each pays
10 + 3 × day coins when completed.

**The café livens up with reputation:** fairy lights at 3 stars, potted
plants by the counter at 4. Served pets hop and send up hearts.

**Paying:** price of the dishes × the pet's tip multiplier (dragons ×3), plus a
tip of up to 50% that shrinks with waiting time. Album set bonuses and the
Prospector add a percentage on top.

**Reputation:** 0–5 stars. Fast service raises it, angry guests (−0.25) and
dine-and-dash (−0.1) lower it. More stars = guests arrive more often.

**Between days: the Shop** (Upgrades, Menu, Staff, Decor tabs). See
[pets.md](pets.md) for staff and decor.

| Upgrade | Effect | Costs |
|---|---|---|
| Extra Table | 4 → 9 tables | 150, 250, 400, 600, 850 |
| Bigger Tray | 2 → 4 dishes | 300, 700 |
| Better Stoves | −15% cook time per level, 3 levels | 200, 450, 800 |

**Weekly rent** is paid automatically at the end of days 7, 14, 21, 28.

| Week | 1 | 2 | 3 | 4 | Endless week 5+ |
|---|---|---|---|---|---|
| Rent | 700 | 2,000 | 4,500 | 7,500 | +3,000 each week |

Can't pay = the café closes (run over; the album is kept). Paying week 4 wins
the run and unlocks **Endless**, which you can keep playing or start fresh from
the menu.

## Game modes
| Mode | Rules |
|---|---|
| Classic | As above: 4 weeks of rent, can lose |
| Relaxed | Rent you can't pay takes all your coins instead of closing the café. Guests are 40% more patient. Earns half the pawprints |
| Endless | Unlocked by a Classic win. Rent keeps rising every week |

## Between runs: pawprints, perks, themes
Every run earns **pawprints**: 1 per day played, 3 per rent paid, 15 for a win
(half in Relaxed). Spend them in **Perks** on the main menu. They last for
every future café.

| Perk | Effect | Cost (per level) |
|---|---|---|
| Nest Egg | +60 starting coins per level | 5, 10, 15 |
| Cozy Chairs | +5% guest patience per level | 8, 14, 20 |
| Famous Recipes | +4% coins from every sale per level | 10, 16, 24 |
| Dairy Deal | Start with Frothy Milk on the menu | 12 |
| Bigger Room | Start with 5 tables instead of 4 | 20 |

**Café themes** change the wallpaper and floor colours: Mint (free), Rose (6),
Sunny (8), Night (10). **Golden Hour** comes only with the Supporter Pack.
Numbers live in `src/data/perks.js`.

## Optional rewards and the Supporter Pack
Three optional bonuses, each behind a "watch an ad" button (free with the
Supporter Pack). The button only shows when an ad is ready. Plan and rules:
[../planning/monetisation.md](../planning/monetisation.md).

| Reward | Where | Effect | Limit |
|---|---|---|---|
| Bonus tips | Day Report, from day 2 | +15% of the day's dish and tip coins (not goal coins) | Once per day |
| Rent help | Day Report, rent you can't pay (Classic / Endless) | Pays the shortfall if it is at most 50% of the rent | Once per run |
| Double pawprints | End screen | Pawprints from this café ×2 | Once per run |

**Supporter Pack** (one-time purchase): the three bonuses without ads, the
Golden Hour theme, a gold "Supporter" badge on the menu and +30 pawprints
once. Numbers: `REWARDS` and `SUPPORTER` in `src/data/perks.js`.

## Menu
| Dish | Price | Cook | Unlock cost |
|---|---|---|---|
| Fish | 8 | 1.6 s | starter |
| Carrot | 6 | 1.2 s | starter |
| Berries | 7 | 1.4 s | starter |
| Herb Tea | 8 | 1.8 s | starter |
| Frothy Milk | 10 | 1.6 s | 150 |
| Grain Bowl | 9 | 1.5 s | 180 |
| Hearty Stew | 14 | 2.4 s | 320 |
| Roast | 16 | 2.6 s | 380 |
| Magic Potion | 24 | 3.0 s | 600 |

Pets only order dishes they love that are on your menu; if none are, they order
any menu dish.

## Daily special and trophies (0.8.0)
- **Daily special:** each calendar day (the phone's date) one dish on the
  café's menu pays +30% (`DAILY.specialMult` in `src/data/foods.js`). The same
  date always picks the same dish for the same menu; buying dishes can move
  it. A gold "+30%" tag marks its station. Not on the tutorial day.
- **Daily bonus:** the first café day played each calendar day gives
  15 + 5 × run day coins (`DAILY.bonusBase`, `bonusPerDay`).
- **Trophies:** 19 lifetime goals (`src/data/achievements.js`), checked after
  every café day and when the menu opens. Each pays 2–10 pawprints once
  (79 in total). Progress counts every café, in every mode.

## Balance (simulated)
`npm run balance` plays full Classic runs with a bot through the real game
rules (`src/sim/`), 12 runs per speed, no perks (0.6.0):

| Player speed | Result |
|---|---|
| Fast (≈1.75 taps/s) | Wins 100%, ~4,700 coins spare |
| Average (≈1.25 taps/s) | Wins 100%, ~2,900 spare |
| Slow (≈0.75 taps/s) | Loses around day 18–19 (week 3 rent); Relaxed lets them finish |

0.8.0 numbers, with a random daily special each day (+30%). Before it
(0.6.0–0.7.2) fast players won 92% with ~3,900 spare and average players
had ~2,300; +50% was tried first and gave ~3,200 / ~5,500, so it was cut.
Trophy pawprints are not counted by the bot.

With every optional reward taken (`npm run balance -- --rewards`): fast and
average players win 100% with ~8,000 / ~6,100 coins spare; slow players
still lose, but in week 4 (around day 27) instead of week 3. +50% bonus tips was tried first and let slow players win every run,
so it was cut to +15%.

Real players also misread orders and plan worse than a bot, so expect it to
feel harder. Perks make later runs easier. Re-check with real playtests and
re-run the bot after changing any number.

## Related
- Customers, quirks, album, staff, decor: [pets.md](pets.md)
- Screen layout and controls: [mobile-ux.md](mobile-ux.md)
- Numbers live in code: `src/config.js`, `src/data/*.js`
