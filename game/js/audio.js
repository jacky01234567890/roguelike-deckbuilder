/* audio.js — procedural WebAudio sfx, no files. Created on first gesture. */
'use strict';

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function tone(freq, dur, type, vol, slideTo) {
  if (G.muted || !audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(vol || 0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
const sfx = {
  click:  () => tone(660, 0.07, 'triangle', 0.08),
  draw:   () => tone(520, 0.09, 'sine', 0.06, 780),
  play:   () => { tone(440, 0.12, 'triangle', 0.1, 660); },
  hit:    () => { tone(180, 0.16, 'sawtooth', 0.12, 70); tone(90, 0.2, 'square', 0.07, 50); },
  block:  () => tone(320, 0.14, 'triangle', 0.1, 210),
  hurt:   () => tone(140, 0.22, 'sawtooth', 0.13, 60),
  poison: () => tone(880, 0.18, 'sine', 0.07, 440),
  gold:   () => { tone(1180, 0.09, 'sine', 0.08); setTimeout(() => tone(1560, 0.12, 'sine', 0.08), 70); },
  relic:  () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 90)),
  death:  () => tone(300, 0.5, 'sawtooth', 0.1, 40),
  victory:() => [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.11), i * 130)),
  turn:   () => tone(392, 0.1, 'triangle', 0.07, 523),
};
