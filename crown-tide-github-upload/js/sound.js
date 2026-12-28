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
const last = {};
export function play(n) { if (!ctx || muted || ctx.state !== 'running') return; if (ctx.currentTime - (last[n] || -1) < .035) return; last[n] = ctx.currentTime; BANK[n](); }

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
