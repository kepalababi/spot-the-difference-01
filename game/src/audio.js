// Tiny WebAudio chimes — no audio files, everything synthesized.
// The context is created lazily on the first user gesture so the browser
// never complains, and every sound is a few oscillators with soft envelopes.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  found(n) { // rising arpeggio, brighter the deeper into a painting you are
    const base = 523.25 * Math.pow(2, Math.min(n, 7) / 12);
    tone(base, 0, 0.35, 'sine', 0.14);
    tone(base * 1.5, 0.07, 0.4, 'sine', 0.11);
    tone(base * 2, 0.14, 0.5, 'triangle', 0.07);
  },
  wrong() {
    tone(196, 0, 0.22, 'triangle', 0.10);
    tone(185, 0.09, 0.28, 'triangle', 0.09);
  },
  hint() {
    tone(880, 0, 0.3, 'sine', 0.08);
    tone(1174.66, 0.12, 0.4, 'sine', 0.07);
  },
  complete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.13, 0.6, 'triangle', 0.12));
    tone(1318.5, 0.55, 0.9, 'sine', 0.09);
  },
  click() { tone(660, 0, 0.08, 'triangle', 0.05); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
