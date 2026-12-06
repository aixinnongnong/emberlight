// Emberlight — a tiny procedural sound kit on WebAudio. No audio files: every
// effect is oscillators and shaped noise, so the game stays fully offline.
// The context wakes on the first pointer press (browsers require a gesture),
// and every call is safe before that — it just stays silent.

let ctx = null;
let master = null;
let windNodes = null;

export function wakeAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWind();
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.2, filterFreq = 1200, type = 'lowpass', delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// A low, slow wind bed under the whole game: looped noise through a wandering
// band-pass, quiet enough to sit under dialogue.
function startWind() {
  if (!ctx || windNodes) return;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 420;
  filter.Q.value = 0.6;
  const gain = ctx.createGain();
  gain.gain.value = 0.045;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
  windNodes = { src, lfo };
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.12); },
  step() { noise(0.05, 0.05, 500); },
  pickup() { tone(520, 0.09, 'triangle', 0.16); tone(780, 0.12, 'triangle', 0.16, null, 0.07); },
  refuse() { tone(160, 0.14, 'square', 0.06); },
  unlock() { tone(240, 0.07, 'square', 0.12); tone(420, 0.1, 'square', 0.12, null, 0.09); noise(0.08, 0.1, 2000, 'highpass'); },
  pour() { noise(0.7, 0.16, 700); tone(180, 0.7, 'sine', 0.05, 90); },
  snip() { noise(0.06, 0.2, 3000, 'highpass'); noise(0.06, 0.2, 2600, 'highpass', 0.09); },
  matchStrike() { noise(0.16, 0.22, 3600, 'highpass'); tone(1200, 0.2, 'sine', 0.03, 300, 0.05); },
  purr() { tone(52, 0.5, 'sawtooth', 0.05); tone(55, 0.5, 'sawtooth', 0.05, null, 0.55); },
  thunder() { noise(1.6, 0.25, 160); noise(1.1, 0.12, 90, 'lowpass', 0.25); },
  horn() { tone(98, 1.4, 'sawtooth', 0.1); tone(147, 1.4, 'sawtooth', 0.05, null, 0.02); },
  lit() {
    tone(392, 0.16, 'triangle', 0.16);
    tone(523, 0.16, 'triangle', 0.16, null, 0.13);
    tone(659, 0.22, 'triangle', 0.16, null, 0.26);
    tone(784, 0.4, 'triangle', 0.18, null, 0.39);
  },
};
