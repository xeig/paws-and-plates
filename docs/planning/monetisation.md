# Monetisation plan: rewarded ads + Supporter Pack

Status: **0.7.0 ships the rewarded ads** (steps 1, 2, 4, 5). The Supporter Pack (step 3, Play Billing) moves to **0.9.0**: it can only be tested after the first upload, and 0.8.0 adds trophies, the daily special and Bahasa Indonesia first.

## Principles
- **Free to download and fully playable without paying or watching ads.**
  The balance targets in `design/overview.md` must still hold for a player
  who never watches an ad.
- **No forced ads.** No interstitials, no banners, no ads during a café day.
  The player always taps a button to watch an ad and always knows what it gives.
- **Ads are a small bonus.** A player who watches every ad should do a little
  better, but the game must not become trivial (the balance bot checks this).
- **The Supporter Pack is a thank-you, not pay-to-win.** It gives the same
  bonuses ads give, with no waiting, plus cosmetics.
- **Never during the tutorial** or on day 1.

## Rewarded ad placements
| # | Where | Button | Reward | Limit |
|---|---|---|---|---|
| R1 | Day Report, from day 2 | "Bonus tips +N" | +15% of the day's dish and tip coins (not goal coins) | Once per day |
| R2 | Rent can't be paid (Classic / Endless) | "Rent help +N" | Covers the shortfall, up to 50% of that week's rent. The run continues | Once per run |
| R3 | Run end (win or game over) | "Double pawprints +N" | Pawprints earned this run ×2 | Once per run |

- A button only shows when an ad is loaded. If no ad is available (offline,
  no fill), it is hidden; there is no error message.
- The reward is given only when the ad network reports it was earned. Closing
  the ad early gives nothing.
- Music and sound pause while the ad plays and resume after.
- R1 started at +50% and was cut to +15% after the balance bot (below).
- Buttons show a small "ad" icon; for supporters a paw icon, and the reward is given at once.

## Supporter Pack (one-time purchase)
- Product id: `supporter_pack` (non-consumable). Suggested price **US$2.99**,
  with Google's local price tiers.
- What it gives:
  1. **R1–R3 without ads**, with the same limits.
  2. **Golden Hour café theme**, only in the pack. It is drawn in code like
     the other themes.
  3. **A supporter badge** (gold paw "Supporter" button) on the menu.
  4. **+30 pawprints**, once.
- Bought from the "Support" button in the Menu's top bar, or "See" on the
  Golden Hour row in Perks → Themes.
- **Restore purchase** button in the Supporter Pack dialog. The game also checks ownership
  with Google Play at start-up, so a reinstall gets the pack back.
- The pack is remembered in `meta.supporter` (save migration to
  `SAVE_VERSION = 3`). Google Play is the source of truth. If Play says the
  pack isn't owned (for example after a refund), the flag is cleared.

## Tech plan
| Part | Choice | Why |
|---|---|---|
| Ads | `@capacitor-community/admob` 9.x (Capacitor ≥ 9) | Most-used Capacitor AdMob plugin; has rewarded ads and Google's UMP consent form |
| Purchases | `@capgo/native-purchases` 9.x (Capacitor 9) | Talks to Google Play Billing directly; no third-party account or backend. Fallback: RevenueCat `@revenuecat/purchases-capacitor` if receipt checks or cross-platform restore get hard |
| Consent | AdMob's UMP form (GDPR / UK), shown before the first ad request | Required in the EU/UK; "Privacy options" button in Settings to change it |

The code lives in `src/systems/monetise.js`, the only place that touches the
plugins:
```js
ads.ready(placement)          // true when a rewarded ad is loaded
ads.show(placement)           // Promise<boolean>: true = reward earned
shop.owned('supporter_pack')  // cached flag, refreshed from Play at start
shop.buy('supporter_pack')    // Promise<boolean>
shop.restore()                // Promise<void>
```
- **On the web and in `npm run dev`, a fake provider runs instead.** A "Test ad" screen
  runs for 3 s, and the purchase succeeds after a confirm dialog. The whole
  flow can then be built and checked in the browser preview, and `?shot=`
  screenshots never show real ads.
- On Android, development builds use **Google's test ad unit ids**. Real ids
  go in only for release builds, from `capacitor.config.json` or a build flag.
- `src/sim/` stays plugin-free. Rewards are plain functions (`applyBonusTips`,
  `applyRentHelp`, `doublePawprints`) so the balance bot can use them.

## AdMob details (step 2)
- AdMob reward settings (amount 1, item "Reward") are left at the defaults:
  the game decides the prize itself and only checks the ad was finished.
  No server-side verification.
- Plugin `@capacitor-community/admob` 9.0.0 (exact version); Android uses
  Google Mobile Ads **Next-Gen** SDK 1.2.1 and UMP 4.0.0.
- Start-up (first time the menu opens): consent info → consent form if
  required → `initialize` (G content rating, not child-directed) → preload
  one rewarded ad. A failed load retries after 30 s, doubling up to 16 min.
- `showRewardVideoAd` resolves only when the reward is earned; closing early
  rejects (`REWARDED_AD_CANCELLED`), so no reward. The next ad preloads after
  each show.
- Report and End screens look for a loaded ad for 10 s after opening.
- Ids: the real AdMob app id (`ca-app-pub-7347397887924841~6133530909`) is in
  `android/.../values/strings.xml` (`admob_app_id`). The real rewarded unit
  (`ca-app-pub-7347397887924841/4924070217`) is in `.env.production`
  (`VITE_ADMOB_REWARDED`), so `npm run build` / `npm run cap:sync` use it.
  `npm run cap:sync:testads` builds with Google's demo unit and `isTesting`
  on: use it for APKs you install on your own phone.
- **Never tap real ads on your own phone.** Use the demo ids, or add the phone
  as a test device in AdMob, until release.
- The debug APK grew from 7.5 MB to 20.3 MB (debug builds aren't shrunk;
  the ads SDK is most of it). Check the release `.aab` size later.

## Balance checks
Add `--rewards` to `npm run balance`, so the bot takes R1 and R2 every time
they're offered. Targets:

Results (12 runs per skill, Classic):

| Skill | No rewards | R1 +50% | R1 +15% (chosen) |
|---|---|---|---|
| 0.15 (slow) | Loses ~day 17.5 | **Wins 100%** (too easy) | Loses ~day 26 (week 4); rent help used in every run |
| 0.25 (average) | Wins 100%, 2,284 spare | Wins 100%, 12,524 spare | Wins 100%, ~4,900 spare |
| 0.35 (good) | Wins 92%, 3,874 spare | Wins 100%, 15,308 spare | Wins 100%, ~7,300 spare |

Spare coins grow more than the bonus itself because extra coins buy
upgrades earlier. Relaxed, slow, all rewards: wins 100% (as without).

## Store, legal and account work
| Task | Who |
|---|---|
| AdMob account, app entry, rewarded ad unit ids, payment details | Owner |
| UMP consent message (GDPR + US states) set up in AdMob | Owner, with help |
| `app-ads.txt` on the developer website listed in Play Console (for example the GitHub Pages site that hosts the privacy policy) | Owner + Claude |
| Play Console merchant (payments) profile, needed for any paid product | Owner |
| Create the `supporter_pack` in-app product in Play Console | Owner |
| License testers in Play Console so test purchases are free | Owner |
| Privacy policy: add AdMob and Google Play Billing sections | Claude |
| `docs/store/data-safety.md`: ads section (device ids, approximate location, diagnostics, shared with Google) | Claude |
| `docs/store/listing.md`: "Contains ads · In-app purchases" labels, ad content rating G | Claude |
| Target audience **13+**. Choosing under-13 would bring the Families policy and limit ads | Owner, in Play Console |

Google Play Billing only works on an app uploaded to a Play test track. The
Supporter Pack can only be tested on a phone after the first internal-test upload.

## Build order
1. ✅ **0.7.0-a, web only:** `monetise.js` with the fake provider, R1–R3 buttons,
   Supporter Pack screen, Golden Hour theme, `SAVE_VERSION = 3`, the bot
   `--rewards` flag and the balance pass. The fake provider runs only on the
   dev server; release builds have no provider until step 2.
2. ✅ **0.7.0-b, ads:** AdMob plugin with Google's demo ids, UMP consent and the
   Privacy button on the menu (shown only where required). Store docs updated
   for ads. **Still to do: test on a phone** (no device or API 26+ emulator here).
3. **0.9.0, purchases:** native-purchases plugin, buy and restore. Test on
   the internal test track with a license tester. Then add purchases to the
   privacy policy, data safety and listing.
4. ✅ **Store docs (ads):** privacy policy (hosted on chincai.com), data
   safety, listing, app-ads.txt.
5. ✅ **0.7.0 release:** real AdMob app and ad unit ids, signed `.aab`.
   Upload: internal testing, then production (the owner's account already
   has production access).

In Play Console declare **Contains ads: Yes** and **Advertising ID: Yes** for
0.7.0. After the listing is public, link it in AdMob (the app shows
"Requires review" until then).

## Expectations
With no marketing, an indie casual game usually earns little at first, often a
few dollars a month from rewarded ads. The Supporter Pack depends on players
liking the game. Good reviews and updates matter more than ad tuning, which
is why the ads stay optional.
