import fs from 'node:fs';
import path from 'node:path';

const OUT_PATH = path.resolve('brag-output-2026-12-18-125300/work/soundtrack.wav');
const SR = 44100;
const DURATION = 7.5;
const N = Math.round(SR * DURATION);
const BPM = 96; // 12 beats = 7.50s exact!
const BEAT = 60 / BPM; // 0.625s

const left = new Float32Array(N);
const right = new Float32Array(N);

const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

function addStereo(idx, l, r) {
  const w = ((idx % N) + N) % N;
  left[w] += l;
  right[w] += r;
}

// Lush detuned Juno/Rhodes pad chord voice
function addPadNote(t0, midi, dur, gain = 0.055, pan = 0) {
  const f = midiToFreq(midi);
  const start = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const lGain = gain * Math.cos((pan + 1) * Math.PI * 0.25);
  const rGain = gain * Math.sin((pan + 1) * Math.PI * 0.25);

  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const attack = Math.min(1, dt / 0.12);
    const release = Math.min(1, (dur - dt) / 0.22);
    const env = attack * release;

    // Warm detuned oscillators + soft 2nd harmonic
    const osc1 = Math.sin(2 * Math.PI * f * 1.002 * dt);
    const osc2 = Math.sin(2 * Math.PI * f * 0.998 * dt);
    const osc3 = Math.sin(2 * Math.PI * f * 2 * dt) * 0.22;
    const sigL = (osc1 * 0.6 + osc2 * 0.4 + osc3) * env * lGain;
    const sigR = (osc2 * 0.6 + osc1 * 0.4 + osc3) * env * rGain;
    addStereo(start + i, sigL, sigR);
  }
}

// Glassy electric-piano / bell motif (GTA IV / V loading screen vibe)
function addEpNote(t0, midi, dur, gain = 0.11, pan = 0) {
  const f = midiToFreq(midi);
  const start = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const lGain = gain * Math.cos((pan + 1) * Math.PI * 0.25);
  const rGain = gain * Math.sin((pan + 1) * Math.PI * 0.25);

  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 3.2);
    const tine = Math.sin(2 * Math.PI * f * 4 * dt) * 0.15 * Math.exp(-dt * 18);
    const body = Math.sin(2 * Math.PI * f * dt) * 0.78 + Math.sin(2 * Math.PI * f * 2 * dt) * 0.18 * Math.exp(-dt * 6);
    const sig = (body + tine) * env;
    addStereo(start + i, sig * lGain, sig * rGain);
  }
}

// Deep Moog/808 sub-bass with gentle saturation
function addSubBass(t0, midi, dur, gain = 0.26) {
  const f = midiToFreq(midi);
  const start = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.min(1, dt / 0.015) * Math.exp(-dt * 1.9) * Math.min(1, (dur - dt) / 0.05);
    const sig = Math.tanh((Math.sin(2 * Math.PI * f * dt) * 0.88 + Math.sin(2 * Math.PI * f * 2 * dt) * 0.24) * 1.3);
    addStereo(start + i, sig * env * gain, sig * env * gain);
  }
}

// Heavy, punchy hip-hop kick
function addKick(t0, gain = 0.34) {
  const start = Math.floor(t0 * SR);
  const len = Math.floor(0.28 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const f = 44 + 135 * Math.exp(-dt * 32);
    phase += (2 * Math.PI * f) / SR;
    const env = Math.min(1, dt / 0.003) * Math.exp(-dt * 11.5);
    const click = Math.exp(-dt * 140) * 0.25;
    const sig = (Math.sin(phase) + click) * env * gain;
    addStereo(start + i, sig, sig);
  }
}

// Crisp laid-back snare + subtle stereo clap/room
function addSnare(t0, gain = 0.19) {
  const start = Math.floor(t0 * SR);
  const len = Math.floor(0.22 * SR);
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const body = Math.sin(2 * Math.PI * 185 * dt * Math.exp(-dt * 8)) * Math.exp(-dt * 26) * 0.55;
    const noiseL = (Math.random() * 2 - 1) * Math.exp(-dt * 15);
    const noiseR = (Math.random() * 2 - 1) * Math.exp(-dt * 15);
    addStereo(start + i, (body + noiseL * 0.72) * gain, (body + noiseR * 0.72) * gain);
  }
}

// Crisp hi-hat with velocity
function addHat(t0, gain = 0.045, open = false) {
  const start = Math.floor(t0 * SR);
  const len = Math.floor((open ? 0.14 : 0.05) * SR);
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const w = Math.random() * 2 - 1;
    const hp = w - prev * 0.88;
    prev = w;
    const env = Math.exp(-dt * (open ? 22 : 75));
    const sig = hp * env * gain;
    addStereo(start + i, sig * 0.92, sig * 1.08);
  }
}

// Progression in C minor (moody, iconic GTA West-Coast / Liberty City vibe):
// Beats 0-3 (0.00 - 1.875s): Cm9  (C3, Eb3, G3, Bb3, D4)
// Beats 3-6 (1.875 - 3.75s): Abmaj7 (Ab2, Eb3, G3, C4)
// Beats 6-9 (3.75 - 5.625s): Fm9 (F2, C3, Eb3, G3, Ab3)
// Beats 9-12 (5.625 - 7.50s): G7sus4 -> G7b9 (G2, D3, F3, B3)
const chords = [
  { t: 0 * BEAT, dur: 3 * BEAT, notes: [48, 55, 58, 62, 63] },
  { t: 3 * BEAT, dur: 3 * BEAT, notes: [44, 55, 58, 60, 67] },
  { t: 6 * BEAT, dur: 3 * BEAT, notes: [41, 53, 55, 60, 63] },
  { t: 9 * BEAT, dur: 3 * BEAT, notes: [43, 53, 55, 59, 62] },
];
for (const c of chords) {
  c.notes.forEach((m, idx) => addPadNote(c.t, m, c.dur + 0.15, 0.048, (idx - 2) * 0.25));
}

// Sub-bass groove (synced to kick)
const bassHits = [
  [0 * BEAT, 36, 1.4], [1.75 * BEAT, 36, 0.6], [2.5 * BEAT, 39, 0.5],
  [3 * BEAT, 32, 1.4], [4.75 * BEAT, 32, 0.6], [5.5 * BEAT, 34, 0.5],
  [6 * BEAT, 29, 1.4], [7.75 * BEAT, 29, 0.6], [8.5 * BEAT, 31, 0.5],
  [9 * BEAT, 31, 1.4], [10.75 * BEAT, 31, 0.6], [11.5 * BEAT, 34, 0.45],
];
for (const [t, m, d] of bassHits) addSubBass(t, m, d, 0.27);

// Laid-back 96 BPM drum groove (12 beats)
for (let b = 0; b < 12; b++) {
  const bt = b * BEAT;
  if (b % 3 === 0) addKick(bt, 0.36);
  if (b % 3 === 1) addSnare(bt, 0.20);
  if (b % 3 === 2) {
    addKick(bt + 0.25 * BEAT, 0.26);
    addSnare(bt + 0.5 * BEAT, 0.08); // ghost snare
  }
  // 8th + subtle 16th hats
  addHat(bt, 0.042);
  addHat(bt + 0.5 * BEAT, 0.036);
  if (b % 2 === 1) addHat(bt + 0.75 * BEAT, 0.025);
}

// Glassy electric-piano lead melody + subtle stereo echo
const epMelody = [
  [0.0 * BEAT, 72, 0.25], [0.5 * BEAT, 75, -0.2], [1.0 * BEAT, 79, 0.15], [1.75 * BEAT, 74, -0.15],
  [3.0 * BEAT, 72, 0.25], [3.5 * BEAT, 79, -0.2], [4.0 * BEAT, 75, 0.15], [4.75 * BEAT, 72, -0.15],
  [6.0 * BEAT, 77, 0.25], [6.5 * BEAT, 75, -0.2], [7.0 * BEAT, 72, 0.15], [7.75 * BEAT, 70, -0.15],
  [9.0 * BEAT, 74, 0.25], [9.5 * BEAT, 71, -0.2], [10.0 * BEAT, 74, 0.15], [11.0 * BEAT, 79, -0.2],
];
for (const [t, m, pan] of epMelody) {
  addEpNote(t, m, 0.85, 0.11, pan);
  addEpNote(t + 0.375 * BEAT, m, 0.55, 0.038, -pan); // dotted-16th echo
}

// Subtle click SFX at 4.50s and 5.55s (blended in C minor)
addEpNote(4.50, 84, 0.25, 0.08, 0);
addEpNote(5.55, 87, 0.25, 0.08, 0);

// Master warm limiter
for (let i = 0; i < N; i++) {
  left[i] = Math.tanh(left[i] * 1.1) * 0.88;
  right[i] = Math.tanh(right[i] * 1.1) * 0.88;
}

const dataBytes = N * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(dataBytes, 40);

for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), 44 + i * 4 + 2);
}

fs.writeFileSync(OUT_PATH, buf);
console.log(`Generated GTA-vibe soundtrack: ${OUT_PATH}`);
