/*
 * Tiny synthesized sound effects (Web Audio, no files). Sounds only ever play in response
 * to the user's own press, so browsers' autoplay rules are satisfied. The on/off choice is
 * remembered per browser.
 */
import type { Rarity } from "../data/collectibles";

const STORAGE_KEY = "nothing-vending-sound";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = readPreference();

function readPreference(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function isSoundEnabled(): boolean {
  return enabled;
}

export function setSoundEnabled(on: boolean): void {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Not persisted; fine.
  }
}

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (!enabled || typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { ctx, out: master! };
}

interface ToneOptions {
  freq: number;
  endFreq?: number;
  type?: OscillatorType;
  at?: number;
  dur: number;
  gain?: number;
}

function tone({ freq, endFreq, type = "sine", at = 0, dur, gain = 0.15 }: ToneOptions) {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + at;
  const osc = a.ctx.createOscillator();
  const env = a.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(a.out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise({ at = 0, dur, gain, cutoff }: { at?: number; dur: number; gain: number; cutoff: number }) {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + at;
  const buffer = a.ctx.createBuffer(1, Math.ceil(a.ctx.sampleRate * dur), a.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = a.ctx.createBufferSource();
  src.buffer = buffer;
  const filter = a.ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  const env = a.ctx.createGain();
  env.gain.setValueAtTime(gain, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(env).connect(a.out);
  src.start(t);
}

/** Motor: a filtered sawtooth with a slow wobble. */
function motor(dur: number, pitch: number, gain: number) {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime;
  const osc = a.ctx.createOscillator();
  const lfo = a.ctx.createOscillator();
  const lfoDepth = a.ctx.createGain();
  const filter = a.ctx.createBiquadFilter();
  const env = a.ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.value = pitch;
  lfo.frequency.value = 9;
  lfoDepth.gain.value = pitch * 0.06;
  lfo.connect(lfoDepth).connect(osc.frequency);
  filter.type = "lowpass";
  filter.frequency.value = 420;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.08);
  env.gain.setValueAtTime(gain, t + dur - 0.1);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(filter).connect(env).connect(a.out);
  osc.start(t);
  lfo.start(t);
  osc.stop(t + dur + 0.05);
  lfo.stop(t + dur + 0.05);
}

const CHIMES: Record<Rarity, number[]> = {
  COMMON: [660, 880],
  UNCOMMON: [660, 880, 990],
  RARE: [660, 880, 1100, 1320],
  "ABSURDLY RARE": [523, 659, 784, 1047, 1319, 1568],
};

export const sfx = {
  /** The red button: a short mechanical click. */
  press() {
    tone({ freq: 1500, type: "square", dur: 0.035, gain: 0.05 });
    tone({ freq: 620, type: "square", at: 0.03, dur: 0.05, gain: 0.04 });
  },
  /** Selector scanning the slots. */
  select() {
    motor(0.7, 72, 0.07);
  },
  /** The coil turning and the item tipping off. */
  dispense() {
    motor(0.42, 110, 0.06);
  },
  /** Item hitting the delivery bin. */
  thunk() {
    noise({ dur: 0.16, gain: 0.5, cutoff: 380 });
    tone({ freq: 95, endFreq: 42, dur: 0.26, gain: 0.45 });
  },
  /** A rising chime; rarer items get longer arpeggios. */
  reveal(rarity: Rarity) {
    CHIMES[rarity].forEach((f, i) => tone({ freq: f, type: "triangle", at: i * 0.085, dur: 0.32, gain: 0.07 }));
  },
  /** Keypad beep. */
  beep() {
    tone({ freq: 1900, type: "square", dur: 0.05, gain: 0.03 });
  },
};
