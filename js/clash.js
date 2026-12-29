// The clash of Wills: you strike in the same moment as a captain. Nobody has to tap anything: the stronger Will wins.
// It can happen again and again with the same enemy (REST seconds in between).
// Yours: all your levels of Will, more while a Drive or the Awakening runs. Theirs: their Will and how far the voyage is; less while their armour is broken.
import * as THREE from './vendor/three.module.min.js';

const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
export const REST = 5, TIME = 1.15, EVEN = .5;                  // seconds between two clashes with the same enemy; how long one takes; closer than this = nobody wins
const SWING = ['cleave', 'charge', 'flurry'];

export function makeClash({ G, fx, play, scene, low, strike, animate, hitFoe, hurtHero, crack, freeze, bossBar, UI, dmg, can, depth, save, onDeck, called, el }) {
  const RED = '#e01e38', INKY = '#1a0508', AIR = '#e0404a';
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshBasicMaterial({ color: '#160309', transparent: true, depthWrite: false })), edge = new THREE.Mesh(ball.geometry, new THREE.MeshBasicMaterial({ color: '#ff3b1f', side: THREE.BackSide, transparent: true, depthWrite: false })); for (const o of [ball, edge]) { o.visible = false; scene.add(o); } ball.renderOrder = 4; edge.renderOrder = 3;
  let C = null;
  const mine = h => can().iron + can().crown + can().sense * .5 + (h.drive ? 1.5 : 0);
  const theirs = f => .4 + .15 * depth() + (f.coatMax && !(f.coat > 0) ? 0 : f.w.iron || 0) + (f.w.crown || 0) + (f.w.sense || 0) * .5 + (f.rage ? .7 : 0);
  function ready(f) {
    const h = G.hero, x = f.x - h.x, z = f.z - h.z, d = Math.hypot(x, z) || 1; if (d - f.r - h.r > (f.state === 'charge' ? 2.6 : 1.9) || (x * Math.sin(h.yaw) + z * Math.cos(h.yaw)) / d < .3 || (x * Math.sin(f.yaw) + z * Math.cos(f.yaw)) / d > -.3) return false; return !C && G.mode === 'play' && !G.as && !G.tutor && !G.trial && (can().iron > 0 || can().crown > 0) && h.state === 'attack' && h.hp > 0 && f.alive && !f.puppet && (f.K.boss || f.K.name) && !(f.frozen > 0) && !f.air && !(f.clashT > G.time) && SWING.includes(f.state) && f.t > f.wind - .16 && f.t < f.wind + (f.state === 'charge' ? .45 : .2);
  }
  // power and lose: only in a duel with a friend (coop.js). power = their Will as they told us; lose(points) = what happens to me when mine is weaker. Both browsers play the same clash, each hurts only its own hero
  function start(f, crown, power, lose) {
    const h = G.hero, dx = f.x - h.x, dz = f.z - h.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; f.clashes = (f.clashes || 0) + 1;
    C = { f, crown, lose, t: 0, n: 0, a: mine(h), b: power ?? theirs(f), ux, uz, x: h.x + dx / 2, z: h.z + dz / 2 }; if (!crown) { const g = h.r + f.r + .9; h.x = f.x - ux * g; h.z = f.z - uz * g; onDeck(h); f.x = h.x + ux * g; f.z = h.z + uz * g; C.x = h.x + ux * (h.r + .5); C.z = h.z + uz * (h.r + .5); }
    G.clashed = true; h.state = 'clash'; h.t = 0; h.vx = h.vz = f.vx = f.vz = 0; h.y = 0; h.yaw = Math.atan2(ux, uz); f.yaw = h.yaw + Math.PI; f.y = 0; f.done = true; strike.stop(h); strike.will(h, 'lock'); f.ch.pose = crown ? 'roar' : 'slash1b'; f.ch.rate = 60;
    play(C.a + C.b > 9 ? 'haki3' : 'haki2'); play('heavy'); play('iron2'); play('zap'); G.shake = Math.max(G.shake, .8); G.stop = Math.max(G.stop, .12); fx.shatter(C.x, 1.6, C.z + .3, 3.2, AIR, .9); fx.shock(C.x, 0, C.z, 6, RED, .45); fx.crater(C.x, C.z, 4.4, RED, TIME + 1.4); fx.slabs(C.x, C.z, 2.6, 9, undefined, 14); el('haki').crash(C.x, C.z, 3); UI.dark(TIME + .3, '#1c0614', .6); UI.clash(C.a, C.b, f.title || f.K.name || called() || 'Captain', f.clashes); fx.star(C.x, 1.4, C.z, 2.2, '#ffffff'); for (let i = 0; i < 3; i++) fx.ring(C.x, .15 + i * .5, C.z, 6 - i, ['#ff3b5e', '#2a0a1c', '#ffb52e'][i], .4); return false;
  }
  function run(h, dt) {
    if (!C) { h.state = 'free'; return; } const { f } = C; C.t += dt; h.inv = Math.max(h.inv, .3); h.vx = h.vz = 0; const k = Math.min(1, C.t / TIME), push = Math.sign(C.a - C.b) * Math.max(0, k - .55) * .8;
    if (!f.alive) return end(h); G.shake = Math.max(G.shake, .22 + .4 * k); C.n -= dt; h.x += C.ux * push * dt; h.z += C.uz * push * dt; f.x += C.ux * push * dt; f.z += C.uz * push * dt;
    if (C.n < 0) { C.n = low ? .09 : .05; const a = rnd(0, TAU), r = rnd(2, 4 + 4 * k); fx.bolt(C.x, 1.4, C.z, C.x + Math.sin(a) * r, rnd(.1, 4), C.z + Math.cos(a) * r, Math.random() < .6 ? '#1a0508' : '#ff3b5e'); if (Math.random() < .5) fx.spark(C.x, 1.4, C.z, rnd(-9, 9), rnd(1, 9), rnd(-9, 9), Math.random() < .5 ? '#ffb52e' : '#ffffff', .09, .35, 6, 9); el('haki').flame(C.x + Math.sin(a) * r * .5, .2, C.z + Math.cos(a) * r * .5, Math.cos(a) * 6, 3 + 5 * k, -Math.sin(a) * 6, .8 + .8 * k, .5); for (const [w, s] of [[h, -1], [f, 1]]) if (Math.random() < .5) el('haki').pull(w.x + C.ux * s * rnd(.5, 2.5), rnd(.2, 3), w.z + C.uz * s * rnd(.5, 2.5), C.x, 1.4, C.z, 2, .26, .6 + .5 * k);      /* the Will of both runs into the middle */ if (C.t > (C.s || 0) * .28 + .2) { C.s = (C.s || 0) + 1; play('boom'); fx.shock(C.x, 0, C.z, 4 + C.s * 1.8, C.s % 2 ? RED : '#ffffff', .4); fx.slabs(C.x, C.z, 2.4 + C.s * 1.5, 7 + C.s * 2, undefined, 24); for (let i = 0; i < 2 + C.s; i++) { const q = rnd(0, TAU), v = rnd(3, 8); fx.bolt(C.x + Math.sin(q) * v, 13, C.z + Math.cos(q) * v, C.x + Math.sin(q) * v, .1, C.z + Math.cos(q) * v, i % 2 ? RED : INKY, 2.2); } } if (Math.random() < .25) { fx.ring(C.x, .15, C.z, 3 + 4 * k, Math.random() < .5 ? '#ff3b5e' : '#2a0a1c', .3); play('zap'); } }
    const s = (C.crown ? 1.1 : .4) + .75 * k + .1 * Math.sin(C.t * 50); ball.visible = edge.visible = true; ball.position.set(C.x, 1.4, C.z); edge.position.copy(ball.position); ball.scale.setScalar(s); edge.scale.setScalar(s * 1.16); ball.material.opacity = .62; edge.material.opacity = .9;
    if (k >= 1) settle(h);
  }
  function settle(h) {
    const { f, a, b, ux, uz, x, z, crown, lose } = C, win = a - b; end(h); f.clashT = G.time + REST; play('boom'); play(Math.max(a, b) > 6 ? 'haki3' : 'haki2'); G.shake = 1.2; G.stop = Math.max(G.stop, .16); fx.shatter(x, 2.6, z + .5, 6.5, AIR, 1.2); fx.shock(x, 0, z, 12, RED, .6); el('haki').ring(x, z, 11, 2.6, .7); el('haki').crash(x, z, 4.6); if (Math.abs(win) >= EVEN) { const s = Math.sign(win), yaw = Math.atan2(ux * s, uz * s); fx.slabs(x, z, 11, 13, undefined, 34, yaw, 1.2); el('haki').sweep(x, z, yaw, 2, 26, .5); fx.slice(x - ux * s * 2, 1.5, z - uz * s * 2, x + ux * s * 14, 1.5, z + uz * s * 14, RED, .5, .5); }      /* the stronger Will breaks through */ for (let i = 0; i < 4; i++) fx.ring(x, .15 + i * .4, z, 11 - i * 2, ['#ffffff', '#ff3b5e', '#2a0a1c', '#ffb52e'][i], .45 + i * .1); fx.dust(x, z, 14, 9);
    if (Math.abs(win) < EVEN) { fx.num(x, 3, z, 'EVEN!', 'skill'); h.vx = -ux * 13; h.vz = -uz * 13; f.vx = ux * 9; f.vz = uz * 9; f.state = 'hurt'; f.t = -.2; f.ch.pose = 'hurt'; h.inv = Math.max(h.inv, .5); return; }
    if (win > 0) {
      play('ult'); h.ult = Math.min(100, h.ult + 12); h.inv = Math.max(h.inv, .8); fx.num(h.x, 2.8, h.z, 'YOUR WILL WINS!', 'crit'); if (lose) return; if (f.coat > 0) crack(f); hitFoe(f, (crown ? 60 : 38 + 14 * Math.min(4, win)) * dmg(), { dx: ux, dz: uz, knock: 0, color: '#ff3b5e' });
      if (f.alive && f.state !== 'roar') { f.vx = ux * 17; f.vz = uz * 17; f.y = 0; f.state = 'hurt'; f.t = -1; f.ch.pose = 'hurt'; if (crown) { freeze(f, 11); f.held = true; if (can().crown > 3) hitFoe(f, 60 * dmg(), { plain: true }); } }
    } else if (lose) { h.inv = 0; lose(40 + 10 * Math.min(4, -win)); if (h.hp > 0) { h.vx = -ux * 17; h.vz = -uz * 17; h.inv = Math.max(h.inv, 1); } fx.num(h.x, 2.8, h.z, 'THEIR WILL IS STRONGER!', 'me');
    } else {
      f.state = 'hurt'; f.t = .2; h.inv = 0; h.sense = Math.max(h.sense, .1); hurtHero(Math.min(f.dmg * (.6 + .12 * Math.min(4, -win)), Math.max(1, h.hp - 1)), -ux, -uz); h.vx = -ux * 17; h.vz = -uz * 17; h.inv = Math.max(h.inv, 1); fx.num(h.x, 2.8, h.z, 'THEIR WILL IS STRONGER!', 'me');
      if (!save.tut.haki) { save.tut.haki = 1; UI.toast('Stronger Will wins a clash. Break the black armour, or start a Drive or the Awakening. Your Will grows in the great fights of the story', 5.5); }
    } bossBar();
  }
  function end(h) { C = null; ball.visible = edge.visible = false; UI.clash(); strike.stop(h); h.state = 'free'; h.t = 0; h.act = null; h.ch.pose = null; }
  return {
    ready, start, run, mine, theirs, stop() { if (C) end(G.hero); }, get on() { return C; },
    holds(f, dt) { if (C?.f !== f) return false; f.ch.run = 0; f.ch.root.position.set(f.x, 0, f.z); f.ch.root.rotation.y = f.yaw + (C.crown ? 0 : rnd(-.03, .03)); animate(f.ch, dt); return true; },
    clear() { C = null; ball.visible = edge.visible = false; UI.clash(); },
  };
}