# Data safety answers

For Play Console → App content → **Data safety** (and **Advertising ID**,
**Ads**), and the App Store "App Privacy" labels.

Valid from 0.7.0: optional rewarded ads through **Google AdMob**
(`@capacitor-community/admob` 9.0, Google Mobile Ads Next-Gen SDK 1.2.1,
UMP 4.0). Still no purchases, analytics, crash reporting or accounts. The
AdMob answers follow Google's guidance; check them against
[Google's AdMob data disclosure page](https://developers.google.com/admob/android/privacy/play-data-disclosure)
when filling in the form, because Google updates it.
Re-check this page before adding any SDK.

## Google Play: App content
| Section | Answer |
|---|---|
| Ads | **Yes, my app contains ads** |
| Advertising ID | **Yes**, used for **Advertising or marketing**, **Analytics** and **Fraud prevention, security, and compliance** (the same purposes as "Device or other IDs" below). The AdMob SDK adds `com.google.android.gms.permission.AD_ID` |
| Target audience | 13+ (see `listing.md`) |

## Google Play: Data safety
| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** (by the AdMob SDK) |
| Is all of the user data collected by your app encrypted in transit? | **Yes** (the SDK uses HTTPS) |
| Do you provide a way for users to request that their data is deleted? | **No**. We hold no user data; Google's ad data is handled under Google's controls (users can reset the advertising ID) |

Data types (all collected **and** shared with Google for ads; processed
ephemerally: no; required: yes, but only when the player chooses to watch an ad):

| Category | Data type | Purposes |
|---|---|---|
| Location | Approximate location (from IP address) | Advertising or marketing, Analytics, Fraud prevention / security / compliance |
| App activity | Other app activity / app interactions (ad views, taps) | Advertising or marketing, Analytics, Fraud prevention / security / compliance |
| App info and performance | Crash logs, Diagnostics | Analytics, Fraud prevention / security / compliance |
| Device or other IDs | Device or other IDs (advertising ID, app set ID) | Advertising or marketing, Analytics, Fraud prevention / security / compliance |

Notes for reviewers:
- Saves use the WebView's local storage on the device only.
- Ads are rewarded only: shown when the player taps a "watch an ad" button,
  never automatically. Ad content rating is limited to **G**.
- EEA/UK/Swiss players get Google's consent form (UMP) before any ad
  request, and a **Privacy** button on the main menu to change it.
- Permissions added by the AdMob SDK: `AD_ID`, `ACCESS_ADSERVICES_*`,
  `ACCESS_NETWORK_STATE`, `WAKE_LOCK`, `FOREGROUND_SERVICE`,
  `READ_BASIC_PHONE_STATE`. `VIBRATE` comes from Capacitor Haptics.

## Apple App Store (when an iOS build exists)
- Privacy labels: **Data Used to Track You**: Device ID; **Data Linked to
  You**: none; **Data Not Linked to You**: Coarse location, Product
  interaction, Advertising data, Diagnostics. Check Google's iOS AdMob
  guidance at the time.
- Needs the App Tracking Transparency prompt before personalised ads, plus
  `SKAdNetworkItems` in `Info.plist`.

## What would change this
| Added | Effect on the answers |
|---|---|
| In-app purchases (Supporter Pack, plan step 3) | Financial info → Purchase history collected (by Google Play Billing). Add to the form and the privacy policy |
| Analytics / crash reporting | App interactions and diagnostics collected by us. List the SDK |
| Cloud saves / accounts | User IDs and game progress collected and stored off-device. Add deletion steps |
| Ads removed again | Back to "no data collected" (0.6.0 answers in git history) |
