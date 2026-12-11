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
3. Tap a kitchen station → the dish cooks (1.2–3 s) → it lands on your tray.
   The tray holds 2 dishes (upgradable to 4); tap a tray dish to throw it away.
4. Tap the pet's table → every matching dish on the tray is served at once.
5. A patience ring drains green → yellow → red (26 s for an average pet).
   Empty = the pet leaves angry.
6. When the timer runs out the café closes: no new guests, finish serving.
7. The **Day Report** opens in the quest-journal page: served, angry, tips,
   coins, reputation, new pets, rent.

The first day is a guided tutorial (the clock is frozen until you have served
Ribbit the frog once).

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
| Rent | 600 | 1,500 | 3,000 | 5,000 | +2,500 each week |

Can't pay = the café closes (run over; the album is kept). Paying week 4 wins
the run and unlocks **Endless**, which you can keep playing or start fresh from
the menu.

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

## Balance (simulated)
A bot played full 4-week runs with one tap at a time:

| Player speed | Result |
|---|---|
| Fast (≈1.75 taps/s) | Wins with ~4,600 coins spare |
| Average (≈1.25 taps/s) | Wins with ~1,400 spare |
| Slow (≈0.75 taps/s) | Loses at week 3 rent |

Real players also misread orders and plan worse than a bot, so expect it to
feel harder. Re-check with real playtests.

## Related
- Customers, quirks, album, staff, decor: [pets.md](pets.md)
- Screen layout and controls: [mobile-ux.md](mobile-ux.md)
- Numbers live in code: `src/config.js`, `src/data/*.js`
