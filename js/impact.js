// Iron Will, level 4 and 5: the Flow Fist (tap V) and the Galaxy Breaker (hold V, let go when the fist is full of stars).
// The flow: a wave runs out of the palm, everybody it reaches trembles for a moment, then it bursts inside them.
// The galaxy: while it grows it pulls enemies and stones in, then the hero jumps and strikes the ground. The shock wave is a real ring that runs outwards,
// so near enemies fly first and far ones later.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic, toonMaterial, outlineMaterial } from './models.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
export const FULL = 1.05, REST = { flow: 6, galaxy: 20 };       // seconds until the fist is full; seconds until X is ready again
const HUGE = 24, STAND = .98;                                   // how far the last, huge wave of Will runs; how long he stays with the fist in the ground
const LEAP = .4, WIND = .75, HOLD = 2.6, WAVE = 9.5;                        // the jump; longest time to hold; how far the shock wave runs
const THROWN = { up: 9.5, g: 19, turn: 11, twist: 5, rest: .4, all: true }, PUSHED = { up: 4.6, g: 18, turn: 10, rest: .3, all: true }, SHAKEN = { up: 0, g: 20, turn: 0, rest: 0, buzz: .13 };
const STONE = ['rock', ['#8f8474', '#6e6458', '#b3a690'], 24, .3], FLOAT = ['rock', ['#8f8474', '#8a3a22', '#b3a690'], -2.6, 0], STAR = ['shard', ['#fff2b0', '#c01828', '#c01828'], 5, .5], INK = ['cube', ['#1a0508', '#c01828', '#c01828'], 12, .3];

const swirl = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 u; void main() { u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform float t, a; float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
  void main() {
    float r = length(u), w = atan(u.y, u.x), arm = .5 + .5 * cos(w * 2. + log(r + .07) * 5.2 + t * 5.); if (r > .74 + .26 * arm) discard;
    float v = arm * (1.05 - r) + 1.1 * exp(-r * r * 22.); vec3 c = vec3(.05, .01, .02); if (v > .22) c = vec3(.27, .02, .05); if (v > .38) c = vec3(.05, .01, .02); if (v > .5) c = vec3(.52, .03, .07); if (v > .72) c = vec3(.84, .10, .09); if (v > .92) c = vec3(1., .50, .22);
    float q = r * cos(w + t * .8), s = r * sin(w + t * .8); vec2 g = vec2(q, s) * 13.; vec2 cell = floor(g); if (h(cell) > .86 && length(fract(g) - .5) < .22) c = vec3(1., .42, .30);
    gl_FragColor = vec4(c, a * (.95 - .25 * r)); }` });

// the flowing Will: bands of black and dark red with a thin glowing edge, that run along a cone (v = 0 at the wide start); n = how many streams, w = how far they wind
// only the far half is drawn, so the hero in the middle is never covered
const stream = (n, w, gap) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { t: { value: 0 }, a: { value: 1 }, n: { value: n }, w: { value: w }, gap: { value: gap } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform float t, a, n, w, gap;
  void main() {
    float x = u.x * 6.2832, s = .5 + .5 * sin(x * n + u.y * w - t * 11. + .7 * sin(u.y * 9. - t * 6. + x)), e = .5 + .5 * sin(x * (n + 2.) + u.y * w * 1.4 - t * 15.);
    float v = s * .75 + e * .25 - gap - .35 * smoothstep(.6, 1., u.y) * (1. - s); if (v < 0.) discard;
    float q = v / (1. - gap); vec3 c = vec3(.05, .01, .02); if (q > .20) c = vec3(.36, .02, .06); if (q > .38) c = vec3(.60, .04, .08); if (q > .52) c = vec3(.05, .01, .02); if (q > .76) c = vec3(.66, .04, .08); if (q > .95) c = vec3(.92, .16, .13);
    gl_FragColor = vec4(c, a * smoothstep(0., .12, u.y) * .95); }` });

export function makeImpact({ G, fx, play, scene, low, strike, hitFoe, crack, breakProp, later, input, UI, dmg, aim, inside, sword, el, tell = () => {} }) {
  const H = () => el('haki'), RED = '#c01828', INKY = '#1a0508', SOIL = '#8f8474', AIR = '#e0404a';
  const disc = new THREE.PlaneGeometry(2, 2), back = new THREE.Mesh(disc, swirl()), floor = new THREE.Mesh(disc, swirl()); floor.rotation.x = -Math.PI / 2; back.renderOrder = 3; for (const o of [back, floor]) { o.visible = false; o.frustumCulled = false; scene.add(o); }
  // the fist itself: black and hard as iron, with a burning edge, and bigger the more Will is in it
  const orb = makeStatic('fist', { shadow: false }), skin = toonMaterial(1.6); skin.vertexColors = false; skin.color.set('#2a1a24'); skin.emissive.set('#1a0508'); skin.customProgramCacheKey = () => 'ironhand'; orb.children[0].material = skin; for (const [c, s] of [['#d01a2c', .055], ['#16040a', .1]]) orb.add(new THREE.Mesh(orb.children[0].geometry, outlineMaterial(s, c))); orb.visible = false; scene.add(orb);
  const FWD = new THREE.Vector3(0, 0, 1), ARM = new THREE.Vector3(), QA = new THREE.Quaternion(); let size = 0;
  // Will that spins up from the ground into the fist, and the burning tail behind it
  const flowUp = new THREE.Mesh(new THREE.CylinderGeometry(.13, 1, 1, 30, 10, true).translate(0, .5, 0), stream(3, 9, .5)), tail = new THREE.Mesh(new THREE.CylinderGeometry(.06, 1, 1, 18, 8, true).translate(0, .5, 0), stream(2, 5, .22)), UP = new THREE.Vector3(0, 1, 0), DIR = new THREE.Vector3(), AT = new THREE.Vector3();
  { const p = flowUp.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (.13 + .87 * (1 - y) ** 2.4) / (.13 + .87 * (1 - y)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }      // like a whirl: wide only near the ground
  for (const o of [flowUp, tail]) { o.visible = false; o.frustumCulled = false; o.renderOrder = 4; scene.add(o); }
  // the wall of the shock wave
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, .93, 1, 40, 1, true).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#8a0f1c', transparent: true, depthWrite: false, side: THREE.DoubleSide })); wall.visible = false; scene.add(wall);
  // the huge wave of Will that comes after the blow: a burning wall as high as a house, and a dome of light over it
  const giant = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1, 1, 64, 8, true).translate(0, .5, 0), stream(11, 5, -.06)), dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#c01828', transparent: true, depthWrite: false, side: THREE.BackSide })); giant.renderOrder = 5; dome.renderOrder = 2; for (const o of [giant, dome]) { o.visible = false; o.frustumCulled = false; scene.add(o); }
  // the broken ground: cracks that run out from the middle, and slabs that are pressed up
  const crater = new THREE.Group(), cracks = (wide, c, y) => {
    const p = [], quad = (a, b, w1, w2) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, A = [a[0] + nx * w1, y, a[1] + nz * w1], B = [a[0] - nx * w1, y, a[1] - nz * w1], C = [b[0] + nx * w2, y, b[1] + nz * w2], D = [b[0] - nx * w2, y, b[1] - nz * w2]; p.push(...A, ...B, ...C, ...B, ...D, ...C); };
    for (let i = 0; i < 11; i++) { let a = i / 11 * TAU, q = [0, 0], w = .26 * wide; const len = 3.6 + (i * 7 % 5) * .55; for (let k = 1; k <= 5; k++) { a += ((i * 13 + k * 29) % 7 - 3) * .055; const r = len * k / 5, n = [Math.sin(a) * r, Math.cos(a) * r], w2 = .26 * wide * (1 - k / 5); quad(q, n, w, w2); if (k === 3) { const s = i % 2 ? .5 : -.5; quad(n, [n[0] + Math.sin(a + s) * 1.1, n[1] + Math.cos(a + s) * 1.1], w2 * .8, 0); } q = n; w = w2; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 1; return m;
  }, lines = [cracks(1.5, '#2c0d0c', .05), cracks(.75, '#c01828', .07), cracks(.32, '#ff6a3a', .09)], slabs = []; crater.add(...lines);
  { const g = new THREE.BoxGeometry(1, .34, .8), m = new THREE.MeshLambertMaterial({ color: '#8f8474', emissive: '#8f8474', emissiveIntensity: .25 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2, o = new THREE.Mesh(g, m), r = 2.3 + i % 3 * .35; o.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); o.rotation.order = 'YXZ'; o.rotation.y = a; o.scale.setScalar(.75 + i * 7 % 5 * .13); o.castShadow = !low; o.k = 0; o.v = 0; slabs.push(o); crater.add(o); } } crater.visible = false; scene.add(crater);
  // stars that rise in a spiral after the blow
  const N = low ? 60 : 150, spos = new Float32Array(N * 3), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(spos, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ff5a4a', size: .17, transparent: true, depthWrite: false })); stars.frustumCulled = false; stars.visible = false; scene.add(stars);
  // the rings of the Flow Fist
  const rings = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .055, 5, 26), new THREE.MeshBasicMaterial({ color: ['#1a0508', '#ff4a2b', '#1a0508', '#8a0f1c', '#fff2b0'][i], transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  // the burning beam of the Flow Fist: a long whirl of Will that runs out of the hand
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(1, .34, 1, 26, 10, true).rotateX(Math.PI / 2).translate(0, 0, .5), stream(3, 14, .2)); jet.visible = false; jet.frustumCulled = false; jet.renderOrder = 4; scene.add(jet);
  let flow = null, wave = null, huge = null, warm = 2, hole = 0, night = 0; const V = new THREE.Vector3();

  const fist = h => h.ch.bones.foreR.getWorldPosition(V);
  function hitWith(how, f, d, o) { strike.how(how); const ok = hitFoe(f, d, o); strike.how(null); return ok; }
  function smash(p) { if (p.dead || p.type === 'fix') return; p.by = true; breakProp(p); p.by = false; }

  function goFlow(h) {
    h.imp = 1; h.t = 0; h.done = false; aim(9); strike.will(h, 'flow'); play('dash'); h.impact = h.impactMax = G.trial ? .8 : REST.flow; h.inv = Math.max(h.inv, .3);
  }
  function palm(h) {                                         // the wave leaves the hand
    const sx = Math.sin(h.yaw), sz = Math.cos(h.yaw); tell('flow', h.x + sx * .8, h.z + sz * .8, sx, sz); h.vx = sx * 7; h.vz = sz * 7; flow = { x: h.x + sx * .8, z: h.z + sz * .8, sx, sz, u: 0, seen: new Set(), n: 0 }; play('heavy'); play('flow'); play('boom'); G.shake = Math.max(G.shake, .7); G.stop = Math.max(G.stop, .08); fx.star(flow.x, 1.2, flow.z, 1.7, '#fff2b0'); for (const [i, c] of ['#1a0508', '#c01828', '#1a0508'].entries()) fx.ring(h.x, .12 + i * .3, h.z, 4 - i * .8, c, .32 + i * .05); fx.shatter(flow.x + sx * .5, 1.3, flow.z + sz * .5 + .2, 1.7, AIR, .6, sx * .6); fx.shock(flow.x, .1, flow.z, 2.9, RED, .35); fx.crater(h.x, h.z, 2, RED, 1.4); fx.slabs(h.x + sx, h.z + sz, 10, 11, SOIL, 28, h.yaw, .85); H().burst(flow.x, 1.1, flow.z, 16, 9, .75); H().sweep(flow.x, flow.z, h.yaw, 1.1, 26, .38); for (let i = 0; i < 7; i++) { const a = h.yaw + rnd(-.7, .7), r = rnd(3, 6); fx.bolt(flow.x, 1.2, flow.z, h.x + Math.sin(a) * r, rnd(.1, 2.4), h.z + Math.cos(a) * r, i % 2 ? '#1a0508' : '#c01828'); } fx.dust(h.x, h.z, 10, 6); fx.num(h.x, 2.5, h.z, 'FLOW FIST!', 'skill');
    for (const s of G.shots) if (s.foe && (s.x - h.x) * sx + (s.z - h.z) * sz > 0 && Math.hypot(s.x - h.x, s.z - h.z) < 5) s.life = 0;
  }
  function moveFlow(dt) {
    const F = flow, L = 10; if (!F) return; F.u += dt * 26; const k = clamp(F.u / L, 0, 1);
    rings.forEach((m, i) => { const u = F.u - i * .8; m.visible = u > 0 && k < 1; if (!m.visible) return; m.position.set(F.x + F.sx * u, 1.1, F.z + F.sz * u); m.rotation.y = Math.atan2(F.sx, F.sz); m.scale.setScalar((.55 + u * .13) * (1 + .18 * Math.sin(F.u * 3 + i * 2))); m.material.opacity = (1 - k) * .95; });
    const q = Math.min(F.u, L); jet.visible = k < 1; jet.position.set(F.x, 1.15, F.z); jet.rotation.y = Math.atan2(F.sx, F.sz); jet.scale.set(1.15 + .1 * q * .5, 1.05 + .05 * q, Math.max(.2, q)); jet.material.uniforms.t.value += dt * 2; jet.material.uniforms.a.value = Math.min(1, (1 - k) * 3); if (Math.random() < dt * (low ? 12 : 30)) { const u = rnd(0, q), v = Math.min(q, u + rnd(1.5, 3)), s = rnd(-1.5, 1.5); fx.bolt(F.x + F.sx * u + F.sz * s, rnd(.3, 2.3), F.z + F.sz * u - F.sx * s, F.x + F.sx * v - F.sz * s, rnd(.3, 2.3), F.z + F.sz * v + F.sx * s, Math.random() < .6 ? '#16040a' : '#d01a2c'); }      /* black lightning around the beam */ if (dt) H().trail(F.x + F.sx * q, 1.1, F.z + F.sz * q, F.sx * 20, F.sz * 20, .95, 120, dt, .8); if (F.u - F.n > 2.6 && k < 1) { F.n = F.u; fx.shock(F.x + F.sx * q, .2, F.z + F.sz * q, 1.5 + q * .1, RED, .28); }
    if (!F.ghost) for (const f of [...G.foes]) { const dx = f.x - F.x, dz = f.z - F.z, u = dx * F.sx + dz * F.sz; if (!f.alive || F.seen.has(f) || f.state === 'jump' || u > Math.min(F.u, L) + f.r || u < -1.4 || Math.abs(dx * F.sz - dz * F.sx) > 1.15 + u * .09 + f.r) continue; F.seen.add(f);
      if (!hitWith(SHAKEN, f, 32 * dmg(), { dx: F.sx, dz: F.sz, knock: 0, color: '#8a0f1c' })) continue; play('flowIn'); play('hit'); if (!f.alive) continue; if (!f.K.boss && f.state !== 'leap') { f.frozen = Math.max(f.frozen, .3); f.held = true; } f.buzz = .4; if (f.coat > 0) { f.coat -= 90 * dmg(); if (f.coat <= 0) crack(f); }
      H().pull(f.x - F.sx * 1.5, 1.2, f.z - F.sz * 1.5, f.x, 1.2 * f.K.scale, f.z, 6, .26, .5); for (let i = 0; i < 2; i++) fx.bolt(f.x + rnd(-.6, .6), .1, f.z, f.x + rnd(-.6, .6), 2 * f.K.scale, f.z + .3, i ? RED : INKY);      // it goes into them ...
      later(.3, () => { if (!f.alive) return; const y = 1.25 * f.K.scale; H().burst(f.x, y, f.z, 14, 10, .8); fx.shock(f.x, 0, f.z, 2.7, RED, .32); fx.crater(f.x, f.z, 1.9, RED, 1.2); for (let i = 0; i < 4; i++) fx.bolt(f.x, y, f.z, f.x + rnd(-2.6, 2.6), rnd(.1, 3.6), f.z + rnd(-1.6, 1.6), i % 2 ? RED : INKY); fx.shatter(f.x + F.sx * .8, y, f.z + F.sz * .8 + .2, 1.1 * f.K.scale, AIR, .55, F.sx * .7);      // ... and bursts inside them; whoever flies knocks the others over
        for (const w of [.08, .16, .24]) later(w, () => { for (const o of G.foes) if (o !== f && o.alive && !F.hit?.has(o) && o.state !== 'jump' && Math.hypot(o.x - f.x, o.z - f.z) < o.r + f.r + .5) { (F.hit ||= new Set([...F.seen])).add(o); fx.star(o.x, 1.1, o.z, 1.1, '#fff2b0'); hitWith(PUSHED, o, 14 * dmg(), { dx: F.sx, dz: F.sz, knock: 12, color: RED }); } }); f.frozen = 0; f.held = false; play('boom'); G.shake = Math.max(G.shake, .55); fx.star(f.x, y, f.z, 2.2, '#fff2b0'); fx.ring(f.x, y, f.z, 3, '#c01828', .3); fx.ring(f.x, .15, f.z, 3.6, '#c01828', .35); fx.burst(f.x, y, f.z, '#8a0f1c', 14, 11); strike.bits(INK, f.x, y * .8, f.z, 9, 9, 6, Math.atan2(F.sx, F.sz), .7); hitWith(PUSHED, f, 52 * dmg(), { dx: F.sx, dz: F.sz, knock: 21, color: '#c01828' }); }); }
    for (const p of G.props) { const dx = p.x - F.x, dz = p.z - F.z, u = dx * F.sx + dz * F.sz; if (u > -1 && u < F.u && u < L && Math.abs(dx * F.sz - dz * F.sx) < 1 + p.r) smash(p); } if (k >= 1) { const x = F.x + F.sx * L, z = F.z + F.sz * L; flow = null; jet.visible = false; for (const m of rings) m.visible = false; fx.ring(x, 1, z, 3.4, '#c01828', .3); fx.ring(x, .15, z, 4.4, '#ff4a2b', .35); fx.burst(x, 1.1, z, '#8a0f1c', 14, 10); H().crash(x, z, 2.8); fx.shock(x, 0, z, 3.6, RED, .4); }
  }

  function pull(h, k, dt) { const R = 4 + 5 * k; for (const f of G.foes) if (f.alive && !f.K.boss && f.state !== 'jump' && f.state !== 'leap') { const dx = h.x - f.x, dz = h.z - f.z, l = Math.hypot(dx, dz); if (l < R && l > 2) { const a = (f.K.heavy ? 9 : 24) * k * dt; f.vx += dx / l * a + dz / l * a * .6; f.vz += dz / l * a - dx / l * a * .6; } } }
  function charge(h, dt, lv, mag) {
    const held = input.held.impact, d = Math.exp(-dt * 9); h.vx = h.vx * d + input.x * mag * 2.2 * (1 - d); h.vz = h.vz * d + input.y * mag * 2.2 * (1 - d); if (mag > .2) { const w = Math.atan2(input.x, input.y) - h.yaw; h.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * (1 - Math.exp(-dt * 8)); }
    if (lv < 5 || (!held && h.t < FULL)) { if (h.t > .1) goFlow(h); return; }
    const k = clamp((h.t - .2) / (FULL - .2), 0, 1); if (k > 0 && !h.gal) { h.gal = 1; h.gro = 0; H().ring(h.x, h.z, 4.5, 1, .5); fx.shock(h.x, 0, h.z, 4.5, RED, .45); play('hakiUp'); play('suck'); UI.dark(HOLD, '#240705', .5); }
    if (k > 0) {
      // gravity: enemies, loose stones and light all go to the fist
      pull(h, k, dt); if (Math.random() < dt * (12 + 30 * k)) { const a = rnd(0, TAU), r = rnd(2.4, 4.6); fist(h); fx.spark(h.x + Math.sin(a) * r, rnd(.2, 3), h.z + Math.cos(a) * r, -Math.sin(a) * r * 3.2, rnd(-.5, 1.5), -Math.cos(a) * r * 3.2, ['#c01828', '#8a0f1c', '#ff4a2b'][Math.floor(rnd(0, 3))], .07, .3, 7, 0); }
      if (Math.random() < dt * (low ? 7 : 14)) { fist(h); const a = rnd(0, TAU), r = rnd(2.5, 4.5); H().pull(h.x + Math.sin(a) * r, .2, h.z + Math.cos(a) * r, V.x, V.y, V.z, 3, .34, .55 + .4 * k); }
      if (h.gro < 3 && k > (h.gro + 1) * .3) { h.gro++; play('heavy'); fx.crater(h.x, h.z, 1.5 + h.gro * 1.2, RED, 2.6); fx.slabs(h.x, h.z, .9 + h.gro * .9, 5 + h.gro * 2, SOIL, 12, null, .8); fx.shock(h.x, 0, h.z, 2 + h.gro, RED, .3); }      // the ground gives way in three steps
      if (Math.random() < dt * 14) strike.bits(FLOAT, h.x + rnd(-2.6, 2.6), .1, h.z + rnd(-2.6, 2.6), 1, .4, .9); if (Math.random() < dt * 24 * k) { fist(h); const a = rnd(0, TAU); fx.bolt(V.x, V.y, V.z, h.x + Math.sin(a) * 2, .1, h.z + Math.cos(a) * 2, Math.random() < .5 ? '#1a0508' : '#c01828'); } G.shake = Math.max(G.shake, .16 * k);
    }
    if (k >= 1 && h.gal < 2) { h.gal = 2; play('ult'); fist(h); for (let i = 0; i < 5; i++) fx.bolt(V.x + rnd(-3, 3), 9, V.z - rnd(0, 2), V.x, V.y, V.z, i % 2 ? RED : INKY, 1.8); H().burst(V.x, V.y, V.z, 16, 8, .7); fx.star(V.x, V.y, V.z, .8, '#ffffff'); fx.ring(h.x, .15, h.z, 5, '#8a0f1c', .4); fx.ring(h.x, .2, h.z, 3.4, '#ff4a2b', .35); fx.num(h.x, 2.8, h.z, 'NOW!', 'crit'); }
    if (k >= 1 && (!held || h.t > HOLD)) windUp(h);
  }
  // the fist goes up, is dragged far back, and all the Will around rushes into it
  function windUp(h) {
    h.imp = 3; h.t = 0; h.step = 0; h.vx = h.vz = 0; h.inv = Math.max(h.inv, WIND + 1.4); h.impact = h.impactMax = G.trial ? 1.5 : REST.galaxy; aim(9); strike.will(h, 'wind'); play('hakiUp'); play('suck'); UI.dark(WIND + 1.2, '#240705', .62); fist(h); fx.shatter(V.x, V.y + .3, V.z - .5, 2.6, AIR, WIND + .2, 0, 0); H().ring(h.x, h.z, 6, 1.6, .5); fx.star(V.x, V.y, V.z, .7, '#ff4a2b'); fx.ring(h.x, .15, h.z, 4.5, '#c01828', .35);
  }
  function wind(h, dt) {
    h.vx = h.vz = 0; h.inv = Math.max(h.inv, .3); pull(h, .4, dt); for (const f of G.foes) if (f.alive && !f.K.boss && f.state !== 'jump' && f.state !== 'leap') { const dx = f.x - h.x, dz = f.z - h.z, l = Math.hypot(dx, dz) || 1, R = dz > 0 ? 3.6 : 2.6; if (l < R) { const a = (R - l) * 60 * dt; f.vx += (dx / l + (dz > 0 ? Math.sign(dx || 1) * .9 : 0)) * a; f.vz += dz / l * a; } }      // they are swept round him, so he can be seen
    fist(h); const x = V.x, y = V.y, z = V.z; G.shake = Math.max(G.shake, .1 + .35 * h.t / WIND);
    if (Math.random() < dt * (low ? 40 : 95)) { const a = rnd(0, TAU), r = rnd(2.5, 5), u = rnd(-.6, 2.4); fx.spark(x + Math.sin(a) * r, y + u, z + Math.cos(a) * r, -Math.sin(a) * r * 5, -u * 5, -Math.cos(a) * r * 5, ['#1a0508', '#8a0f1c', '#ff4a2b'][Math.floor(rnd(0, 3))], .1, .2, 0, 0); }
    if (h.t > .3 && h.step < 1) { h.step = 1; play('heavy'); fx.dust(h.x, h.z, 9, 6); fx.ring(h.x, .12, h.z, 3.6, '#8a0f1c', .3); strike.bits(FLOAT, h.x, .1, h.z, 8, 3, 1.6); }
    if (dt && Math.random() < dt * (low ? 14 : 30)) { const a = rnd(0, TAU); H().pull(x + Math.sin(a) * 4, rnd(.2, 3.5), z + Math.cos(a) * 3, x, y, z, 3, .22, .9); }
    if (h.t > .54 && h.step < 2) { h.step = 2; play('zap'); fx.shock(x, y - .6, z, 1.8, RED, .25); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; fx.bolt(x, y, z, h.x + Math.sin(a) * 2.6, .1, h.z + Math.cos(a) * 2.6, ['#1a0508', '#c01828', '#c01828'][i % 3]); } fx.star(x, y, z, .7, '#fff2b0'); }
    if (h.t >= WIND) leap(h);
  }
  function leap(h) {
    h.imp = 2; h.t = 0; h.done = false; h.inv = Math.max(h.inv, 1.4); h.impact = h.impactMax = G.trial ? 1.5 : REST.galaxy; aim(9); const go = clamp(h.gap ?? 2, .6, 6.5); [h.tx, h.tz] = inside(h.x + h.dirX * go, h.z + h.dirZ * go); h.sx = h.x; h.sz = h.z; h.vx = h.vz = 0; strike.will(h, 'galaxy'); play('dash'); play('roar'); UI.dark(1.5, '#240705', .6); G.slow = Math.max(G.slow, .25); fx.dust(h.x, h.z, 12, 7); fx.ring(h.x, .12, h.z, 3.4, '#ffffff', .3);
  }
  function slam(h) {
    const x = h.x + Math.sin(h.yaw) * .9, z = h.z + Math.cos(h.yaw) * .9; h.done = true; h.y = 0; G.shake = 1.25; G.stop = Math.max(G.stop, .2); play('boom'); play('heavy'); play('ult'); later(.12, () => play('boom'));
    wave = { x, z, r: .4, seen: new Set() }; hole = 3.4; night = 1.5; crater.position.set(x, 0, z); crater.rotation.y = rnd(0, TAU); for (const s of slabs) { s.k = 0; s.v = rnd(9, 14); } floor.position.set(x, .09, z); stars.position.set(x, 0, z);
    fx.shatter(x, 1.9, z + .5, 5, AIR, .9); fx.shock(x, 0, z, 9, RED, .45); H().crash(x, z, 5.4); H().ring(x, z, 9, 2.4, .5); for (let i = 1; i < 4; i++) fx.slabs(x, z, 2.4 + i * 2.1, 7 + i * 3, SOIL, 22, null, 1.25);
    fx.star(x, .8, z, 2.8, '#ffffff'); for (let i = 0; i < 4; i++) fx.ring(x, .15 + i * .35, z, 9 - i * 1.6, ['#fff2b0', '#1a0508', '#c01828', '#1c0608'][i], .4 + i * .12); fx.dust(x, z, 18, 11); strike.bits(STONE, x, .4, z, 24, 10, 13); strike.bits(STAR, x, .8, z, 18, 12, 10); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; fx.bolt(x, .4, z, x + Math.sin(a) * 6, rnd(.2, 3), z + Math.cos(a) * 6, ['#1a0508', '#c01828', '#c01828'][i % 3]); } for (let i = 0; i < 16; i++) { const a = rnd(0, TAU), v = rnd(5, 12); fx.puff(x, .5, z, Math.sin(a) * v, rnd(2, 6), Math.cos(a) * v, ['#1a0508', '#8a0f1c', '#c01828'][i % 3], rnd(.5, 1), rnd(.35, .6)); }
    later(.36, () => release(x, z));
  }
  function release(x, z) { tell('galaxy', x, z);
    huge = { x, z, r: 1, seen: new Set() }; G.shake = 1.5; G.stop = Math.max(G.stop, .1); play('boom'); play('galaxy'); later(.15, () => play('boom')); night = Math.max(night, 1.4); UI.dark(.7, '#3a0a05', .35); look2(x, z);
    for (const [i, c] of ['#1a0508', '#1a0508', '#8a0f1c', '#ff4a2b'].entries()) fx.ring(x, .14 + i * .05, z, HUGE - i * 3, c, .85 + i * .08); for (let i = 0; i < (low ? 6 : 12); i++) { const a = i / (low ? 6 : 12) * TAU + rnd(-.2, .2), r = rnd(5, 11); fx.bolt(x, .5, z, x + Math.sin(a) * r, rnd(1.5, 7), z + Math.cos(a) * r, i % 3 ? '#1a0508' : '#1a0508'); } strike.bits(STONE, x, .4, z, low ? 10 : 22, 15, 12); strike.bits(STAR, x, 1, z, low ? 8 : 20, 17, 8); fx.dust(x, z, 20, 16);
  }
  // the huge wave: the sky breaks on three sides, black lightning falls round the hole, the island is folded up ring after ring
  function look2(x, z) {
    fx.shock(x, 0, z, 17, RED, .75); fx.shatter(x, 4.6, z - 1.5, 8, AIR, 1.25); for (const s of [-1, 1]) later(.1, () => fx.shatter(x + s * 8.5, 3.2, z - .5, 4.6, AIR, 1.1, -s * .5)); H().ring(x, z, 15, 3.4, .8); for (let i = 2; i < (low ? 5 : 7); i++) fx.slabs(x, z, i * 2.7, 6 + i * 2, SOIL, 34, null, 1.3); for (let i = 0; i < 8; i++) later(i * .05, () => { const a = i * 2.4, r = 3 + i; fx.bolt(x + Math.sin(a) * r + rnd(-1, 1), 13, z + Math.cos(a) * r, x + Math.sin(a) * r, .1, z + Math.cos(a) * r, i % 3 ? INKY : RED, 2.6); }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; H().whirl(x + Math.sin(a) * 5, z + Math.cos(a) * 5, 1, 6.5, .8); }
  }
  function moveHuge(dt) {
    const W = huge; if (!W) return; W.r += dt * (44 - W.r * 1.15); const k = clamp(W.r / HUGE, 0, 1), a = Math.min(1, (1 - k) * 2.6); giant.visible = dome.visible = k < 1; for (const o of [giant, dome]) o.position.set(W.x, 0, W.z); giant.scale.set(W.r, 1.5 + 5.5 * Math.sin(Math.PI * Math.min(1, .15 + k * .85)), W.r); giant.material.uniforms.t.value += dt * 1.3; giant.material.uniforms.a.value = a; dome.scale.set(W.r * .97, W.r * .62, W.r * .97); dome.material.opacity = .32 * a;
    G.shake = Math.max(G.shake, .7 * (1 - k)); if (dt) for (let i = 0; i < (low ? 2 : 5); i++) { const w = rnd(0, TAU); H().flame(W.x + Math.sin(w) * W.r, .3, W.z + Math.cos(w) * W.r, Math.sin(w) * 9, rnd(2, 7), Math.cos(w) * 9, rnd(1, 1.9), rnd(.35, .6)); }
    if (!W.ghost) for (const f of [...G.foes]) { const dx = f.x - W.x, dz = f.z - W.z, d = Math.hypot(dx, dz) || 1; if (!f.alive || f.state === 'jump' || W.seen.has(f) || d - f.r > W.r) continue; W.seen.add(f); const near = 1 - clamp(d / HUGE, 0, 1); if (hitWith({ ...THROWN, up: 6 + 5 * near }, f, (18 + 22 * near) * dmg(), { dx: dx / d, dz: dz / d, knock: 15 + 8 * near, color: '#c01828' })) play('flowIn'); play('hit'); }
    for (const s of G.shots) if (s.foe && Math.hypot(s.x - W.x, s.z - W.z) < W.r) s.life = 0; if (k >= 1) { huge = null; giant.visible = dome.visible = false; }
  }
  function moveWave(dt) {
    const W = wave; if (!W) return; W.r += dt * (30 - W.r * 2.1); const k = clamp(W.r / WAVE, 0, 1); wall.visible = k < 1; wall.position.set(W.x, 0, W.z); wall.scale.set(W.r, 2.6 * (1 - k) + .1, W.r); wall.material.opacity = .75 * (1 - k); if (!low && Math.random() < dt * 60) { const a = rnd(0, TAU); fx.puff(W.x + Math.sin(a) * W.r, .2, W.z + Math.cos(a) * W.r, Math.sin(a) * 4, rnd(1, 3), Math.cos(a) * 4, '#fff3dc', .4, .4); }
    for (const f of [...G.foes]) { const dx = f.x - W.x, dz = f.z - W.z, d = Math.hypot(dx, dz) || 1; if (!f.alive || f.state === 'jump' || W.seen.has(f) || d - f.r > W.r) continue; W.seen.add(f); const near = 1 - clamp((d - f.r) / WAVE, 0, 1); f.frozen = 0; if (f.coat > 0) { f.coat = 0; crack(f); }
      if (hitWith({ ...THROWN, up: 5 + 6 * near }, f, (50 + 95 * near) * dmg(), { dx: dx / d, dz: dz / d, knock: 10 + 14 * near, color: '#8a0f1c' })) { play('flowIn'); play('hit'); if (f.alive && f.K.boss && f.state !== 'leap') { f.state = 'hurt'; f.t = -.7; f.y = 0; f.ch.pose = 'hurt'; } } }
    for (const p of G.props) if (Math.hypot(p.x - W.x, p.z - W.z) < W.r) smash(p); for (const s of G.shots) if (s.foe && Math.hypot(s.x - W.x, s.z - W.z) < W.r) s.life = 0; if (k >= 1) { wave = null; wall.visible = false; if (G.trial?.k === 'iron') G.trial.struck = true; }
  }

  return {
    // only the look of it, when a friend does it
    ghost(k, x, z, sx, sz) { if (k !== 'flow') look2(x, z); if (k === 'flow') flow = { x, z, sx, sz, u: 0, seen: new Set(), n: 0, ghost: true }; else { huge = { x, z, r: 1, seen: new Set(), ghost: true }; hole = 3.4; night = 1.5; crater.position.set(x, 0, z); for (const s of slabs) { s.k = 0; s.v = rnd(9, 14); } floor.position.set(x, .09, z); stars.position.set(x, 0, z); G.shake = 1.2; UI.dark(.7, '#3a0a05', .35); } },
    ready: (h, lv) => lv > 3 && G.mode === 'play' && !(h.impact > 0),
    start(h) { h.state = 'impact'; h.imp = 0; h.t = 0; h.gal = h.gro = 0; h.done = false; sword(false); H().burst(h.x, .8, h.z, 7, 4, .5); aim(7); strike.will(h, 'charge'); },
    run(h, dt, lv, mag) {
      if (!h.imp) return charge(h, dt, lv, mag);
      if (h.imp === 1) { const d = Math.exp(-dt * 10); h.vx *= d; h.vz *= d; if (!h.done && h.t > .15) { h.done = true; palm(h); } if (h.t > .6) h.state = 'free'; return; }
      if (h.imp === 3) return wind(h, dt);
      const t = clamp(h.t / LEAP, 0, 1); h.vx = h.vz = 0; h.inv = Math.max(h.inv, .3); if (t < 1) { const e = t * t * (3 - 2 * t); h.x = h.sx + (h.tx - h.sx) * e; h.z = h.sz + (h.tz - h.sz) * e; h.y = 3.6 * Math.sin(Math.PI * t ** .72); } else if (!h.done) slam(h); if (h.t > LEAP + STAND) h.state = 'free';
    },
    tick(dt) {                                               // everything that is only to be seen, and what flies on by itself
      const h = G.hero, on = h && h.state === 'impact' && h.gal && (h.imp === 0 || h.imp === 3 || (h.imp === 2 && !h.done)), k = on ? h.imp ? 1 : clamp((h.t - .2) / (FULL - .2), 0, 1) : 0; moveFlow(dt); moveWave(dt); moveHuge(dt); if (h && h.state !== 'impact' && h.gal) { h.gal = 0; sword(true); if (!h.impact) UI.dark(.1, '#0c0626', 0); } else if (h && h.state !== 'impact' && h.imp !== undefined) { h.imp = undefined; sword(true); }
      const fl = !!h && h.state === 'impact' && h.imp === 1, show = !!h && h.state === 'impact' && (h.gal > 0 || fl), want = !show ? 0 : fl ? h.t < .45 ? .72 : .1 : h.imp === 2 ? h.done ? .95 : 1.25 : h.imp === 3 ? 1.1 : .35 + .5 * k; size = show ? size + (want - size) * (1 - Math.exp(-dt * 12)) : 0; orb.visible = show && size > .05;
      if (orb.visible) { h.ch.root.updateMatrixWorld(true); fist(h); h.ch.bones.foreR.getWorldQuaternion(QA); ARM.set(0, -1, 0).applyQuaternion(QA); orb.position.copy(V).addScaledVector(ARM, .22 + .2 * size); if (orb.position.y < .4 * size) orb.position.y = .4 * size; orb.quaternion.setFromUnitVectors(FWD, ARM); orb.scale.setScalar(size * (1 + (h.imp === 2 ? 0 : .04 * Math.sin(G.time * 30)))); }
      back.visible = flowUp.visible = tail.visible = !!on && k > 0; if (h?.imp === 2) flowUp.visible = false; if (back.visible) { h.ch.root.updateMatrixWorld(true); fist(h); const s = (1 + .06 * Math.sin(G.time * 26)) * (h.imp === 3 ? 1 + .3 * Math.min(1, h.t / WIND) : h.imp ? 1.3 : 1); V.copy(orb.position); back.position.set(V.x, V.y + .1, V.z - .55); back.rotation.set(-.35, 0, 0); back.scale.setScalar((.4 + 1.9 * k * k) * s); back.material.uniforms.t.value += dt * (1 + 1.6 * k); back.material.uniforms.a.value = .4 + .6 * k;
        // the flow: while it fills, the tail burns upwards; in the jump it is drawn out behind the fist
        const U = flowUp.material.uniforms, T = tail.material.uniforms; U.t.value += dt * (.7 + .8 * k); T.t.value += dt * 1.6; U.a.value = .35 + .55 * k; U.gap.value += ((h.imp === 3 ? .5 : .56) - U.gap.value) * Math.min(1, dt * 12); if (dt > 0) { DIR.subVectors(AT, V); const l = DIR.length(); if (h.imp === 2 && l > .01 && l < 2) DIR.divideScalar(l); else DIR.set(-Math.sin(h.yaw) * .3, 1, -.75).normalize(); AT.copy(V); tail.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(UP, DIR), h.imp ? 1 - Math.exp(-dt * 22) : 1 - Math.exp(-dt * 9)); }
        flowUp.position.set(V.x, .05, V.z); flowUp.scale.set((1 + 1.5 * k) * s, Math.max(.3, V.y), (1 + 1.5 * k) * s); tail.position.copy(V); tail.scale.set((.12 + .2 * k) * s, (.4 + .9 * k) * (h.imp === 2 ? 2.4 : 1), (.12 + .2 * k) * s); }
      // drawn once, too small to see, when the first fight starts: so the first punch does not stutter
      if (warm && G.mode === 'play' && h?.state !== 'impact') { warm--; for (const o of [back, floor, orb, flowUp, tail, giant, dome, wall, jet, crater, stars, ...rings]) { o.visible = warm > 0; if (warm) o.scale.setScalar(.0001); else if (o === crater || o === stars) o.scale.setScalar(1); } }
      if (night > 0) { night -= dt; const q = 1 - night / 1.5; floor.visible = stars.visible = night > 0; floor.scale.setScalar(7.6 * (1 - (1 - Math.min(1, q * 2.4)) ** 3) + .01); floor.material.uniforms.t.value += dt * 2.2; floor.material.uniforms.a.value = clamp(night * 1.7, 0, 1); for (let i = 0; i < N; i++) { const u = clamp(q * 1.5 - i / N * .5, 0, 1), a = i * 2.4 + u * 5, r = (1 + i % 9 * .55) * (.25 + u * .9); spos[i * 3] = Math.sin(a) * r; spos[i * 3 + 1] = u * (2 + i % 7 * .9); spos[i * 3 + 2] = Math.cos(a) * r; } sg.attributes.position.needsUpdate = true; stars.material.opacity = clamp(night * 2, 0, 1); }
      if (hole > 0) { hole -= dt; crater.visible = hole > 0; const a = clamp(hole / .8, 0, 1), grow = Math.min(1, (3.4 - hole) * 9 + .15); for (const l of lines) { l.scale.set(grow, 1, grow); } lines[0].material.opacity = .85 * a; lines[1].material.opacity = a; lines[2].material.opacity = a * (.6 + .4 * Math.sin(G.time * 11)); for (const s of slabs) { const n = Math.max(1, Math.ceil(dt / .017)), q = dt / n; for (let i = 0; i < n; i++) { s.v += (-190 * (s.k - 1) - 13 * s.v) * q; s.k += s.v * q; } s.position.y = -.35 + .5 * s.k * a; s.rotation.x = -.55 * s.k * a; s.visible = a > .02; } }
    },
    clear() { flow = wave = huge = null; size = 0; hole = night = 0; for (const o of [back, floor, orb, flowUp, tail, giant, dome, wall, jet, crater, stars, ...rings]) o.visible = false; const h = G.hero; if (h) { h.gal = 0; h.imp = undefined; if (h.state === 'impact') h.state = 'free'; } },
  };
}
