// The Scalpel, Magnet and Life Fruit (all their powers), and the powers of the Phoenix Fruit that need the bird itself (js/bird.js).
// Called at the end of makePowers; K = the tools of the fight, Q = the small helpers of powers.js. h = the hero, m = how strong the hero is right now.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';

export const domeGeo = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const domeLines = new THREE.EdgesGeometry(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), 1);

export function makeNew(K, Q) {
  const { G, play, rnd, hitFoe, area, line, show, field, later, burn, freeze, heal, nearest, ray, pillar, breakProp, UI } = K, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
  const { hold, foes, target, any, finish, grow, shot, cres, smoke, boom, wings, shake } = Q, fx = () => K.fx, wrap = a => Math.atan2(sin(a), cos(a));
  const strongest = (h, r = 14) => foes(h, r).sort((a, b) => (b.K.boss ? 9 : b.K.heavy ? 5 : 0) - (a.K.boss ? 9 : a.K.heavy ? 5 : 0))[0], face = (h, f) => h.yaw = Math.atan2(f.x - h.x, f.z - h.z);

  // ---------------------------------------------------------------- the phoenix: the hero flies through them as the bird
  // ground that goes on burning for some seconds
  const scorch = (x, z, r, sec, dmg) => { K.fire.ground(x, z, r, sec); for (let t = .35; t < sec; t += .45) later(t, () => { for (const f of [...G.foes]) if (f.alive && f.state !== 'jump' && !(f.y > 1) && Math.hypot(f.x - x, f.z - z) < r + f.r * .6) { hitFoe(f, dmg, { plain: true }); if (f.alive) burn(f, dmg); } }); };
  // one flight from here to x1, z1; everybody on the way is hit once
  function flight(h, x1, z1, sec, r, dmg, o = {}) {
    const x0 = h.x, z0 = h.z, a = Math.atan2(x1 - x0, z1 - z0), seen = new Set(); let way = 2, lx = x0, lz = z0; h.yaw = a; h.inv = Math.max(h.inv, sec + .2); play('dash'); K.fire.burst(x0, .8, z0, 14, 7, .8);
    show(new THREE.Group(), sec, (e, t, dt) => {
      if (!dt || h.hp <= 0) return; const k = ease(t); h.x = x0 + (x1 - x0) * k; h.z = z0 + (z1 - z0) * k; h.vx = h.vz = 0; h.yaw = a; for (let i = 0; i < 3; i++) K.fire.flame(h.x + rnd(-.9, .9), rnd(.3, 2), h.z + rnd(-.9, .9), sin(a) * 5, rnd(.5, 2.5), cos(a) * 5, rnd(.7, 1.3), rnd(.35, .6)); if ((way += Math.hypot(h.x - lx, h.z - lz)) > 2.4) { way = 0; scorch(h.x, h.z, 1.5, 1.5, dmg * .07); } lx = h.x; lz = h.z;
      for (const f of [...G.foes]) if (f.alive && f.state !== 'jump' && !seen.has(f) && Math.hypot(f.x - h.x, f.z - h.z) < r + f.r) { seen.add(f); if (hitFoe(f, dmg, { dx: sin(a + .6), dz: cos(a + .6), knock: o.knock ?? 8, color: '#3f9cff' })) { play('hit'); fx().star(f.x, 1, f.z, 1.3, '#7fe0ff'); G.stop = Math.max(G.stop, .03); heal(o.heals || 3); if (f.alive) burn(f, dmg * .2); } }
      for (const p of G.props) if (!p.dead && Math.hypot(p.x - h.x, p.z - h.z) < r) breakProp(p);
    });
  }
  const PHX = {
    ult: { time: 2.8, zoom: 1.4, up: 1.6, go(h, m) {       // four flights through the crowd, then the bird rises and burns like a blue sun
      play('special'); const c = target(h, 4); let a = h.yaw; for (let i = 0; i < 4; i++) later(.02 + i * .43, () => { const f = any(h), q = f.none ? c : f; a = i ? a + 2.45 : h.yaw; const x1 = q.x + sin(a) * 6.5, z1 = q.z + cos(a) * 5; flight(h, x1, z1, .38, 2.9, 46 * m, { knock: 3 }); heal(h.maxHp * .1); shake(.4); });
      later(1.78, () => { flight(h, c.x, c.z, .3, 2, 10 * m); }); later(1.72, () => { K.fire.sun(c.x, c.z, 2.3, .74); play('roar'); K.bird?.open(1.4); }); later(2.45, () => { UI.white(.12); K.fire.crash(c.x, c.z, 7.5); K.fire.ring(c.x, c.z, 10, 3, .7); for (let i = 0; i < 5; i++) later(.08 + i * .05, () => { const b = i / 5 * TAU; K.fire.whirl(c.x + sin(b) * 5, c.z + cos(b) * 5, .9, 5, .7); }); scorch(c.x, c.z, 4.5, 2, 5 * m); heal(h.maxHp * .25); finish(h, 9.5, 88 * m, '#3f9cff', f => { burn(f, 12 * m); if (!f.K.heavy) f.pop = .5; }, c.x, c.z); }); } },
    woke: [
      (h, m) => {                                          // Great Blue Bird: it is you
        play('special'); play('ult'); K.bird?.open(1); const n = nearest(h.x, h.z, 14), a = n ? Math.atan2(n.x - h.x, n.z - h.z) : h.yaw, x = h.x, z = h.z; flight(h, x + sin(a) * 11, z + cos(a) * 11, .5, 3, 38 * m, { heals: 5 });
        for (const i of [2.5, 6, 9.5]) later(.1 + i * .045, () => K.fire.whirl(x + sin(a) * i, z + cos(a) * i, .9, 4.4, .7)); later(.56, () => { const f = any(h), b = f.none ? a + Math.PI : Math.atan2(f.x - h.x, f.z - h.z), d = f.none ? 9 : Math.hypot(f.x - h.x, f.z - h.z) + 4.5; flight(h, h.x + sin(b) * d, h.z + cos(b) * d, .46, 3, 38 * m, { heals: 5 }); });
      },
      null,
    ],
  };

  // ---------------------------------------------------------------- the Scalpel Fruit: a blue dome in which you may cut and move everything
  function dome(x, z, r, sec, who) {
    const g = new THREE.Group(), a = new THREE.MeshBasicMaterial({ color: '#38c8ff', transparent: true, opacity: .15, side: THREE.DoubleSide, depthWrite: false }), b = new THREE.LineBasicMaterial({ color: '#c9f8ff', transparent: true, opacity: .5 }); g.add(new THREE.Mesh(domeGeo, a), new THREE.LineSegments(domeLines, b)); play('zap');
    show(g, sec, (o, t) => { const T = t * sec, k = 1 - Math.exp(-T * 13), out = clamp((sec - T) * 5), s = r * k * (1 + .03 * sin(T * 22) * Math.exp(-T * 4)) + .01; g.position.set(who ? who.x : x, .04, who ? who.z : z); g.scale.set(s, s * .72, s); g.rotation.y = T * .35; a.opacity = .15 * out + (T < .12 ? .25 : 0); b.opacity = .5 * out; }, () => { a.dispose(); b.dispose(); }); fx().disc(x, z, r, Math.min(sec, 1.2), '#38c8ff'); fx().ring(x, .15, z, r, '#c9f8ff', .4);
  }
  const cut = (f, i = 0, big = 1) => { fx().arc(f.x, 1 * f.K.scale, f.z, rnd(0, TAU), 2.2 * f.K.scale * big, i % 2 ? '#ffffff' : '#38d6d0', { tilt: rnd(-.8, .8), flip: i % 2 > 0, life: .24 }); fx().spark(f.x, 1, f.z, rnd(-6, 6), rnd(1, 4), rnd(-6, 6), '#c9f8ff', .08, .4, 6, 6); };
  // ---------------------------------------------------------------- the Magnet Fruit: scrap flies to you and becomes a weapon
  const gather = (h, n = 9, r = 5, sec = .3, y = 1.8, side = 0) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), R = rnd(.6, 1) * r, x = h.x + sin(a) * R, z = h.z + cos(a) * R, sp = rnd(-14, 14); show(i % 3 ? 'scrapbit' : 'scrapgear', sec * rnd(.7, 1), (o, t) => { const k = t * t, X = h.x + cos(h.yaw) * side, Z = h.z - sin(h.yaw) * side; o.position.set(x + (X - x) * k, .2 + sin(Math.min(1, t * 1.3) * Math.PI / 2) * y, z + (Z - z) * k); o.rotation.set(t * sp, t * sp * .7, 0); o.scale.setScalar(rnd(.95, 1.05) * (1.3 - k * .7)); }); } };
  const sparks = (x, y, z, n = 3, r = 2) => { for (let i = 0; i < n; i++) fx().bolt(x, y, z, x + rnd(-r, r), Math.max(.2, y + rnd(-r, r)), z + rnd(-r, r), i % 2 ? '#e2b8ff' : '#b06ae0'); };
  // a giant arm of scrap that comes down on a place
  const drop = (h, c, size, sec, side) => { fx().disc(c.x, c.z, size * .95, sec, '#b06ae0'); const a = Math.atan2(c.x - h.x, c.z - h.z); show('scraparm', sec + .4, (o, t) => { const T = t * (sec + .4), k = clamp(T / sec), q = k < .55 ? -.12 * sin(k / .55 * Math.PI) : ((k - .55) / .45) ** 2, out = clamp((sec + .4 - T) * 6); o.position.set(h.x + cos(a) * side * 3 + (c.x - h.x - cos(a) * side * 3) * Math.max(0, q), 6.5 - Math.max(0, q) * (6.5 - size * .42), h.z - sin(a) * side * 3 + (c.z - h.z + sin(a) * side * 3) * Math.max(0, q)); o.rotation.set(.35 + Math.max(0, q) * 1.0, a, side * .2 * (1 - k), 'YXZ'); o.scale.setScalar(size * clamp(T * 8) * out + .01); }); };

  const MOVES = {
    scalpel(h, m) { const l = foes(h, 7.5); dome(h.x, h.z, 7.2, .85); shake(.3); l.forEach((f, i) => { hold(f, .5); if (!f.K.heavy) f.pop = .4; later(.12 + i * .02, () => { play('swing'); cut(f, 0, 1.2); cut(f, 1, 1.2); hitFoe(f, 40 * m, { knock: 3, color: '#38d6d0' }); }); }); if (l.length) later(.14, () => { play('hit'); G.stop = Math.max(G.stop, .07); }); for (const p of G.props) if (Math.hypot(p.x - h.x, p.z - h.z) < 6) breakProp(p); },
    magnet(h, m) { play('special'); gather(h, 11, 5.5, .26, 1.6, .7); sparks(h.x, 1.6, h.z, 4); const a = h.yaw, X = h.x, Z = h.z;
      show('scraparm', .92, (o, t) => { const T = t * .92, k = clamp((T - .26) / .13), back = T < .26 ? -.9 * ease(T / .26) : 0, e = back + (k > 0 ? (1 - (1 - k) ** 2) * 7.4 : 0) - clamp((T - .62) / .3) * 3, s = .4 * (1 - k); o.position.set(X + sin(a) * e + cos(a) * s, 1.45, Z + cos(a) * e - sin(a) * s); o.rotation.set(0, a, k * 1.2, 'YXZ'); o.scale.setScalar(2.05 * clamp(T * 7) * clamp((.92 - T) * 8) + .01); });
      later(.33, () => { play('boom'); play('heavy'); shake(.7); for (let i = 1; i < 4; i++) fx().ring(X + sin(a) * i * 2.5, 1.1, Z + cos(a) * i * 2.5, 2.2, i % 2 ? '#b06ae0' : '#ffffff', .3); fx().dust(X + sin(a) * 7, Z + cos(a) * 7, 10, 7); const y = h.yaw; h.yaw = a; line({ x: X, z: Z, yaw: a }, 9.6, 1.9, 43 * m, { knock: 15, color: '#b06ae0' }); h.yaw = y; }); },
    life(h, m) { play('special'); const g = new THREE.Group(), o = makeStatic('livesun', { shadow: false }); o.scale.setScalar(1.25); g.add(o); shot(h, h.yaw, g, { v: 12, r: 1.1, dmg: 13 * m, life: 1.7, home: true, pierce: false, blast: 37 * m, trail: true, fire: 3, color: '#ff8a1f' }); fx().ring(h.x, 1.1, h.z, 2.4, '#ffc531', .3); smoke(h.x, h.z, ['#ff8a1f', '#ffc531', '#ff6fa5'], 6); },
  };
  const MOVES2 = {
    scalpel(h, m) {                                        // Trade Places: you and the farthest enemy change places, and both places are cut
      dome(h.x, h.z, 10, .7); const l = foes(h, 12), f = l.at(-1); if (!f) return; const x = h.x, z = h.z, a = Math.atan2(f.x - x, f.z - z); play('dash'); h.inv = Math.max(h.inv, .7);
      later(.1, () => { if (!f.alive) return; const fx1 = f.x, fz1 = f.z; for (const [X, Z] of [[x, z], [fx1, fz1]]) { fx().ring(X, .9, Z, 2.4, '#c9f8ff', .25); smoke(X, Z, ['#38d6d0', '#ffffff'], 6, 3, .6); } h.x = fx1; h.z = fz1; f.x = x + sin(a) * .8; f.z = z + cos(a) * .8; h.yaw = a + Math.PI; hold(f, 1.1); });
      later(.24, () => { play('swing'); play('hit'); G.stop = Math.max(G.stop, .07); for (const o of foes({ x, z }, 3.6)) { cut(o, 0, 1.4); cut(o, 1, 1.4); hitFoe(o, 40 * m, { knock: 7, color: '#38d6d0' }); } for (const o of foes(h, 3.4)) { cut(o, 1, 1.3); hitFoe(o, 34 * m, { knock: 9, color: '#38d6d0' }); } fx().ring(x, .15, z, 4, '#38d6d0', .35); fx().ring(h.x, .15, h.z, 4, '#38d6d0', .35); });
    },
    magnet(h, m) {                                         // Push and Pull
      const x = h.x + h.dirX * 3, z = h.z + h.dirZ * 3; field(x, z, 7.5, 1.05, 7 * m, '#b06ae0', f => { play('roar'); sparks(f.x, 1.4, f.z, 8, 5); for (let i = 0; i < 3; i++) fx().ring(f.x, .15 + i * .6, f.z, 6.5 - i, i % 2 ? '#ffffff' : '#b06ae0', .35 + i * .07); finish(h, 5.6, 38 * m, '#b06ae0', o => { if (!o.K.heavy) o.pop = .55; }, f.x, f.z); });
      for (let i = 0; i < 10; i++) show(i % 3 ? 'scrapbit' : 'scrapgear', 1.35, (o, t) => { const T = t * 1.35, a = i / 10 * TAU + T * 7, r = T < 1.05 ? 6 - T * 4.6 : 1.2 + (T - 1.05) * 26; o.position.set(x + sin(a) * r, .7 + (i % 3) * .5, z + cos(a) * r); o.rotation.set(T * 9, T * 7, 0); o.scale.setScalar(1.25 * clamp(T * 6)); });
    },
    life(h, m) {                                           // Grumpy Cloud: rains lightning and follows them
      const c = target(h, 4); play('roar'); show('livecloud', 2.5, (o, t, dt) => { const n = nearest(c.x, c.z, 9); if (n && dt) { c.x += (n.x - c.x) * Math.min(1, dt * 2.2); c.z += (n.z - c.z) * Math.min(1, dt * 2.2); } const p = Math.max(0, sin(t * 2.5 * TAU / .3)); o.position.set(c.x, 4.1 + sin(t * 16) * .15 - p * .25, c.z - .3); o.scale.set((1.9 + p * .25) * clamp(t * 7, 0, 1) * clamp((1 - t) * 7), (1.9 - p * .25) * clamp(t * 7) * clamp((1 - t) * 7) + .01, 1.9 * clamp(t * 7) * clamp((1 - t) * 7) + .01); });
      for (let i = 0; i < 7; i++) later(.3 + i * .3, () => { play('zap'); shake(.25); for (let j = 0; j < 3; j++) fx().bolt(c.x + rnd(-.8, .8), 3.7, c.z, c.x + rnd(-2, 2), .2, c.z + rnd(-1.6, 1.6), j % 2 ? '#fff27a' : '#c9a8ff'); fx().ring(c.x, .15, c.z, 3, '#ffe14a', .3); area(c.x, c.z, 3, 10.5 * m, 1, f => hold(f, .35)); });
    },
  };

  const ULTS = {
    scalpel: { time: 2.5, zoom: 1.45, up: 1.2, go(h, m) {  // the whole island in one dome; everybody hangs in the air; one thrust goes through all of it
      dome(h.x, h.z, 12.5, 2.6); UI.dark(2.1, '#062a3a', .38); play('ult'); const l = foes(h, 13); for (const f of l) { hold(f, 1.9); if (!f.K.heavy) f.pop = .6; }
      for (let i = 0; i < 12; i++) later(.15 + i * .1, () => { play('swing'); for (const f of foes(h, 13, 7)) cut(f, i, 1.2); if (i % 2) for (const f of foes(h, 13)) hitFoe(f, 9 * m, { knock: 0, color: '#38d6d0' }); if (i % 4 === 0) for (let j = 0; j < 4; j++) { const f = any(h); show('boulder', .9, (o, t) => { o.position.set(f.x + rnd(-.02, .02) + (j - 1.5), .5 + sin(t * Math.PI) * 2.4, f.z - 1); o.rotation.set(t * 4, t * 3, 0); o.scale.setScalar(.35); }); } });
      later(1.55, () => { const c = target(h, 5), a = face(h, c); play('dash'); for (let i = 0; i < 5; i++) later(i * .05, () => fx().ring(h.x + sin(a) * (1 + i), 1.3, h.z + cos(a) * (1 + i), .5 + i * .4, '#ffffff', .25)); });
      later(1.85, () => { const a = h.yaw; ray(h.x + sin(a), h.z + cos(a), a, 24, .85, '#38d6d0', .5, 1.5); for (let i = 1; i < 8; i++) { fx().ring(h.x + sin(a) * i * 2.4, 1.3, h.z + cos(a) * i * 2.4, 1.2 + i * .25, i % 2 ? '#ffffff' : '#38d6d0', .4); sparks(h.x + sin(a) * i * 2.4, 1.3, h.z + cos(a) * i * 2.4, 1, 1.6); } line(h, 24, 2.6, 68 * m, { knock: 22, color: '#38d6d0' }); finish(h, 12, 58 * m, '#38d6d0', f => { if (f.coat > 0) K.crack(f); }); }); } },
    magnet: { time: 2.8, zoom: 1.45, up: .8, go(h, m) {    // two giant arms of scrap hammer the island, then the cannon
      play('roar'); gather(h, 22, 10, .5, 4); UI.dark(2.2, '#1d0f2c', .35); for (let i = 0; i < 5; i++) later(.12 + i * .29, () => { const f = any(h), c = { x: f.x, z: f.z }; h.yaw = Math.atan2(c.x - h.x, c.z - h.z); gather(h, 5, 7, .25, 5, i % 2 ? 3 : -3); drop(h, c, 4, .36, i % 2 ? 1 : -1); later(.36, () => { boom(c.x, c.z, 4.2, 28 * m, '#b06ae0'); sparks(c.x, 1, c.z, 4, 3); play('heavy'); foes(c, 4.4).forEach(o => { if (!o.K.heavy) o.pop = .5; }); }); });
      later(1.75, () => { const c = target(h, 5); face(h, c); cannon(h, 3.1, .95, () => { rail(h, 22, 2.8, 98 * m); finish(h, 8.5, 44 * m, '#b06ae0', null, c.x, c.z); }, .5); }); } },
    life: { time: 2.8, zoom: 1.5, size: 2.7, go(h, m) {    // you grow as big as the Duchess, with the sun in one hand and the storm in the other
      play('roar'); UI.dark(2.3, '#3a0f2c', .3); for (const s of [1, -1]) show(s > 0 ? 'livesun' : 'livecloud', 2.5, (o, t) => { const j = clamp((t - .72) / .16), a = h.yaw + s * 1.45 * (1 - j), r = 3.6 - j * 1.6, k = clamp(t * 6) * clamp((1 - t) * 9); o.position.set(h.x + sin(a) * r, 3.4 + sin(t * 14 + s) * .3 + j * 1.6, h.z + cos(a) * r); o.rotation.y = 0; o.scale.setScalar((s > 0 ? 2.2 : 1.9) * k * (1 + .12 * sin(t * 40)) + .01); });
      for (let i = 0; i < 6; i++) later(.15 + i * .26, () => { const f = any(h), x = f.x, z = f.z; h.yaw = Math.atan2(x - h.x, z - h.z); if (i % 2) { play('zap'); for (let j = 0; j < 5; j++) fx().bolt(h.x - cos(h.yaw) * 3, 3.6, h.z + sin(h.yaw) * 3, x + rnd(-1.5, 1.5), .2, z + rnd(-1.5, 1.5), j % 2 ? '#fff27a' : '#c9a8ff'); area(x, z, 3.4, 27 * m, 3, o => hold(o, .5)); fx().ring(x, .15, z, 3.8, '#ffe14a', .35); shake(.5); } else { pillar(x, z, 1.3, '#ff8a1f', .45, 7); boom(x, z, 3.6, 29 * m, '#ff8a1f'); foes({ x, z }, 3.8).forEach(o => burn(o, 7 * m)); } });
      later(1.78, () => { h.ch.pose = 'sky'; h.ch.rate = 30; play('special'); }); later(2.3, () => { const c = target(h, 4); UI.white(.2); pillar(c.x, c.z, 2.8, '#ff6fa5', .5); sparks(c.x, 3, c.z, 8, 6); smoke(c.x, c.z, ['#ff8a1f', '#ffc531', '#ff6fa5', '#ffffff'], 24, 9, 1.4); finish(h, 10, 98 * m, '#ff6fa5', f => burn(f, 12 * m), c.x, c.z); }); } },
  };
  // the cannon of scrap comes together in front of the hero, then it fires
  function cannon(h, size, sec, fire, at) { const a = h.yaw, sx = h.titan ? -cos(a) * 1.45 : 0, sz = h.titan ? sin(a) * 1.45 : 0;      /* the robot holds it under its right arm */ gather(h, 12, 6, at * .8, 1.5); play('special'); show('scrapcannon', sec, (o, t) => { const T = t * sec, r = T > at ? .9 * Math.exp(-(T - at) * 9) : 0, k = clamp(T * 6) * clamp((sec - T) * 8), f = 1.1 + size * .75 - r; o.position.set(h.x + sin(a) * f + sx, h.y + 1.45 + size * .12, h.z + cos(a) * f + sz); o.rotation.set(-r * .12, a, T < at ? rnd(-.03, .03) * T * 6 : 0, 'YXZ'); o.scale.setScalar(size * .62 * k + .01); if (T < at && Math.random() < .6) sparks(o.position.x, o.position.y, o.position.z, 1, 1.3); }); later(at, () => { if (h.hp > 0) { h.yaw = a; fire(); } }); }
  function rail(h, len, wide, dmg) { const a = h.yaw, x = h.x + sin(a) * 2.6 - (h.titan ? cos(a) * .9 : 0), z = h.z + cos(a) * 2.6 + (h.titan ? sin(a) * .9 : 0); play('boom'); play('heavy'); play('zap'); shake(1); G.stop = Math.max(G.stop, .12); ray(x, z, a, len, wide * .62, '#c27af0', .42, 1.6); for (let i = 1; i < 7; i++) { const X = x + sin(a) * i * len / 7, Z = z + cos(a) * i * len / 7; fx().ring(X, 1.4, Z, 1.4 + i * .3, i % 2 ? '#ffffff' : '#b06ae0', .35); sparks(X, 1.4, Z, 2, 2.6); } line(h, len, wide, dmg, { knock: 26, color: '#b06ae0' }); h.vx -= sin(a) * 9; h.vz -= cos(a) * 9; }

  const AWAKE = {
    scalpel(h, m) {                                        // Stolen Hearts
      dome(h.x, h.z, 12, 1.3); const l = foes(h, 13, 7); if (l.length) UI.dark(1.1, '#062a3a', .35); l.forEach((f, i) => { hold(f, 1.5); const x = f.x, z = f.z; show('heartbox', 1.02, (o, t) => { const T = t * 1.02, k = ease(clamp((T - .1) / .5)), a = i / l.length * TAU + T * 4, X = h.x + sin(a) * 1.5, Z = h.z + cos(a) * 1.5, b = 1 + .16 * Math.max(0, sin(T * 22)); o.position.set(x + (X - x) * k, 1.1 + sin(k * Math.PI) * 1.6 + k * 1.1, z + (Z - z) * k); o.rotation.y = T * 3; o.scale.setScalar(b * clamp(T * 9) * (T > .92 ? clamp((1.02 - T) * 10) : 1) + .01); }); });
      later(1, () => { if (!l.length) return; play('boom'); play('heavy'); shake(.7); G.stop = Math.max(G.stop, .12); fx().ring(h.x, 2, h.z, 3, '#ff5a6a', .35); for (const f of l) if (f.alive) { fx().star(f.x, 1.2 * f.K.scale, f.z, 1.9, '#ff5a6a'); fx().burst(f.x, 1.1, f.z, '#ff5a6a', 14, 8); if (f.coat > 0) K.crack(f); hitFoe(f, 74 * m, { knock: 5, color: '#ff5a6a' }); } });
    },
    magnet(h, m) {                                         // Iron Storm
      play('roar'); play('special'); const g = new THREE.Group(), l = Array.from({ length: 14 }, (_, i) => { const o = makeStatic(i % 4 === 3 ? 'scrapgear' : 'scrapbit', { shadow: false }); g.add(o); return { o, a: i / 14 * TAU, r: 2.4 + (i % 4) * .9, y: .5 + (i % 5) * .5, v: 6.5 - (i % 4) * .9 }; });
      show(g, 4.2, (e, t) => { const T = t * 4.2, k = clamp(T * 3) * clamp((4.2 - T) * 4); g.position.set(h.x, 0, h.z); for (const p of l) { const a = p.a + T * p.v; p.o.position.set(sin(a) * p.r * k, p.y + sin(T * 5 + p.a) * .25, cos(a) * p.r * k); p.o.rotation.set(T * 8 + p.a, T * 6, 0); p.o.scale.setScalar(1.5 * k + .01); } });
      for (let i = 0; i < 13; i++) later(.2 + i * .3, () => { if (h.hp <= 0) return; play('swing'); sparks(h.x, 1.4, h.z, 2, 4.5); fx().ring(h.x, .9, h.z, 5.2, i % 2 ? '#b06ae0' : '#c9ced8', .28); area(h.x, h.z, 5.1, 11.5 * m, 3); for (const s of G.shots) if (s.foe && Math.hypot(s.x - h.x, s.z - h.z) < 5.5) s.life = 0; });
    },
    life(h, m) { play('ult'); fx().ring(h.x, .15, h.z, 8, '#ff6fa5', .6); for (let i = 0; i < 11; i++) { const g = new THREE.Group(), n = ['livetree', 'livesun', 'livecloud', 'livetree', 'barrel'][i % 5], o = makeStatic(n, { shadow: false }); o.scale.setScalar(n === 'livetree' ? .85 : .8); if (n === 'livetree' || n === 'barrel') o.position.y = -.9; g.add(o); shot(h, i / 11 * TAU, g, { v: 9, r: .95, dmg: 13 * m, life: 3.6, home: true, color: '#ff6fa5', knock: 7 }); } },      // Everything Lives
  };
  const WOKE = {
    scalpel: [
      (h, m) => { dome(h.x, h.z, 13, .9); UI.dark(.5, '#062a3a', .3); later(.24, () => { play('swing'); play('boom'); shake(.9); G.stop = Math.max(G.stop, .12); UI.white(.08); fx().arc(h.x, 1, h.z, h.yaw, 11, '#38d6d0', { life: .4 }); fx().arc(h.x, 1.05, h.z, h.yaw + Math.PI, 11, '#ffffff', { life: .4 }); for (let i = 0; i < 3; i++) fx().ring(h.x, 1, h.z, 13 - i * 3, i % 2 ? '#38d6d0' : '#ffffff', .35 + i * .06); for (const f of foes(h, 14)) { cut(f, 0, 1.6); if (f.coat > 0) K.crack(f); hitFoe(f, 64 * m, { knock: 6, color: '#38d6d0' }); if (f.alive && !f.K.heavy) f.pop = .6; } for (const p of G.props) if (Math.hypot(p.x - h.x, p.z - h.z) < 11) breakProp(p); }); },
      (h, m) => { const f = strongest(h); if (!f) return; dome(h.x, h.z, 10, .9); hold(f, 2.4); h.inv = Math.max(h.inv, 1); later(.14, () => { const a = face(h, f); h.x = f.x - sin(a) * (f.r + .8); h.z = f.z - cos(a) * (f.r + .8); play('dash'); fx().ring(h.x, .9, h.z, 2, '#c9f8ff', .25); });      // Cold Shock: both hands on the strongest one, the wave runs inside
        for (let i = 0; i < 5; i++) later(.3 + i * .09, () => { play('zap'); if (!f.alive) return; sparks(f.x, 1.1 * f.K.scale, f.z, 3, 1.6 * f.K.scale); f.lvx = (f.lvx || 0) + rnd(-7, 7); f.buzz = .3; hitFoe(f, 9 * m, { knock: 0, color: '#38d6d0' }); }); later(.8, () => { play('boom'); play('heavy'); shake(.8); G.stop = Math.max(G.stop, .14); const x = f.x, z = f.z; fx().ring(x, 1, z, 5, '#c9f8ff', .4); if (f.alive) { if (f.coat > 0) K.crack(f); hitFoe(f, 104 * m, { dx: sin(h.yaw), dz: cos(h.yaw), knock: 16, color: '#38d6d0' }); } area(x, z, 3.8, 24 * m, 8); }); },
    ],
    magnet: [
      (h, m) => { const n = nearest(h.x, h.z, 18); if (n) face(h, n); cannon(h, 2.5, .95, () => rail(h, 20, 2.3, 86 * m), .42); },
      (h, m) => { const l = foes(h, 13, 9), c = strongest(h, 13); if (!c) return; play('zap'); play('roar'); const x = c.x, z = c.z, at = l.map(f => [f, f.x, f.z]); for (const f of l) { fx().num(f.x, 2.3 * f.K.scale, f.z, f === c ? '+' : '-', 'skill'); fx().ring(f.x, .15, f.z, 1.8, f === c ? '#e8364a' : '#3f7cff', .5); hold(f, 1.3); }      // Living Magnets: everybody sticks to the strongest one
        show(new THREE.Group(), .42, (o, t, dt) => { if (!dt) return; const k = t * t; for (const [f, X, Z] of at) { if (!f.alive || f === c || f.K.boss) continue; const d = Math.hypot(X - x, Z - z) || 1, r = c.r + f.r * .7; f.x = X + (x + (X - x) / d * r - X) * k; f.z = Z + (z + (Z - z) / d * r - Z) * k; } if (Math.random() < .5) sparks(x, 1.2, z, 1, 3); });
        gather({ x, z, yaw: 0 }, 14, 8, .55, 1.4); later(.46, () => { boom(x, z, 4, 34 * m, '#b06ae0'); sparks(x, 1.4, z, 6, 3); }); later(1, () => { finish(h, 5.2, 46 * m, '#b06ae0', f => { if (!f.K.heavy) f.pop = .6; }, x, z); sparks(x, 1.4, z, 6, 5); }); },
    ],
    life: [
      (h, m) => { play('special'); play('roar'); for (let i = 0; i < 3; i++) later(i * .16, () => { const a = h.yaw; play('swing'); fx().arc(h.x, 1.1, h.z, a, 5.4, ['#ff8a1f', '#ffc531', '#ff6fa5'][i], { flip: i % 2 > 0, tilt: i % 2 ? -.4 : .4, life: .35 }); cres(h, a, ['#ff8a1f', '#ffc531', '#ff6fa5'][i], 2.3 + i * .5, (18 + i * 5) * m, { v: 18, life: .95, knock: 8, fire: 3 }); smoke(h.x + sin(a) * 2, h.z + cos(a) * 2, ['#ff8a1f', '#ffc531'], 5, 4); shake(.4); }); },
      (h, m) => { play('heal'); UI.dark(1.5, '#3a0f2c', .4); foes(h, 12, 9).forEach((f, i) => { hold(f, 1.7); fx().num(f.x, 2.3 * f.K.scale, f.z, i % 2 ? 'LIFE!' : 'SWEET!', 'skill'); later(.25 + i * .05, () => { if (!f.alive) return; const x = f.x, z = f.z; hitFoe(f, 50 * m, { knock: 0, color: '#ff6fa5' }); show('ghost', .8, (o, t) => { const k = ease(t); o.position.set(x + (h.x - x) * k, 1.2 + sin(t * Math.PI) * 1.5, z + (h.z - z) * k); o.rotation.y = Math.atan2(h.x - x, h.z - z); o.scale.setScalar(1.1 * clamp(t * 6) * clamp((1 - t) * 6) + .01); }, () => { heal(h.maxHp * .035); fx().star(h.x, 1.2, h.z, .8, '#ffb0d0'); }); }); }); },
    ],
  };
  const LAND = {
    scalpel: ['#38d6d0', (x, z) => { fx().ring(x, .14, z, 1.6, '#c9f8ff', .4); cut({ x, z, K: { scale: .7 } }); }], magnet: ['#8a5ab0', (x, z) => show('scrapgear', 1.4, (o, t) => { o.position.set(x, t * 2.4, z); o.rotation.set(t * 6, t * 4, 0); o.scale.setScalar(Math.min(1, t * 5, (1 - t) * 5) + .01); })], life: ['#ff6fa5', (x, z) => grow('livetree', x, z, .6, 1.7, rnd(-.5, .5))],
  };
  return { MOVES, MOVES2, ULTS, AWAKE, WOKE, LAND, PHX, scorch };
}
