// Supporter Pack dialog (Menu and Perks): what it gives, buy, restore.
import { W, H, C } from './config.js';
import { SUPPORTER, REWARDS } from './data/perks.js';
import { state } from './systems/state.js';
import { store, isSupporter } from './systems/monetise.js';
import { audio } from './systems/audio.js';
import { buzz } from './systems/haptics.js';
import { text, panel, button, fit } from './ui.js';
import { t } from './i18n.js';

// onChange() runs after the pack was bought or restored (scenes redraw).
export function openSupporter(scene, onChange = () => {}) {
  const layer = scene.add.container(0, 0).setDepth(200);
  const shade = scene.add.rectangle(0, 0, W, H, 0x000000, 0.7).setOrigin(0).setInteractive();
  const PH = 1280;
  const top = H / 2 - PH / 2;
  layer.add([shade, panel(scene, W / 2, H / 2, 980, PH, 0x2e1c12, { border: C.goldHex })]);
  layer.add(fit(scene.add.image(W / 2, top + 110, 'paw'), 110, 110));
  layer.add(text(scene, W / 2, top + 220, 'Supporter Pack', 70, C.gold));

  const owned = isSupporter();
  const lines = owned
    ? ['Thank you for supporting Paws & Plates!', '', 'Bonus rewards are free for you, no ads.', 'Golden Hour theme is in Perks → Themes.']
    : [
        t('• Bonus tips (+{pct}%), rent help and ×{mult} pawprints with no ads', { pct: Math.round(REWARDS.bonusTips * 100), mult: REWARDS.pawMult }),
        '• Golden Hour café theme',
        '• Gold supporter badge',
        t('• +{n} pawprints right away', { n: SUPPORTER.paw }),
        '',
        'One-time purchase. Helps keep the café open!',
      ];
  layer.add(text(scene, owned ? W / 2 : 120, top + 330, lines.map((l) => t(l)).join('\n'), 40, C.cream, {
    ox: owned ? 0.5 : 0, oy: 0, bold: false, align: owned ? 'center' : 'left', lineSpacing: 12, wrap: 840,
  }));

  const close = () => layer.destroy();
  let by = top + PH - 400;
  if (!owned) {
    const buy = button(scene, W / 2, by, 760, 150, t('Buy · {price}', { price: store.price() }), async () => {
      buy.setEnabled(false);
      const ok = await store.buy();
      if (!scene.sys.isActive()) return;
      if (ok) {
        audio.play('fanfare');
        buzz('heavy');
        close();
        onChange();
      } else buy.setEnabled(true);
    }, { color: C.goldHex, size: 52 });
    layer.add(buy);
    by += 165;
    const restore = button(scene, W / 2, by, 760, 120, 'Restore purchase', async () => {
      restore.setEnabled(false);
      const ok = await store.restore();
      if (!scene.sys.isActive()) return;
      if (ok) {
        audio.play('fanfare');
        close();
        onChange();
      } else {
        restore.setEnabled(true);
        restore.label.setText('Not found on this account');
      }
    }, { color: C.blueHex, size: 40 });
    layer.add(restore);
  } else by += 165;
  layer.add(button(scene, W / 2, by + 150, 500, 120, 'Close', close, { color: C.redHex }));
  return layer;
}

// Small top-bar button / badge for the Menu.
export function supporterBadge(scene, x, y, onChange) {
  if (state.meta.supporter) {
    return button(scene, x, y, 330, 110, 'Supporter', () => openSupporter(scene, onChange), { color: C.goldHex, icon: 'paw', size: 38 });
  }
  if (!store.available()) return null;
  return button(scene, x, y, 330, 110, 'Support', () => openSupporter(scene, onChange), { color: C.goldHex, icon: 'heart', size: 40 });
}
