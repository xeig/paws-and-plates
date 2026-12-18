# Versioning

The game uses **semantic versioning**: `MAJOR.MINOR.PATCH`.

| Part | Bump when | Example |
|---|---|---|
| **MAJOR** | Public release, or a change that breaks existing save files | `1.0.0` = first store release |
| **MINOR** | A milestone is completed, or a new player-facing feature ships | new pet quirk, the Shop |
| **PATCH** | Bug fixes, balancing, small tweaks, docs only | patience tuned, typo fixed |

## Pre-1.0 plan
| Version | Meaning |
|---|---|
| `0.0.x` | Planning and setup, nothing playable |
| `0.1.0` | Milestone 1 — playable core in the browser |
| `0.2.0` | Milestone 2 — runs on a real Android phone |
| `0.3.0` | Milestone 3 — progression |
| `0.4.0` | Milestone 4 — depth |
| `0.5.0` | Milestone 5 — polish |
| `0.6.0` | Deeper play (goals, combos, perks, modes), kit UI, rename, store docs |
| `0.7.x` | First Play Store releases: rewarded ads, fixes, combo timer |
| `0.8.0` | Trophies, daily special, Bahasa Indonesia |
| `0.9.0` | Supporter Pack (Play Billing) |
| `1.0.0` | Milestone 6 — store release |

A milestone version may ship with items still marked 🧪 (built, waiting for a
real-device test). The version's page must say so.

Since 0.6.0 saves are versioned and migrated (see
[architecture](../tech/architecture.md#save-data)), so a save-shape change
bumps `SAVE_VERSION` and adds a migration instead of wiping progress. Only a
change that truly can't be migrated needs "⚠ save data reset" on the
version's page and in its store notes (and a MAJOR bump after 1.0).

## Where the version lives
- `docs/releases/versions/x.y.z.md` — the version's page (source of truth),
  listed in `docs/releases/changelog.md`
- `CLAUDE.md` and `README.md` — the "Current version" line
- `package.json` → `version` (once the project is set up)
- Android `versionName` / `versionCode` and iOS `CFBundleShortVersionString` /
  `CFBundleVersion` (from Milestone 2). `versionCode` / `CFBundleVersion` is an
  integer that must increase on every store upload.

All places must show the same version.

## Releasing a version
1. Rename `docs/releases/versions/unreleased.md` to `x.y.z.md`: set the
   title, date, versionCode, git tag and store status, and check the release
   name and **What's new** text (max 500 characters; players see it).
2. Start a fresh `unreleased.md` (copy the layout, pick the next release
   name) and update the table in `docs/releases/changelog.md`.
3. Update `package.json` (and native project versions once they exist), and the
   "Current version" line in `CLAUDE.md` and `README.md`.
4. Fill the **Version** column for the shipped features in
   `docs/planning/features.md`.
5. **Test the signed release build on a real phone** before uploading
   (`gradlew assembleRelease`, install, open, check `adb logcat -b crash`;
   steps in `docs/tech/architecture.md` → Release build). 0.7.0 shipped
   without this and closed on launch.
6. Commit, then tag `vx.y.z`.
7. Upload from `brainstorm/` with `node scripts/play_publish.mjs release
   --dry-run` (uploads into a throw-away edit and has Google validate it),
   then without `--dry-run`. It takes the release name and the **What's new**
   blocks (every `<xx-XX>` language) from this version's page. Store text
   changes: `node scripts/play_publish.mjs listing --dry-run`, then without.
   By hand instead: in Play Console use the page's release name
   (`0.7.0 (8) Tip Jar` style) and paste its **What's new** block.
