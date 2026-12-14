# Assets

Source art lives in `../assets/` (outside the game folder) and is never edited.
Three scripts in `../scripts/` produce everything the game and its store page use:

| Script | Output |
|---|---|
| `export_assets.py` | `public/assets/**`: 120 WebP files, ~1.5 MB. Trims transparent margins; pets 320 px, icons 192 px; buttons kept at a fixed 128 px height for 3-slicing |
| `make_app_art.py` | `resources/icon.png`, `resources/splash.png` ("Paws & Plates" title), Android launcher icons and splash screens |
| `make_store_art.py` | `docs/store/feature-graphic.png` (1024×500) and `docs/store/icon-512.png` |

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
| `game-kits/sushi-restaurant-game-asset-kit` (`Png/Ui and PopUp`) | Buttons (green, orange, blue, brown-red, slate for disabled), 3-sliced to any width; sound / music / vibration toggle icons and their Off versions. Its popup panel has a pagoda roof, so panels stay drawn in code |

Note: strategy icons 168+ are named `SGI_addons_N.png`; the export script
handles that.

## Made in code (no files)
- Café room: floor planks with a rug, themed wallpaper (4 colour themes), door,
  tables, stations, eggs, stars, hearts, steam puffs, fairy-light bulbs, the
  potted plants (4 stars), the ad icon and the pawprint icon are drawn at start-up (`src/art.js`). Switching theme redraws
  the room textures.
- Sound effects and music are synthesised with Web Audio (`src/systems/audio.js`).
- Font: the device's system font (Trebuchet MS / Segoe UI / Roboto).

## Still missing (nice to have)
Hand-made café room art (no pack has a top-down café room), a custom font,
real recorded sounds and music (would need new audio files).

## Licensing
Confirmed by the owner (2026-12-12): all asset packs allow a commercial
release. See [../planning/decisions.md](../planning/decisions.md).
