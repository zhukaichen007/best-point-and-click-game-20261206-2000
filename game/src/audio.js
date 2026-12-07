// audio.js — every sound is synthesised with WebAudio; the game ships no
// audio files. Sounds start only after the first user gesture, as browsers
// require, and a mute toggle lives on the M key.
let ctx = null;
let muted = false;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, lowpass, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

// Named game sounds. Each is one short, readable gesture.
export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.25); },
  step() { noiseBurst(0.05, 0.06, 500); },
  pickup() { tone(523, 0.12, 'sine', 0.3); tone(784, 0.18, 'sine', 0.3, 0.09); },
  unlock() { tone(392, 0.1, 'square', 0.12); tone(587, 0.16, 'square', 0.12, 0.1); },
  creak() { tone(140, 0.5, 'sawtooth', 0.08, 0, 90); noiseBurst(0.4, 0.05, 300); },
  pour() { noiseBurst(0.7, 0.12, 900); tone(300, 0.6, 'sine', 0.05, 0, 180); },
  wipe() { noiseBurst(0.25, 0.1, 1400); noiseBurst(0.25, 0.1, 1400, 0.28); },
  crank() { tone(220, 0.09, 'square', 0.1); tone(330, 0.09, 'square', 0.1, 0.12); },
  strike() { noiseBurst(0.12, 0.2, 2500); tone(880, 0.3, 'sine', 0.12, 0.08, 440); },
  gull() { tone(1150, 0.18, 'sine', 0.12, 0, 750); tone(950, 0.15, 'sine', 0.1, 0.2, 650); },
  horn() { tone(98, 1.6, 'sine', 0.4); tone(147, 1.6, 'sine', 0.22, 0.05); tone(196, 1.2, 'sine', 0.12, 0.1); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.3, i * 0.13));
    tone(1319, 0.7, 'sine', 0.25, 0.55);
  },
  denied() { tone(220, 0.15, 'square', 0.1); tone(185, 0.2, 'square', 0.1, 0.14); },
};
