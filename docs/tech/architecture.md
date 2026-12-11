# Tech Architecture

## Stack
| Part | Version | Notes |
|---|---|---|
| Phaser | 3.90 | Game engine (WebGL, Web Audio) |
| Vite | 8.4 | Dev server and build. `base: './'` so the build runs inside the app |
| Node | 26 | Capacitor 9 needs Node ≥ 24 |
| Capacitor | 9.2 | Android wrapper (AGP 9.4, Gradle 9.8, compile/target SDK 37, min SDK 26) |
| @capacitor/app, @capacitor/haptics | 9 | Background pause, back button, vibration |

## Code structure
```
pet-cafe-tycoon/
├── index.html            viewport, safe areas, #game
├── vite.config.js        base './', polling file watcher (ignores android/, dist/, resources/)
├── capacitor.config.json appId com.chincai.petcafe.tycoon, webDir dist
├── public/assets/        exported art (from ../scripts/export_assets.py)
├── resources/            icon / splash masters (from ../scripts/make_app_art.py)
├── android/              Capacitor Android project (portrait-locked)
└── src/
    ├── main.js           Phaser game config, scene list, lifecycle
    ├── config.js         sizes, layout positions, timing constants
    ├── ui.js             text, panel, button (MIN_TOUCH), floatText, fit
    ├── settingsUI.js     sound / music / vibration toggles
    ├── data/
    │   ├── foods.js      menu dishes
    │   ├── pets.js       50 pets, quirks, trait text
    │   └── shop.js       upgrades, staff, decor, sets, rent
    ├── systems/
    │   ├── state.js      run + meta state, localStorage save/load
    │   ├── audio.js      synthesised sound effects and music
    │   ├── haptics.js    native haptics / navigator.vibrate
    │   └── lifecycle.js  background pause, Android back button
    └── scenes/
        ├── BootScene.js    load art, draw generated textures
        ├── MenuScene.js    title, continue / new café, album, settings
        ├── CafeScene.js    the day: pets, orders, stations, tray, quirks, tutorial
        ├── PauseScene.js   overlay over the café
        ├── ReportScene.js  day results, rent, saves the run
        ├── ShopScene.js    4 tabs of purchases
        ├── AlbumScene.js   50 cards, set medals, pet details
        └── EndScene.js     win / lose
```

## Save data
`localStorage` (kept by the Android WebView until the app's data is cleared):
- `petcafe.run.v1`: the current run (day, coins, reputation, upgrades, menu,
  staff, decor, endless flag, totals). Saved after each Day Report and each
  purchase. Quitting mid-day reloads the last save.
- `petcafe.meta.v1`: permanent progress (discovered pets, tutorial done,
  endless unlocked, wins, best day, settings).

Changing the shape of either needs a new key version and a changelog note
("⚠ save data reset"), see [versioning](../releases/versioning.md).

## Commands (run in `pet-cafe-tycoon/`)
| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:5173 (also on your LAN for phone testing) |
| `npm run build` | Production build into `dist/` |
| `npm run cap:sync` | Build + copy into the Android project |
| `npm run cap:open` | Open the Android project in Android Studio |

## Building the Android app
Needs **JDK 21** and **Android SDK platform 37** (Capacitor 9 / AGP 9.4).
The app supports Android 8.0 (API 26) and newer. Both are installed on the
dev PC (JDK 21 is `JAVA_HOME`).

```
npm run cap:sync
cd android
gradlew assembleDebug
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk` (~7.5 MB).
Install on a USB-connected phone (USB debugging on) with
`adb install -r app/build/outputs/apk/debug/app-debug.apk`, or open the project
with `npm run cap:open` and press Run. The first build downloads Gradle 9.8 and
build-tools 36.0.0 (AGP's default). iOS needs a Mac.

## Gotchas
- **Phaser reuses scene objects.** `create()` runs again on the same instance
  every day, so every per-day field must be reset there (a stale `ending`
  flag once made day 2 never end).
- **Vite on this drive** misses file-change events; the config uses polling.
  Generated folders are ignored, otherwise writing them reloads the page.
- **Regenerating `android/`** (e.g. after a Capacitor upgrade) loses manual
  edits: re-add `android:screenOrientation="portrait"` to MainActivity in
  `AndroidManifest.xml`, set `versionCode`/`versionName` in
  `android/app/build.gradle`, and run `python ../scripts/make_app_art.py`.
- Phaser tweens run on wall-clock time; `time.delayedCall` and `update` use
  game time.
