# Decisions

Log of design and tech decisions. When a decision is made, move it from
**Open** to **Decided** with the date and reason, and update the affected
design or tech page.

## Decided
| Date | Decision | Why | Status |
|---|---|---|---|
| 2026-12-12 | Mobile first (portrait, one-thumb, tap-only) | Owner's choice | Accepted |
| 2026-12-12 | Game folder holds only the game; tools in `../scripts/`, source art in `../assets/` | Keep the game folder clean | Accepted |
| 2026-12-12 | Real-time pace, 100 s days | Suits a tycoon game; quirks pay off more | Built; needs owner playtest |
| 2026-12-12 | Phaser 3 + Vite, wrapped with Capacitor | Fast browser iteration; one codebase for Android and iOS | Built |
| 2026-12-12 | Capacitor 9 (Node 26) | Owner installed Node 26; was Capacitor 7 on Node 22 in 0.5.0 | Built (0.5.1) |
| 2026-12-12 | App id `com.chincai.pawandplate` (was `com.chincai.petcafe.tycoon`) | Owner's choice, to match the new name before the first upload | Superseded 2026-12-14 |
| 2026-12-14 | App id `com.chincai.pawsandplates` (was `com.chincai.pawandplate`) | The Play Console app was created with this package name, which can't change; nothing was published yet | Accepted. Never change it again |
| 2026-12-12 | Asset packs may be used commercially | Owner confirmed all packs allow commercial release | Accepted |
| 2026-12-12 | Synthesised sound and music (Web Audio) | No audio assets exist; keeps the download small | Built; replace with real audio if wanted |
| 2026-12-12 | Café room drawn in code | No room art in the packs | Built |
| 2026-12-12 | Rent 700 / 2,000 / 4,500 / 7,500 (endless +3,000/week), base patience 26 s | Queues, goals and combos made 0.5 too easy; bot: average player wins with ~2,300 spare, slow player loses week 3 | Built (0.6.0); tune after playtests |
| 2026-12-12 | Save in localStorage, not the Preferences plugin | Simple, works on web and in the app WebView | Built |
| 2026-12-12 | Name: **Paws & Plates** | Owner picked it from the candidate list | Built (0.6.0). Folder and npm package keep `pet-cafe-tycoon`; app id changed to match after 0.6.0 |
| 2026-12-12 | Game rules in pure JS (`src/sim/`), scenes only draw | Lets the balance bot run the real rules in Node; smaller scene files | Built (0.6.0) |
| 2026-12-12 | Save versioning with migrations (`SAVE_VERSION`), keys stay `.v1` | Updates must not wipe progress; newer or broken saves are backed up, not deleted | Built (0.6.0) |
| 2026-12-12 | Meta currency (pawprints) for perks and themes | Gives a reason to start another run; small permanent boosts | Built (0.6.0) |
| 2026-12-12 | UI buttons from the sushi kit; panels stay drawn | Buttons fit the cartoon look; the kit's panels have a Japanese roof | Built (0.6.0) |
| 2026-12-12 | Monetisation: optional rewarded ads (3 placements) + one-time Supporter Pack; free download, no forced ads | Fits a cozy game; ads stay a small opt-in bonus; the pack gives the same bonuses without ads plus cosmetics. Plan: `monetisation.md` | Planned (0.7.0) |
| 2026-12-12 | Rewards: bonus tips +15%, rent help ≤ 50% of rent, double pawprints | +50% bonus tips let slow players win every run; +15% keeps Classic a challenge | Built (0.7.0-a); tune after playtests |
| 2026-12-12 | Release builds have no ad / store provider until the real plugins are in | Fake ads must never ship; store docs stay true meanwhile | Built |
| 2026-12-12 | Ads: rewarded only, content rating G, not child-directed; consent via Google UMP; Privacy button on the menu when required | Store and EU rules; fits a 13+ cozy game | Built (0.7.0-b), untested on device |
| 2026-12-12 | 0.7.0 is the first Play upload with ads only; Supporter Pack in 0.8.0 | Play Billing can only be tested after an upload; no reason to hold the ads back | Accepted |
| 2026-12-12 | Upload key lives outside the repo, in the workspace `keys/` folder (moved there 2026-12-14 from `C:/Users/Prototype/.android-keys/`); `android/keystore.properties` is git-ignored | Keys and passwords must never reach git; the owner wants keys kept with the workspace | Built |
| 2026-12-12 | Plugins: `@capacitor-community/admob` + `@capgo/native-purchases` | Both support Capacitor 9; Play Billing directly, no backend. RevenueCat is the fallback | Planned |
| 2026-12-12 | Git repo is `pet-cafe-tycoon/` only | Owner's choice: each game in the workspace gets its own repo. `../assets/` and `../scripts/` stay outside version control; the exported art is committed so the game builds alone | Accepted |
| 2026-12-16 | 0.8.0 adds trophies, a daily special and Bahasa Indonesia; the Supporter Pack moves to 0.9.0 | Owner's choice: more to play (and a second language) before asking for money | Rate-the-game prompt was offered and not picked |
| 2026-12-16 | Daily special pays +30%, not +50% | Bot: +50% raised an average player's spare coins at the win from ~2,300 to ~3,200; +30% gives ~2,900 | |
| 2026-12-16 | Daily special and bonus use the phone's local date | Works offline, no server. Changing the clock only changes the dish or gives one more small bonus | Accepted: the bonus is small and single-player |
| 2026-12-16 | Translations: the English text is the key; one `setText` hook translates every Phaser text | Plain strings need no code change; built strings use `t('… {n} …', { n })`; missing keys fall back to English | Pet names stay in English (they are names) |
| 2026-12-16 | Language follows the phone (`id`/`in` → Indonesian), with a switch on the menu only | Switching mid-day would leave old text on screen | |

## Open
| Question | Options | Notes |
|---|---|---|
| Launch platforms | Android first, iOS later · both at launch | iOS needs a Mac or cloud build |

### Name candidates (2026-12-12, Paws & Plates chosen)
| Name | Feel |
|---|---|
| **Paws & Plates** | Short, warm, says "animals + food" instantly |
| **Critter Café** | Simple and searchable |
| **Whisker Bistro** | Cozy, a bit classy |
| **Fluff & Fork** | Playful, memorable rhythm |
| **The Hungry Herd** | Funny, hints at the busy rush |
| **Nibbles Nook** | Small, cozy café vibe |
| **Purrfect Plates** | Pun-based; cat-leaning |
| **Snack Pack Café** | Casual, kid-friendly |
| **Menagerie Kitchen** | Nods to the 50-pet collection |
| **Tails & Teacups** | Gentle, cozy, good for the album/collection angle |
