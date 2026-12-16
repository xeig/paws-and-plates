# Tech Architecture

## Stack
| Part | Version | Notes |
|---|---|---|
| Phaser | 3.90 | Game engine (WebGL, Web Audio) |
| Vite | 8.4 | Dev server and build. `base: './'` so the build runs inside the app |
| Node | 26 | Capacitor 9 needs Node ≥ 24 |
| Capacitor | 9.2 | Android wrapper (AGP 9.4, Gradle 9.8, compile/target SDK 37, min SDK 26) |
| @capacitor/app, @capacitor/haptics | 9 | Background pause, back button, vibration |
| @capacitor-community/admob | 9.0.0 (exact) | Rewarded ads + UMP consent. Android: Google Mobile Ads Next-Gen 1.2.1, UMP 4.0.0 |

## Code structure
```
pet-cafe-tycoon/
├── index.html            viewport, safe areas, #game
├── vite.config.js        base './', polling file watcher (ignores android/, dist/, resources/)
├── capacitor.config.json appId com.chincai.pawsandplates, webDir dist
├── public/assets/        exported art (from ../scripts/export_assets.py)
├── resources/            icon / splash masters (from ../scripts/make_app_art.py)
├── android/              Capacitor Android project (portrait-locked)
├── tests/balance.mjs     balance bot: plays whole runs with the real rules (npm run balance)
├── docs/store/           store listing, privacy policy, screenshots (see docs/store/README.md)
└── src/
    ├── main.js           Phaser game config, scene list, lifecycle, dev ?shot= hook
    ├── art.js            textures drawn in code: themed room, tables, effects
    ├── devShots.js       dev-only store-screenshot set-ups (never in release builds)
    ├── config.js         sizes, layout positions, timing constants
    ├── ui.js             text, panel, 3-sliced kit button (MIN_TOUCH), floatText, fit
    ├── settingsUI.js     sound / music / vibration toggles, language switch (menu)
    ├── trophyUI.js       "Trophy earned" pop-ups
    ├── i18n.js           t(), language choice, the Phaser setText hook (see Translations)
    ├── lang/id.js        Bahasa Indonesia dictionary (English text → Indonesian)
    ├── supporterUI.js    Supporter Pack dialog (buy, restore) and the menu badge
    ├── sim/              game rules, no Phaser (also run by the balance bot in Node)
    │   ├── rules.js      new run, modes, rent / settle day, multipliers, pawprints,
    │   │                 optional rewards, supporter grant / revoke, SAVE_VERSION
    │   ├── DaySim.js     one café day: guests, cooking + queues, tray, quirks, combos;
    │   │                 emits events ('seat', 'cooked', 'pay', 'goalDone'…) for the view
    │   ├── goals.js      daily goals
    │   └── achievements.js trophies: lifetime counters (recordDay), unlock + pay (checkTrophies)
    ├── data/
    │   ├── foods.js      menu dishes, DAILY (daily special and bonus numbers)
    │   ├── achievements.js the 19 trophies
    │   ├── pets.js       50 pets, quirks, trait text
    │   ├── perks.js      perks, café themes, pawprint rewards, REWARDS, SUPPORTER
    │   ├── tips.js       first-time quirk tips
    │   └── shop.js       upgrades, staff, decor, sets, rent
    ├── systems/
    │   ├── state.js      run + meta state, localStorage save/load, migrations
    │   ├── daily.js      the local date key (daily special and bonus)
    │   ├── monetise.js   rewarded ads + Supporter Pack: the only code that talks to
    │   │                 ad / billing providers (AdMob on Android, fake on the dev server)
    │   ├── audio.js      synthesised sound effects and music
    │   ├── haptics.js    native haptics / navigator.vibrate
    │   └── lifecycle.js  background pause, Android back button
    └── scenes/
        ├── BootScene.js    load art, draw generated textures (art.js)
        ├── MenuScene.js    title, continue / new café (mode choice), album, perks, trophies, settings
        ├── CafeScene.js    the day: runs DaySim, turns its events into pictures and sound
        ├── cafe/           the café view, split by area:
        │   ├── room.js       floor, wall, decor, lights / plants by reputation
        │   ├── kitchen.js    stations, queue badges, napping cats, tray
        │   ├── guests.js     tables, pets, bubbles, patience rings, eggs, reactions
        │   ├── hud.js        top bar, goals strip, banner queue, combo pop-up
        │   ├── tutorial.js   guided first day
        │   └── fx.js         hearts, sparkles, puffs, steam, flying dishes
        ├── PerksScene.js   spend pawprints on perks and themes
        ├── TrophiesScene.js trophy list with progress, three tabs
        ├── PauseScene.js   overlay over the café
        ├── ReportScene.js  day results, rent, bonus tips / rent help, saves the run
        ├── ShopScene.js    4 tabs of purchases
        ├── AlbumScene.js   50 cards, set medals, pet details
        └── EndScene.js     win / lose, double pawprints
```

## Save data
`localStorage` (kept by the Android WebView until the app's data is cleared):
- `petcafe.run.v1`: the current run (day, coins, reputation, upgrades, menu,
  staff, decor, mode flags, totals, pawprints already awarded, optional
  rewards used). Saved after
  each Day Report and each purchase. Quitting mid-day reloads the last save.
- `petcafe.meta.v1`: permanent progress (discovered pets, tutorial done,
  endless unlocked, wins, best day, settings, pawprints, perks, themes, quirk
  tips seen, Supporter Pack owned). The supporter flag mirrors the store: it
  is re-checked at start-up, so a reinstall restores it and a refund removes it.

Both carry a version number `v` (`SAVE_VERSION` in `src/sim/rules.js`, now
**4**; v3 added `run.rewards` and `meta.supporter`; v4 added `meta.life`
(lifetime counters), `meta.trophies`, `meta.lastDaily` (date of the last
daily bonus) and `settings.lang` (`''` = follow the phone)). The key names never change. On load, `state.js` runs the migrations
(`RUN_MIGRATIONS`, `META_MIGRATIONS`) one version at a time, so old saves
upgrade instead of resetting. A save from a *newer* version is copied to
`<key>.newer-backup` first; one that can't be read goes to
`<key>.corrupt-backup`. Unknown pet ids are dropped.

**Changing the save shape:** bump `SAVE_VERSION`, add a migration step for
the old version to both tables if needed, and note it in the changelog.

## Translations
`src/i18n.js` holds `t(text, vars)`, `setLang`, `deviceLang` and a hook on
Phaser's `Text.setText`, installed in `main.js`. The English text is the
key: every Phaser text is looked up in the current dictionary
(`src/lang/id.js`) as it is set, so plain strings need no code change.
Strings built from values must call `t()` with `{name}` slots
(`t('Earn {n} coins', { n })`), because a finished sentence has no entry.
Missing keys fall back to English. On the dev server, untranslated text seen
on screen collects in `missing` (`[...(await import('/src/i18n.js')).missing]`
in the console). `i18n.js` has no Phaser import, so the sim and the balance
bot can use it. Long translations: `button()` shrinks its label and
`shrinkToFit()` (ui.js) fits list descriptions into their rows.

**Adding a language:** copy `lang/id.js`, add it to `LANGS` and `DICTS` in
`i18n.js`, and teach `deviceLang()` its code.

## Monetisation providers
`src/systems/monetise.js` picks a provider:
- **Dev server (`npm run dev`):** a fake one. A 3-second "TEST AD" overlay
  (✕ closes it with no reward) and a "TEST PURCHASE" dialog; ownership is
  kept in localStorage (`pawsplates.fake-store`). Console helpers:
  `__monetise.fake.fill = false` (no ad available), `__monetise.fake.refund()`
  then `__monetise.store.sync()`.
- **Android app:** AdMob for ads (consent, initialize, preload; details in
  `docs/planning/monetisation.md`). No store yet: no Support button until Play
  Billing (plan step 3).
- **Web release build:** no provider; no reward or Support buttons.

The game only calls `claimReward()`, `rewardAvailable()`, `isSupporter()`
and `store.*`; rules for each reward are pure functions in `src/sim/rules.js`
so the balance bot uses them too (`npm run balance -- --rewards`).

Ad ids: AdMob app id in `android/app/src/main/res/values/strings.xml`;
rewarded unit in `.env.production`. Builds for your own phone:
`npm run cap:sync:testads` (Google's test ads).

## Commands (run in `pet-cafe-tycoon/`)
| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:5173 (also on your LAN for phone testing) |
| `npm run build` | Production build into `dist/` |
| `npm run cap:sync` | Build + copy into the Android project |
| `npm run cap:open` | Open the Android project in Android Studio |
| `npm run balance` | Balance bot: `-- --runs 12 --skills 0.15,0.25,0.35 --mode classic\|relaxed\|endless` |
| `docs/store/make-screenshots.ps1` | Store screenshots via headless Edge (dev server must be running) |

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

For your own phone use `npm run cap:sync:testads` instead of `cap:sync`
(Google's test ads; never tap the real ones).

### Release build (Play Store)
1. One-time: the **upload key** at
   `G:/claude/brainstorm/keys/pawandplate-upload.jks` (workspace `keys/`, outside the repo,
   backed up). Copy `android/keystore.properties.example` to
   `android/keystore.properties` (git-ignored) and fill in the passwords.
2. `npm run cap:sync` (real ad unit from `.env.production`), then
   `cd android` and `gradlew bundleRelease`.
3. Output: `android/app/build/outputs/bundle/release/app-release.aab`. Without
   `keystore.properties` the bundle is built **unsigned** and Play rejects it.
4. **Test the release build on a phone first** (shrinking can break things
   the debug build never shows): `gradlew assembleRelease`, then
   `adb install -r app/build/outputs/apk/release/app-release.apk`, open it and
   check `adb logcat -b crash`. A Play-installed copy has Google's signature,
   so uninstall it first. Wireless debugging works: `adb pair <ip>:<pair port>`
   once, then `adb connect <ip>:<port>`.
5. Upload to Play Console (Play App Signing re-signs it with Google's key).

Shrinker rules for libraries that need extra keeps live in
`android/app/proguard-rules.pro` (WorkManager/Room for the ads SDK).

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
- **Keep rules out of scenes.** Anything that changes coins, patience or
  goals belongs in `src/sim/` so the balance bot sees it; scenes only react
  to sim events. Re-run `npm run balance` after changing numbers.
- **Swapping a texture that is on screen** (themes) crashes WebGL rendering:
  destroy the scene's objects first (see `PerksScene.useTheme`).
