# Data safety answers

For Play Console → App content → **Data safety**, and the App Store
"App Privacy" labels. Valid while the game has no ads, purchases, analytics,
crash reporting or accounts. Re-check this page before adding any SDK.

## Google Play
| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **No** |
| Is all of the user data collected by your app encrypted in transit? | Not applicable (nothing is collected) |
| Do you provide a way for users to request that their data is deleted? | Not applicable. Progress lives only on the device; uninstalling deletes it |
| Data shared with third parties | None |

Notes for reviewers:
- Saves use the WebView's local storage on the device only.
- `android.permission.INTERNET` is part of the Capacitor template. The game
  makes no network requests. Removing the permission is possible but would
  block future features such as ads.
- `VIBRATE` comes from the Capacitor Haptics plugin.

## Apple App Store
- Privacy label: **Data Not Collected**.
- No tracking, so no App Tracking Transparency prompt is needed.

## What would change this
| Added | Effect on the answers |
|---|---|
| Ads (e.g. AdMob) | Collects device or other IDs, approximate location, diagnostics; shared with the ad network. Needs consent (UMP) in the EU/UK, and ATT on iOS |
| In-app purchases | Purchase history collected by the store. Mostly declared by Google/Apple, but list it |
| Analytics / crash reporting | App interactions and diagnostics collected. List the SDK |
| Cloud saves / accounts | User IDs and game progress collected and stored off-device. Add deletion steps |
