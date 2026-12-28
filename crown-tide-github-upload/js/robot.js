// The Magnet Fruit: the hero pulls the wreckage of the island together and becomes a robot of scrap (F, "Scrap Titan").
// First the chest shuts around the hero, then one arm, the other arm, one leg, the other leg, and at last the helmet and the face. Every piece flies in on its own.
// The robot is a skeleton of joints on springs: heavy, it swings through and shakes. When the form ends it falls apart, and the pieces bounce over the ground.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(sin(a), cos(a)), ease = t => t * t * (3 - 2 * t), mix = (a, b, k) => a + (b - a) * k;
const S = .92, VIOLET = '#b06ae0', HOT = '#f0c8ff', LIFT = .62;
// every piece: joint, group (0 chest, 1 right arm, 2 left arm, 3 right leg, 4 left leg, 5 face), second when it snaps on, where it comes from [x, z] in metres
const PIECES = [
  ['rbchest', 'chest', 0, .52, [.8, 4.6]], ['rbhips', 'hips', 0, .66, [-2.6, 3]], ['rbwheel', 'wheel', 0, .76, [1, -4]],
  ['rbarmR', 'armR', 1, 1.02, [-4.6, 1.6]], ['rbforeR', 'foreR', 1, 1.13, [-3.5, 2.6]], ['rbfist', 'handR', 1, 1.25, [-3, 3.4]],
  ['rbarmL', 'armL', 2, 1.46, [4.6, 1.6]], ['rbforeL', 'foreL', 2, 1.57, [3.5, 2.6]], ['rbmagnet', 'handL', 2, 1.69, [3, 3.4]],
  ['rblegR', 'legR', 3, 1.90, [-3.6, 2.4]], ['rbshinR', 'shinR', 3, 2.02, [-2.6, 3.6]],
  ['rblegL', 'legL', 4, 2.22, [3.6, 2.4]], ['rbshinL', 'shinL', 4, 2.34, [2.6, 3.6]],
  ['rbhead', 'head', 5, 2.72, [0, -3.4]], ['rbface', 'face', 5, 2.96, [0, 3.2]], ['rbantenna', 'antenna', 5, 3.04, [-1.6, -1]],
], FLY = .56, DROP = 2.44, FULL = 3.06, FREE = 3.5, HIDE = [['cape'], ['armR'], ['armL'], ['legR'], ['legL'], ['torso', 'hips']];

export function makeRobot({ G, scene, fx, play, low, onFull }) {
  let root = null, body, J = {}, parts = [], junk = [], flash = [], heat = [0, 0, 0, 0, 0, 0], core, eyes, rods, mode = 0, clock = 0, seen = 0, hid = null, time = 0, yaw = 0, phase = 0, size = 1, hipY = 1.32, hipV = 0, leanX = 0, leanXV = 0, leanZ = 0, leanZV = 0, ox = 0, oz = 0, vx = 0, vz = 0, ext = [0, 0], charge = 0, smoke = 0, landed = false, air = 0, orbit = [];      // mode: 0 gone, 1 coming together, 2 whole
  const W = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Quaternion();
  const joint = (n, up, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.order = 'YXZ'; up.add(o); J[n] = { o, r: [0, 0, 0], v: [0, 0, 0] }; return o; };
  function build() {
    root = new THREE.Group(); body = new THREE.Group(); body.rotation.order = 'YXZ'; root.add(body);
    const hips = joint('hips', body, 0, 1.32, 0), chest = joint('chest', hips, 0, .18, 0), head = joint('head', chest, 0, 1.28, 0); joint('face', head, 0, 0, 0); joint('antenna', head, -.26, .84, -.18); joint('wheel', chest, 0, .76, -.80);
    for (const [s, n] of [[-1, 'R'], [1, 'L']]) { joint('hand' + n, joint('fore' + n, joint('arm' + n, chest, s * .82, 1.02, 0), s * .08, -.62, 0), 0, -.66, 0); joint('shin' + n, joint('leg' + n, hips, s * .42, -.06, 0), s * .03, -.56, 0); }
    flash = heat.map(() => new THREE.MeshBasicMaterial({ color: '#d9a0ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    parts = PIECES.map(([n, j, g, at, from]) => { const o = makeStatic(n, { shadow: !low }), f = new THREE.Mesh(o.children[0].geometry, flash[g]); f.scale.setScalar(1.012); f.visible = false; o.add(f); return { n, o, f, j: J[j].o, g, at, from, on: false, spin: [rnd(-7, 7), rnd(-9, 9), rnd(-7, 7)] }; });
    rods = ['R', 'L'].map(n => { const o = makeStatic('rbrod', { shadow: false }); o.position.y = -.60; J['fore' + n].o.add(o); return o; });
    const glow = (r, up, x, y, z, sx = 1, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color: '#c88aff', transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.set(sx, sy, .6); up.add(m); return m; };
    core = glow(.27, chest, 0, .74, .60); eyes = [-1, 1].map(s => glow(.12, J.face.o, s * .185, .49, .52, 1.5, .8));
    orbit = Array.from({ length: low ? 6 : 12 }, (_, i) => { const o = makeStatic(i % 3 ? 'scrapbit' : 'scrapgear', { shadow: false }); root.add(o); return { o, a: i / 12 * TAU * 2.6, r: rnd(2.4, 4.2), y: rnd(.4, 2.8), s: rnd(.55, 1) }; });
    root.visible = false; scene.add(root);
  }
  const at = (n, x = 0, y = 0, z = 0) => (body.updateWorldMatrix(true, true), W.set(x, y, z).applyMatrix4(J[n].o.matrixWorld)), hit = (n, x, y, z) => { const v = J[n].v; v[0] += x; v[1] += y; v[2] += z; };
  const sparks = (p, n = 8, sp = 7) => { const { x, y, z } = p; fx.burst(x, y, z, '#ffd98a', low ? n >> 1 : n, sp); fx.burst(x, y, z, HOT, low ? n >> 2 : n >> 1, sp * .7); for (let i = 0; i < 2; i++) fx.bolt(x, y, z, x + rnd(-1.3, 1.3), y + rnd(-1, 1), z + rnd(-1.3, 1.3), '#d9a0ff'); };
  function limbs(on, list = HIDE.flat()) { if (hid) for (const b of list) hid.bones[b]?.scale.setScalar(on ? 1 : .001); if (on) hid = null; }
  function begin(h) {
    if (hid) limbs(true); hid = h.ch; mode = 1; clock = 0; landed = false; air = LIFT; yaw = h.yaw; phase = 0; hipY = 1.32; hipV = leanX = leanXV = leanZ = leanZV = vx = vz = 0; ox = h.x; oz = h.z; ext = [0, 0]; junk = []; heat.fill(0);
    for (const k in J) { J[k].r = [0, 0, 0]; J[k].v = [0, 0, 0]; } for (const p of parts) { p.j.add(p.o); p.on = p.up = false; p.o.visible = false; p.o.position.set(0, 0, 0); p.o.rotation.set(0, 0, 0); p.o.scale.setScalar(1); }
    root.visible = true; play('hakiUp'); play('zap'); fx.dust(h.x, h.z, 12, 5, '#d8c8e8'); for (let i = 0; i < 3; i++) fx.ring(h.x, .15 + i * .7, h.z, 5.5 - i, i % 2 ? HOT : VIOLET, .5);
  }
  function snap(p, h, quiet) {
    p.on = p.up = true; p.o.visible = true; p.o.position.set(0, 0, 0); p.o.rotation.set(0, 0, 0); p.o.scale.setScalar(1); heat[p.g] = 1; if (parts.every(q => q.g !== p.g || q.on)) limbs(false, HIDE[p.g]); if (quiet) return;
    const big = /chest|arm|leg|head|face/.test(p.n), l = Math.hypot(...p.from) || 1, x = -p.from[0] / l, z = -p.from[1] / l; W.setFromMatrixPosition(p.j.matrixWorld); if (p.g === 5 || p.g === 0) W.y += .5; sparks(W, big ? 12 : 7, big ? 8 : 5); play('clang'); if (big) { play('heavy'); fx.ring(W.x, W.y, W.z, p.g ? 1.5 : 2.6, HOT, .28); }
    leanXV += z * (big ? 2.4 : 1); leanZV -= x * (big ? 2.4 : 1); if (p.g === 0) { hit('armR', 0, 0, -9); hit('armL', 0, 0, 9); } if (p.g === 1) hit('chest', 0, 5, 1.5); if (p.g === 2) hit('chest', 0, -5, 1.5); if (p.g > 2 && p.g < 5) hipV += 1.6; if (p.g === 5) hit('head', p.n === 'rbface' ? -7 : 6, 0, 0);
    G.shake = Math.max(G.shake, big ? .42 : .22); G.stop = Math.max(G.stop, big ? .045 : .02);
  }
  function whole(h) {
    for (const p of parts) if (!p.on) snap(p, h, true); mode = 2; air = 0; seen++; limbs(false); h.wyrm = h.titan = true; play('roar'); play('ult'); G.shake = Math.max(G.shake, .85); G.stop = Math.max(G.stop, .05); heat.fill(1.3); hit('armR', 0, 0, -8); hit('armL', 0, 0, 8); hit('chest', -5, 0, 0);
    for (let i = 0; i < 3; i++) fx.ring(h.x, .15 + i * .9, h.z, 6.5 - i * 1.3, i % 2 ? '#ffffff' : VIOLET, .5); fx.dust(h.x, h.z, 16, 9, '#e0d4ea'); for (let i = 0; i < (low ? 4 : 9); i++) { const a = rnd(0, TAU); fx.bolt(h.x, 2.4, h.z, h.x + sin(a) * 3.4, rnd(.1, 3.6), h.z + cos(a) * 3.4, i % 2 ? '#d9a0ff' : '#ffffff'); } onFull?.(h);
  }
  function apart(h) {                                       // the magnet lets go
    body.updateWorldMatrix(true, true); play('clang'); play('boom'); G.shake = Math.max(G.shake, .5); fx.dust(h.x, h.z, 12, 6); fx.ring(h.x, .9, h.z, 3.4, VIOLET, .35);
    for (const p of parts) { if (!p.up) continue; root.attach(p.o); V.copy(p.o.position); const a = Math.atan2(V.x - h.x, V.z - h.z) + rnd(-.5, .5), v = rnd(2.4, 5.5); junk.push({ o: p.o, vx: sin(a) * v + h.vx * .4, vy: rnd(3, 7), vz: cos(a) * v + h.vz * .4, a: rnd(-7, 7), b: rnd(-7, 7), t: rnd(1.5, 2.1), hop: 0, r: /chest|head|leg/.test(p.n) ? .34 : .2, s: p.o.scale.x }); p.f.visible = false; }
    mode = 0; limbs(true); h.wyrm = h.titan = false; h.y = 0; for (const e of orbit) e.o.visible = false; core.visible = false; for (const e of [...eyes, ...rods]) e.visible = false;
  }
  function tumble(dt) {
    for (const j of junk) { j.t -= dt; j.vy -= 21 * dt; j.o.position.x += j.vx * dt; j.o.position.y += j.vy * dt; j.o.position.z += j.vz * dt; Q.setFromEuler(new THREE.Euler(j.a * dt, 0, j.b * dt)); j.o.quaternion.premultiply(Q); if (j.o.position.y < j.r) { j.o.position.y = j.r; if (j.vy < -2) { if (!j.hop && j.r > .3) { play('bump'); fx.dust(j.o.position.x, j.o.position.z, 3, 2.4); fx.burst(j.o.position.x, .2, j.o.position.z, '#ffd98a', 4, 4); } j.hop++; j.vy *= -.36; } else j.vy = 0; const k = j.vy ? .62 : Math.exp(-dt * 7); j.vx *= k; j.vz *= k; j.a *= k; j.b *= k; } j.o.scale.setScalar(j.s * clamp(j.t * 3.2) + .0001); if (j.t <= 0) j.o.visible = false; }
    junk = junk.filter(j => j.t > 0); if (!junk.length && !mode) root.visible = false;
  }
  function clear() { limbs(true); if (G.hero && G.hero.titan) G.hero.titan = G.hero.wyrm = false; mode = 0; junk = []; if (root) root.visible = false; }

  // ---- how it holds itself: joint -> [x, y, z]; swing = null or [seconds since the blow began, number of the blow, last one?, seconds until the hit, whole length]
  function pose(h, T, r, swing) {
    const s = sin(phase), c = cos(phase), b = sin(time * 1.9), R = h.ch.bones, st = h.state;
    Object.assign(T, { hips: [0, -s * .16 * r, s * .05 * r], chest: [.04 + b * .02 + r * .24, s * .30 * r, -s * .04 * r], head: [-r * .14 + b * .02, -s * .16 * r + sin(time * .7) * .16 * (1 - r), 0],
      armR: [-.06 - s * .70 * r, 0, -.20 - b * .02], foreR: [-.45 - r * .65, 0, 0], handR: [0, 0, 0], armL: [-.06 + s * .70 * r, 0, .20 + b * .02], foreL: [-.45 - r * .65, 0, 0], handL: [0, sin(time * 1.3) * .5 * (1 - r), 0],
      legR: [s * .72 * r - .16, 0, -.10], shinR: [.26 + r * (.40 + .60 * c), 0, 0], legL: [-s * .72 * r - .16, 0, .10], shinL: [.26 + r * (.40 - .60 * c), 0, 0] });
    if (mode === 1) {                                      // stands in the storm of iron with open arms, then stamps down and shows its strength
      const u = clamp((clock - DROP) * 5), w = clamp((clock - FULL + .28) * 6); Object.assign(T, { hips: [0, 0, 0], chest: [-.16 + u * .34 - w * .5, 0, 0], head: [-.12 + u * .4 - w * .55, 0, 0], armR: [-.1, 0, -.62 + u * .2], armL: [-.1, 0, .62 - u * .2], foreR: [-.35, 0, 0], foreL: [-.35, 0, 0], legR: [-.10 - u * .42, 0, -.12], legL: [-.10 - u * .42, 0, .12], shinR: [.2 + u * .72, 0, 0], shinL: [.2 + u * .72, 0, 0] });
      if (w) { T.armR = [-.35, 0, -.62 - w * .75]; T.armL = [-.35, 0, .62 + w * .75]; T.foreR = [-1.75 * w, 0, 0]; T.foreL = [-1.75 * w, 0, 0]; } return 1;
    }
    if (swing) {
      const [t, step, , H, L] = swing, go = t < H * .55, u = clamp((t - H) / (L - H)), D = { legR: [-.62, 0, -.14], shinR: [.72, 0, 0], legL: [.42, 0, .14], shinL: [.36, 0, 0] }, E = { legL: [-.62, 0, .14], shinL: [.72, 0, 0], legR: [.42, 0, -.14], shinR: [.36, 0, 0] };
      if (step === 0) Object.assign(T, E, go ? { chest: [.05, -.75, 0], armR: [.7, 0, -.5], foreR: [-1.9, 0, 0], armL: [-1, 0, .3], foreL: [-1.2, 0, 0] } : { chest: [.28, .70, 0], head: [-.1, -.5, 0], armR: [-1.62, -.62, 0], foreR: [0, 0, 0], armL: [.6, 0, .45], foreL: [-1.6, 0, 0] });
      else if (step === 1) Object.assign(T, D, go ? { chest: [.05, .85, 0], armL: [-.7, .4, 1.3], foreL: [-.4, 0, 0] } : { chest: [.24, -.85, .1], head: [-.1, .6, 0], armL: [-1.45, -.35, .1], foreL: [-.35, 0, 0], armR: [.55, 0, -.45], foreR: [-1.5, 0, 0] });
      else if (step === 2) Object.assign(T, { legR: [-.5, 0, -.24], legL: [-.5, 0, .24], shinR: [.9, 0, 0], shinL: [.9, 0, 0] }, { chest: [go ? .3 : -.10, 0, 0], head: [go ? .2 : -.2, 0, 0], armR: [.55, 0, -.85], armL: [.55, 0, .85], foreR: [-1.0, 0, 0], foreL: [-1.0, 0, 0] });      // the ray out of its heart
      else if (step === 3) Object.assign(T, { legR: [-.42, 0, -.30], legL: [-.42, 0, .30], shinR: [.8, 0, 0], shinL: [.8, 0, 0] }, { chest: [.05, 0, 0], armR: [-.1, 0, -1.55], armL: [-.1, 0, 1.55], foreR: [-.1, 0, 0], foreL: [-.1, 0, 0] });      // the whole upper body turns around
      else Object.assign(T, t < H ? { chest: [-.42, 0, 0], head: [-.2, 0, 0], armR: [-2.9, 0, .10], armL: [-2.9, 0, -.10], foreR: [-.5, 0, 0], foreL: [-.5, 0, 0], legR: [-.2, 0, -.2], legL: [.1, 0, .2] } : { chest: [.86 - u * .35, 0, 0], head: [-.45, 0, 0], armR: [-1.15, 0, .16], armL: [-1.15, 0, -.16], foreR: [0, 0, 0], foreL: [0, 0, 0], legR: [-.85, 0, -.22], legL: [-.55, 0, .22], shinR: [1.35, 0, 0], shinL: [1.25, 0, 0] });
      return 2.4;
    }
    if (st === 'dash') { Object.assign(T, { chest: [.62, 0, 0], head: [-.5, 0, 0], armR: [.95, 0, -.35], armL: [.95, 0, .35], foreR: [-.3, 0, 0], foreL: [-.3, 0, 0], legR: [.45, 0, -.08], shinR: [.55, 0, 0], legL: [-.1, 0, .08], shinL: [.8, 0, 0] }); return 1.6; }
    if (st === 'hurt') { Object.assign(T, { chest: [-.42, .3, 0], head: [-.35, 0, .2], armR: [-.6, 0, -.9], armL: [-.6, 0, .9], legR: [-.4, 0, -.15], legL: [.35, 0, .15] }); return 1.6; }
    if (st !== 'free' || h.act) {                          // every other power: the robot does what the hero inside does
      const q = (n, k = 1) => { const e = R[n].rotation; return [e.x * k, e.y * k, e.z * k]; }; T.chest = q('torso', .85); T.head = q('head', .8); for (const n of ['armR', 'foreR', 'legR', 'shinR', 'armL', 'foreL', 'legL', 'shinL']) T[n] = q(n); T.armR[2] -= .12; T.armL[2] += .12; return 2;
    }
    return 1;
  }
  const T = {};
  return {
    get on() { return mode > 0; }, get root() { return mode || junk.length ? root : null; }, get changing() { return mode === 1; }, get first() { return !seen; }, clear,
    hand: (left = false) => { const p = at(left ? 'handL' : 'handR', 0, left ? -.9 : -.6, 0); return { x: p.x, y: p.y, z: p.z }; }, core: () => { const p = at('chest', 0, .74, .7); return { x: p.x, y: p.y, z: p.z }; }, load(v = 1) { charge = Math.max(charge, v); }, kick(v = 6) { leanXV -= v; },
    // the state of the hero while the pieces come: hangs in the air, looks at the player, nobody can hurt them
    change(h, dt) { for (const f of G.foes) { const x = f.x - h.x, z = f.z - h.z, d = Math.hypot(x, z) || 1; if (f.alive && !f.puppet && f.state !== 'jump' && d < 4.6) { const v = (4.6 - d) * 3.2 * dt * (f.K.boss ? .4 : 1); f.x += x / d * v; f.z += z / d * v; } }      /* the storm of iron keeps everybody away */ h.vx = h.vz = 0; h.inv = Math.max(h.inv, .3); h.yaw += wrap(.22 - h.yaw) * (1 - Math.exp(-dt * 7)); h.ch.pose = clock > .5 ? 'win' : 'roar'; if (clock > .5) h.ch.pose = { armR: [-.2, 0, -1.2], foreR: [-.3, 0, 0], armL: [-.2, 0, 1.2], foreL: [-.3, 0, 0], legR: [.1, 0, -.18], shinR: [.3, 0, 0], legL: [-.15, 0, .18], shinL: [.5, 0, 0], torso: [-.15, 0, 0], head: [-.25, 0, 0] }; h.ch.rate = 14; if (mode !== 1 && h.t > .2 && clock >= FREE - .02) h.state = 'free'; if (h.t > 5) h.state = 'free'; },
    update(h, dt, mine, swing) {
      if (!root) { if (!mine || h.drive !== 5) return; build(); } time += dt; if (junk.length && dt) tumble(dt); const want = mine && h.hp > 0 && h.drive === 5;
      if (!want) { if (mode) apart(h); return; } if (!mode) begin(h); if (!dt) return;
      const rate = (seen ? 1.35 : 1) * (h.state === 'titan' ? 1 : 1.7); clock += dt * rate; const ult = h.state === 'ult', run = Math.hypot(h.vx, h.vz), soft = r => 1 - Math.exp(-dt * r); size += ((ult ? 1.3 : 1) - size) * soft(6); const k = S * size;
      // ---- the pieces on their way
      if (mode === 1) {
        for (const p of parts) if (!p.on) {
          const t = (clock - p.at + FLY) / FLY; if (t < 0) continue; if (t >= 1) { snap(p, h); continue; } if (!p.up) { p.up = p.o.visible = true; J.hips.o.updateWorldMatrix(true, true); W.set(p.from[0], 0, p.from[1]).applyAxisAngle(V.set(0, 1, 0), yaw); fx.dust(h.x + W.x * k, h.z + W.z * k, 4, 3); fx.ring(h.x + W.x * k, .12, h.z + W.z * k, 1.2, VIOLET, .3); }
          const e = t < .4 ? .10 * ease(t / .4) : .10 + .90 * ((t - .4) / .6) ** 2.6, far = 1 - e, y = W.setFromMatrixPosition(p.j.matrixWorld).y / k, g = clamp(t / .4);      // it trembles and lifts off, hangs for a moment, then the magnet has it
          p.o.position.set(p.from[0] * far + sin(e * Math.PI) * p.from[1] * .22, (-(y - .25) * (1 - ease(g)) - (y - 1.5) * ease(g) * .8) * far + sin(e * Math.PI) * .5, p.from[1] * far); p.o.rotation.set(p.spin[0] * far * (t + .3), p.spin[1] * far * (t + .2), p.spin[2] * far * t); p.o.scale.setScalar(clamp(t * 7)); heat[p.g] = Math.max(heat[p.g], .10 + e * .22);
          if (Math.random() < dt * (low ? 5 : 9)) { p.o.updateWorldMatrix(true, false); W.setFromMatrixPosition(p.o.matrixWorld); fx.bolt(h.x + rnd(-.3, .3), h.y + rnd(.9, 1.5), h.z, W.x, W.y, W.z, Math.random() < .5 ? '#d9a0ff' : VIOLET); } if (t > .55) { p.o.updateWorldMatrix(true, false); W.setFromMatrixPosition(p.o.matrixWorld); fx.spark(W.x, W.y, W.z, rnd(-2, 2), rnd(-1, 2), rnd(-2, 2), '#ffd98a', .06, .3, 5, 6); }
        }
        if (clock > DROP) { air = Math.max(0, LIFT - ((clock - DROP) * 7) ** 2 * .5); if (!air && !landed) { landed = true; hipV -= 7; play('boom'); play('stomp'); G.shake = Math.max(G.shake, .8); fx.ring(h.x, .15, h.z, 4.6, '#ffffff', .4); fx.dust(h.x, h.z, 14, 8); leanXV += 1.5; } } else air = LIFT + sin(time * 3) * .05;
        h.y = Math.max(0, clamp(clock * 3.2) * ((hipY + 1.46) * k + air - 1.36 * (h.big || 1))); h.ch.root.position.y = h.y; if (clock >= FULL) { h.y = 0; whole(h); }
      } else { air = h.y; if (clock < FREE) charge = Math.max(charge, .5); h.wyrm = h.titan = true; }
      // ---- the storm of loose iron around it
      orbit.forEach((e, i) => { const on = mode === 1 && clock > i * .05, gone = clamp((clock - (.9 + i * .16)) * 3); e.o.visible = on && gone < 1; if (!e.o.visible) return; e.a += dt * (3 + gone * 9); const r = e.r * (1 - gone * .85) * clamp(clock * 2.4 - i * .05), y = mix(e.y * clamp(clock * 2), 1.9, gone); e.o.position.set(h.x + sin(e.a) * r, y, h.z + cos(e.a) * r); e.o.rotation.set(time * 5 + i, time * 4, i); e.o.scale.setScalar(e.s * (1 - gone * .7)); });
      // ---- speed and weight
      const mx = (h.x - ox) / dt, mz = (h.z - oz) / dt; ox = h.x; oz = h.z; const fast = Math.hypot(mx, mz) < 40, ax = fast ? mx : 0, az = fast ? mz : 0; vx += (ax - vx) * soft(9); vz += (az - vz) * soft(9);
      yaw += wrap(h.yaw - yaw) * soft(swing || h.state === 'dash' ? 26 : 11); const fw = vx * sin(yaw) + vz * cos(yaw), sd = vx * cos(yaw) - vz * sin(yaw), n = Math.max(1, Math.ceil(dt / .009)), q = dt / n, walk = h.state === 'free' || swing ? clamp(run / 5.5) : 0, before = sin(phase); phase += dt * Math.min(run, 9) * 1.18;
      if (mode === 2 && walk > .3 && before * sin(phase) < 0) { const R = sin(phase) > 0 ? 'shinL' : 'shinR', p = at(R, 0, -.7, 0); fx.dust(p.x, p.z, low ? 3 : 5, 3.2); fx.ring(p.x, .1, p.z, .9, '#ffffff', .2); play('stomp'); G.shake = Math.max(G.shake, .13); hipV -= 1.1; hit('head', 1.6, 0, 0); hit('antenna', 5, 0, rnd(-3, 3)); }      // every step shakes the ground
      const w = pose(h, T, walk, swing), stiff = 240 * w * w, damp = 2 * .52 * Math.sqrt(stiff); T.face = [0, 0, 0]; T.antenna = [-fw * .05, 0, sd * .05];
      for (let i = 0; i < n; i++) { for (const m in J) { const j = J[m], t = T[m]; if (!t) continue; const K = m === 'antenna' ? 160 : stiff, D = m === 'antenna' ? 5 : damp; for (let a = 0; a < 3; a++) { j.v[a] += (K * (t[a] - j.r[a]) - D * j.v[a]) * q; j.r[a] += j.v[a] * q; } } leanXV += (-130 * (leanX - clamp(fw * .012, -.2, .2)) - 9 * leanXV) * q; leanX += leanXV * q; leanZV += (-130 * (leanZ + clamp(sd * .016, -.2, .2)) - 9 * leanZV) * q; leanZ += leanZV * q; }
      for (const m in J) J[m].o.rotation.set(...J[m].r); if (swing?.[1] === 3) J.chest.o.rotation.y += ease(clamp((swing[0] - swing[3] * .4) / (swing[4] - swing[3] * .4) * 1.1)) * TAU; J.wheel.o.rotation.set(0, 0, time * (1.2 + walk * 5) + charge * 3);
      // ---- the standing foot carries it: the hips are as high as the longer leg reaches
      const leg = (a, b) => .56 * cos(a) + .70 * cos(a + b), reach = Math.max(leg(J.legR.r[0], J.shinR.r[0]), leg(J.legL.r[0], J.shinL.r[0])) + .06; hipV += (-420 * (hipY - reach) - 24 * hipV) * Math.min(dt, .02); hipY = clamp(hipY + hipV * Math.min(dt, .02), .7, 1.45); J.hips.o.position.y = hipY;
      const jump = swing?.[2] && swing[0] < swing[3] ? sin(clamp(swing[0] / swing[3]) * Math.PI) * .7 : h.state === 'dash' ? .22 : 0, B = h.ch.body, copy = mode === 2 && h.state !== 'free' && !swing && h.state !== 'dash'; body.position.set(h.x, air + jump * k, h.z); if (copy) body.position.add(V.copy(B.position).multiplyScalar(1.6 * size).applyAxisAngle(W.set(0, 1, 0), yaw));
      body.rotation.set(leanX + (copy ? B.rotation.x : 0), yaw + (copy ? B.rotation.y : 0), leanZ + (copy ? B.rotation.z : 0) + (h.flash > 0 ? rnd(-.03, .03) : 0)); body.scale.setScalar(k);
      // ---- the fist shoots out on a rod, the magnet too
      const shoot = s => swing && swing[1] === s ? (swing[0] < swing[3] * .5 ? 0 : 1 - ease(clamp((swing[0] - swing[3] * 1.5) / (swing[4] - swing[3] * 1.5)))) : 0; ext[0] += (shoot(0) * 1.25 - ext[0]) * soft(48); ext[1] += (shoot(1) * .8 - ext[1]) * soft(40);
      ['R', 'L'].forEach((m, i) => { J['hand' + m].o.position.y = -.66 - ext[i]; rods[i].visible = ext[i] > .03; rods[i].scale.set(1, ext[i] + .12, 1); });
      // ---- light: the heart, the eyes, and every plate that was just welded on
      charge = Math.max(0, charge - dt * 2.2); const chest = parts[0].on, face = parts[14].on; core.visible = chest; core.material.opacity = .32 + .12 * sin(time * 7) + charge * .6; core.scale.setScalar(1 + charge * 1.1 + .08 * sin(time * 7)); for (const e of eyes) { e.visible = face; e.material.opacity = (clock < FULL ? .1 : .5) + .15 * sin(time * 9) + charge * .4; }
      heat.forEach((v, i) => { heat[i] = Math.max(0, v - dt * 3.6); flash[i].opacity = clamp(Math.max(heat[i] * .55, h.flash > 0 ? .4 : 0)); }); for (const p of parts) p.f.visible = p.up && flash[p.g].opacity > .02;
      if (chest && Math.random() < dt * (low ? 1.6 : 3.5)) { const a = at('handL', -.36, -.95, 0), x = a.x, y = a.y, z = a.z; if (mode === 2) { const b = at('handL', .36, -.95, 0); fx.bolt(x, y, z, b.x, b.y, b.z, '#d9a0ff'); } }
      if (chest && (smoke -= dt) < 0) { smoke = walk > .3 || swing ? .10 : .24; for (const s of [-1, 1]) { const p = at('chest', s * .535, 1.8, -.575); fx.puff(p.x, p.y, p.z, rnd(-.3, .3) - vx * .1, rnd(1.4, 2.4), rnd(-.3, .3) - vz * .1, s > 0 ? '#e8e4f0' : '#a9a4ba', rnd(.16, .3), rnd(.45, .7)); } }
      if (h.state === 'dash' || (mode === 2 && air > .4 && !swing)) for (const m of ['shinR', 'shinL']) { const p = at(m, 0, -.5, -.34); for (let i = 0; i < (low ? 1 : 3); i++) fx.puff(p.x, p.y, p.z, -sin(yaw) * rnd(3, 8), rnd(-3, .5), -cos(yaw) * rnd(3, 8), ['#ffffff', '#d9a0ff', '#ff9a3c'][i % 3], rnd(.2, .42), rnd(.16, .3)); }
    },
  };
}
