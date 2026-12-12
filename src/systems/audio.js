// All sound is synthesised with Web Audio, so no audio files are needed.
// Signal chain: voices → sfx / music bus → dry + small generated reverb → out.
import { state } from './state.js';

let ctx = null;
let sfxBus = null;
let musicBus = null;
let reverb = null;
let musicTimer = null;
let musicStep = 0;
let nextNoteTime = 0;

// A short, soft room reverb made from decaying noise (no impulse file needed).
function makeReverb(seconds = 1.4) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}

function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  master.connect(comp).connect(ctx.destination);
  reverb = makeReverb();
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  reverb.connect(wet).connect(master);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = 0.5;
  sfxBus.connect(master);
  sfxBus.connect(reverb);
  musicBus = ctx.createGain();
  musicBus.gain.value = 0.16;
  musicBus.connect(master);
  musicBus.connect(reverb);
  return true;
}

function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, slide = 0, bus = sfxBus, attack = 0.01, detune = 0 } = {}) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.detune.value = detune;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.02);
}

// Soft electric-piano-ish note: two slightly detuned partials with a bell tone.
function keys(freq, dur, vol, at, bus = musicBus) {
  tone(freq, dur, { type: 'sine', vol, at, bus, attack: 0.008 });
  tone(freq, dur * 0.8, { type: 'sine', vol: vol * 0.5, at, bus, detune: 7, attack: 0.008 });
  tone(freq * 4, dur * 0.25, { type: 'sine', vol: vol * 0.12, at, bus, attack: 0.004 });
}

function noise(dur, vol = 0.2, at = 0, { freq = 1200, type = 'lowpass', bus = sfxBus } = {}) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  g.gain.value = vol;
  s.buffer = buf;
  s.connect(f).connect(g).connect(bus);
  s.start(ctx.currentTime + at);
}

const arp = (notes, step, o) => notes.forEach((f, i) => tone(f, o.dur ?? 0.18, { type: 'triangle', vol: 0.18, ...o, at: i * step }));

const SFX = {
  tap: () => tone(660, 0.06, { type: 'triangle', vol: 0.2 }),
  cook: () => { tone(320, 0.12, { type: 'triangle', vol: 0.2, slide: 120 }); noise(0.18, 0.08, 0.02, { freq: 3000, type: 'highpass' }); },
  queue: () => { tone(440, 0.07, { type: 'triangle', vol: 0.18 }); tone(587, 0.09, { type: 'triangle', vol: 0.16, at: 0.06 }); },
  ready: () => { tone(880, 0.08, { vol: 0.2 }); tone(1320, 0.14, { vol: 0.18, at: 0.07 }); },
  serve: () => { tone(523, 0.08, { type: 'triangle', vol: 0.25 }); tone(784, 0.16, { type: 'triangle', vol: 0.25, at: 0.08 }); },
  coin: () => { tone(988, 0.06, { type: 'square', vol: 0.07 }); tone(1319, 0.18, { type: 'square', vol: 0.07, at: 0.06 }); },
  nope: () => tone(180, 0.14, { type: 'square', vol: 0.1, slide: -60 }),
  angry: () => { tone(300, 0.2, { type: 'sawtooth', vol: 0.11, slide: -150 }); noise(0.25, 0.08, 0.05); },
  sad: () => arp([494, 440, 392, 330], 0.14, { type: 'sine', vol: 0.16, dur: 0.3 }),
  squawk: () => { tone(900, 0.07, { type: 'sawtooth', vol: 0.08, slide: 500 }); tone(1300, 0.1, { type: 'sawtooth', vol: 0.07, at: 0.08, slide: -600 }); },
  meow: () => tone(700, 0.35, { type: 'triangle', vol: 0.16, slide: 350, attack: 0.05 }),
  bell: () => { tone(1568, 0.6, { vol: 0.14 }); tone(2093, 0.7, { vol: 0.09, at: 0.05 }); },
  fire: () => noise(0.7, 0.35),
  pop: () => tone(500, 0.08, { vol: 0.25, slide: 400 }),
  tip: () => arp([784, 988, 1175], 0.07, { type: 'sine', vol: 0.14, dur: 0.22 }),
  discover: () => arp([523, 659, 784, 1047], 0.08, {}),
  fanfareSmall: () => arp([659, 784, 1047, 1319], 0.07, { vol: 0.16, dur: 0.22 }),
  // combo chime climbs a little higher with every step
  combo: (n = 2) => {
    const base = 523 * Math.pow(2, Math.min(8, n - 2) / 12);
    arp([base, base * 1.26, base * 1.5], 0.06, { type: 'sine', vol: 0.18, dur: 0.2 });
  },
  fanfare: () => arp([392, 523, 659, 784, 1047], 0.11, { vol: 0.2, dur: 0.3 }),
  fail: () => arp([392, 330, 262, 196], 0.18, { vol: 0.2, dur: 0.34 }),
  buy: () => { tone(784, 0.07, { type: 'square', vol: 0.07 }); tone(1175, 0.22, { type: 'triangle', vol: 0.2, at: 0.07 }); },
};

// ---------------------------------------------------------------- music
// A cosy café loop: ii–V–I–vi style chords, walking bass, a written melody,
// light swing and a soft shaker. 8 bars, 8 eighth-notes per bar.
const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // MIDI note → Hz
const CHORDS = [
  [62, 65, 69, 72], // Dm7
  [55, 59, 62, 65], // G7
  [60, 64, 67, 71], // Cmaj7
  [57, 60, 64, 67], // Am7
  [53, 57, 60, 64], // Fmaj7
  [55, 59, 62, 65], // G7
  [64, 67, 71, 74], // Em7
  [57, 61, 64, 67], // A7
];
const BASS = [[38, 45], [43, 50], [36, 43], [45, 52], [41, 48], [43, 50], [40, 47], [45, 49]];
// melody: one entry per eighth note, 0 = rest
const MELODY = [
  74, 0, 72, 69, 0, 72, 0, 0,
  71, 0, 67, 0, 69, 71, 0, 0,
  72, 0, 76, 0, 74, 72, 71, 0,
  69, 0, 0, 0, 72, 0, 0, 0,
  69, 0, 72, 77, 0, 76, 0, 74,
  74, 0, 71, 0, 67, 0, 69, 71,
  71, 72, 74, 0, 76, 0, 74, 0,
  73, 0, 0, 0, 0, 0, 0, 0,
];

function scheduleMusic() {
  const eighth = 0.26;
  while (nextNoteTime < ctx.currentTime + 0.5) {
    const swing = musicStep % 2 ? eighth * 0.16 : 0;
    const at = Math.max(0, nextNoteTime - ctx.currentTime + swing);
    const bar = Math.floor(musicStep / 8) % CHORDS.length;
    const pos = musicStep % 8;
    const chord = CHORDS[bar];
    if (pos === 0 || pos === 4) {
      tone(N(BASS[bar][pos ? 1 : 0]), eighth * 3.6, { type: 'triangle', vol: 0.42, at, bus: musicBus, attack: 0.01 });
    }
    if (pos === 2 || pos === 6) chord.forEach((m) => keys(N(m), eighth * 2.4, 0.07, at));
    const mel = MELODY[(musicStep) % MELODY.length];
    if (mel) keys(N(mel + 12), eighth * 2.2, 0.16, at);
    if (pos % 2) noise(0.05, 0.05, at, { freq: 6000, type: 'highpass', bus: musicBus });
    musicStep++;
    nextNoteTime += eighth;
  }
}

export const audio = {
  unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
  },
  play(name, arg) {
    if (!state.meta.settings.sound || !ctx || ctx.state !== 'running') return;
    SFX[name]?.(arg);
  },
  startMusic() {
    if (!ctx || musicTimer || !state.meta.settings.music) return;
    nextNoteTime = ctx.currentTime + 0.1;
    musicTimer = setInterval(scheduleMusic, 120);
  },
  stopMusic() {
    clearInterval(musicTimer);
    musicTimer = null;
  },
  suspend() {
    if (ctx && ctx.state === 'running') ctx.suspend();
  },
  resume() {
    if (ctx && ctx.state === 'suspended') ctx.resume();
  },
};
