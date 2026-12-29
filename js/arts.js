// The sword attacks on Z and X. Every family of blades has two of its own (names in js/blades.js, movements in js/clips.js):
//   cutlass  Z Boarding Rush   three cuts in a wild run          X Crossed Tides    two crossed waves fly out of the blade
//   katana   Z Silent Draw     one step through everybody,       X Nine Winds       a whirl that pulls enemies in and throws them up
//                              the cut opens a moment later
//   needle   Z Rain of Needles nine quick thrusts and a big one  X Sky Needle       one thrust, thin and long, through everything
//   heavy    Z Falling Moon    a leap that splits the ground     X Great Wheel      three big turns and a blow
// Only fruits with the style "sword" have them. The numbers of the fight stay in js/game.js.
import { ARTS, familyOf } from './blades.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), WHITE = '#ffffff';

export function makeArts(K) {
  const { G, fx, play, low, later, strike, input } = K, shake = v => { G.shake = Math.max(G.shake, v); }, stop = v => { G.stop = Math.max(G.stop, v); };
  const color = () => K.black() ? '#c01828' : K.cursed() ? '#ff3b5e' : K.color(), fire = () => K.black() || K.iron() > 1 ? K.fires('haki') : K.fire();
  // everybody around a point gets a cut of the blade
  function cut(x, z, r, dmg, knock, each) {
    const h = G.hero; let n = 0; for (const f of [...G.foes]) { const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz); if (d > r + f.r) continue; const ax = f.x - h.x, az = f.z - h.z, l = Math.hypot(ax, az) || 1; if (K.hitFoe(f, dmg, { dx: ax / l, dz: az / l, knock, melee: true, color: color() })) { n++; if (f.alive && each) each(f); } }
    for (const p of G.props) if (!p.dead && Math.hypot(p.x - x, p.z - z) < r) K.breakProp(p); for (const s of G.shots) if (s.foe && Math.hypot(s.x - x, s.z - z) < r) K.bounce(s, h.dirX, h.dirZ);
    if (n) { play(knock > 9 ? 'cutL' : 'cut'); if (K.iron() && knock > 9) play(K.iron() > 2 ? 'iron2' : 'iron1'); stop(knock > 9 ? .08 : .035); } return n;
  }
  const line = (len, wide, dmg, knock, each) => { const n = K.line(G.hero, len, wide, dmg, { knock, melee: true, color: color() }, each); if (n) play('cutL'); return n; };
  function wave(a, tilt, size, dmg, speed = 21) {          // a cut that flies
    const h = G.hero, o = K.crescent(color()), sx = sin(a), sz = cos(a); o.rotation.set(0, a, tilt, 'YXZ'); o.scale.setScalar(size); K.scene.add(o); G.shots.push({ obj: o, x: h.x + sx, z: h.z + sz, y: 1.1, vx: sx * speed, vz: sz * speed, r: size * .85, dmg, life: .62, pierce: true, hit: new Set(), color: color(), knock: 9 });
  }
  const once = (h, n, at) => { if (h.artN === n && h.t >= at) { h.artN++; return true; } return false; };      // the n-th thing of an attack happens at this moment
  const ahead = (h, d) => [h.x + h.dirX * d, h.z + h.dirZ * d], steer = (h, dt, mag, v) => { const k = 1 - Math.exp(-dt * 9); h.vx += (input.x * v - h.vx) * k; h.vz += (input.y * v - h.vz) * k; }, halt = (h, dt) => { const q = Math.exp(-dt * 12); h.vx *= q; h.vz *= q; };

  const DO = {
    cutlass: {
      Z: { end: .72, aim: 9, go() { play('draw'); }, run(h, dt, m) {
        const v = h.t < .52 ? 13 : 0; if (v) { const near = K.nearest(h.x, h.z, 1.5); h.vx = h.dirX * v * (near ? .45 : 1); h.vz = h.dirZ * v * (near ? .45 : 1); } else halt(h, dt); h.inv = Math.max(h.inv, .12);
        for (let i = 0; i < 3; i++) if (once(h, i, .10 + i * .16)) { const [x, z] = ahead(h, 1.3), c = color(); play(['sw1', 'sw2', 'swL'][i]); for (const s of [0, .22]) fx.arc(h.x + h.dirX * .3, 1.05 + s, h.z + h.dirZ * .3, h.yaw, 3.1 + i * .35, s ? WHITE : c, { flip: i % 2 > 0, tilt: [.45, -.45, 0][i], life: .26 }); fx.dust(h.x, h.z, 6, 5); fire().burst(x, 1, z, 5 + i * 4, 6, .5); cut(x, z, 2.3 + i * .4, (i < 2 ? 11 : 20) * m, i < 2 ? 3 : 12); shake(.18 + i * .12); }
      } },
      X: { end: .62, aim: 14, go() { play('draw'); }, run(h, dt, m) {
        halt(h, dt); if (once(h, 0, .28)) { const [x, z] = ahead(h, 1.6), c = color(); play('swL'); play('rend'); h.vx = -h.dirX * 5; h.vz = -h.dirZ * 5; for (const s of [-1, 1]) { wave(h.yaw, s * .75, 2.7, 23 * m); fx.arc(h.x, 1.2, h.z, h.yaw, 3.6, s > 0 ? c : WHITE, { tilt: s * .75, flip: s > 0, life: .3 }); } fx.star(x, 1.2, z, 1.8, WHITE); fire().sweep(x, z, h.yaw, 1.2, 24, .4); fx.dust(h.x, h.z, 9, 7); cut(x, z, 2, 12 * m, 6); shake(.5); }
      } },
    },
    katana: {
      Z: { end: 1.12, aim: 11, go() { play('draw'); fx.ring(G.hero.x, .15, G.hero.z, 2.4, WHITE, .28); }, run(h, dt, m) {
        halt(h, dt); if (h.t < .3) return; h.inv = Math.max(h.inv, .2);
        if (once(h, 0, .3)) {                              // the step: faster than the eye
          const c = color(), sx = h.dirX, sz = h.dirZ, x = h.x, z = h.z, P = { x: x + sx * 8.5, z: z + sz * 8.5, r: h.r }; K.keepOnDeck(P); const len = Math.hypot(P.x - x, P.z - z); h.artF = []; play('sw3'); play('dash'); K.ghost(h);
          for (const f of G.foes) { if (!f.alive || f.state === 'jump') continue; const a = f.x - x, b = f.z - z, u = a * sx + b * sz; if (u > -.6 && u < len + 1.2 + f.r && Math.abs(a * sz - b * sx) < 1.7 + f.r) { h.artF.push(f); K.freeze(f, .55); } }
          for (const p of G.props) { const a = p.x - x, b = p.z - z, u = a * sx + b * sz; if (!p.dead && u > 0 && u < len && Math.abs(a * sz - b * sx) < 1.5) K.breakProp(p); }
          h.x = P.x; h.z = P.z; h.artP = [x, z]; for (let i = -1; i < 2; i++) fx.slice(x, 1 + i * .3, z, P.x, 1 + i * .3, P.z, i ? c : WHITE, i ? .07 : .16, .45); for (let i = 1; i < 6; i++) fx.dust(x + sx * len * i / 6, z + sz * len * i / 6, low ? 1 : 3, 3); shake(.25);
        }
        if (once(h, 1, .70)) play('sheath');
        if (once(h, 2, .80)) {                             // click, and the cut opens
          const c = color(), [x, z] = h.artP; play('rend'); shake(.55); fx.slice(x, 1.1, z, h.x, 1.1, h.z, WHITE, .3, .22); let n = 0;
          for (const f of h.artF) { if (!f.alive) continue; const s = f.K.scale; for (let i = 0; i < (low ? 2 : 4); i++) { const a = rnd(0, TAU), b = rnd(-1.4, 1.4); fx.slice(f.x + cos(a) * 2 * s, 1.1 * s + b, f.z + .3, f.x - cos(a) * 2 * s, 1.1 * s - b, f.z + .3, i % 2 ? c : WHITE, .11, .34, i * .02); } fire().burst(f.x, 1.1 * s, f.z, 8, 7, .6); if (K.hitFoe(f, 45 * m, { dx: h.dirX, dz: h.dirZ, knock: 11, melee: true, color: c })) n++; }
          if (n) { play('cutL'); if (K.iron()) play(K.iron() > 2 ? 'iron2' : 'iron1'); stop(.11); } h.artF = [];
        }
      } },
      X: { end: 1.15, aim: 6, go() { play('draw'); }, run(h, dt, m, mag) {
        if (h.t < .98) steer(h, dt, mag, 5); else halt(h, dt); h.inv = Math.max(h.inv, .1); const c = color();
        for (let i = 0; i < 5; i++) if (once(h, i, .14 + i * .16)) { play(i % 2 ? 'sw2' : 'whirl'); const a = i * 2.3; for (let j = 0; j < (low ? 2 : 4); j++) fx.arc(h.x, .35 + j * .75, h.z, a + j * 1.7, 3.8 - j * .45, j % 2 ? WHITE : c, { tilt: rnd(-.12, .12), life: .32 }); if (i % 2 === 0) fires(h).whirl?.(h.x, h.z, 1.1, 3.3, .45); fx.dust(h.x, h.z, 6, 8); cut(h.x, h.z, 3.6, 8 * m, 0, f => { if (!f.K.boss) { const p = f.K.heavy ? 3 : 8; f.vx += (h.x - f.x) * p * .45; f.vz += (h.z - f.z) * p * .45; } }); shake(.16); }
        if (once(h, 5, .96)) { play('rend'); play('whirl'); shake(.6); fx.ring(h.x, .15, h.z, 5.4, WHITE, .4); fx.shock(h.x, 0, h.z, 4.6, c, .4); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fx.slice(h.x + sin(a) * 1.2, .2, h.z + cos(a) * 1.2, h.x + sin(a + 1) * 3.4, 5.5, h.z + cos(a + 1) * 3.4, i % 2 ? c : WHITE, .13, .4, i * .012); } strike.how({ up: 9, g: 18, turn: 6, twist: 10, rest: .3 }); try { cut(h.x, h.z, 4.2, 24 * m, 13, f => { if (!f.K.heavy) f.pop = .7; }); } finally { strike.how(null); } }
      } },
    },
    needle: {
      Z: { end: .98, aim: 7, go() { play('draw'); }, run(h, dt, m, mag) {
        if (mag > .2 && h.t < .8) steer(h, dt, mag, 3); else halt(h, dt); const c = color(), hx = h.x + h.dirX * .5, hz = h.z + h.dirZ * .5;
        for (let i = 0; i < 9; i++) if (once(h, i, .10 + i * .065)) { play('stab'); const a = h.yaw + rnd(-.24, .24), y = rnd(.5, 1.9); fx.slice(hx, 1.1, hz, hx + sin(a) * 4.4, y, hz + cos(a) * 4.4, i % 2 ? c : WHITE, .12, .17); fx.star(hx + sin(a) * rnd(2, 4), y, hz + cos(a) * rnd(2, 4), .5, WHITE); if (K.line(h, 4.4, .95, 4.6 * m, { knock: .5, melee: true, color: c })) play('cut'); }
        if (once(h, 9, .76)) { play('swL'); play('stab'); h.vx = h.dirX * 9; h.vz = h.dirZ * 9; for (let i = -1; i < 2; i++) fx.slice(hx, 1.1 + i * .12, hz, hx + h.dirX * 6, 1.1, hz + h.dirZ * 6, i ? c : WHITE, .2, .3); const [x, z] = ahead(h, 4); fx.star(x, 1.1, z, 1.9, WHITE); fire().sweep(hx, hz, h.yaw, .5, 26, .25); line(6, 1.2, 17 * m, 13); shake(.45); }
      } },
      X: { end: .88, aim: 14, go() { play('draw'); play('suck'); }, run(h, dt, m) {
        halt(h, dt); const c = color(); if (h.t < .42) { if (Math.random() < dt * 60) { const a = rnd(0, TAU), r = rnd(1.5, 3); fx.slice(h.x + sin(a) * r, 1.1 + rnd(-1, 1.6), h.z + cos(a) * r, h.x + h.dirX * .8, 1.1, h.z + h.dirZ * .8, Math.random() < .5 ? c : WHITE, .05, .14); } return; }
        if (once(h, 0, .42)) { const x = h.x + h.dirX, z = h.z + h.dirZ; play('stab'); play('rend'); play('boom'); h.vx = h.dirX * 15; h.vz = h.dirZ * 15; K.ray(x, z, h.yaw, 14, .55, c, .34, 1.15); fx.slice(x, 1.15, z, x + h.dirX * 15, 1.15, z + h.dirZ * 15, WHITE, .26, .4); for (let i = 1; i < 6; i++) later(i * .03, () => { const o = fx.ring(x + h.dirX * i * 2.6, 1.15, z + h.dirZ * i * 2.6, .7 + i * .22, i % 2 ? WHITE : c, .3); void o; fx.dust(x + h.dirX * i * 2.6, z + h.dirZ * i * 2.6, low ? 2 : 5, 6); }); fire().sweep(x, z, h.yaw, .7, 34, .35); line(14.5, 1.35, 58 * m, 13); shake(.8); stop(.06); }
      } },
    },
    heavy: {
      Z: { end: 1.05, aim: 10, go(h) { const n = K.nearest(h.x, h.z, 10), P = { x: n ? n.x - h.dirX * 1.5 : h.x + h.dirX * 4.5, z: n ? n.z - h.dirZ * 1.5 : h.z + h.dirZ * 4.5, r: h.r }; K.keepOnDeck(P); h.artP = [h.x, h.z, P.x, P.z]; play('swL'); fx.dust(h.x, h.z, 12, 6); }, run(h, dt, m) {
        h.vx = h.vz = 0; const [a, b, x, z] = h.artP, k = clamp((h.t - .12) / .42); if (h.artN < 1 && k > 0) { h.x = a + (x - a) * k; h.z = b + (z - b) * k; h.inv = Math.max(h.inv, .15); if (Math.random() < dt * 40) fx.slice(h.x, 2.8, h.z, h.x - h.dirX * 1.4, 3.6, h.z - h.dirZ * 1.4, WHITE, .06, .15); }
        if (once(h, 0, .56)) {
          const c = color(), [X, Z] = ahead(h, 1.6), sx = h.dirX, sz = h.dirZ; play('boom'); play('rend'); shake(1); stop(.09); fx.arc(h.x, 1.6, h.z, h.yaw, 4.2, c, { vertical: true, life: .34 }); fx.arc(h.x, 1.6, h.z, h.yaw, 3.6, WHITE, { vertical: true, life: .26 }); fx.crater(X, Z, 3.2, c, 2); fx.shock(X, 0, Z, 4.6, c, .45); fx.slabs(X, Z, 2.2, 10, undefined, 15); fx.ring(X, .15, Z, 5, WHITE, .35); fire().crash(X, Z, 2.6); cut(X, Z, 3.7, 44 * m, 14);
          for (let i = 1; i < 6; i++) later(i * .045, () => { const u = X + sx * i * 1.7, v = Z + sz * i * 1.7; if (K.off(u, v)) return; fx.crater(u, v, 1.25, c, 1.4); fx.slabs(u, v, .7, low ? 2 : 4, undefined, 11); fx.slice(u, .1, v, u + rnd(-.3, .3), 3.4 - i * .35, v, i % 2 ? c : WHITE, .22, .3); });      // the ground splits further
          line(11, 1.3, 16 * m, 8);
        }
      } },
      X: { end: 1.28, aim: 6, go() { play('swL'); }, run(h, dt, m, mag) {
        if (h.t < .95) steer(h, dt, mag, 5.5); else halt(h, dt); h.inv = Math.max(h.inv, .08); const c = color();
        for (let i = 0; i < 3; i++) if (once(h, i, .22 + i * .27)) { play('whirl'); play('swL'); const r = 4 + i * .25; for (const s of [0, Math.PI]) fx.arc(h.x, .95 + i * .12, h.z, h.yaw + s, r + .5, s ? WHITE : c, { life: .34 }); fx.ring(h.x, .15, h.z, r, c, .3); fx.dust(h.x, h.z, 10, 9); fire().ring(h.x, h.z, r, .8, .32); cut(h.x, h.z, r, 13 * m, 5); shake(.3); }
        if (once(h, 3, 1.02)) { const [x, z] = ahead(h, 1.4); play('boom'); play('swL'); shake(.85); stop(.08); fx.arc(h.x, 1.3, h.z, h.yaw, 4.2, c, { vertical: true, life: .3 }); fx.crater(x, z, 3, c, 1.8); fx.shock(x, 0, z, 5, c, .45); fx.slabs(x, z, 2, 9, undefined, 15); fire().crash(x, z, 2.4); cut(x, z, 4.4, 24 * m, 16); }
      } },
    },
  };
  const fires = () => fire();
  const set = () => familyOf(K.blade());
  return {
    ready: (h, key) => K.armed() && G.mode === 'play' && !(h['art' + key] > 0),
    names: () => K.armed() ? ARTS[set()] : null,
    start(h, key) {
      const s = set(), A = DO[s][key], I = ARTS[s][key]; K.aim(A.aim); h.state = 'art'; h.t = 0; h.artN = 0; h.artF = []; h.artK = [s, key]; h['art' + key] = h['artMax' + key] = I.cd * K.quick(); h.vx = h.vz = 0; strike.art(h, s + key); fx.num(h.x, 2.6, h.z, I.name.toUpperCase() + '!', 'skill'); fire().burst(h.x, .8, h.z, 6, 4, .4); A.go(h);
    },
    run(h, dt, mag) { const A = DO[h.artK[0]][h.artK[1]]; h.act = null; A.run(h, dt, K.dmg() * .88, mag); if (h.state === 'art' && h.t > A.end) { h.state = 'free'; h.chain = .3; } },
    tick(h, dt) { for (const k of ['artZ', 'artX']) h[k] = Math.max(0, (h[k] || 0) - dt); },
    wait: (h, k) => Math.max(0, h['art' + k] || 0) / (h['artMax' + k] || 1), DO,
  };
}
