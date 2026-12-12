// Rewarded ads and the Supporter Pack. This is the only file that talks to
// the ad and billing plugins (see docs/planning/monetisation.md).
//
// Ad providers:   Android app → AdMob (@capacitor-community/admob)
//                 dev server  → FAKE (3-second "test ad" overlay)
//                 web release → none
// Store providers: dev server → FAKE (test purchase dialog, kept in localStorage)
//                 everything else → none, until Play Billing (plan step 3)
// The game code only uses `ads`, `store`, `claimReward`, `rewardAvailable`,
// `initMonetise` and `privacyOptions`.
import { Capacitor } from '@capacitor/core';
import { state, saveMeta } from './state.js';
import { grantSupporter, revokeSupporter } from '../sim/rules.js';
import { SUPPORTER } from '../data/perks.js';
import { audio } from './audio.js';

const FAKE_KEY = 'pawsplates.fake-store';
const NATIVE = Capacitor.isNativePlatform();
const DEV = !!import.meta.env?.DEV;

// AdMob rewarded ad unit. Google's demo unit (always test ads) unless the
// build sets VITE_ADMOB_REWARDED (e.g. in .env.production) to the real one.
// The AdMob APPLICATION id is in android/app/src/main/res/values/strings.xml.
const DEMO_REWARDED = 'ca-app-pub-3940256099942544/5224354917';
const REWARDED_ID = import.meta.env?.VITE_ADMOB_REWARDED || DEMO_REWARDED;
export const ADS_ARE_TEST = REWARDED_ID === DEMO_REWARDED;

// ------------------------------------------------------------------ fake (dev server)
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
  privacyRequired: false, // set true to see the Privacy button on the menu
  init: async () => {},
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
  showPrivacy: async () => { alert('Test: the Google privacy options form would open here.'); }, // eslint-disable-line no-alert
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

// ------------------------------------------------------------------ none
const none = {
  init: async () => {},
  adReady: () => false,
  showAd: async () => false,
  privacyRequired: false,
  showPrivacy: async () => {},
  owned: async () => { throw new Error('no store'); },
  price: () => '',
  buy: async () => false,
};

// ------------------------------------------------------------------ AdMob (Android app)
// Flow: consent (Google UMP form, shown only where the law needs it, e.g.
// EU/UK) → initialize → keep one rewarded ad loaded. A failed load retries
// with a growing delay; while nothing is loaded the reward buttons stay hidden.
const admob = {
  plugin: null,
  loaded: false,
  loading: false,
  canRequest: false,
  privacyRequired: false,
  retry: 0,
  async init() {
    const { AdMob, AdmobConsentStatus, PrivacyOptionsRequirementStatus, MaxAdContentRating } = await import('@capacitor-community/admob');
    admob.plugin = AdMob;
    try {
      let info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) info = await AdMob.showConsentForm();
      admob.privacyRequired = info.privacyOptionsRequirementStatus === PrivacyOptionsRequirementStatus.REQUIRED;
      admob.canRequest = info.canRequestAds;
    } catch {
      // Consent service unreachable (offline): Google allows ads only if a
      // previous session already gathered consent, which canRequestAds tells us.
      admob.canRequest = false;
    }
    if (!admob.canRequest) return;
    await AdMob.initialize({
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
      maxAdContentRating: MaxAdContentRating.General,
    });
    admob.preload();
  },
  async preload() {
    if (!admob.canRequest || admob.loaded || admob.loading) return;
    admob.loading = true;
    try {
      await admob.plugin.prepareRewardVideoAd({ adId: REWARDED_ID, isTesting: ADS_ARE_TEST });
      admob.loaded = true;
      admob.retry = 0;
    } catch {
      admob.retry = Math.min(admob.retry + 1, 6);
      setTimeout(() => admob.preload(), 15000 * 2 ** admob.retry); // 30 s … 16 min
    } finally {
      admob.loading = false;
    }
  },
  adReady: () => admob.loaded,
  async showAd() {
    if (!admob.loaded) return false;
    admob.loaded = false;
    try {
      await admob.plugin.showRewardVideoAd(); // resolves only when the reward was earned
      return true;
    } catch {
      return false; // closed early (REWARDED_AD_CANCELLED) or failed to show
    } finally {
      admob.preload();
    }
  },
  async showPrivacy() {
    if (!admob.plugin) return;
    try {
      await admob.plugin.showPrivacyOptionsForm();
      const info = await admob.plugin.requestConsentInfo();
      admob.canRequest = info.canRequestAds;
      if (admob.canRequest) admob.preload();
    } catch {
      /* form unavailable */
    }
  },
};

const adProvider = NATIVE ? admob : DEV ? fake : none;
const storeProvider = DEV && !NATIVE ? fake : none;

// ------------------------------------------------------------------ public API
let started = null;
// Call once the first screen is up: consent form (if needed) and ad loading.
export function initMonetise() {
  started ||= adProvider.init().catch(() => {});
  return started;
}

export const ads = {
  ready: (placement) => adProvider.adReady(placement),
  async show(placement) {
    audio.suspend();
    try {
      return await adProvider.showAd(placement);
    } catch {
      return false;
    } finally {
      audio.resume();
    }
  },
};

// "Privacy options" (change ad consent): needed where the consent form applies.
export const privacyOptions = {
  required: () => adProvider.privacyRequired,
  show: () => adProvider.showPrivacy(),
};

export const isSupporter = () => !!state.meta.supporter;

export const store = {
  available: () => storeProvider !== none,
  price: () => storeProvider.price(SUPPORTER.id),
  // Bring the save in step with the store (call at start-up).
  async sync() {
    let owned;
    try {
      owned = await storeProvider.owned(SUPPORTER.id);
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
      ok = await storeProvider.buy(SUPPORTER.id);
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

if (DEV) window.__monetise = { fake, store, ads, privacyOptions }; // console helpers while developing
