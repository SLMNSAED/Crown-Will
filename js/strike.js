// Weight for every attack: plays the clips of clips.js on the hero, draws the trail of the blade, throws enemies through the air like real bodies
// (they turn over, bounce, hit walls and knock each other down), and lets pieces of the element fly, bounce and roll.
import * as THREE from './vendor/three.module.min.js';
import { stage } from './world.js';
import { animate } from './anim.js';
import { blow, power, mate, will, art } from './clips.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, MID = .95;      // MID = height of the middle of a body, everything turns around it
// how a light enemy flies when a fruit hits: up = speed upwards, g = gravity, turn = somersaults, twist = turns around itself, rest = bounce, side = whirled aside, flat = pressed flat, buzz = trembles
const HOW = {
  tide: { up: 5.2, g: 15, turn: 5, twist: 3, rest: .25, side: 3 }, vine: { up: 6, g: 21, turn: -4, rest: .2 }, bloom: { up: 3.6, g: 20, turn: 1, twist: 15, rest: .3 }, sand: { up: 5.6, g: 16, turn: 2, twist: 13, rest: .15, side: 2.5 },
  bomb: { up: 6.6, g: 21, turn: 12, rest: .4 }, flame: { up: 4.8, g: 19, turn: 9, rest: .3 }, ice: { up: 3.4, g: 24, turn: 3, rest: .12, buzz: .05 }, light: { up: 2.8, g: 20, turn: -3, twist: 6, rest: .2, fast: 1.3 },
  gravity: { up: 2.6, g: 36, turn: 0, rest: .05, flat: 9 }, storm: { up: 4.4, g: 20, turn: 2, rest: .3, buzz: .16 }, shadow: { up: 4.4, g: 17, turn: -7, twist: 7, rest: .1 }, soul: { up: 4, g: 11, turn: 1.5, twist: 2, rest: .1 },
  magma: { up: 6, g: 23, turn: 7, rest: .35 }, phoenix: { up: 5.6, g: 15, turn: 5, twist: 4, rest: .2 }, beast: { up: 7, g: 23, turn: 13, rest: .35 }, quake: { up: 6, g: 27, turn: 3, rest: .55, buzz: .07 }, dragon: { up: 4.8, g: 18, turn: 8, twist: 4, rest: .3 }, rubber: { up: 5, g: 21, turn: 5, rest: .78, flat: 5 },
  thread: { up: 5.4, g: 12, turn: 2, twist: 8, rest: .1, buzz: .08 }, dough: { up: 5, g: 22, turn: 5, rest: .6, flat: 7 }, paw: { up: 5.4, g: 13, turn: 9, rest: .55, fast: 1.25 }, barrier: { up: 3.8, g: 22, turn: 4, rest: .4, flat: 5 }, smoke: { up: 4.6, g: 10, turn: 2, twist: 6, rest: .1, side: 2 }, blade: { up: 4.4, g: 20, turn: 3, twist: 12, rest: .25 }, mirror: { up: 4, g: 19, turn: -4, twist: 9, rest: .25 }, clock: { up: 4.2, g: 13, turn: 1, twist: 5, rest: .1 }, fox: { up: 5.2, g: 15, turn: 7, twist: 6, rest: .25 },
  venom: { up: 3.4, g: 24, turn: 2.5, twist: 2, rest: .05 }, thunder: { up: 5.6, g: 19, turn: 6, twist: 5, rest: .3, buzz: .14 }, scalpel: { up: 4.2, g: 10, turn: 2.5, twist: 9, rest: .12 }, magnet: { up: 5, g: 27, turn: 10, rest: .2, side: 2, buzz: .1 }, life: { up: 5.4, g: 18, turn: 6, twist: 5, rest: .45 },
}, PLAIN = { up: 4.6, g: 21, turn: 6, rest: .3 };
// the pieces: shape, colours, gravity, bounce
const BITS = {
  tide: ['drop', ['#9be4ff', '#2aa8f0', '#ffffff'], 17, .12], vine: ['leaf', ['#4fc25a', '#2f8f46', '#7ed07a'], 6, .1], bloom: ['leaf', ['#ff8fc8', '#ffd9ec', '#ff6fb0'], 5, .1], sand: ['rock', ['#e0b868', '#f3dc9c', '#c9a468'], 21, .2], bomb: ['cube', ['#5a5566', '#ff8a3a', '#ffd23c'], 22, .45], flame: ['shard', ['#ff6a2b', '#ffd23c', '#ff8a2b'], 9, .2],
  ice: ['shard', ['#9beaff', '#ffffff', '#5fd4f5'], 22, .35], light: ['shard', ['#ffe14a', '#fff6c0', '#ffffff'], 12, .5], gravity: ['rock', ['#7a4fd8', '#4a3a78', '#b48cff'], 32, .05], storm: ['shard', ['#c9a8ff', '#fff27a', '#8a5cff'], 16, .55], shadow: ['cube', ['#3a2a6e', '#1a1030', '#8a5cff'], 13, .1], soul: ['leaf', ['#7ff0c8', '#bff5dd', '#2fbf94'], 4, .1],
  magma: ['rock', ['#ff5a1f', '#5a3a3a', '#ffb52e'], 24, .3], phoenix: ['leaf', ['#3f9cff', '#7fe0ff', '#ffffff'], 5, .1], beast: ['rock', ['#a8683a', '#c98d52', '#7a5230'], 23, .3], quake: ['rock', ['#e8c04a', '#b8a888', '#8a7a68'], 25, .35], dragon: ['shard', ['#e8364a', '#ff8a2b', '#ffd23c'], 11, .25], rubber: ['drop', ['#ff8ad8', '#b4388f', '#ffd9ec'], 20, .8],
  thread: ['leaf', ['#ffffff', '#e86aa8', '#ffd0e6'], 5, .1], dough: ['drop', ['#f0cfa0', '#d9a066', '#fff0d8'], 20, .15], paw: ['drop', ['#ffb8cc', '#ffffff', '#ff8fb0'], 9, .6], barrier: ['shard', ['#8ff5c8', '#2fc98a', '#e0fff2'], 18, .45], smoke: ['leaf', ['#c8d0da', '#8f9bab', '#eef2f6'], 2, .1], blade: ['shard', ['#c9d4ee', '#ffffff', '#8a9cc0'], 23, .5], mirror: ['shard', ['#d8f4ff', '#7fc8e8', '#ffffff'], 21, .4], clock: ['cube', ['#ffe08a', '#d8a030', '#8a5a1a'], 20, .5], fox: ['shard', ['#a8c8ff', '#6a6bff', '#e8e4ff'], 7, .2],
  venom: ['drop', ['#a832e0', '#d9a0ff', '#5a169a'], 21, .08], thunder: ['shard', ['#5a6bff', '#bfe6ff', '#1b1a4a'], 15, .5], scalpel: ['cube', ['#38d6d0', '#c9f8ff', '#ffffff'], 7, .3], magnet: ['cube', ['#8f9bb0', '#b0623a', '#e0b04a'], 27, .4], life: ['leaf', ['#ff6fa5', '#ffc531', '#ff8a1f'], 6, .2],
}, ALIAS = { basil: 'flame', sable: 'flame', tuft: 'beast', boro: 'tide', rowan: 'tide', brann: 'thunder', mira: 'storm', gantry: 'quake', rusta: 'quake', hero: 'rubber', pip: 'bomb', vesna: 'bloom', calavo: 'soul' }, howOf = id => HOW[ALIAS[id] || id] || PLAIN, bitsOf = id => BITS[ALIAS[id] || id] || STEEL, STEEL = ['shard', ['#ffffff', '#ffe9b0', '#c9ced8'], 20, .4];

export function makeStrike({ G, fx, play, scene, me, low, color, onDeck, ghost }) {
  // ---------------------------------------------------------------- the pieces
  const N = low ? 26 : 54, DUM = new THREE.Object3D(), COL = new THREE.Color(), GEO = { rock: new THREE.DodecahedronGeometry(1, 0), shard: new THREE.OctahedronGeometry(1, 0).scale(.45, 1.5, .45), drop: new THREE.IcosahedronGeometry(.85, 1), leaf: new THREE.SphereGeometry(1, 6, 4).scale(1, .12, .55), cube: new THREE.BoxGeometry(1.4, 1.4, 1.4) }, POOL = {};
  for (const k in GEO) { const m = new THREE.InstancedMesh(GEO[k], new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: .12 }), N); m.frustumCulled = false; m.visible = false; m.castShadow = !low; for (let i = 0; i < N; i++) m.setColorAt(i, COL.set('#fff')); scene.add(m); POOL[k] = { m, i: 0, on: 0, p: Array.from({ length: N }, () => ({ t: 0 })) }; }
  function bit(kind, x, y, z, vx, vy, vz, size) {
    const [shape, cols, g, rest] = kind, q = POOL[shape], p = q.p[q.i]; q.m.setColorAt(q.i, COL.set(cols[Math.floor(rnd(0, cols.length))])); q.m.instanceColor.needsUpdate = true; q.i = (q.i + 1) % N;
    Object.assign(p, { x, y, z, vx, vy, vz, size, g, rest, t: rnd(.9, 1.5), a: rnd(0, 6), b: rnd(0, 6), va: rnd(-14, 14), vb: rnd(-14, 14), soft: shape === 'leaf' });
  }
  // a handful of them: fan = how wide around dir, sp = how fast, up = how high
  function bits(kind, x, y, z, n, sp, up, dir = null, fan = .8) { if (low) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = dir === null ? i / n * TAU + rnd(-.2, .2) : dir + rnd(-fan, fan), v = rnd(.45, 1) * sp; bit(kind, x + Math.sin(a) * .4, y, z + Math.cos(a) * .4, Math.sin(a) * v, rnd(.5, 1) * up, Math.cos(a) * v, rnd(.07, .17)); } }
  function moveBits(dt) {
    for (const k in POOL) { const q = POOL[k]; let on = 0; for (let i = 0; i < N; i++) { const p = q.p[i]; if (!(p.t > 0)) { if (p.on) { p.on = false; DUM.scale.setScalar(0); DUM.updateMatrix(); q.m.setMatrixAt(i, DUM.matrix); on++; } continue; } on++; p.on = true; p.t -= dt;
      if (p.soft) { const d = Math.exp(-dt * 2.2); p.vx *= d; p.vz *= d; p.vy = Math.max(p.vy, -1.6); p.vx += Math.sin(p.t * 7 + p.a) * dt * 7; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.va * dt; p.b += p.vb * dt;
      const floor = p.size * .7; if (p.y < floor && p.y > -.6 && Math.abs(p.z) < stage.half(p.x) + .2) { p.y = floor; if (p.vy < -1.5) { p.vy *= -p.rest; p.va *= .7; } else p.vy = 0; const d = Math.exp(-dt * 9); p.vx *= .82; p.vz *= .82; p.va = p.va * d + p.vz * dt * 30; p.vb *= d; }
      const s = p.size * Math.min(1, p.t * 4) + .0001; DUM.position.set(p.x, p.y, p.z); DUM.rotation.set(p.a, p.b, 0); DUM.scale.setScalar(s); DUM.updateMatrix(); q.m.setMatrixAt(i, DUM.matrix); } q.m.visible = on > 0; if (on) q.m.instanceMatrix.needsUpdate = true; }
  }

  // ---------------------------------------------------------------- the trail: a ribbon between two points of the blade (or behind a hand or foot)
  const L = low ? 18 : 34, BONE = { w: 'weapon', h: 'foreR', l: 'foreL', f: 'shinR', g: 'shinL' }, ENDS = new Map(), P = new THREE.Vector3(), ribs = [];
  function makeRib(tint) {
  const pos = new Float32Array(L * 6), col = new Float32Array(L * 8), geo = new THREE.BufferGeometry(), idx = []; for (let i = 0; i < L - 1; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(idx); const ribbon = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); ribbon.frustumCulled = false; ribbon.visible = false; ribbon.renderOrder = 5; scene.add(ribbon);
  let pts = [], kind = '';
  function endOf(ch, bone) {                               // the point of a bone that is farthest away: the tip of the sword, the knuckles, the toes
    if (bone === 'weapon' && ch.blade) { const key = 'blade_' + ch.blade; if (!ENDS.has(key)) { const A = ch.bones.weapon.children[0].children[0].geometry.attributes.position; let best = null, bd = 0; for (let n = 0; n < A.count; n++) if (A.getZ(n) > bd) { bd = A.getZ(n); best = new THREE.Vector3().fromBufferAttribute(A, n); } ENDS.set(key, best); } return ENDS.get(key); }      // a sword of its own
    const key = ch.name + bone; if (ENDS.has(key)) return ENDS.get(key); const sk = ch.body.children.find(o => o.isSkinnedMesh), i = sk.skeleton.bones.indexOf(ch.bones[bone]); let best = null, bd = 0; if (i >= 0) { const A = sk.geometry.attributes, inv = sk.skeleton.boneInverses[i]; for (let n = 0; n < A.position.count; n++) if (A.skinIndex.getX(n) === i) { P.fromBufferAttribute(A.position, n).applyMatrix4(inv); const d = P.lengthSq(); if (d > bd) { bd = d; best = P.clone(); } } } ENDS.set(key, best); return best;
  }
  function sample(ch) { const b = BONE[kind], e = endOf(ch, b); if (!e) return; const M = ch.bones[b].matrixWorld; pts.unshift({ a: e.clone().multiplyScalar(kind === 'w' ? .35 : .6).applyMatrix4(M), b: e.clone().multiplyScalar(kind === 'w' ? 1.08 : 1.25).applyMatrix4(M), t: 1 }); if (pts.length > L) pts.length = L; }
  function draw(dt) {
    for (const p of pts) p.t -= dt * 6.5; while (pts.length && pts.at(-1).t <= 0) pts.pop(); ribbon.visible = pts.length > 1; if (!ribbon.visible) return; COL.set(tint());
    for (let i = 0; i < L; i++) { const p = pts[Math.min(i, pts.length - 1)], w = clamp(p.t, 0, 1); for (let j = 0; j < 2; j++) { const v = i * 2 + j, q = j ? p.b : P.copy(p.b).lerp(p.a, w); pos[v * 3] = q.x; pos[v * 3 + 1] = q.y; pos[v * 3 + 2] = q.z; const m = j ? .75 : .1; col[v * 4] = COL.r + (1 - COL.r) * m; col[v * 4 + 1] = COL.g + (1 - COL.g) * m; col[v * 4 + 2] = COL.b + (1 - COL.b) * m; col[v * 4 + 3] = w * (j ? .95 : .35); } }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  }
  const rib = { sample, draw, kind(k) { if (k !== kind) { kind = k; pts = []; } }, clear() { pts = []; ribbon.visible = false; }, drop() { ribbon.removeFromParent(); geo.dispose(); ribbon.material.dispose(); } }; ribs.push(rib); return rib;
  }
  const own = makeRib(color), ribOf = h => !h.C ? own : low ? null : h.rib ||= (ribbed.add(h), makeRib(() => h.C.color)), ribbed = new Set();

  // ---------------------------------------------------------------- the clips on the hero
  function start(h, clip, unit = null) { if (!clip) return; h.clip = clip; h.ct = 0; h.ci = -1; h.unit = unit; h.from = { y: h.cy || 0, p: wrap(h.cp || 0), r: h.cr || 0, s: 0 }; h.cp = h.from.p; }
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = t => t * t * (3 - 2 * t), PUSH = ['special', 'attack', 'free'];
  let over = null;                                         // a blow with its own way to throw enemies
  function frame(h, F) {                                   // a key frame begins
    const r = F.trail && ribOf(h); if (h.C) { /* only the hero leaves copies behind */ } else if (Math.abs(F.k) > 6 || (h.from && Math.abs(F.s - h.from.s) > .9) || F.y > .85) ghost(h);
    if (F.q) h.sqv = (h.sqv || 0) + F.q; if (F.k && (h.C || PUSH.includes(h.state))) { h.vx += Math.sin(h.yaw) * F.k; h.vz += Math.cos(h.yaw) * F.k; } if (F.d) fx.dust(h.x, h.z, F.d, 5); if (r) r.kind(F.trail); h.trailT = r ? .2 : 0;
    if (F.c) { const K = bitsOf(h.C ? h.id : me()), big = F.c > 15; bits(K, h.x + Math.sin(h.yaw) * .5, .5 + h.y, h.z + Math.cos(h.yaw) * .5, F.c, big ? 9 : 7, big ? 9 : 7, big ? null : h.yaw, 1); }
  }
  return {
    blow(h, style, step, end, C, rate) { start(h, blow(me(), style, step, end), [C.hit / rate, C.time / rate]); },
    power(h, style, key) { start(h, power(me(), style, key)); },
    stop, bits, how(o) { over = o; }, get over() { return over; }, will(h, key) { start(h, will(key)); }, art(h, key) { start(h, art(key)); },
    // the crew: key = hit, s, t, h or u; at = the moment of the hit and the end for normal blows
    mate(m, key, n, at) { start(m, mate(m.id, key, n), at); },
    size(m, s, dt) {                                       // how big a mate is, with stretch and squash
      m.sz = (m.sz || m.C.scale) + (s - (m.sz || m.C.scale)) * Math.min(1, dt * 9); const n = Math.max(1, Math.ceil(dt / .017)), q = dt / n; for (let i = 0; i < n; i++) { m.sqv = (m.sqv || 0) + (-420 * (m.sq || 0) - 24 * (m.sqv || 0)) * q; m.sq = clamp((m.sq || 0) + m.sqv * q, -.3, .36); } m.ch.root.scale.set(m.sz * (1 - m.sq * .4), m.sz * (1 - Math.abs(m.sq) * .4), m.sz * (1 + m.sq));
    },
    before(h) { const b = h.ch.body; b.rotation.x -= h.ox || 0; b.rotation.z -= h.oz || 0; h.ox = h.oz = 0; if (h.C) b.rotation.y = 0; b.position.set(0, 0, 0); },      // takes its own part of the turn away, so the dash can work with the rest
    // last thing before the hero is drawn: pose, height, turns; then moves the bones in small steps so that the trail is round
    after(h, dt, mag) {
      const ch = h.ch, b = ch.body; let y = 0, p = 0, r = 0, s = 0, on = false;
      if (h.C) { if (h.clip && h.state === 'move' && mag > .3 && h.ct > .3) h.clip = null; } else if (h.clip && (['dash', 'hurt', 'dead'].includes(h.state) || (h.unit && h.state !== 'attack' && h.ct > h.unit[0]) && mag > .3 || (!h.unit && h.state === 'free' && mag > .3 && h.ct > .38))) h.clip = null;
      if (h.clip) {
        h.ct += dt; const U = h.unit, C = h.clip, t = U ? h.ct < U[0] ? h.ct / U[0] : 1 + (h.ct - U[0]) / (U[1] - U[0]) : h.ct;
        while (h.ci + 1 < C.length && t >= C[h.ci + 1].t) { if (h.ci >= 0) h.from = C[h.ci]; frame(h, C[++h.ci]); }
        const F = C[Math.max(0, h.ci)], N2 = C[h.ci + 1], A = h.ci > 0 ? C[h.ci - 1] : h.from, len = Math.max(.02, ((N2 ? N2.t : C.end) - F.t) * .75), e = ease(clamp((t - F.t) / len, 0, 1)); y = A.y + (F.y - A.y) * e; p = A.p + (F.p - A.p) * e; r = A.r + (F.r - A.r) * e; s = (A.s + (F.s - A.s) * e) * TAU; on = true;
        if (F.pose) { ch.pose = F.pose; ch.rate = h.ci ? 42 : 34; } else if (h.act) ch.pose = h.act; if (t >= C.end) { h.clip = null; if (h.state !== 'attack' && F.pose) ch.pose = null; }
      }
      if (!on) { const k = Math.exp(-dt * 16); y = (h.cy || 0) * k; p = wrap(h.cp || 0) * k; r = (h.cr || 0) * k; if (Math.abs(p) + Math.abs(r) + y < .004) y = p = r = 0; } h.cy = y; h.cp = p; h.cr = r;
      if (h.state !== 'dead') { b.rotation.x += h.ox = p; b.rotation.z += h.oz = r; b.rotation.y += s; b.position.set(0, y + MID * (1 - Math.cos(p)), -MID * Math.sin(p)); }
      h.trailT = Math.max(0, (h.trailT || 0) - dt); const n = h.trailT > 0 && dt > 0 && ch.root.visible ? low || h.C ? 2 : 4 : 1, rib = n > 1 && ribOf(h);
      if (n === 1) animate(ch, dt); else for (let i = 0; i < n; i++) { animate(ch, dt / n); ch.root.updateMatrixWorld(true); rib?.sample(ch); }
    },
    // ---------------------------------------------------------------- the enemies
    hit(f, dx, dz, knock, melee, ally) {
      const own = !ally || !!ally.net, k = (own && over) || howOf(ally ? ally.id : me()), kind = bitsOf(ally ? ally.id : me()), heavy = f.K.heavy, sp = Math.min(12, 2.5 + knock * .6) * (heavy ? f.K.boss ? .3 : .5 : 1), yaw = f.yaw, cs = Math.cos(yaw), sn = Math.sin(yaw), fw = dx * sn + dz * cs, sd = dx * cs - dz * sn;
      f.lvx = (f.lvx || 0) + fw * sp; f.lvz = (f.lvz || 0) - sd * sp; if (own && k.buzz && !melee) f.buzz = .35; if (own && k.flat && (!melee || knock > 9)) f.sqv = (f.sqv || 0) + k.flat * (heavy ? .4 : 1);
      if ((own || knock > 5) && !((f.bitT || 0) > G.time)) { f.bitT = G.time + .12; bits(melee && knock < 9 ? STEEL : kind, f.x, 1 * f.K.scale, f.z, melee ? knock > 9 ? 7 : 3 : 5, 4 + knock * .3, 5.5, dx || dz ? Math.atan2(dx, dz) : null, .9); }
      if ((heavy && !(own && over?.all && !f.K.boss)) || (!own && knock < 9) || (f.held && f.frozen > 0) || knock < (melee ? 9 : 5) || f.state === 'leap') return;
      if (f.air) { f.air.vy = Math.max(f.air.vy, k.up * .55); f.vx *= .35; f.vz *= .35; return; } const way = fw < 0 ? -1 : 1; f.air = { vy: k.up * rnd(.9, 1.1), g: k.g, turn: k.turn * way * rnd(.8, 1.2), twist: (k.twist || 0) * (Math.random() < .5 ? 1 : -1), rest: k.rest, p: 0, s: 0, t: 0, n: 0, down: 0, hit: new Set([f]) }; if (k.side) { f.vx += dz * k.side; f.vz -= dx * k.side; } if (k.fast) { f.vx *= k.fast; f.vz *= k.fast; } f.pop = 0;
    },
    // a body in the air; true = it does nothing else in this frame
    fly(f, dt, raw) {
      const A = f.air; if (!A) return false; const ch = f.ch, b = ch.body, sc = f.K.scale; if (!f.alive || f.state === 'jump' || f.state === 'dead') { f.air = null; b.position.set(0, 0, 0); return false; }
      if (f.held && f.frozen > 0) { f.frozen -= dt; f.flash -= raw; f.vx = f.vz = 0; f.y *= Math.exp(-dt * 2.5); A.vy = Math.min(A.vy, 0); f.state = 'hurt'; f.t = 0; ch.mat.emissive.setRGB(.3, .04, .16); ch.root.position.set(f.x, f.y, f.z); return true; }      // somebody holds it in the air
      A.t += dt; f.frozen = Math.max(0, (f.frozen || 0) - dt); f.pop = 0; f.state = 'hurt'; f.t = 0; f.flash -= raw;
      const ox = f.x, oz = f.z, d = Math.exp(-dt * (A.down ? 9 : 5.4)); f.vx *= d; f.vz *= d; f.x += f.vx * dt; f.z += f.vz * dt; onDeck(f); const v = Math.hypot(f.vx, f.vz);
      if (dt > .002 && v > 6 && !(A.wall > 0) && Math.hypot(f.x - ox, f.z - oz) < v * dt * .35) { A.wall = .4; f.vx *= -.45; f.vz *= -.45; A.vy = Math.max(A.vy, 2.6); A.turn *= -.7; play('bump'); fx.star(f.x, f.y + 1, f.z, 1.1, '#ffffff'); fx.dust(f.x, f.z, 6, 4); G.shake = Math.max(G.shake, .22); } A.wall -= dt;
      if (v > 4 && !A.down) for (const o of G.foes) if (o.alive && !A.hit.has(o) && o.state !== 'jump' && Math.hypot(o.x - f.x, o.z - f.z) < o.r + f.r + .25 && f.y < 1.4 * o.K.scale) { A.hit.add(o); const m = o.K.heavy ? .1 : .5; o.vx += f.vx * m; o.vz += f.vz * m; o.lvx = (o.lvx || 0) + 5 * m; o.lvz = (o.lvz || 0) + rnd(-4, 4) * m; f.vx *= .6; f.vz *= .6; play('hit'); fx.star((f.x + o.x) / 2, 1, (f.z + o.z) / 2, .7, '#ffffff'); }      // nine pins
      if (!A.down) {
        A.vy -= A.g * dt; f.y += A.vy * dt; A.p += A.turn * dt; A.s += A.twist * dt;
        if (f.y <= 0 && A.vy < 0) { f.y = 0; fx.dust(f.x, f.z, 4, 2.5); f.sqv = (f.sqv || 0) + Math.min(7, -A.vy * .8); if (-A.vy * A.rest > 1.7 && A.n < 3) { A.n++; A.vy *= -A.rest; A.turn *= .7; A.twist *= .6; } else { A.down = .001; A.p = wrap(A.p); A.from = A.p; A.lie = A.p < 0 ? -1.45 : 1.45; } }
      } else { A.down += dt; const q = A.down / .3; A.p = q < .35 ? A.from + (A.lie - A.from) * ease(q / .35) : A.lie * (1 - ease(clamp((q - .45) / .55, 0, 1))); A.s *= Math.exp(-dt * 12); if (q >= 1) { f.air = null; f.t = .2; f.y = 0; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0); f.lean = null; } }
      if (f.air) { b.rotation.set(A.p, A.s, 0); b.position.set(0, MID * (1 - Math.cos(A.p)) + .14 * Math.abs(Math.sin(A.p)), -MID * Math.sin(A.p)); } ch.pose = 'hurt'; ch.run = 0; ch.rate = Math.max(ch.rate, 16); if (f.frozen > 0 && f.flash <= 0) ch.mat.emissive.setRGB(.05, .35, .6); else ch.mat.emissive.setScalar(f.flash > 0 ? .9 : 0); squash(f, dt); ch.root.position.set(f.x, Math.max(0, f.y), f.z); ch.root.rotation.y = f.yaw; animate(ch, dt); return true;
    },
    // everybody who stays on the feet bends back from a blow and swings back
    lean(f, dt) {
      if (!f.alive || f.air || f.state === 'jump') return; const b = f.ch.body, L2 = f.lean ||= { x: 0, z: 0 }; if (!(Math.abs(L2.x) + Math.abs(L2.z) + Math.abs(f.lvx || 0) + Math.abs(f.lvz || 0) > .003) && !(f.buzz > 0)) { if (f.leaned) { b.rotation.x = b.rotation.z = 0; f.leaned = false; } return squash(f, dt); }
      const n = Math.max(1, Math.ceil(dt / .017)), s = dt / n; for (let i = 0; i < n; i++) { f.lvx = (f.lvx || 0) + (-170 * L2.x - 15 * (f.lvx || 0)) * s; f.lvz = (f.lvz || 0) + (-170 * L2.z - 15 * (f.lvz || 0)) * s; L2.x = clamp(L2.x + f.lvx * s, -.6, .6); L2.z = clamp(L2.z + f.lvz * s, -.6, .6); }
      f.buzz = Math.max(0, (f.buzz || 0) - dt); const j = f.buzz > 0 && dt > 0 ? (HOW[me()]?.buzz || .08) : 0; b.rotation.x = L2.x + rnd(-j, j); b.rotation.z = L2.z + rnd(-j, j); f.leaned = true; squash(f, dt);
    },
    // the end of an enemy: turns over in the air and comes to rest on the back
    fall(f, dt) { if (f.tum === undefined) { const k = howOf(f.byMate?.id || me()); f.tum = f.K.heavy ? 0 : (Math.random() < .5 ? -1 : 1) * Math.min(1, Math.abs(k.turn) / 8 + .3); f.air = null; f.ch.body.position.set(0, 0, 0); f.ch.body.rotation.z = 0; } const q = clamp(f.t / .7, 0, 1); f.ch.body.rotation.y = f.tum * TAU * ease(q); },
    big(x, z, n = 22, sp = 12) { bits(bitsOf(me()), x, .5, z, n, sp, 11); },
    tick(dt) { moveBits(dt); for (const r of ribs) r.draw(dt); },
    drop(m) { if (m.rib) { ribs.splice(ribs.indexOf(m.rib), 1); m.rib.drop(); m.rib = null; } },
    clear() { for (const u of [G.hero, ...G.mates]) if (u) stop(u); for (const k in POOL) { for (const p of POOL[k].p) p.t = 0; } for (const r of ribs) r.clear(); for (const m of [...ribbed]) if (!G.mates.includes(m)) { this.drop(m); ribbed.delete(m); } moveBits(0); },
  };
  function stop(h) { h.clip = null; h.ox = h.oz = h.cy = h.cp = h.cr = h.trailT = 0; const b = h.ch.body; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0); }
  function squash(f, dt) { if (f.grow > 0 || !(Math.abs(f.sq || 0) + Math.abs(f.sqv || 0) > .01)) { if (f.sqd) { f.sqd = false; f.sq = f.sqv = 0; f.ch.root.scale.setScalar(f.K.scale); } return; } const n = Math.max(1, Math.ceil(dt / .017)), s = dt / n; for (let i = 0; i < n; i++) { f.sqv = (f.sqv || 0) + (-330 * (f.sq || 0) - 15 * (f.sqv || 0)) * s; f.sq = clamp((f.sq || 0) + f.sqv * s, -.3, .5); } f.sqd = true; const k = f.K.scale; f.ch.root.scale.set(k * (1 + f.sq * .45), k * (1 - f.sq), k * (1 + f.sq * .45)); }
}
