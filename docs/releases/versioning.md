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
| `1.0.0` | Milestone 6 — store release |

A milestone version may ship with items still marked 🧪 (built, waiting for a
real-device test). The changelog entry must say so.

Since 0.6.0 saves are versioned and migrated (see
[architecture](../tech/architecture.md#save-data)), so a save-shape change
bumps `SAVE_VERSION` and adds a migration instead of wiping progress. Only a
change that truly can't be migrated needs "⚠ save data reset" in the
changelog (and a MAJOR bump after 1.0).

## Where the version lives
- `docs/releases/changelog.md` — the release heading (source of truth)
- `CLAUDE.md` and `README.md` — the "Current version" line
- `package.json` → `version` (once the project is set up)
- Android `versionName` / `versionCode` and iOS `CFBundleShortVersionString` /
  `CFBundleVersion` (from Milestone 2). `versionCode` / `CFBundleVersion` is an
  integer that must increase on every store upload.

All places must show the same version.

## Releasing a version
1. Move entries from `## [Unreleased]` to a new `## [x.y.z] - YYYY-MM-DD` heading.
2. Update `package.json` (and native project versions once they exist), and the
   "Current version" line in `CLAUDE.md` and `README.md`.
3. Fill the **Version** column for the shipped features in
   `docs/planning/features.md`.
4. If the project is in git: commit, then tag `vx.y.z`.
