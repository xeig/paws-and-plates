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
| 2026-12-12 | App id `com.chincai.petcafe.tycoon` | Owner's choice | Accepted. Never change it after the first store upload |
| 2026-12-12 | Asset packs may be used commercially | Owner confirmed all packs allow commercial release | Accepted |
| 2026-12-12 | Synthesised sound and music (Web Audio) | No audio assets exist; keeps the download small | Built; replace with real audio if wanted |
| 2026-12-12 | Café room drawn in code | No room art in the packs | Built |
| 2026-12-12 | Rent 600 / 1,500 / 3,000 / 5,000, base patience 26 s | Bot balance test: average player wins narrowly, slow player loses week 3 | Built; tune after playtests |
| 2026-12-12 | Save in localStorage, not the Preferences plugin | Simple, works on web and in the app WebView | Built |
| 2026-12-12 | Git repo is `pet-cafe-tycoon/` only | Owner's choice: each game in the workspace gets its own repo. `../assets/` and `../scripts/` stay outside version control; the exported art is committed so the game builds alone | Accepted |

## Open
| Question | Options | Notes |
|---|---|---|
| Monetisation | Pay once · free with optional ads · none for now | Affects shop and balancing |
| Launch platforms | Android first, iOS later · both at launch | iOS needs a Mac or cloud build |
| Game name | See candidates below. "Pet Café Tycoon" is the working title | Check the Play Store and App Store for clashes before deciding |

### Name candidates (2026-12-12)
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
