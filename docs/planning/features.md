# Features

Living list of every game feature and its status. Update this whenever a feature
is planned, started, finished, changed or cut.

**Status key:** 📋 Planned · 🚧 In progress · ✅ Done · 🧪 Done, needs device testing · ❌ Cut

This file is also the roadmap: features are grouped by milestone, in build
order. The **Version** column is the release a feature shipped in (see
[changelog](../releases/changelog.md)). Version numbers per milestone are in
[versioning](../releases/versioning.md#pre-10-plan).

## Milestone 1 — Playable core (browser, phone-sized)
| Feature | Status | Version | Notes |
|---|---|---|---|
| Project setup (Phaser 3 + Vite) | ✅ | 0.5.0 | |
| Asset export script (WebP) | ✅ | 0.5.0 | `../scripts/export_assets.py`, 1.5 MB. Plain images, no atlases (not needed at this size) |
| Portrait layout, scales to any phone | ✅ | 0.5.0 | Base 1080×1920, FIT scaling |
| HUD: coins, day, stars, closing timer | ✅ | 0.5.0 | |
| Pets arrive and sit at tables (4 tables) | ✅ | 0.5.0 | |
| Order bubbles (icons) | ✅ | 0.5.0 | |
| Kitchen stations + tray (2 slots) | ✅ | 0.5.0 | Tap a tray dish to throw it away |
| Tap station → tap table serving | ✅ | 0.5.0 | |
| Patience ring and angry leave | ✅ | 0.5.0 | |
| Payment, tips, reputation | ✅ | 0.5.0 | |
| 8 starter pets | ✅ | 0.5.0 | |
| Day Report in the journal page | ✅ | 0.5.0 | |

## Milestone 2 — On a real phone
| Feature | Status | Version | Notes |
|---|---|---|---|
| Capacitor Android project | 🧪 | 0.5.0 | Capacitor 9 since 0.5.1, portrait-locked. Debug APK builds (7.5 MB); not yet installed on a phone |
| Pause on background, resume | 🧪 | 0.5.0 | Works in the browser (tab hidden). Native pause event wired, untested on device |
| Android back button | 🧪 | 0.5.0 | Untested on device |
| Autosave after each day | ✅ | 0.5.0 | localStorage |
| Touch tuning (48 dp targets) | 🧪 | 0.5.0 | Touch areas ≥ 138 game px; needs a feel check on a phone |
| Performance check on mid-range device | 📋 | — | |

## Milestone 3 — Progression
| Feature | Status | Version | Notes |
|---|---|---|---|
| Shop between days (4 tabs) | ✅ | 0.5.0 | |
| Upgrades: tables, tray slots, stoves | ✅ | 0.5.0 | |
| New menu items (5) | ✅ | 0.5.0 | |
| Weekly rent and game over | ✅ | 0.5.0 | 700 / 2,000 / 4,500 / 7,500 since 0.6.0 |
| 4-week run + Endless mode | ✅ | 0.5.0 | |
| Main menu, continue, new café | ✅ | 0.5.0 | |

## Milestone 4 — Depth
| Feature | Status | Version | Notes |
|---|---|---|---|
| All 50 pets with traits | ✅ | 0.5.0 | Unlock over days 1–17 |
| Special quirks (15 kinds) | ✅ | 0.5.0 | Each tested by script |
| Pet Album + set bonuses | ✅ | 0.5.0 | 7 sets, +5% coins each |
| Staff hires (9 profession badges) | ✅ | 0.5.0 | |
| Decorations that attract species | ✅ | 0.5.0 | 8 decorations |

## Milestone 5 — Polish
| Feature | Status | Version | Notes |
|---|---|---|---|
| Animations (arrivals, hops, coin flights, banners) | ✅ | 0.5.0 | |
| Sound effects and music | ✅ | 0.5.0 | Synthesised, no audio files. 0.6.0: written café tune with reverb, combo chime |
| Haptics | 🧪 | 0.5.0 | Web vibrate works; native haptics untested |
| Settings: sound, music, vibration | ✅ | 0.5.0 | Icon toggles since 0.6.0 |
| Guided first-day tutorial | ✅ | 0.5.0 | |
| App icon and splash screen | ✅ | 0.5.0 | `../scripts/make_app_art.py` |
| Balancing pass | ✅ | 0.5.0 | Bot-simulated; needs real playtests. Re-tuned in 0.6.0 |

## Milestone 5.5 — Deeper play and polish (0.6.0)
| Feature | Status | Version | Notes |
|---|---|---|---|
| Queue orders at a busy station | ✅ | 0.6.0 | `+N` badge; queued dishes count towards the tray |
| First-time quirk tips | ✅ | 0.6.0 | Once per quirk, remembered between runs |
| Relaxed mode | ✅ | 0.6.0 | No game over from rent; half pawprints |
| Daily goals for bonus coins | ✅ | 0.6.0 | 2 per day from day 2 |
| Combo streaks | ✅ | 0.6.0 | +5% per step, max +20% |
| Combo timer badge | ✅ | 0.7.2 | Round badge right of the tray while a combo runs: ×N, +bonus %, ring drains over the 5 s window, red and pulsing in the last 1.5 s |
| Pawprints, perks and café themes | ✅ | 0.6.0 | 5 perks, 4 themes |
| Juice: hearts, hops, steam, dish flights, angry puffs | ✅ | 0.6.0 | |
| Café decorates itself with reputation | ✅ | 0.6.0 | Lights at 3★, plants at 4★ |
| Sushi-kit buttons and toggles | ✅ | 0.6.0 | Panels stay drawn in code |
| Rename to Paws & Plates | ✅ | 0.6.0 | Folder and npm package unchanged; app id `com.chincai.pawsandplates` (set by Play Console, 0.7.0) |
| Game rules split from drawing (`src/sim/`) | ✅ | 0.6.0 | CafeScene split into `scenes/cafe/*` |
| Balance bot as a repo script | ✅ | 0.6.0 | `npm run balance` |
| Save-data versioning and migrations | ✅ | 0.6.0 | Old saves upgrade instead of resetting |

## Milestone 5.6 — Monetisation (0.7.0 ads, 0.9.0 Supporter Pack)
Plan: [monetisation.md](monetisation.md).

| Feature | Status | Version | Notes |
|---|---|---|---|
| `monetise.js` layer with a fake web provider | ✅ | 0.7.0 | Dev server only; release builds have no provider yet |
| R1 Bonus tips (Report, +15% of day coins) | ✅ | 0.7.0 | Once per day from day 2; cut from +50% after the bot |
| R2 Rent help (covers up to 50% of rent) | ✅ | 0.7.0 | Once per run |
| R3 Double pawprints (run end) | ✅ | 0.7.0 | Once per run |
| Supporter Pack (`supporter_pack`, ~US$2.99) | 🚧 | — | Rewards without ads, Golden Hour theme, badge, +30 pawprints. Works with the dev test store; hidden in 0.7.0; ships with Play Billing in 0.9.0 |
| Restore purchases + start-up ownership check | 🚧 | — | Dev test store: restore, refund removes theme and badge. 0.9.0 |
| Balance bot `--rewards` flag | ✅ | 0.7.0 | |
| AdMob plugin, test ids, UMP consent, privacy options | 🧪 | 0.7.0 | `@capacitor-community/admob` 9.0.0; debug APK builds; not yet run on a phone |
| Play Billing plugin (0.9.0) | 📋 | — | `@capgo/native-purchases` 9.x; testable only on a Play test track |
| Store docs for ads and purchases | 🚧 | 0.7.0 | Ads done (privacy policy, data safety, listing); purchases and app-ads.txt to do |

## Milestone 5.7 — Daily Specials (0.8.0)
Added before the Supporter Pack (owner's choice, 2026-12-16).

| Feature | Status | Version | Notes |
|---|---|---|---|
| Trophies (19, three tabs, pawprint rewards) | ✅ | 0.8.0 | `data/achievements.js`, `sim/achievements.js`, Trophies screen, report pop-ups |
| Lifetime counters (save v4) | ✅ | 0.8.0 | `meta.life`; past wins, rents and album count at once |
| Daily special (+30% on one dish per calendar day) | ✅ | 0.8.0 | Picked from the date and the café's menu; gold tag on the station |
| Daily coin bonus (first café day per calendar day) | ✅ | 0.8.0 | 15 + 5 × run day |
| Bahasa Indonesia | ✅ | 0.8.0 | `src/i18n.js` + `src/lang/id.js`; follows the phone, switch on the menu |
| Text fits its button / row | ✅ | 0.8.0 | Button labels and list descriptions shrink when too long |
| Store listing in Indonesian (id-ID) | 📋 | 0.8.0 | Text in `docs/store/listing.md`; the owner adds it in Play Console |
| Rate-the-game prompt | 📋 | — | Offered, not picked for 0.8.0 |

## Milestone 6 — Release
| Feature | Status | Version | Notes |
|---|---|---|---|
| Store listing and screenshots | ✅ | 0.6.0 | `docs/store/`: listing, privacy policy, data safety, 6 screenshots, feature graphic |
| Monetisation decision | ✅ | — | Rewarded ads + one-time Supporter Pack; plan in `monetisation.md` |
| Signed release build (`.aab`) | ✅ | 0.7.0 | Upload key outside the repo; `android/keystore.properties` |
| Play Store internal test | 📋 | — | 0.7.0 |
| iOS build | 📋 | — | Needs a Mac or cloud build |
