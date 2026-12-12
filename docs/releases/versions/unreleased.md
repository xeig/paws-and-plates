# Unreleased (next: 0.7.0) · "Tip Jar"

- **Date:** not released
- **Android:** versionName `0.7.0`, versionCode 8 (planned)
- **Store:** Not released. Planned as the **first Play Store upload** (internal → closed test).

## Store release

| Play Console field | Value |
|---|---|
| Release name (internal, max 50) | `0.7.0 (8) Tip Jar` |

### What's new (en-US, 312/500 characters)

Paste into Play Console → release → Release notes:

```
<en-US>
Bonus rewards and a way to support the café!
• Watch an optional ad for extra tips, help with the rent or double pawprints. Ads are never forced.
• Supporter Pack: every bonus without ads, the Golden Hour café theme, a supporter badge and 30 pawprints.
• New Privacy button on the menu to change your ad choices.
</en-US>
```

### If this is the first public release (368/500 characters)

Players have nothing to compare with yet, so introduce the game instead:

```
<en-US>
Welcome to Paws & Plates, a cozy café where animals are the customers!
• Serve 50 pets, each with its own tastes and funny quirks
• Cook fast, chain combos and collect tips
• Pay the weekly rent and save your café in 4 weeks, or play Relaxed
• Daily goals, perks, café themes and a pet album to fill
• Optional ads for bonuses, never forced
• Plays offline, one-handed
</en-US>
```

## Changes

### Added
- Optional rewards:
  **Bonus tips** (+15% of the day's coins) on the Day Report, **Rent help**
  when you're short on rent (once per café) and **Double pawprints** at the end.
- **Supporter Pack**: every bonus with no ads, the Golden Hour café theme, a
  gold Supporter badge and +30 pawprints. Dev-server test store only until
  Google Play Billing is added (plan step 3).
- Balance bot: `npm run balance -- --rewards` plays as if every reward is taken.
- Android: optional rewarded ads through Google AdMob (Google's test ads for
  now), with Google's consent form where the law needs it and a **Privacy**
  button on the main menu to change your choice.
- Android: the game's own AdMob app id and rewarded ad unit (real ads in
  release builds). `npm run cap:sync:testads` builds with Google's test ads
  for development.
- Monetisation plan: [monetisation.md](../../planning/monetisation.md).
- Store: privacy policy contact (customer_service@chincai.com), hosted as a
  page in the chincai-portal site at `https://www.chincai.com/paws-and-plates/privacy`,
  plus `app-ads.txt` at the site root.

### Changed
- The changelog is now one page per version (`docs/releases/versions/`), each
  with a release name and Play Store "What's new" notes;
  `docs/releases/changelog.md` is the index.
- App id is now `com.chincai.pawandplate` (was `com.chincai.petcafe.tycoon`) to
  match the new name. A test build already on a phone installs as a separate
  app; uninstall the old one.
- Privacy policy, data-safety answers and store listing now describe the
  optional ads.
- Saves are now version 3 (rewards used, Supporter Pack). Older saves upgrade
  on load.
