// Corvo the Puppet Lord (Marionette Arena) has eaten the Thread Fruit. This is how he fights with it:
//   fingers  five threads out of one hand cut five lines into the ground: stand between them or dash
//   spears   lances of thread run through the ground towards you
//   puppet   strings fall from the sky; whoever is caught is pulled up and thrown down
//   twin     a second Corvo, made of thread, steps out of nowhere and strikes
//   whip     all threads twisted to one glowing rope
//   cage     only when he is furious: a cage closes over the arena, and its wall cuts
// Every attack draws on the ground where it will hit before it hits. The hero's own thread powers are in js/gifts.js.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic, makeChar } from './models.js';
import { GIFT } from './gifts.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), ease = t => t * t * (3 - 2 * t), mix = (a, b, k) => a + (b - a) * k;
const TH = GIFT.thread, WHITE = '#ffffff', HOT = '#ff5a3c', LANES = [-.40, -.20, 0, .20, .40], LONG = 14;
export const THREADS = ['fingers', 'spears', 'puppet', 'twin', 'whip', 'cage'];

export function makeStrings(K) {
  const { G, scene, play, low, later, zone, inside, smite, everyone, hurtHero, hurtMate, animState, animate, fires, UI } = K, fx = () => K.fx, show = (...a) => K.show(...a), shake = v => { G.shake = Math.max(G.shake, v); };
  let ghost = null, cage = null, idleT = 0;
  const hand = (f, s) => { const S = f.K.scale; return [f.x + cos(f.yaw) * s * .55 * S + sin(f.yaw) * .35 * S, 1.15 * S + (f.y || 0), f.z - sin(f.yaw) * s * .55 * S + cos(f.yaw) * .35 * S]; };
  const lines = (f, off = 0) => { f.fan = LANES.map(a => f.yaw + a + off); for (const a of f.fan) fx().lane(f.x, f.z, a, .8, LONG, f.wind); };
  const sky = (x, y, z, sec = .2, n = 3) => { for (let i = 0; i < n; i++) fx().slice(x + rnd(-2, 2), 12, z - rnd(0, 1.5), x + rnd(-.4, .4), y + rnd(-.3, .5), z, i % 3 ? WHITE : TH, .04, sec); };

  // ---- the beginning of an attack: pose, time to react, and the mark on the ground
  function begin(m, f, h, q, go) {
    if (m === 'fingers') { go('fingers', 'aim'); f.wind = .8 * q; f.n = 0; lines(f); play('swing'); }
    if (m === 'spears') { go('spears', 'roar'); f.wind = .5 * q; f.n = 0; play('special'); }
    if (m === 'puppet') { go('puppet', 'roar'); f.wind = .45 * q; f.n = 0; f.caught = false; play('zap'); }
    if (m === 'twin') { go('twin', 'charge'); f.wind = .5 * q; f.n = 0; play('special'); }
    if (m === 'whip') { go('whip', 'charge'); f.wind = .9 * q; f.n = 0; f.turn = 0; fx().lane(f.x, f.z, f.yaw, 2.6, 15, f.wind); play('hakiUp'); }
    if (m === 'cage') { go('cage', 'roar'); f.wind = 1.1; f.cageT = 30; play('roar'); play('ult'); UI.banner('THE WHITE CAGE!', 'Stay away from its wall'); UI.dark(2, '#26081c', .4); }
  }
  // what he does next, or null = one of his other attacks
  function next(f) { return f.rage && !(f.cageT > 0) && !cage ? 'cage' : null; }

  function act(f, dt, h, { face, end, ux, uz }) {
    const s = f.state, q = f.rage ? .8 : 1;
    if (s === 'fingers') {
      if (!f.done && f.t > f.wind) {
        f.done = true; f.n++; f.ch.pose = f.n % 2 ? 'slash1b' : 'slash2b'; f.ch.rate = 50; play('swing'); play('special'); shake(.35); const x = f.x, z = f.z, [hx, hy, hz] = hand(f, f.n % 2 ? -1 : 1), hit = new Set();
        f.fan.forEach((a, i) => { const sx = sin(a), sz = cos(a); for (let k = 0; k < 3; k++) fx().slice(hx, hy, hz, x + sx * LONG, .1 + k * .8, z + sz * LONG, k === 1 ? TH : WHITE, k === 1 ? .13 : .06, .42, i * .015 + k * .01); for (let d = 3; d < LONG; d += low ? 5 : 3) fx().crater(x + sx * d, z + sz * d, .7, TH, .7); for (const w of everyone()) { const p = w.x - x, r = w.z - z, u = p * sx + r * sz; if (!hit.has(w) && u > .3 && u < LONG && Math.abs(p * sz - r * sx) < .45 + w.r * .5) { hit.add(w); smite(w, f.dmg * .85, sx, sz); } } });
      }
      if (f.done && f.t > f.wind + .3) { if (f.n < (f.rage ? 4 : 2)) { f.done = false; f.t = 0; f.wind = .52 * q; f.yaw = Math.atan2(ux, uz); f.ch.pose = 'aim'; lines(f, f.n % 2 ? .1 : 0); } else end(1); }
    } else if (s === 'spears') {
      face(5); const rows = f.rage ? 3 : 2; if (f.n < rows && f.t > f.wind + f.n * .75) {
        const k = f.n++, a0 = Math.atan2(ux, uz), side = f.rage ? [-.35, 0, .35] : [0]; f.ch.pose = k % 2 ? 'slash1a' : 'slash2a'; f.ch.rate = 30; play('heavy'); shake(.25);
        for (const da of side) for (let i = 0; i < 6; i++) { const a = a0 + da, d = 2.4 + i * 2.1, x = f.x + sin(a) * d, z = f.z + cos(a) * d, p = inside(x, z); if (Math.hypot(p[0] - x, p[1] - z) > .5) continue; later(i * .085, () => f.alive && zone(x, z, 1.25, .72, f.dmg * .8, o => { play(i % 2 ? 'swing' : 'heavy'); shake(.25); spear(o.x, o.z, 1.25); mates(f, o.x, o.z, 1.5, .6); })); }
      }
      if (f.t > f.wind + rows * .75 + .9) end(1);
    } else if (s === 'puppet') {
      face(6); const most = f.rage ? 4 : 3; if (Math.random() < dt * 14) sky(...hand(f, 1), .15, 1), sky(...hand(f, -1), .15, 1);
      if (f.n < most && !f.caught && f.t > f.wind + f.n * .62) { f.n++; const [x, z] = inside(h.x + h.vx * .4, h.z + h.vz * .4), R = 1.9; sky(x, 1.5, z, .7, low ? 3 : 6); fx().disc(x, z, R, .85); later(.85, () => { if (!f.alive || G.mode === 'title') return; play('zap'); fx().ring(x, .15, z, R + .5, TH, .3); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; fx().slice(x + sin(a) * R, .1, z + cos(a) * R, x + rnd(-.3, .3), 9, z - 1, i % 2 ? WHITE : TH, .06, .3); } for (const w of everyone()) if (Math.hypot(w.x - x, w.z - z) < R + w.r * .3 && smite(w, f.dmg * .45, w.x - x, w.z - z)) { if (w === G.hero) { f.caught = true; dangle(f, w); } else if (w.daze !== undefined) w.daze = Math.max(w.daze, 1.2); } }); }
      if (f.t > f.wind + most * .62 + 1.2) end(1.1);
    } else if (s === 'twin') {
      face(4); const most = f.rage ? 5 : 3; if (f.n < most && f.t > f.wind + f.n * .8) {
        const k = f.n++, a = Math.atan2(h.x - f.x, h.z - f.z) + [Math.PI, 1.57, -1.57][k % 3] * .9, [x, z] = inside(h.x + h.vx * .3 + sin(a) * -1.4, h.z + h.vz * .3 + cos(a) * -1.4); step(f, x, z, a); fx().disc(x + sin(a) * 1.3, z + cos(a) * 1.3, 2.3, .7);
        later(.7, () => { if (!f.alive || !ghost) return; ghost.ch.pose = k % 2 ? 'slash1b' : 'slash2b'; ghost.ch.rate = 55; play('swing'); play('heavy'); shake(.35); const X = x + sin(a) * 1.3, Z = z + cos(a) * 1.3; for (let i = -1; i < 2; i++) fx().arc(x + sin(a) * .4, 1.3 + i * .4, z + cos(a) * .4, a, 3.1, i ? TH : WHITE, { flip: k % 2 > 0, tilt: i * .3 }); for (const w of everyone()) if (Math.hypot(w.x - X, w.z - Z) < 2.3 + w.r * .4) smite(w, f.dmg * .8, sin(a), cos(a)); });
      }
      if (f.t > f.wind + most * .8 + .8) end(1.1);
    } else if (s === 'whip') {
      if (!f.done && f.t < f.wind) { face(2.5); f.yaw = f.yaw; const [x, y, z] = hand(f, 1), a = rnd(0, TAU), r = rnd(1.5, 3); if (Math.random() < dt * 40) fx().slice(x + sin(a) * r, y + rnd(-1, 2), z + cos(a) * r, x, y, z, Math.random() < .5 ? HOT : WHITE, .05, .16); }
      if (!f.done && f.t > f.wind) { f.done = true; f.n++; f.ch.pose = 'slash3b'; f.ch.rate = 55; play('boom'); play('heavy'); shake(.75); G.stop = Math.max(G.stop, .04); const a = f.aimYaw ?? f.yaw, x = f.x, z = f.z, sx = sin(a), sz = cos(a), [hx, hy, hz] = hand(f, 1); rope(hx, hy, hz, x + sx * 15, .5, z + sz * 15); fires.get('red').sweep(x + sx, z + sz, a, .9, 30, .45); for (let i = 1; i < 7; i++) later(i * .03, () => { fx().slabs(x + sx * i * 2.2, z + sz * i * 2.2, .8, low ? 2 : 4, undefined, 10); fx().crater(x + sx * i * 2.2, z + sz * i * 2.2, 1.3, HOT, 1.3); }); for (const w of everyone()) { const p = w.x - x, r = w.z - z, u = p * sx + r * sz; if (u > -.3 && u < 15 && Math.abs(p * sz - r * sx) < 1.3 + w.r * .5) smite(w, f.dmg * 1.15, sx, sz); } }
      if (f.done && f.t > f.wind + .5) { if (f.n < (f.rage ? 3 : 2)) { f.done = false; f.t = 0; f.wind = .68 * q; f.yaw = Math.atan2(ux, uz); f.ch.pose = 'charge'; fx().lane(f.x, f.z, f.yaw, 2.6, 15, f.wind); } else end(1.2); }
      if (!f.done && f.t < f.wind) f.aimYaw = f.t < .05 ? f.yaw : f.aimYaw;
    } else if (s === 'cage') {
      if (!f.done && f.t > f.wind * .5) { f.done = true; close(f, h); } if (Math.random() < dt * 20) sky(...hand(f, Math.random() < .5 ? 1 : -1), .2, 1); if (f.t > f.wind + .5) end(.6);
    } else return false;
    return true;
  }

  // ---- the parts
  const mates = (f, x, z, r, k) => { for (const m of G.mates) if (Math.hypot(m.x - x, m.z - z) < r) hurtMate(m, f.dmg * k, m.x - f.x, m.z - f.z); };
  const spear = (x, z, size) => { show(still('thspear'), .8, (o, t) => { const k = clamp(t * 8), e = clamp((1 - t) * 5); o.position.set(x, -2.6 * (1 - k) - 2.4 * (1 - e), z); o.rotation.set(sin(x * 9) * .25, x * 5, cos(z * 7) * .25); o.scale.setScalar(size); }); fx().ring(x, .12, z, 1.7, TH, .3); fx().slabs(x, z, .5, low ? 1 : 3, undefined, 9); }, still = n => makeStatic(n, { shadow: false });
  // the rope: three strands wound around each other, glowing hot
  function rope(x, y, z, X, Y, Z) { const n = low ? 9 : 16; for (let s = 0; s < 3; s++) for (let i = 0; i < n; i++) { const p = k => { const t = k / n, a = t * 15 + s * TAU / 3, r = .38 * sin(Math.min(1, t * 3) * 1.57), arc = sin(t * Math.PI) * 1.1; return [mix(x, X, t) + cos(a) * r, mix(y, Y, t) + sin(a) * r + arc, mix(z, Z, t)]; }; fx().slice(...p(i), ...p(i + 1.15), [WHITE, HOT, TH][s], s ? .20 : .30, .38, i * .006); } for (let i = 0; i < n; i += 2) { const t = i / n; fx().star(mix(x, X, t), mix(y, Y, t) + sin(t * Math.PI) * 1.1, mix(z, Z, t), .5, HOT); } }
  // caught: he hangs in the strings, jerks like a puppet, and is thrown down
  function dangle(f, h) {
    h.state = 'hurt'; h.t = -1.0; h.ch.pose = 'hurt'; h.vx = h.vz = 0; h.inv = Math.max(h.inv, .85); fx().num(h.x, 2.5, h.z, 'CAUGHT!', 'skill'); play('sense'); const x = h.x, z = h.z; let over = false;
    show(new THREE.Group(), .95, (o, t, dt) => { if (over) return; if (h.hp <= 0 || !f.alive || h.state !== 'hurt') { over = true; h.y = 0; return; } const T = t * .95, up = ease(clamp(T / .35)), d = clamp((T - .72) / .12) ** 2; h.y = 2.9 * up * (1 - d) + .12 * sin(T * 30) * up * (1 - d); h.x = x; h.z = z; h.vx = h.vz = 0; h.ch.pose = Math.floor(T * 7) % 2 ? { torso: [.1, .3, .15], head: [.5, .2, .3], armR: [-2.6, 0, -.7], armL: [-.7, 0, 1.2], foreR: [-.9, 0, 0], foreL: [-1.3, 0, 0], legR: [-.9, 0, -.2], shinR: [1.2, 0, 0], legL: [.2, 0, .2], shinL: [.5, 0, 0] } : { torso: [-.1, -.3, -.15], head: [.5, -.2, -.3], armR: [-.7, 0, -1.2], armL: [-2.6, 0, .7], foreR: [-1.3, 0, 0], foreL: [-.9, 0, 0], legR: [.2, 0, -.2], shinR: [.5, 0, 0], legL: [-.9, 0, .2], shinL: [1.2, 0, 0] };
      if (dt && Math.random() < .7) for (const s of [-.6, 0, .6]) fx().slice(x + s * 3, 12, z - 1, x + s, h.y + (s ? 1.5 : 1.9), z, s ? WHITE : TH, .035, .1); if (d >= 1) { over = true; h.y = 0; h.inv = 0; play('boom'); play('heavy'); shake(.8); G.stop = Math.max(G.stop, .06); fx().crater(x, z, 2, TH, 1.6); fx().slabs(x, z, 1.4, 6, undefined, 12); fx().ring(x, .15, z, 3, WHITE, .3); hurtHero(f.dmg * .6, x - f.x, z - f.z); if (h.hp > 0) { h.state = 'hurt'; h.t = -.25; h.ch.pose = 'hurt'; } } });
    later(1.0, () => { if (h.y && h.state !== 'ult') h.y = 0; });
  }
  // the second Corvo; friends in a room see him through special()
  const self = () => { const c = animState(makeChar('corvo')); c.root.userData.n = 'thtwin'; c.mat.color.set('#ffe2f0'); c.mat.emissive.set('#8a2050'); c.pose = 'charge'; return c; }, guests = [];
  const gone = () => { if (!ghost) return; ghost.t = 0; const i = G.vis.findIndex(v => v.obj === ghost.ch.root); if (i >= 0) G.vis.splice(i, 1); ghost.ch.root.removeFromParent(); };
  function special(n) { if (n !== 'thtwin') return null; let g = guests.find(o => !o.ch.root.parent); if (!g) guests.push(g = { ch: self() }); g.T = 0; return g.ch.root; }
  function step(f, x, z, yaw) {
    const S = f.K.scale * .92; if (!ghost) ghost = { ch: self(), t: 0 }; if (!G.vis.some(v => v.obj === ghost.ch.root)) show(ghost.ch.root, 99, () => {}); const c = ghost.ch, ox = ghost.t > 0 ? ghost.x : f.x, oz = ghost.t > 0 ? ghost.z : f.z; Object.assign(ghost, { x, z, yaw, t: 1.35, S }); c.root.visible = true; c.root.position.set(x, 0, z); c.root.rotation.y = yaw; c.pose = 'charge'; c.rate = 20;
    play('dash'); for (let i = 0; i < (low ? 5 : 11); i++) fx().slice(ox + rnd(-.5, .5), rnd(.3, 2.4), oz, x + rnd(-.5, .5), rnd(.2, 2.6), z, i % 2 ? TH : WHITE, .05, .4, i * .008); sky(x, 1.8, z, .5, 4);
  }
  // the cage over the arena
  function close(f, h) {
    const x = mix(f.x, h.x, .6), z = mix(f.z, h.z, .6), L = 9, R = T => mix(11.5, 5, ease(clamp((T - 1) / 6.5))), hurt = new Map(); play('boom'); play('zap'); shake(.8); cage = { x, z };
    show(still('thcage'), L, (o, t, dt) => { const T = t * L, k = 1 - (1 - clamp(T / .6)) ** 3, out = clamp((L - T) * 3) * (f.alive ? 1 : 0), r = R(T); if (!f.alive || T > L - .05) cage = null; o.position.set(x, (1 - k) * 10, z); o.rotation.y = T * .35; o.scale.set(r, r * .85 * (.2 + .8 * k) * (out + .001), r); if (!dt || k < 1 || out < 1) return;
      if (Math.random() < dt * 9) { const a = rnd(0, TAU); fx().slice(x + sin(a) * r, 0, z + cos(a) * r, x + sin(a + .5) * r, 4, z + cos(a + .5) * r, Math.random() < .5 ? TH : WHITE, .06, .2); }
      for (const w of [...everyone(), f]) { const a = w.x - x, b = w.z - z, d = Math.hypot(a, b) || 1; if (d < r - .75) continue; if (w === f) { if (f.state === 'leap') continue; } else if (!(hurt.get(w) > T)) { hurt.set(w, T + .7); fx().star(w.x, 1.1, w.z, 1.1, TH); play('zap'); smite(w, f.dmg * .4, -a, -b); } const p = Math.max(0, r - .8) / d; w.x = x + a * p; w.z = z + b * p; } });
  }
  // always: threads run from his fingers into the sky; in the air he hangs on them
  function idle(f, dt) {
    f.cageT = Math.max(0, (f.cageT || 0) - dt); if ((idleT -= dt) > 0 || !f.alive || f.puppet && low) return; idleT = low ? .22 : .11; if (f.state === 'leap' && f.y > .3) return sky(f.x, f.y + 1.6 * f.K.scale, f.z, .14, 3); const s = Math.random() < .5 ? 1 : -1, [x, y, z] = hand(f, s); fx().slice(x, y, z, x + s * rnd(.5, 2.5), 11, z - rnd(0, 2), Math.random() < .3 ? TH : WHITE, .028, .22);
  }
  function tick(dt) { for (const g of guests) if (g.ch.root.parent) { g.T += dt; g.ch.pose = g.T > .7 ? 'slash1b' : 'charge'; g.ch.rate = g.T > .7 ? 55 : 20; animate(g.ch, dt); } if (!ghost || !(ghost.t > 0)) return; const c = ghost.ch, g = ghost; g.t -= dt; const k = clamp((1.35 - g.t) * 9) * clamp(g.t * 6); c.root.scale.set(g.S * k + .001, g.S * (2 - k) * clamp(g.t * 6) + .001, g.S * k + .001); animate(c, dt); if (g.t <= 0) { gone(); for (let i = 0; i < 5; i++) fx().slice(g.x + rnd(-.5, .5), 0, g.z, g.x + rnd(-1.5, 1.5), rnd(2, 5), g.z, i % 2 ? TH : WHITE, .04, .35); } }
  return { begin, act, next, idle, tick, special, clear() { cage = null; gone(); }, get cage() { return cage; } };
}
