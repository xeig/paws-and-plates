# Paws & Plates

A cozy, mobile-first café game where the customers are animals. Each pet orders
different food, has its own patience and a funny quirk: the dragon pays triple
but burns tables, the skunk scares the neighbours, the raccoon dines and dashes.
Serve fast, chain combos, hit daily goals, upgrade your café, pay the rent for
four weeks (or play Relaxed), collect all 50 pets, and spend pawprints on
perks and café themes between runs.

The project folder and npm package are still called `pet-cafe-tycoon`.

**Current version:** 0.8.0 "Daily Specials" (on Google Play with optional rewarded ads, trophies, a daily special, in English and Bahasa Indonesia). Next: the Supporter Pack in 0.9.0
**Platform:** Android first, then iOS (portrait, one-thumb, offline)
**Tech:** Phaser 3 + Vite, packaged with Capacitor 9 (app id `com.chincai.pawsandplates`)

## Status
Milestones 1–5 are built: the café day, tutorial, shop, rent, endless mode, all
50 pets and quirks, album, staff, decor, sound, haptics, app icon. 0.6.0 added
order queues, daily goals, combos, Relaxed mode, perks and themes, quirk tips,
cartoon kit buttons and the store-release docs. Next: install the debug APK on
a real phone and test, decide on monetisation, then Milestone 6 (release,
checklist in [docs/store/README.md](docs/store/README.md)).
Per-feature status: [docs/planning/features.md](docs/planning/features.md).

## Running the game
In this folder:

```powershell
npm install
```

```powershell
npm run dev
```

Open http://localhost:5173 and switch the browser to a phone size (for example
375 × 812). `npm run dev` also serves on your local network, so you can open the
same address with your PC's IP on a phone on the same Wi-Fi.

Check the game balance (plays whole runs with a bot):

```powershell
npm run balance
```

## Building the Android app
Needs JDK 21 and Android SDK platform 37 (both installed on the dev PC).
The app runs on Android 8.0 (API 26) and newer.

```powershell
npm run cap:sync
```

```powershell
npm run cap:open
```

Then press Run in Android Studio with a phone connected. Details:
[docs/tech/architecture.md](docs/tech/architecture.md).

## Regenerating art
From the workspace root (`brainstorm/`):

```powershell
python scripts/export_assets.py
```

```powershell
python scripts/make_app_art.py
```

```powershell
python scripts/make_store_art.py
```

## Documentation
Start at [docs/README.md](docs/README.md). Highlights:
- [Game overview](docs/design/overview.md): loop, economy, rent, menu
- [Pets and quirks](docs/design/pets.md)
- [Mobile UX](docs/design/mobile-ux.md)
- [Changelog](docs/releases/changelog.md): one page per version, with store release notes
- [Store release](docs/store/README.md): listing, privacy policy, screenshots

## Workspace layout
```
brainstorm/
├── assets/            Source art packs (not shipped directly, not in git)
├── scripts/           Tooling: asset export, app icon/splash, store art (not in git)
└── pet-cafe-tycoon/   This game (its own git repository)
```
