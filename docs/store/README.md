# Store release

Everything needed to put **Paws & Plates** on Google Play (and later the App
Store): listing text, privacy policy, data-safety answers and the art.

| File | What it is |
|---|---|
| [listing.md](listing.md) | Title, short and full description, category, tags, content rating answers |
| [privacy-policy.md](privacy-policy.md) | Privacy policy (we collect nothing; the optional AdMob ads do, as described). [privacy-policy.html](privacy-policy.html) is the same text as a page to host |
| [app-ads.txt](app-ads.txt) | AdMob authorised-seller line, hosted at `https://chincai.com/app-ads.txt` |
| [data-safety.md](data-safety.md) | Answers for Play Console's Data safety form and the App Store privacy labels |
| `feature-graphic.png` | Play feature graphic, 1024×500 |
| `icon-512.png` | Play hi-res icon, 512×512 |
| `screenshots/` | Six phone screenshots, 1080×1920 |
| [make-screenshots.ps1](make-screenshots.ps1) | Re-captures the screenshots |

## Hosting on chincai.com (Vercel)
The privacy policy and `app-ads.txt` are hosted on the owner's site
`chincai.com` (deployed with Vercel; the site's project is outside this repo).
Copy into that project's static folder (`public/` for Next.js / Vite):

| From this repo | To the site's static folder | Public URL |
|---|---|---|
| `docs/store/privacy-policy.html` | `paws-and-plates/privacy/index.html` | https://chincai.com/paws-and-plates/privacy |
| `docs/store/app-ads.txt` | `app-ads.txt` (site root) | https://chincai.com/app-ads.txt |

Then deploy, open both URLs to check, and use them:
- Privacy policy URL → Play Console (App content → Privacy policy, and the
  store listing), AdMob (app settings and the GDPR message).
- Website `https://chincai.com` → Play Console store listing contact
  details (AdMob reads `app-ads.txt` from that domain's root).

If `chincai.com/app-ads.txt` already exists for other apps, **add** the line
instead of replacing the file (one line per AdMob publisher id; this one is
the same publisher, so it may already be there).

Whenever the policy changes, copy the HTML again and redeploy.

## Remaking the art
- **Screenshots:** start `npm run dev`, then
  `powershell -ExecutionPolicy Bypass -File docs/store/make-screenshots.ps1`.
  It opens `http://localhost:5173/?shot=<name>` in headless Edge for each shot.
  The scenes are set up by `src/devShots.js`, which only exists in dev builds.
  Each café shot takes a minute or two. `-Only <name>` redoes one shot.
  Known quirk: `5-perks` sometimes hangs in headless Edge (it works in a normal
  browser) and is skipped after the timeout; the existing image is kept. If it
  needs redoing, open `http://localhost:5173/?shot=perks` at 1080×1920 and
  screenshot it by hand.
- **Feature graphic and icon:** `python ../scripts/make_store_art.py`
  (from `pet-cafe-tycoon/`, or `python scripts/make_store_art.py` from the workspace).

## Release checklist
- [x] Monetisation decided: rewarded ads + Supporter Pack, planned for 0.7.0
      (`docs/planning/monetisation.md`).
- [x] Privacy policy, data safety and listing describe the optional AdMob
      ads (0.7.0). Purchases get added with the Supporter Pack (step 3).
- [x] AdMob app created (not yet linked to a store; "No" at creation).
      App id is in `android/app/src/main/res/values/strings.xml`.
- [x] AdMob rewarded ad unit created; its id is in `.env.production`.
- [ ] AdMob GDPR consent message (Privacy & messaging) published for the app.
- [ ] After the Play listing is live: AdMob → App settings → link to the
      store listing (starts AdMob's app review; real ads are limited until then).
- [ ] `app-ads.txt` live at https://chincai.com/app-ads.txt, and
      `https://chincai.com` set as the website in the Play store listing.
- [ ] For the Supporter Pack (step 3): merchant profile, `supporter_pack`
      product, license testers.
- [ ] Play Console developer account created (owner).
- [ ] Contact email filled in, then the privacy policy hosted at
      https://chincai.com/paws-and-plates/privacy (see "Hosting" above).
- [ ] Release build signed with an upload key (keep the keystore out of git
      and backed up), as an `.aab`: `npx cap build android` or Android Studio
      → Generate Signed Bundle.
- [ ] Tested on at least one real phone (pause on background, back button,
      vibration, sound).
- [ ] Store listing filled from `listing.md`; screenshots, feature graphic
      and icon uploaded.
- [ ] Content rating questionnaire (answers in `listing.md`).
- [ ] Data safety form (answers in `data-safety.md`).
- [ ] Target audience: not designed for children under 13 unless the
      Families policy work is done (see `listing.md`).
- [ ] Internal testing track first, then closed testing (new personal
      accounts need 12 testers for 14 days), then production.
- [ ] Release name and **What's new** text: copy them from the version's page
      in `docs/releases/versions/` into Play Console.
- [ ] Tag the release `vX.Y.Z` and finish its page (see `docs/releases/versioning.md`).
