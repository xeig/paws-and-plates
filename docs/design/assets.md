# Assets

Source art lives in `../assets/` (outside the game folder) and is never edited.
Two scripts in `../scripts/` produce everything the game uses:

| Script | Output |
|---|---|
| `export_assets.py` | `public/assets/**` — 109 WebP files, ~1.5 MB. Trims transparent margins; pets 320 px, icons 192 px |
| `make_app_art.py` | `resources/icon.png`, `resources/splash.png`, Android launcher icons and splash screens |

Run both again whenever the chosen art changes (`make_app_art.py` after
`npx cap add android`).

## Mapping
| Source | In game |
|---|---|
| `characters/petscards` (50 pets, card background) | Customers, album cards, app icon (Tabby), splash |
| `icons/strategygameicons` | Food (fish 52, carrot 162, berries 56, tea 64, milk 131, grain 62, stew 167, roast 166, potion 28), decor (142, 104, 122, 77, 30, 4, 64, 98), shop icons (gold 59, table 141, tray 145, oven 175, chest 29, café 49, fire 147, …) |
| `icons/coinsicons/coins` | Album set medals (07 ram, 20 clover, 13 wolf, 09 fish, 04 lion, 11 scarab, 05 dragon) |
| `gui/questjournal` | Day Report page, divider, hourglass, arrows, ? icon, album book icon |
| `icons/rpgprofessionalbadges` | All 9 staff |

Note: strategy icons 168+ are named `SGI_addons_N.png`; the export script
handles that.

## Made in code (no files)
- Café room: floor planks, wallpaper wall, door, tables, stations, eggs, stars
  are drawn at start-up (`BootScene.makeTextures`).
- Sound effects and music are synthesised with Web Audio (`src/systems/audio.js`).
- Font: the device's system font (Trebuchet MS / Segoe UI / Roboto).

## Still missing (nice to have)
Hand-made café room art, a custom font, real recorded sounds and music, store
screenshots and feature graphic.

## Licensing
Confirmed by the owner (2026-12-12): all asset packs allow a commercial
release. See [../planning/decisions.md](../planning/decisions.md).
