# Documentation

| Folder | Page | What it covers |
|---|---|---|
| **design/** | [overview.md](design/overview.md) | Pitch, core loop, combos, goals, shop, rent, modes, perks, menu, balance |
| | [pets.md](design/pets.md) | Pet traits and quirks, quirk tips, Pet Album, staff |
| | [mobile-ux.md](design/mobile-ux.md) | Mobile principles, screen layout, testing |
| | [assets.md](design/assets.md) | Art mapping, missing art, optimisation, licensing |
| **planning/** | [features.md](planning/features.md) | Every feature and its status, grouped by milestone (the roadmap) |
| | [decisions.md](planning/decisions.md) | Decided and open design/tech questions |
| | [monetisation.md](planning/monetisation.md) | Rewarded ads + Supporter Pack plan, tech, store work, build order |
| **releases/** | [changelog.md](releases/changelog.md) | Index of versions: date, release name, versionCode, store status |
| | [versions/](releases/versions/) | One page per version: changes, release name, Play Store "What's new" notes |
| | [versioning.md](releases/versioning.md) | Version rules and release steps |
| **tech/** | [architecture.md](tech/architecture.md) | Tech stack, code structure, save format, commands |
| **store/** | [README.md](store/README.md) | Release checklist, listing text, privacy policy, data safety, screenshots, feature graphic |

## Where does a change go?
| You changed… | Update |
|---|---|
| Anything in the game | `releases/versions/unreleased.md` (and its store notes if players notice) |
| A feature's progress | `planning/features.md` status |
| How the game plays | the matching `design/` page |
| A decision | `planning/decisions.md` |
| Tech stack or code layout | `tech/architecture.md` |
| Store text, privacy, data collected, store art | `store/` (re-check `store/data-safety.md` before adding any SDK) |
| Project rules or layout | `../CLAUDE.md` and `../README.md` |
| A new doc page | add it to this index |
