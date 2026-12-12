# Changelog

All notable changes to Paws & Plates are recorded here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning rules: [versioning.md](versioning.md).

## [Unreleased]
### Added
- Optional rewards:
  **Bonus tips** (+15% of the day's coins) on the Day Report, **Rent help**
  when you're short on rent (once per café) and **Double pawprints** at the end.
- **Supporter Pack**: every bonus with no ads, the Golden Hour café theme, a
  gold Supporter badge and +30 pawprints. Test store only for now.
- Balance bot: `npm run balance -- --rewards` plays as if every reward is taken.
- Android: optional rewarded ads through Google AdMob (Google's test ads for
  now), with Google's consent form where the law needs it and a **Privacy**
  button on the main menu to change your choice.
- Monetisation plan (`docs/planning/monetisation.md`): optional rewarded ads for small bonuses and a one-time
  Supporter Pack. Planned for 0.7.0; nothing is built yet.

### Changed
- App id is now `com.chincai.pawandplate` (was `com.chincai.petcafe.tycoon`) to match the new name. A test build
  already on a phone installs as a separate app; uninstall the old one.
- Privacy policy, data-safety answers and store listing now describe the
  optional ads.
- Saves are now version 3 (rewards used, Supporter Pack). Older saves upgrade
  on load.

## [0.6.0] - 2026-12-12
The game is now called **Paws & Plates**.

### Added
- **Queue orders:** tap a busy station again to line up another of the same
  dish (red `+N` badge). Queued dishes count towards the tray limit.
- **Daily goals:** two per day from day 2 (serve, earn, tips, combo, a set,
  no angry guests), shown under the top bar, paying bonus coins.
- **Combos:** serve guests back to back for up to +20% pay, with a
  "Combo ×N!" pop-up and a rising chime. Best combo is on the Day Report.
- **Relaxed mode:** rent you can't pay takes your coins instead of ending
  the run; guests are more patient. Earns half the pawprints.
- **Pawprints, Perks and café themes:** earn pawprints every run (days,
  rents, wins) and spend them on 5 lasting perks and 4 colour themes from the
  new Perks screen.
- **Quirk tips:** the first time a pet with a quirk visits, a tip explains
  what to do.
- **More life in the café:** served pets hop and send up hearts, dishes fly
  to the tray, stations steam, angry guests puff, and the room gains fairy
  lights at 3 stars and plants at 4.
- New café music (a written tune with chords, bass and a soft shaker) and
  room reverb on all sounds.
- `npm run balance`: the balance bot now lives in the repo
  (`tests/balance.mjs`) and plays the real game rules.
- Store release folder `docs/store/`: listing text, privacy policy (no data
  collected), data-safety answers, 6 screenshots, feature graphic, 512 px
  icon and a release checklist.

### Changed
- Renamed to **Paws & Plates** (title screen, app name, splash, docs). The
  app id stays `com.chincai.petcafe.tycoon`.
- Buttons and sound/music/vibration toggles use the sushi-kit cartoon art.
- Rent is higher to match the new bonuses: 700 / 2,000 / 4,500 / 7,500, then
  +3,000 a week in Endless (was 600 / 1,500 / 3,000 / 5,000, +2,500).
- Picky pets always order exactly one dish.
- Saves are versioned and upgraded automatically: 0.5 progress carries over.
  A save from a newer version, or a damaged one, is backed up rather than
  deleted.
- The game rules moved out of the café screen into `src/sim/`, and the café
  screen is split into smaller files. No change to how it plays beyond the
  items above.
- `CLAUDE.md` now points to the new workspace-level `../CLAUDE.md`.
- The Android debug APK now builds (JDK 21 and SDK 37 installed); build and
  install steps added to the tech docs.
- Asset docs use the new category paths of the workspace art library
  (e.g. `icons/strategygameicons`, `characters/petscards`). The exported art is
  unchanged.

## [0.5.1] - 2026-12-12
### Changed
- Upgraded to Capacitor 9 (needs Node 26). The Android project was regenerated:
  it now needs JDK 21 and Android SDK 37, and runs on Android 8.0 (API 26) or
  newer.
- App id is now `com.chincai.petcafe.tycoon`.
- Asset licences confirmed for commercial release; name candidates added to the
  decision log.
- The dev server ignores generated folders (`android/`, `dist/`, `resources/`),
  which were causing endless page reloads.

### Added
- Git repository for the game folder (`pet-cafe-tycoon/`).

## [0.5.0] - 2026-12-12
First playable version, covering Milestones 1–5 in one go. Tested in the browser
at phone size and with scripted full runs; **not yet tested on a real phone**
(see 🧪 items in [features.md](../planning/features.md)).

### Added
- **Café day:** pets arrive, order with icon bubbles, wait with a patience ring,
  eat, pay and tip. 100-second days, closing time, 4 → 9 tables, 2 → 4 tray
  slots, 9 dishes across 2 rows of kitchen stations.
- **Tutorial:** guided first day with Ribbit the frog.
- **Day Report** in the journal: served, angry, tips, coins, reputation, new
  pets, rent.
- **Shop** with Upgrades, Menu, Staff and Decor tabs.
- **Weekly rent**, game over, a 4-week win and Endless mode.
- **All 50 pets**, unlocking over 17 days, with 15 quirks (dragons burn tables,
  cats nap on stations, raccoons dine and dash, the skunk spoils the mood, the
  Imp steals, Sir Onion makes everyone cry, and more).
- **Pet Album:** 50 cards, 7 sets with stone medals, +5% coins per finished set,
  pet detail pages.
- **9 staff hires** (profession badges) and **8 decorations**.
- **Reputation stars** that change how busy the café gets.
- Main menu, pause screen, settings for sound, music and vibration.
- Synthesised sound effects and café music; vibration feedback.
- Pause when the app or tab goes to the background; Android back button.
- Autosave after every day and purchase.
- Capacitor Android project (portrait), app icon and splash screens.
- Tools in `../scripts/`: `export_assets.py`, `make_app_art.py`.

### Changed
- Design docs updated to match the built game (numbers, quirks, layout).
- Touch-target rule corrected: 48 dp is about 138 game px, not 120.

### Fixed
- Days after the first never ended, because a scene flag was not reset between
  days.

## [0.0.2] - 2026-12-12
### Added
- Project `README.md` and a docs index (`docs/README.md`).
- Decision log (`docs/planning/decisions.md`) and tech notes (`docs/tech/architecture.md`).

### Changed
- Docs reorganised into `design/`, `planning/`, `releases/` and `tech/` folders.
  The single design doc is split into overview, pets, mobile UX and assets pages.
- `CLAUDE.md` updated for the new docs layout; it and the README are now part of
  the docs that must be kept current.

## [0.0.1] - 2026-12-12
### Added
- Mobile-first game design plan (now in [design/](../design/)).
- Documentation set: features list, changelog, versioning rules.
- `CLAUDE.md` with project rules for development.
