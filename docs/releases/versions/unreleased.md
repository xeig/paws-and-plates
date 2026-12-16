# Unreleased (next: 0.8.0) · "Daily Specials"

- **Date:** not released
- **Android:** versionName `0.8.0`, versionCode 11 (planned)
- **Store:** Not released. Trophies, the daily special and Bahasa Indonesia.
  The Supporter Pack moved to 0.9.0.

## Store release

| Play Console field | Value |
|---|---|
| Release name (internal, max 50) | `0.8.0 (11) Daily Specials` |

### What's new (draft)

Paste into Play Console → release → Release notes:

```
<en-US>
New in the café!
• Trophies: 19 goals across all your cafés, each pays pawprints
• Daily special: one dish pays +30% every day, plus a daily coin bonus
• Now in Bahasa Indonesia: switch language on the main menu
</en-US>
<id-ID>
Baru di kafe!
• Trofi: 19 target dari semua kafemu, masing-masing memberi jejak kaki
• Menu spesial harian: satu hidangan +30% setiap hari, plus bonus koin harian
• Kini dalam Bahasa Indonesia: ganti bahasa di menu utama
</id-ID>
```

## Changes

### Added
- **Trophies:** 19 lifetime goals in three tabs (Café, Guests, Album), from
  "pay the rent once" to "meet all 50 pets". Each pays 2–10 pawprints once.
  A new Trophies screen on the menu shows progress; a pop-up appears on the
  day report when one is earned. Wins, album pets and rents from before this
  version count straight away.
- **Daily special:** each calendar day one dish on your menu pays +30%,
  marked with a gold tag on its station and a banner when the café opens.
  The first café day you play each calendar day also gives bonus coins
  (15 + 5 per run day). The day report counts the specials served.
- **Bahasa Indonesia:** the whole game is translated. It follows the phone's
  language; the new language button on the main menu switches it.

### Changed
- The menu row now has three buttons: Album, Perks (with your pawprints) and
  Trophies.
- Text that is too long for its button or list row now shrinks to fit (this
  also fixes shop descriptions whose second line was cut off).
- Save format v4 (lifetime counters, trophies, daily bonus date, language).
  Old saves upgrade.

### Fixed
- Shop rows with two-line descriptions (Better Stoves, decorations) no longer
  spill out of their panel.
