// Translations. English text is its own key: t('Next day') looks the string up
// in the current language's dictionary and falls back to the English. Strings
// built from values use {name} slots: t('Earn {n} coins', { n }).
// Every Phaser text goes through t() by itself (installTextHook), so plain
// strings need no call; built strings must use t() with slots, because a
// finished sentence like 'Earn 40 coins' has no dictionary entry.
// Pure module (no Phaser import): the sim and the balance bot use it too.
import { ID } from './lang/id.js';

export const LANGS = { en: 'English', id: 'Bahasa Indonesia' };
const DICTS = { id: ID };
let lang = 'en';
let dict = null;

export function setLang(l) {
  lang = LANGS[l] ? l : 'en';
  dict = DICTS[lang] || null;
}
export const getLang = () => lang;

// The phone's language, for players who never picked one.
export function deviceLang() {
  const nav = typeof navigator !== 'undefined' ? navigator.languages?.[0] || navigator.language || '' : '';
  return /^(id|in)\b/i.test(nav) ? 'id' : 'en';
}

const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s);

export function t(s, vars) {
  if (typeof s !== 'string') return s;
  return fill((dict && dict[s]) || s, vars);
}

// Dev aid: English strings shown on screen that have no translation yet.
export const missing = new Set();

// Translate every Phaser Text as it is set (scene.add.text, setText).
export function installTextHook(Phaser) {
  const proto = Phaser.GameObjects.Text.prototype;
  const setText = proto.setText;
  proto.setText = function (value) {
    if (typeof value === 'string' && dict) {
      if (dict[value]) value = dict[value];
      else if (import.meta.env?.DEV && /[a-z]{2}/.test(value)) missing.add(value);
    }
    return setText.call(this, value);
  };
}
