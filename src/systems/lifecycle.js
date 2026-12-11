// App lifecycle: pause the café when the app goes to the background and route
// the Android back button to whichever screen is on top.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { audio } from './audio.js';

function topScene(game) {
  const active = game.scene.getScenes(true);
  return active[active.length - 1];
}

export function setupLifecycle(game) {
  const toBackground = () => {
    const cafe = game.scene.getScene('Cafe');
    if (cafe && game.scene.isActive('Cafe')) cafe.requestPause();
    audio.suspend();
  };
  const toForeground = () => audio.resume();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) toBackground();
    else toForeground();
  });

  if (Capacitor.isNativePlatform()) {
    App.addListener('pause', toBackground);
    App.addListener('resume', toForeground);
    App.addListener('backButton', () => {
      const scene = topScene(game);
      if (scene && typeof scene.onBack === 'function') scene.onBack();
      else App.exitApp();
    });
  }
}

export function exitApp() {
  if (Capacitor.isNativePlatform()) App.exitApp();
}
