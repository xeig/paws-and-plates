// All sound is synthesised with Web Audio, so no audio files are needed.
import { state } from './state.js';

let ctx = null;
let sfxBus = null;
let musicBus = null;
let musicTimer = null;
let musicStep = 0;
let nextNoteTime = 0;

function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = 0.5;
  sfxBus.connect(master);
  musicBus = ctx.createGain();
  musicBus.gain.value = 0.13;
  musicBus.connect(master);
  return true;
}

function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, slide = 0, bus = sfxBus } = {}) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.2, at = 0) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 1200;
  g.gain.value = vol;
  s.buffer = buf;
  s.connect(f).connect(g).connect(sfxBus);
  s.start(ctx.currentTime + at);
}

const SFX = {
  tap: () => tone(660, 0.06, { type: 'triangle', vol: 0.2 }),
  cook: () => tone(320, 0.12, { type: 'triangle', vol: 0.2, slide: 120 }),
  ready: () => { tone(880, 0.08, { vol: 0.2 }); tone(1320, 0.12, { vol: 0.18, at: 0.07 }); },
  serve: () => { tone(523, 0.08, { type: 'triangle', vol: 0.25 }); tone(784, 0.14, { type: 'triangle', vol: 0.25, at: 0.08 }); },
  coin: () => { tone(988, 0.06, { type: 'square', vol: 0.08 }); tone(1319, 0.16, { type: 'square', vol: 0.08, at: 0.06 }); },
  nope: () => tone(180, 0.14, { type: 'square', vol: 0.1, slide: -60 }),
  angry: () => { tone(300, 0.18, { type: 'sawtooth', vol: 0.12, slide: -150 }); },
  bell: () => { tone(1568, 0.5, { vol: 0.15 }); tone(2093, 0.6, { vol: 0.1, at: 0.05 }); },
  fire: () => noise(0.6, 0.35),
  pop: () => tone(500, 0.08, { vol: 0.25, slide: 400 }),
  discover: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { type: 'triangle', vol: 0.18, at: i * 0.08 })),
  fanfare: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'triangle', vol: 0.2, at: i * 0.11 })),
  fail: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, { type: 'triangle', vol: 0.2, at: i * 0.18 })),
  buy: () => { tone(784, 0.07, { type: 'square', vol: 0.08 }); tone(1175, 0.2, { type: 'triangle', vol: 0.2, at: 0.07 }); },
};

// Gentle looping café tune: pentatonic melody over a simple bass line.
const CHORDS = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
const SCALE = [523, 587, 659, 784, 880, 1047];
function scheduleMusic() {
  const beat = 0.33;
  while (nextNoteTime < ctx.currentTime + 0.4) {
    const at = nextNoteTime - ctx.currentTime;
    const bar = Math.floor(musicStep / 8) % CHORDS.length;
    const chord = CHORDS[bar];
    if (musicStep % 8 === 0) tone(chord[0] / 2, beat * 7, { type: 'sine', vol: 0.5, at, bus: musicBus });
    if (musicStep % 2 === 0) tone(chord[(musicStep / 2) % 3], beat * 1.6, { type: 'triangle', vol: 0.25, at, bus: musicBus });
    if (Math.random() < 0.45) {
      tone(SCALE[Math.floor(Math.random() * SCALE.length)], beat * 0.9, { type: 'sine', vol: 0.22, at, bus: musicBus });
    }
    musicStep++;
    nextNoteTime += beat;
  }
}

export const audio = {
  unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
  },
  play(name) {
    if (!state.meta.settings.sound || !ctx || ctx.state !== 'running') return;
    SFX[name]?.();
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
