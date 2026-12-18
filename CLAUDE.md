# Paws & Plates

Mobile-first (portrait, one-thumb) café management game where animals are the
customers. Built with Phaser 3 + Vite, packaged for Android/iOS with Capacitor 9.
Start with [README.md](README.md) and the docs index [docs/README.md](docs/README.md).
Workspace-wide rules (assets, scripts, other games) are in `../CLAUDE.md`.

**Current version:** 0.8.0 "Daily Specials" (on Google Play: rewarded ads, trophies, daily special, English + Bahasa Indonesia). Next: Supporter Pack in 0.9.0
**Folder / npm package name:** `pet-cafe-tycoon` (kept after the rename)
**App id:** `com.chincai.pawsandplates` (fixed by the Play Console app; never change it)

## Folder layout
```
brainstorm/
├── assets/            Source art packs (read-only, never edit or ship directly)
├── scripts/           Tooling: export_assets.py, make_app_art.py, make_store_art.py,
│                      play_publish.mjs (Google Play uploads via the API)
└── pet-cafe-tycoon/   The game only (this folder)
    ├── CLAUDE.md      Rules for working on the game (this file)
    ├── README.md      Project front page, run/build commands
    ├── src/           Game code (sim/ rules, scenes/ + scenes/cafe/ view, systems/, data/) — see docs/tech/architecture.md
    ├── tests/         balance.mjs (balance bot, `npm run balance`)
    ├── public/assets/ Exported art (generated, don't hand-edit)
    ├── resources/     Icon/splash masters (generated)
    ├── android/       Capacitor Android project (regenerate: delete it, `npx cap add android`,
    │                  then re-apply portrait lock + versions and run make_app_art.py)
    └── docs/
        ├── README.md          Docs index + "where does a change go?"
        ├── design/            overview, pets, mobile-ux, assets
        ├── planning/          features (roadmap + status), decisions, monetisation plan
        ├── releases/          changelog index, versions/ (one page per version + store notes), versioning
        ├── store/             store listing, privacy policy, data safety, screenshots
        └── tech/              architecture
```

## Commands
`npm run dev` (http://localhost:5173), `npm run build`, `npm run cap:sync`,
`npm run cap:open`, `npm run balance`. `npm run cap:sync:testads` builds the
Android app with Google's test ads: use it for any APK installed on your own
phone (never tap the real ads). Art: `python ../scripts/export_assets.py`,
`python ../scripts/make_app_art.py`, `python ../scripts/make_store_art.py`.
Store screenshots: `docs/store/make-screenshots.ps1` (dev server running).

## Rules
- **This folder holds only the game.** Tools and scripts go in `../scripts/`,
  source art stays in `../assets/`.
- **Never modify `../assets/`.** Scripts read from it and write optimised copies
  into `public/assets/` (and app icons into `resources/` / `android/`).
- **Don't reference `../assets/` from game code.** The game loads only
  `public/assets/`.
- **Game numbers live in data files:** `src/config.js` and `src/data/*.js`.
  Keep `docs/design/*` in step when they change.
- **Mobile first:** portrait at a 1080×1920 base, scaled to fit. Touch areas at
  least `MIN_TOUCH` (138 game px ≈ 48 dp). Tap-only controls. Check UI changes
  at 375×812 before calling them done.
- The game must pause when the app goes to the background and work offline.
- **Scenes are reused:** reset every per-day field in `create()`.
- **Rules live in `src/sim/`** (no Phaser there); scenes only draw sim events.
  Re-run `npm run balance` after changing any number and update the balance
  table in `docs/design/overview.md`.
- **Never wipe saves.** Changing the save shape means bumping `SAVE_VERSION`
  (`src/sim/rules.js`) and adding a migration in `src/systems/state.js`.
- **Every player-facing text is translated.** English is the key; add each
  new string to `src/lang/id.js`. Strings built from values use
  `t('… {n} …', { n })` from `src/i18n.js` (plain strings in Phaser texts are
  translated by themselves). Check new screens in Indonesian at 375×812:
  long text must fit.
- **Store docs stay true:** adding ads, purchases, analytics or any SDK that
  sends data means updating `docs/store/privacy-policy.*`, `data-safety.md`
  and `listing.md` in the same change.

## Git
- Remote: private GitHub repo `git@github.com:xeig/paws-and-plates.git`
  (`origin`, SHA-1). Push `main` and release tags after each release.
- The repository is **this folder only** (`pet-cafe-tycoon/`). The workspace
  (`../assets/`, `../scripts/`) is outside it and not version-controlled;
  other games in the workspace get their own repositories.
- Generated output stays out of git: `node_modules/`, `dist/`, Android build
  folders. Exported art (`public/assets/`) and icons *are* committed, so the
  game builds without the source packs.
- Line endings are LF in the repo (`.gitattributes`), so `gradlew` works on
  Mac/Linux.
- Tag releases `vX.Y.Z` (see `docs/releases/versioning.md`).

## Keeping the docs current (required)
All docs are maintained, **including this file and `README.md`**. Every change
updates the docs in the same piece of work:

1. **`docs/releases/versions/unreleased.md`**: an entry under **Changes** in
   the right group (Added, Changed, Fixed, Removed), written for a player or
   teammate, not as a code diff. Docs-only changes count too. If players would
   notice the change, update its Play Store **What's new** text too (max 500
   characters). `docs/releases/changelog.md` is the index of all versions.
2. **`docs/planning/features.md`**: set the feature's status
   (📋 → 🚧 → ✅ / 🧪 / ❌). Add a row for any new feature in its milestone.
3. **`docs/design/*`**: update the matching page when gameplay, numbers, pets,
   layout or asset use changes.
4. **`docs/planning/decisions.md`**: log decisions; move open questions to
   Decided when settled.
5. **`docs/tech/architecture.md`**: update when the stack, code structure,
   commands or save format changes.
6. **`CLAUDE.md` / `README.md`**: update when the layout, rules, status, run
   commands or current version change.
7. **`docs/README.md`**: add or remove pages from the index when docs move.
8. **Version bump** when a milestone completes or a release is cut, following
   `docs/releases/versioning.md` (version page, changelog index, "Current version" lines
   here and in `README.md`, `package.json`, Android `versionName`/`versionCode`
   in `android/app/build.gradle`).

Use the table in `docs/README.md` to decide which page a change belongs in.
