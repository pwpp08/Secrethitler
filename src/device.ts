// Small device helpers: synthesized sound effects, haptics and screen wake lock.
import { storage } from './net/backend.ts';

let ctx: AudioContext | null = null;
let muted = storage('sc.muted') === '1';

export function isMuted() {
  return muted;
}

export function setMuted(m: boolean) {
  muted = m;
  storage('sc.muted', m ? '1' : '0');
}

function audio(): AudioContext | null {
  if (muted) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noise(a: AudioContext, dur: number, freq: number, q: number, gain: number, when = 0) {
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(a.currentTime + when);
}

function tone(a: AudioContext, freq: number, dur: number, gain: number, when = 0, type: OscillatorType = 'triangle') {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = a.currentTime + when;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  /** Paper card flip / slide. */
  card() {
    const a = audio();
    if (a) noise(a, 0.12, 2400, 0.8, 0.5);
  },
  /** Rubber stamp thump. */
  stamp() {
    const a = audio();
    if (!a) return;
    noise(a, 0.18, 180, 0.7, 1.4);
    tone(a, 70, 0.2, 0.5, 0, 'sine');
  },
  /** Gentle bell: it's your turn. */
  turn() {
    const a = audio();
    if (!a) return;
    tone(a, 880, 0.5, 0.12);
    tone(a, 1320, 0.6, 0.08, 0.09);
  },
  /** Drum roll before the vote reveal. */
  drum() {
    const a = audio();
    if (!a) return;
    for (let i = 0; i < 10; i++) noise(a, 0.08, 220, 1.2, 0.5 + i * 0.05, i * 0.06);
  },
  fanfare(win: boolean) {
    const a = audio();
    if (!a) return;
    const notes = win ? [523, 659, 784, 1047] : [392, 370, 349, 262];
    notes.forEach((n, i) => tone(a, n, 0.5, 0.15, i * 0.18, 'sawtooth'));
  },
  shot() {
    const a = audio();
    if (!a) return;
    noise(a, 0.4, 900, 0.4, 1.6);
    tone(a, 55, 0.5, 0.6, 0, 'sine');
  },
};

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* unsupported */
  }
}

let wakeLock: WakeLockSentinel | null = null;

/** Keeps the screen on while a game is running. */
export async function keepAwake(on: boolean) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = null));
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {
    /* denied or unsupported */
  }
}
