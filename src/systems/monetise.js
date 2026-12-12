// Rewarded ads and the Supporter Pack. This is the only file that will talk
// to the ad and billing plugins (see docs/planning/monetisation.md).
//
// For now only the FAKE provider exists: a 3-second "test ad" overlay and a
// test purchase dialog, drawn in plain HTML over the game (like a native ad
// covers the WebView). Ownership of the fake pack is kept in localStorage,
// standing in for Google Play. The AdMob and Play Billing providers come
// in steps 2 and 3; the game code only uses `ads`, `store` and `claimReward`.
import { state, saveMeta } from './state.js';
import { grantSupporter, revokeSupporter } from '../sim/rules.js';
import { SUPPORTER } from '../data/perks.js';
import { audio } from './audio.js';

const FAKE_KEY = 'pawsplates.fake-store';

// ------------------------------------------------------------------ overlay helper
function overlay(html) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;' +
    'background:rgba(10,6,4,.92);color:#fff6e3;font:600 18px system-ui,sans-serif;text-align:center';
  el.innerHTML = html;
  document.body.appendChild(el);
  return el;
}

const fake = {
  fill: true, // set window.__monetise.fake.fill = false to test "no ad available"
  adReady: () => fake.fill,
  showAd(placement) {
    return new Promise((resolve) => {
      let left = 3;
      const el = overlay(`<div><div style="font-size:14px;opacity:.7">TEST AD · ${placement}</div>
        <div style="font-size:64px;margin:18px 0" data-n>${left}</div>
        <div style="opacity:.7">The reward comes when the timer ends</div>
        <button data-x style="position:absolute;top:14px;right:14px;width:48px;height:48px;border-radius:24px;border:0;font-size:22px">✕</button></div>`);
      const n = el.querySelector('[data-n]');
      const done = (ok) => {
        clearInterval(t);
        el.remove();
        resolve(ok);
      };
      const t = setInterval(() => {
        left--;
        n.textContent = left;
        if (left <= 0) done(true);
      }, 1000);
      el.querySelector('[data-x]').onclick = () => done(false); // closed early: no reward
    });
  },
  owned: () => localStorage.getItem(FAKE_KEY) === 'owned',
  price: () => 'US$2.99',
  buy() {
    return new Promise((resolve) => {
      const el = overlay(`<div style="background:#fff;color:#222;border-radius:16px;padding:24px;width:min(320px,86vw)">
        <div style="font-size:13px;color:#777">TEST PURCHASE (no money is charged)</div>
        <div style="font-size:20px;margin:12px 0">Supporter Pack<br>${fake.price()}</div>
        <button data-buy style="width:100%;height:48px;border:0;border-radius:24px;background:#1a73e8;color:#fff;font-size:17px">Buy</button>
        <button data-no style="width:100%;height:44px;margin-top:8px;border:0;background:none;color:#1a73e8;font-size:16px">Cancel</button></div>`);
      el.querySelector('[data-buy]').onclick = () => {
        localStorage.setItem(FAKE_KEY, 'owned');
        el.remove();
        resolve(true);
      };
      el.querySelector('[data-no]').onclick = () => {
        el.remove();
        resolve(false);
      };
    });
  },
  refund: () => localStorage.removeItem(FAKE_KEY), // dev helper: window.__monetise.fake.refund()
};

// Release builds have no provider yet: no reward buttons, no Supporter Pack
// button, and the save's supporter flag is left alone. This keeps the store
// docs (no ads, no purchases) true until the real plugins are added.
const none = {
  adReady: () => false,
  showAd: async () => false,
  owned: async () => { throw new Error('no store'); },
  price: () => '',
  buy: async () => false,
};

const provider = import.meta.env?.DEV ? fake : none;

// ------------------------------------------------------------------ public API
export const ads = {
  ready: (placement) => provider.adReady(placement),
  async show(placement) {
    audio.suspend();
    try {
      return await provider.showAd(placement);
    } catch {
      return false;
    } finally {
      audio.resume();
    }
  },
};

export const isSupporter = () => !!state.meta.supporter;

export const store = {
  available: () => provider !== none,
  price: () => provider.price(SUPPORTER.id),
  // Bring the save in step with the store (call at start-up).
  async sync() {
    let owned;
    try {
      owned = await provider.owned(SUPPORTER.id);
    } catch {
      return; // offline or store unavailable: keep what the save says
    }
    if (owned && !state.meta.supporter) grantSupporter(state.meta);
    else if (!owned && state.meta.supporter) revokeSupporter(state.meta);
    else return;
    saveMeta();
  },
  async buy() {
    let ok = false;
    try {
      ok = await provider.buy(SUPPORTER.id);
    } catch {
      ok = false;
    }
    if (ok) {
      grantSupporter(state.meta);
      saveMeta();
    }
    return ok;
  },
  async restore() {
    await store.sync();
    return isSupporter();
  },
};

// A reward button was tapped: supporters get it at once, everyone else
// watches an ad. Resolves true when the reward should be given.
export function claimReward(placement) {
  if (isSupporter()) return Promise.resolve(true);
  return ads.show(placement);
}

// Should a reward button be shown at all? (Hidden when no ad is loaded.)
export const rewardAvailable = (placement) => isSupporter() || ads.ready(placement);

if (import.meta.env?.DEV) window.__monetise = { fake, store, ads }; // console helpers while developing
