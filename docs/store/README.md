# Store release

Everything needed to put **Paws & Plates** on Google Play (and later the App
Store): listing text, privacy policy, data-safety answers and the art.

| File | What it is |
|---|---|
| [listing.md](listing.md) | Title, short and full description, category, tags, content rating answers |
| [privacy-policy.md](privacy-policy.md) | Privacy policy (the game collects no data). [privacy-policy.html](privacy-policy.html) is the same text as a page to host |
| [data-safety.md](data-safety.md) | Answers for Play Console's Data safety form and the App Store privacy labels |
| `feature-graphic.png` | Play feature graphic, 1024×500 |
| `icon-512.png` | Play hi-res icon, 512×512 |
| `screenshots/` | Six phone screenshots, 1080×1920 |
| [make-screenshots.ps1](make-screenshots.ps1) | Re-captures the screenshots |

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
- [ ] Monetisation decided (see `docs/planning/decisions.md`). Today the game is
      free with no ads or in-app purchases. Adding either changes the listing,
      the privacy policy and the data-safety answers.
- [ ] Play Console developer account created (owner).
- [ ] Privacy policy hosted at a public URL (e.g. GitHub Pages from
      `privacy-policy.html`) and the contact email filled in.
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
- [ ] Tag the release `vX.Y.Z` and note it in `docs/releases/changelog.md`.
