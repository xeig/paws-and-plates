# Changelog

Every version has its own page in [versions/](versions/), with the change
list, a release name, and the Play Store release name and "What's new"
notes. Newest first. Format inside each page:
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) groups (Added,
Changed, Fixed, Removed). Versioning rules: [versioning.md](versioning.md).

| Version | Date | Release name | versionCode | Store |
|---|---|---|---|---|
| [Unreleased → 0.9.0](versions/unreleased.md) | — | Golden Hour | 12 (planned) | Not released |
| [0.8.0](versions/0.8.0.md) | 2026-12-16 | Daily Specials | 11 | Trophies, daily special, Bahasa Indonesia |
| [0.7.2](versions/0.7.2.md) | 2026-12-16 | Keep It Going | 10 | Combo timer, real potted plants |
| [0.7.1](versions/0.7.1.md) | 2026-12-14 | Open Doors | 9 | Fixes the launch crash |
| [0.7.0](versions/0.7.0.md) | 2026-12-12 | Tip Jar | 8 | First Play Store upload (closed on launch: fixed in 0.7.1) |
| [0.6.0](versions/0.6.0.md) | 2026-12-12 | Pawprints | 7 | Not uploaded to a store (debug builds only) |
| [0.5.1](versions/0.5.1.md) | 2026-12-12 | Fresh Paint | 6 | Not uploaded to a store (debug builds only) |
| [0.5.0](versions/0.5.0.md) | 2026-12-12 | Grand Opening | — | Not uploaded to a store (browser build; Android project only) |
| [0.0.2](versions/0.0.2.md) | 2026-12-12 | Recipe Book | — | Planning docs only; no build |
| [0.0.1](versions/0.0.1.md) | 2026-12-12 | Napkin Sketch | — | Planning docs only; no build |

## Writing entries
- New changes go in [versions/unreleased.md](versions/unreleased.md) under
  **Changes**, written for a player or teammate, not as a code diff.
- Keep its **What's new** text in step with player-facing changes (max 500
  characters, plain text, `•` bullets; no dev or docs items).
- On release, follow [versioning.md](versioning.md#releasing-a-version):
  `unreleased.md` becomes `x.y.z.md` and a fresh `unreleased.md` starts.

## Release names
Café-themed, one or two words, unique: Napkin Sketch, Recipe Book, Grand
Opening, Fresh Paint, Pawprints, Tip Jar, Golden Hour. The Play Console release name is
`<versionName> (<versionCode>) <Release name>`, e.g. `0.7.0 (8) Tip Jar`.
