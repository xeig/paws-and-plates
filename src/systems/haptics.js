// Vibration feedback: native haptics on the phone, navigator.vibrate on web.
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { state } from './state.js';

const STYLE = { light: ImpactStyle.Light, medium: ImpactStyle.Medium, heavy: ImpactStyle.Heavy };
const MS = { light: 8, medium: 20, heavy: 45 };

export function buzz(kind = 'light') {
  if (!state.meta.settings.haptics) return;
  if (Capacitor.isNativePlatform()) {
    Haptics.impact({ style: STYLE[kind] }).catch(() => {});
  } else if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) {
    navigator.vibrate(MS[kind]);
  }
}
