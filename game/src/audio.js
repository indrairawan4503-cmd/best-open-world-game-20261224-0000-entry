// audio.js — tiny WebAudio chimes, created lazily on first user gesture.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx?.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur);
}
export function playLanternChime() { tone(880, 0, 0.35); tone(1318, 0.09, 0.4); }
export function playDeliveryFanfare() { tone(523, 0, 0.3, 'triangle', 0.1); tone(659, 0.12, 0.3, 'triangle', 0.1); tone(784, 0.24, 0.5, 'triangle', 0.12); }
export function playCartBell() { tone(1568, 0, 0.25, 'sine', 0.06); tone(1568, 0.16, 0.3, 'sine', 0.06); }
export function playDiscoveryHorn() { tone(392, 0, 0.5, 'triangle', 0.09); tone(587, 0.15, 0.6, 'triangle', 0.09); }
