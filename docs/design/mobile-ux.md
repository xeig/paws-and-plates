# Mobile UX

## Principles
- **Portrait, one hand.** The Android app is locked to portrait. Everything you
  tap during a day (kitchen, tray) is in the bottom third.
- **Tap only.** Tap a station, then tap a table. No dragging.
- **Short sessions.** One café day is 100 seconds.
- **Interruptible.** The café pauses when the app goes to the background
  (also on the web when the tab is hidden). The run autosaves after every day.
- **Big touch targets.** 48 dp ≈ **138 game pixels** on a 375 dp-wide phone
  (1080 / 375 × 48). Buttons, tray slots and the pause button have touch areas
  at least that tall (`MIN_TOUCH` in `src/ui.js`), even when drawn smaller.
  Stations are 200 × 220, tables 300 × 290.
- **Readable at a glance.** Order bubbles are icons; patience is a colour ring;
  body text is at least ~31 game px (≈ 11 dp).
- **Feedback on every tap:** sound, a short vibration (can be turned off), a
  squash animation.
- **Android back button:** pauses the café, closes the pause screen, goes back
  from shop / album, exits from the menu.
- **Offline.** No internet needed.

## Screen layout (portrait, base 1080 × 1920, scaled to fit)
```
y 0     ┌──────────────────────────────┐
        │ 🪙 1250   Day 3 ★★★☆☆  ⏳1:20 ⏸ │ HUD + day timer bar
y 150   ├──────────────────────────────┤
        │ ○ goal 1 3/11  ○ goal 2 50/130│ daily goals strip (from day 2)
y 204   │ [decor] [decor]  🚪  [decor]  │ wall: lights, decorations, door
y 330   ├──────────────────────────────┤
        │  (table)   (table)   (table)  │ café floor: up to 3 × 3 tables
        │  (table)   (table)   (table)  │ start: 4 (outer columns, rows 1–2)
        │  (table)   (table)   (table)  │ order bubbles above each pet
y 1270  ├──────────────────────────────┤
        │      Tray [🐟][  ][  ][  ]    │ tray (2–4 slots)
        │ [Fish][Carrot][Berry][Tea][Milk]│ kitchen stations,
        │ [Grain][Stew][Roast][Potion]   │ 2 rows × 5
y 1920  └──────────────────────────────┘
```

## Screens
Menu → Café day → Day Report → Shop → Café day … with Pause (over the café),
Pet Album (from menu or shop), Perks (from the menu) and End (win / lose).
Starting a new café asks for a mode (Classic, Relaxed, Endless once unlocked).

Settings (menu and pause) are three icon toggles: sound, music, vibration.
Pop-up banners (new pet, set complete, goal done, quirk tips) queue up so they
never overlap.

## Testing
- Check every UI change at phone size (375 × 812) in the browser.
- Real-device checks (touch feel, notch / safe areas, performance on a
  mid-range phone) are still pending; see
  [features.md](../planning/features.md) items marked 🧪.
