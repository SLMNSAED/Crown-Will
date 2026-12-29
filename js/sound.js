// Every sound is made in code (no audio files).
let ctx, master, musicBus, noise, muted = false;

export function initSound(isMuted) {
  muted = isMuted;
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : .55;
  const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = .5; musicBus.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  music(want); setTimeout(() => { for (const n of FIRST) song(n); }, 1500);
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : .55; }
export function pauseSound(p) { if (ctx) p ? ctx.suspend() : ctx.resume(); }

function tone(type, f0, f1, dur, vol, at = 0, bus = master) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .02);
}
function hiss(type, f0, f1, dur, vol, at = 0, q = 1, bus = master) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const BANK = {
  swing: () => hiss('bandpass', 1400 + Math.random() * 600, 4200, .13, .35, 0, 1.6),
  hit: () => { hiss('highpass', 2500, 900, .08, .4); tone('square', 260, 70, .1, .3); tone('triangle', 1800, 900, .12, .12); },
  heavy: () => { hiss('lowpass', 2600, 200, .22, .7); tone('sine', 170, 42, .28, .8); },
  clang: () => { const k = .85 + Math.random() * .4; tone('square', 410 * k, 395 * k, .22, .12); tone('triangle', 1130 * k, 1090 * k, .42, .22); tone('triangle', 1730 * k, 1700 * k, .3, .12); hiss('highpass', 4200, 1500, .07, .35); tone('sine', 150, 55, .14, .5); },      // iron on iron
  stomp: () => { tone('sine', 95, 34, .2, .5); hiss('lowpass', 700, 120, .14, .3); },
  dash: () => { hiss('bandpass', 700, 2600, .2, .32, 0, .8); hiss('lowpass', 900, 300, .12, .22, .19); },
  bump: () => { hiss('lowpass', 1500, 200, .14, .5); tone('sine', 130, 60, .16, .5); },
  special: () => { hiss('bandpass', 900, 6000, .35, .5); tone('sawtooth', 320, 1400, .25, .13); },
  ult: () => { tone('sawtooth', 110, 880, .5, .2); hiss('highpass', 600, 7000, .6, .4); tone('sine', 90, 40, .9, .8, .45); },
  hurt: () => { tone('sawtooth', 330, 110, .18, .28); hiss('lowpass', 1200, 300, .12, .4); },
  shot: () => { hiss('lowpass', 5000, 300, .18, .5); tone('square', 420, 80, .1, .2); },
  boom: () => { hiss('lowpass', 1600, 80, .5, .9); tone('sine', 120, 32, .5, .9); },
  zap: () => { hiss('highpass', 5200, 2500, .12, .3); tone('sawtooth', 1500, 300, .1, .1); },
  coin: () => { tone('square', 988, 988, .06, .09); tone('square', 1319, 1319, .14, .09, .06); },
  heal: () => [523, 659, 784].forEach((f, i) => tone('triangle', f, f, .2, .2, i * .07)),
  pick: () => [587, 740, 880, 1175].forEach((f, i) => tone('square', f, f, .16, .08, i * .06)),
  click: () => tone('square', 660, 880, .06, .09),
  wave: () => { [294, 294, 440].forEach((f, i) => tone('sawtooth', f, f, i === 2 ? .5 : .13, .13, i * .15)); },
  roar: () => { tone('sawtooth', 130, 45, 1, .45); hiss('lowpass', 900, 150, 1, .7); },
  lose: () => [440, 392, 349, 294].forEach((f, i) => tone('triangle', f, f * .98, .4, .22, i * .22)),
  win: () => [587, 587, 587, 784, 988, 1175].forEach((f, i) => tone('square', f, f, .28, .1, i * .13)),
};
// ---- the sounds of Will. weak = a short dark ring of iron, mid = a blow with a crackle, strong = the sky splits: a very deep drop, thunder that rolls away and a dark choir
function crackle(n, over, vol, at = 0) { for (let i = 0; i < n; i++) { const t = at + Math.random() * over; hiss('highpass', 3000 + Math.random() * 4000, 1800, .03 + Math.random() * .05, vol * (1 - (t - at) / over * .7), t, 2); } }
function rise(type, f0, f1, dur, vol, at = 0) {            // swells up instead of fading from the start
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .6); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
Object.assign(BANK, {
  sense: () => { rise('sine', 420, 1250, .3, .14); tone('sine', 1760, 1700, .35, .07, .12); hiss('bandpass', 3200, 900, .28, .16, 0, 3); },
  haki1: () => { tone('triangle', 210, 85, .26, .5); tone('square', 640, 600, .12, .05); hiss('lowpass', 1100, 250, .13, .34); },
  haki2: () => { tone('sine', 150, 38, .5, .7); tone('sawtooth', 98, 52, .4, .16); hiss('lowpass', 1900, 120, .35, .5); crackle(6, .35, .2, .03); },
  haki3: () => { tone('sine', 105, 24, 1.7, 1); tone('sine', 62, 28, 2, .7, .05); hiss('lowpass', 2600, 60, .9, .95); hiss('lowpass', 420, 50, 2, .7, .25); crackle(20, 1.3, .34); for (const [f, v] of [[55, .13], [82.4, .1], [110.6, .07], [116.5, .06]]) rise('sawtooth', f * .97, f, 1.8, v, .05); },
  hakiUp: () => { rise('sawtooth', 38, 96, 1.2, .3); rise('sine', 45, 130, 1.2, .5); crackle(12, 1.1, .16); },
});
// ---- a bell or a blade: a few high notes that do not fit together
const R = (a, b) => a + Math.random() * (b - a);
function bell(f, dur, vol, at = 0, set = [1, 2.76, 5.4, 8.9]) { set.forEach((m, i) => { if (f * m < 15000) tone(i ? 'sine' : 'triangle', f * m, f * m * .995, dur / (1 + i * .5), vol / (1 + i * .8), at); }); }
function wob(type, f0, f1, dur, vol, speed, deep, at = 0) {      // a note that trembles
  const t = ctx.currentTime + at, o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); l.frequency.value = speed; lg.gain.value = deep; l.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.04, dur * .2)); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(master); for (const x of [o, l]) { x.start(t); x.stop(t + dur + .02); }
}
function gust(type, f0, f1, dur, vol, at = 0, q = 1) {      // wind: noise that swells and fades
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol * 1.7, t + dur * .4); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const steelCut = (p, v) => { gust('bandpass', 1500 * p, 6200 * p, .15, .5 * v, 0, 1.8); bell(2350 * p * R(.96, 1.04), .24, .055 * v, .035); };
Object.assign(BANK, {
  // swords: the cut through the air, the cut that hits, out of the sheath and back
  sw1: () => steelCut(1, 1), sw2: () => steelCut(1.14, 1), sw3: () => steelCut(1.3, 1.05),
  swL: () => { gust('bandpass', 700, 4200, .26, .75, 0, 1.3); hiss('lowpass', 900, 200, .2, .35, .05); bell(1650, .55, .09, .06); },
  cut: () => { hiss('highpass', 5200, 1800, .07, .5); hiss('bandpass', 2600, 700, .11, .5, .01, 1.2); tone('triangle', 240, 80, .1, .35); bell(2900 * R(.92, 1.08), .2, .06); },
  cutL: () => { hiss('highpass', 4200, 900, .13, .6); hiss('lowpass', 2600, 160, .26, .7, .01); tone('sine', 170, 44, .3, .8); bell(1450, .6, .11, .01); bell(2210, .4, .06, .03); },
  draw: () => { gust('highpass', 2600, 7600, .24, .3, 0, 3); bell(3100, .7, .10, .17); },
  sheath: () => { hiss('bandpass', 5200, 2400, .13, .22, 0, 3); tone('square', 1900, 900, .035, .22, .12); tone('triangle', 420, 160, .08, .45, .12); bell(3600, .3, .05, .13); },
  stab: () => { gust('bandpass', 3000, 7800, .08, .5, 0, 2.4); bell(3300 * R(.95, 1.1), .12, .05, .02); },
  whirl: () => { for (let i = 0; i < 3; i++) gust('bandpass', 700 + i * 160, 2300 + i * 500, .24, .55, i * .13, 1.5); bell(1900, .5, .06, .1); },
  rend: () => { gust('bandpass', 500, 5200, .5, .8, 0, 1.1); tone('sawtooth', 620, 90, .4, .12); bell(1240, .9, .12, .03); hiss('lowpass', 1800, 90, .5, .6, .08); },
  // hands and claws
  fist1: () => { gust('lowpass', 500, 1700, .13, .7); tone('sine', 210, 95, .1, .25); }, fist2: () => { gust('lowpass', 650, 2200, .12, .7); tone('sine', 250, 110, .1, .25); },
  fistL: () => { gust('lowpass', 320, 1900, .24, .95); tone('sine', 150, 55, .22, .45); },
  thud: () => { tone('sine', R(165, 205), 48, .16, .75); hiss('lowpass', 1900, 260, .1, .6); tone('triangle', 520, 150, .05, .3); },
  thudL: () => { tone('sine', 150, 30, .36, 1); hiss('lowpass', 2800, 130, .25, .85); hiss('highpass', 2400, 900, .05, .35); tone('triangle', 330, 70, .14, .4); },
  claw: () => { for (let i = 0; i < 3; i++) gust('bandpass', 2300 - i * 260, 5200 - i * 500, .10, .5, i * .028, 2.6); }, clawL: () => { for (let i = 0; i < 4; i++) gust('bandpass', 1500 - i * 150, 4300, .16, .6, i * .035, 2); tone('sawtooth', 190, 70, .22, .2); },
  rip: () => { for (let i = 0; i < 3; i++) hiss('bandpass', 3400 - i * 500, 900, .07, .55, i * .026, 1.6); tone('sine', 180, 60, .13, .5); },
  // Will. Iron = black steel that hums, Flow = a wave that goes into the body and bursts there, Galaxy = the air is sucked in, then the sky breaks, Crown = the voice of a king
  iron1: () => { bell(196, .5, .30, 0, [1, 1.51, 2.3, 3.9]); hiss('lowpass', 1500, 140, .18, .5); tone('sine', 110, 40, .3, .6); },
  iron2: () => { bell(147, .8, .24, 0, [1, 1.48, 2.4, 4.1]); tone('sine', 130, 30, .5, .7); hiss('lowpass', 2200, 90, .35, .7); crackle(8, .4, .26, .03); wob('sawtooth', 74, 62, .55, .12, 17, 9); },
  crack: () => { for (let i = 0; i < 9; i++) bell(R(1500, 4200), R(.12, .4), .07, i * .02 + R(0, .03)); hiss('highpass', 2200, 5200, .3, .55); tone('sine', 190, 32, .5, .9); },
  flow: () => { rise('sine', 60, 240, .26, .55); gust('lowpass', 260, 2400, .3, .8); tone('sine', 98, 26, .8, 1, .2); wob('triangle', 160, 48, .6, .35, 13, 26, .2); crackle(9, .5, .24, .22); }, flowIn: () => { tone('sine', 140, 28, .5, 1); hiss('lowpass', 1500, 70, .4, .85); bell(233, .5, .18, .01, [1, 1.5, 2.2]); },
  suck: () => { gust('bandpass', 5200, 260, 1.15, .55, 0, 1.4); rise('sine', 34, 118, 1.3, .7); wob('sawtooth', 44, 132, 1.3, .10, 9, 8); crackle(14, 1.2, .16); },
  galaxy: () => { tone('sine', 88, 19, 2.4, .8); tone('sine', 47, 23, 2.6, .55, .06); hiss('lowpass', 5200, 50, 1.5, .8); hiss('lowpass', 500, 40, 2.6, .8, .3); crackle(26, 1.7, .36); bell(110, 2, .22, .02, [1, 1.5, 2.02, 3.1]); gust('bandpass', 260, 1500, 1.6, .4, .35); },
  crown: () => { for (const [f, v] of [[55, .20], [82.4, .15], [110, .13], [164.8, .08], [220, .05]]) { rise('sawtooth', f * .94, f, 1.5, v); wob('sine', f * 2, f * 1.98, 1.6, v * .5, 5.5, f * .03); } gust('lowpass', 180, 1400, 1.1, .8); crackle(16, 1.1, .3, .08); tone('sine', 72, 22, 1.5, .9, .1); },
});
// ---- the voice of every fruit. k = 1 for the first power, 2 for the second, 3 for the ultimate and the awakening: longer, deeper and louder
const bubbles = (n, over, f, v, at = 0) => { for (let i = 0; i < n; i++) { const q = f * R(.7, 1.7); tone('sine', q, q * R(1.5, 2.3), R(.05, .11), v, at + R(0, over)); } };
const VOICE = {
  tide: (k, L) => { gust('lowpass', 300, 2600, L * 1.2, .9); hiss('highpass', 1500, 4200, L, .3, L * .45); bubbles(4 + k * 3, L, 420, .10); },
  storm: (k, L) => { hiss('highpass', 6500, 1500, .1, .6); crackle(6 + k * 5, L, .4); hiss('lowpass', 900, 60, L * 1.8, .8, .05); wob('sawtooth', 120, 60, L, .14, 31, 40); },
  thunder: (k, L) => { hiss('highpass', 5200, 700, .13, .7); crackle(9 + k * 6, L * 1.3, .42); hiss('lowpass', 620, 38, L * 2.4, 1, .04); tone('sine', 84, 24, L * 2, .8); },
  shadow: (k, L) => { gust('bandpass', 2600, 170, L * 1.1, .8, 0, 1.6); wob('sawtooth', 96, 46, L * 1.2, .22, 5, 9); wob('sine', 311, 220, L, .13, 7, 14); },
  soul: (k, L) => { for (const [f, a] of [[392, 0], [466, .07], [587, .15]]) wob('sine', f, f * .8, L * 1.3, .15, 6, 15, a); gust('bandpass', 700, 1900, L * 1.2, .35, 0, 3); },
  quake: (k, L) => { tone('sine', 78, 20, L * 2, 1); hiss('lowpass', 420, 50, L * 2, 1); for (let i = 0; i < 3 + k * 2; i++) hiss('lowpass', R(900, 2200), 200, .07, .55, R(0, L)); bell(620, .3, .09, .01, [1, 1.7, 3.3]); },
  light: (k, L) => { tone('sine', 3400, 780, .2, .22); bell(1320, L * 1.4, .12, .03, [1, 1.5, 2, 3]); hiss('highpass', 7000, 3600, .16, .35); if (k > 1) for (let i = 0; i < 4; i++) tone('triangle', 1760 + i * 440, 900, .1, .12, .08 * i); },
  gravity: (k, L) => { tone('sine', 230, 24, L * 1.7, 1); rise('sine', 34, 70, L * 1.6, .6); gust('lowpass', 1500, 90, L * 1.3, .7); wob('triangle', 98, 40, L * 1.2, .3, 11, 18); },
  scalpel: (k, L) => { wob('sine', 640, 1280, L * .8, .13, 22, 60); bell(2500, L, .09, .04); gust('highpass', 3400, 7600, .16, .45, .05); wob('triangle', 160, 200, L * 1.3, .22, 9, 12); },
  life: (k, L) => { [523, 659, 784, 1047, 1319].slice(0, 2 + k).forEach((f, i) => { tone('triangle', f, f, L, .15, i * .05); tone('sine', f * 2, f * 2, L * .7, .05, i * .05); }); gust('lowpass', 400, 2000, L, .4); },
  mirror: (k, L) => { for (let i = 0; i < 4 + k * 3; i++) bell(R(1800, 5200), R(.15, .45), .055, R(0, L * .5)); hiss('highpass', 5200, 7600, .16, .35); },
  clock: (k, L) => { for (let i = 0; i < 3 + k; i++) { tone('square', i % 2 ? 1500 : 2100, 1300, .025, .22, i * .075); hiss('highpass', 4200, 3000, .02, .3, i * .075); } bell(440, L * 2.2, .22, .06 + (k > 2) * .2); },
  rubber: (k, L) => { wob('triangle', 130, 520, L * .55, .4, 24, 70); wob('sine', 560, 105, L * .7, .45, 17, 60, L * .45); if (k > 1) tone('sine', 150, 40, .3, .8, L * .55); },
  flame: (k, L) => { gust('lowpass', 420, 3400, L * 1.2, 1); hiss('bandpass', 1300, 420, L * 1.2, .5, .06, .7); crackle(5 + k * 5, L * 1.2, .2, .08); tone('sine', 105, 42, L, .55); },
  phoenix: (k, L) => { gust('lowpass', 600, 4200, L * 1.2, .7); wob('sine', 880, 1560, L * .6, .16, 11, 46); wob('sine', 1560, 990, L * .8, .13, 9, 40, L * .45); },
  dragon: (k, L) => { wob('sawtooth', 150, 52, L * 1.7, .42, 27, 34); hiss('lowpass', 1100, 160, L * 1.6, .8); gust('lowpass', 420, 3000, L * 1.3, .7, .08); },
  beast: (k, L) => { wob('sawtooth', 210, 72, L * 1.3, .42, 33, 46); hiss('bandpass', 720, 260, L * 1.2, .7, 0, .8); tone('sine', 88, 38, .28, .8); },
  fox: (k, L) => { wob('sine', 620, 1050, L * .5, .20, 15, 38); wob('sine', 1050, 430, L * .9, .18, 8, 30, L * .4); gust('bandpass', 700, 3400, L * 1.1, .55, 0, 1.1); bell(1980, L, .06, .08); },
  venom: (k, L) => { bubbles(8 + k * 5, L * 1.2, 170, .24); gust('lowpass', 420, 1200, L, .7); hiss('highpass', 3200, 5400, L * 1.3, .14, .1); wob('sawtooth', 82, 58, L, .16, 7, 12); },
  ice: (k, L) => { for (let i = 0; i < 4 + k * 3; i++) bell(R(2300, 4600), R(.1, .3), .06, R(0, L * .6)); hiss('highpass', 6400, 2400, L * .8, .35); tone('triangle', 900, 1900, L * .5, .10); hiss('bandpass', 2400, 700, .08, .5, L * .4); },
  magma: (k, L) => { bubbles(5 + k * 3, L, 90, .34); hiss('lowpass', 1100, 100, L * 1.7, 1); tone('sine', 92, 28, L * 1.4, .9); crackle(5 + k * 3, L, .2, .1); },
  sand: (k, L) => { gust('highpass', 1700, 4600, L * 1.4, .55, 0, .8); gust('bandpass', 420, 1300, L * 1.4, .6, .04, 1.2); },
  smoke: (k, L) => { gust('lowpass', 260, 1300, L * 1.5, 1); gust('bandpass', 900, 380, L * 1.3, .4, .06, 2); },
  vine: (k, L) => { for (let i = 0; i < 4 + k * 2; i++) hiss('bandpass', R(700, 1700), R(300, 600), .06, .5, i * .035, 4); wob('triangle', 140, 290, L, .26, 14, 24); gust('highpass', 2200, 3800, L, .22); },
  bloom: (k, L) => { [659, 831, 988, 1319].slice(0, 1 + k).forEach((f, i) => bell(f, L * 1.1, .11, i * .06, [1, 2, 3])); gust('highpass', 2600, 5400, L, .28); tone('sine', 170, 70, .16, .5, .06); },
  bomb: (k, L) => { hiss('highpass', 5600, 3000, .12, .3); hiss('lowpass', 2600, 60, L * 1.5, 1, .1); tone('sine', 140, 28, L * 1.2, 1, .1); },
  magnet: (k, L) => { wob('sawtooth', 62, 124, L * 1.2, .26, 50, 24); for (let i = 0; i < 2 + k; i++) { bell(R(320, 620), .4, .13, L * .3 + i * .055, [1, 1.6, 2.7, 4.2]); } },
  barrier: (k, L) => { bell(740, L * 1.4, .15, 0, [1, 1.5, 2.25]); wob('triangle', 220, 330, L, .22, 19, 16); hiss('bandpass', 2600, 1300, .1, .4, .02, 2); },
  dough: (k, L) => { wob('sine', 210, 84, L * .8, .6, 12, 44); hiss('lowpass', 900, 210, .16, .7, .05); bubbles(2 + k, L * .5, 130, .3, .06); },
  paw: (k, L) => { wob('sine', 390, 940, L * .4, .32, 18, 40); tone('sine', 700, 170, .16, .4, L * .35); gust('lowpass', 520, 1700, L, .6, .08); },
  thread: (k, L) => { [1175, 1568, 1976, 2349, 2794].slice(0, 2 + k).forEach((f, i) => { tone('sawtooth', f, f * .985, L * .8, .05, i * .03); tone('triangle', f / 2, f / 2.02, L * .9, .11, i * .03); }); gust('highpass', 4200, 8200, .15, .4, .03); },
  blade: (k, L) => { for (let i = 0; i < 1 + k; i++) { gust('bandpass', 1900 + i * 400, 7000, .13, .5, i * .06, 2); bell(1900 + i * 330, L, .09, .03 + i * .06); } },
};
const ALIAS = { renzo: 'blade', basil: 'flame', sable: 'flame', tuft: 'beast', boro: 'tide', rowan: 'tide', brann: 'magnet', mira: 'storm', gantry: 'quake', rusta: 'quake', hero: 'rubber', pip: 'bomb', vesna: 'bloom', calavo: 'soul', vane: 'blade' };
for (const n of [...Object.keys(VOICE), ...Object.keys(ALIAS)]) for (const k of [1, 2, 3]) BANK[`f_${n}${k}`] = () => { VOICE[ALIAS[n] || n](k, .2 + k * .14); if (k > 2) tone('sine', 82, 26, 1.1, .8, .05); };
export const sounds = () => Object.keys(BANK);
// for testing: plays a sound into a buffer and measures it: loudest point, mean loudness, length in seconds
export async function hear(n) { const real = [ctx, master, noise], C = new OfflineAudioContext(1, 44100 * 4, 44100); ctx = C; master = C.createGain(); master.gain.value = .55; master.connect(C.destination); if (!noise) { noise = C.createBuffer(1, 44100, 44100); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } try { BANK[n](); } finally { [ctx, master, noise] = real; } const d = (await C.startRendering()).getChannelData(0); let top = 0, sum = 0, end = 0, bad = false; d.forEach((v, i) => { const a = Math.abs(v); if (!(a >= 0)) bad = true; if (a > top) top = a; if (a > .004) end = i; }); for (let i = 0; i <= end; i++) sum += d[i] * d[i]; return { n, top: +top.toFixed(2), mean: +Math.sqrt(sum / (end + 1)).toFixed(3), sec: +(end / 44100).toFixed(2), bad }; }
const last = {};
export function play(n) { if (!ctx || muted || ctx.state !== 'running') return; if (ctx.currentTime - (last[n] || -1) < .035) return; last[n] = ctx.currentTime; BANK[n]?.(); }

// one note of the violin on deck
export function note(m, dur, vol) {
  if (!ctx || muted || ctx.state !== 'running') return; const t = ctx.currentTime, f = 440 * 2 ** ((m - 69) / 12), o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = f; v.frequency.value = 5.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .009, t + .16); v.connect(vg); vg.connect(o.frequency); lp.type = 'lowpass'; lp.frequency.value = 2300; lp.Q.value = 1.4;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * .6, t + .045); g.gain.setValueAtTime(vol * .6, t + dur * .75); g.gain.linearRampToValueAtTime(.0001, t + dur * 1.05); o.connect(lp); lp.connect(g); g.connect(master); o.start(t); v.start(t); o.stop(t + dur * 1.1); v.stop(t + dur * 1.1);
}
// music: 'title', 'sail', 'fight', 'boss', or nothing for silence. Length of each loop in seconds; the files carry one second more, so the loop has no gap.
// The notes are in tools/music/songs.js
const LOOP = { title: 48, sail: 16 * 240 / 132, fight: 16 * 240 / 168, boss: 16 * 240 / 178, party: 16 * 240 / 152, shanty: 16 * 240 / 138, bones: 16 * 240 / 150, lantern: 16 * 240 / 100, hats: 16 * 240 / 164 }, songs = {}, FIRST = ['title', 'sail', 'fight', 'boss', 'party']; let want = null, cur = null;
const song = n => songs[n] ||= fetch(`assets/music/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ctx.decodeAudioData(b)).catch(() => { songs[n] = null; return null; });
export async function music(name) {
  want = name || null; if (!ctx || cur?.name === want) return;
  if (cur) { const { g, s } = cur, t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .45); s.stop(t + .5); cur = null; }
  if (!want) return; const b = await song(name); if (!b || want !== name || cur) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + .05; s.buffer = b; s.loop = true; s.loopStart = .4; s.loopEnd = .4 + LOOP[name]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .12); s.connect(g); g.connect(musicBus); s.start(t); cur = { name, s, g };
}
export const loopOf = n => LOOP[n];
export const soundInfo = () => ({ state: ctx?.state, playing: cur?.name, want, muted });       // for testing
