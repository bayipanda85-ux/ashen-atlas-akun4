// Ashen Atlas — every sound is synthesized with WebAudio; no audio files.
// A low sea-drone under a slow plucked motif while you chart, sharper
// noises for cards, hits and coin.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startMusic();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.15, filterFreq = 1200, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  card() { noise(0.12, 0.10, 2400); tone(660, 0.08, 'triangle', 0.06, 880); },
  attack() { noise(0.16, 0.20, 900); tone(180, 0.18, 'sawtooth', 0.10, 60); },
  block() { tone(320, 0.14, 'square', 0.07, 240); noise(0.08, 0.08, 500); },
  hurt() { tone(140, 0.25, 'sawtooth', 0.16, 70); noise(0.2, 0.14, 400); },
  poison() { tone(520, 0.3, 'sine', 0.10, 180); },
  coin() { tone(1320, 0.09, 'square', 0.06); tone(1760, 0.14, 'square', 0.06, null, 0.07); },
  heal() { tone(523, 0.25, 'sine', 0.10); tone(784, 0.35, 'sine', 0.10, null, 0.12); },
  turn() { tone(440, 0.12, 'triangle', 0.09, 554); },
  select() { tone(880, 0.06, 'triangle', 0.05); },
  map() { noise(0.2, 0.06, 1600); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, null, i * 0.18)); },
  relic() { tone(1047, 0.3, 'sine', 0.10); tone(1568, 0.45, 'sine', 0.08, null, 0.1); },
};

// Slow D-minor charting motif over a sea drone. Notes are sparse on
// purpose: this is background weather, not a jingle.
const MOTIF = [146.83, 0, 220, 0, 174.61, 0, 196, 0, 146.83, 0, 130.81, 0, 164.81, 0, 220, 0];

function startMusic() {
  if (musicTimer) return;
  const drone = () => {
    tone(73.42, 4.2, 'sine', 0.05);
    tone(110, 4.2, 'sine', 0.03);
    noise(4.0, 0.012, 300);
  };
  drone();
  musicTimer = setInterval(() => {
    if (!ctx || muted) return;
    const note = MOTIF[step % MOTIF.length];
    if (note) tone(note * 2, 0.9, 'triangle', 0.045);
    if (step % 16 === 0) drone();
    step++;
  }, 480);
}
