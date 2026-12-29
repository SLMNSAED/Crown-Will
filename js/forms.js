// The Nine-Tail Fox: the hero turns into a giant fox (state 'titan', key F).
//   giant()   joints that swing like springs, the change, coming and going, the size. h.huge = the hero is a giant
//   fox()     a spine that bends, a neck, ears, a jaw, a bell on a rope, four legs with two joints; the nine tails are ropes (js/tails.js)
// The models are in tools/blender/gifts.py, the powers in js/gifts.js.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';
import { GIFT, giftTick } from './gifts.js';
import { makeTails, fanShape, furTime } from './tails.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(sin(a), cos(a)), ease = t => t * t * (3 - 2 * t), mix = (a, b, k) => a + (b - a) * k;

export function makeGiants(K) {
  const { G, scene, fx, play, low, fires, show } = K;

  // D = { size, first, again, out, build(part, joint, body), pose(T, c), rite(h, k, dt), hatch(h), after(c), clear() }
  function giant(D) {
    let root = null, body, J = {}, mode = 0, time = 0, yaw = 0, size = 1, born = 1, ox = 0, oz = 0, vx = 0, vz = 0, phase = 0, sq = 1, sqV = 0, lean = 0, roll = 0, long = D.first, seen = 0, burst = false, act = null, actT = 0, actL = 1, high = 0, ahead = 0; const T = {}, W = new THREE.Vector3();
    const part = (n, up, o = {}) => { const m = makeStatic(n, { shadow: !low, ...o }); up.add(m); return m; }, joint = (n, up, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.order = 'YXZ'; up.add(o); J[n] = { o, r: [0, 0, 0], v: [0, 0, 0] }; T[n] = [0, 0, 0]; return o; };
    function build() { root = new THREE.Group(); body = new THREE.Group(); body.rotation.order = 'YXZ'; root.add(body); D.build(part, joint, body); root.visible = false; scene.add(root); }
    const api = {
      J, get on() { return mode > 0; }, get root() { return mode ? root : null; }, get size() { return size * D.size; }, get long() { return long; }, get born() { return born; }, burst: null,
      at(n, x = 0, y = 0, z = 0) { body.updateWorldMatrix(true, true); W.set(x, y, z).applyMatrix4(J[n].o.matrixWorld); return { x: W.x, y: W.y, z: W.z }; }, kick(n, x, y = 0, z = 0) { const v = J[n]?.v; if (v) { v[0] += x; v[1] += y; v[2] += z; } },
      // a pose for a power: only while the giant is there
      act(h, name, sec) { if (h.huge) { act = name; actT = 0; actL = sec; } },
      begin(h) { if (!root) build(); long = seen++ ? D.again : D.first; burst = false; born = 0; h.inv = Math.max(h.inv, long + .3); D.start?.(h); return long; },
      change(h, dt) {
        const k = h.t / long; h.vx = h.vz = 0; h.inv = Math.max(h.inv, .4); h.yaw += wrap(.18 - h.yaw) * (1 - Math.exp(-dt * 7)); h.ch.rate = 14; for (const f of G.foes) { const x = f.x - h.x, z = f.z - h.z, d = Math.hypot(x, z) || 1; if (f.alive && !f.puppet && f.state !== 'jump' && d < 4.6) { const v = (4.6 - d) * 7 * dt * (f.K.boss ? .4 : 1); f.x += x / d * v; f.z += z / d * v; } }
        if (k < D.out) D.rite(h, k / D.out, dt); else if (!burst) { burst = true; sq = .4; sqV = 5; D.hatch(h); api.burst?.(h); } if (k >= D.out) born = clamp((k - D.out) / (1 - D.out)); if (k >= 1) { born = 1; h.state = 'free'; h.y = 0; h.ch.pose = null; }
      },
      clear() { mode = 0; act = null; D.clear?.(); if (root) root.visible = false; if (G.hero?.huge) G.hero.huge = G.hero.wyrm = false; },
      update(h, dt, mine, swing) {
        const titan = h.state === 'titan', ult = h.state === 'ult', want = mine && h.hp > 0 && (titan ? burst : h.drive === 5 || (ult && h.t > .2)); if (!titan) D.clear?.();
        if (!want) { if (mode) { mode = 0; root.visible = false; h.huge = h.wyrm = false; act = null; h.y = Math.max(0, h.y || 0); D.leave(h); } return; }
        if (!root) build(); if (!mode) { mode = 1; yaw = h.yaw; ox = h.x; oz = h.z; vx = vz = lean = roll = high = ahead = 0; size = 1; root.visible = true; if (!titan) { born = 1; sq = .3; sqV = 6; D.leave(h); play('ult'); } for (const n in J) { J[n].r = [0, 0, 0]; J[n].v = [0, 0, 0]; } } h.huge = h.wyrm = true; if (!dt) return;
        time += dt; const soft = r => 1 - Math.exp(-dt * r); if (act && (actT += dt) > actL) act = null; size += ((ult ? D.grow || 1.45 : 1) - size) * soft(5); const mx = (h.x - ox) / dt, mz = (h.z - oz) / dt, ok = Math.hypot(mx, mz) < 40; ox = h.x; oz = h.z; vx += ((ok ? mx : 0) - vx) * soft(9); vz += ((ok ? mz : 0) - vz) * soft(9); const sp = Math.hypot(vx, vz), run = clamp(sp / 5); phase += dt * (2.2 + Math.min(sp, 10) * 1.05);
        yaw += wrap(h.yaw - yaw) * soft(swing || h.state === 'dash' ? 24 : 11); const fw = vx * sin(yaw) + vz * cos(yaw), sd = vx * cos(yaw) - vz * sin(yaw); lean += (clamp(fw * .022, -.2, .24) - lean) * soft(8); roll += (clamp(-sd * .02, -.2, .2) - roll) * soft(8);
        const c = { h, dt, time, run, phase, swing, born, act, k: actT / actL, t: actT, st: h.state, sp, up: 0, fwd: 0, turn: 0, pitch: 0, api }, w = D.pose(T, c) || 1, n = Math.max(1, Math.ceil(dt / .009)), q = dt / n, hard = 210 * w * w, damp = 2 * .55 * Math.sqrt(hard);
        for (let i = 0; i < n; i++) { for (const m in J) { const j = J[m], t = T[m], s = j.soft || 1, H = hard * s, D2 = damp * Math.sqrt(s) * (j.loose || 1); for (let a = 0; a < 3; a++) { j.v[a] += (H * (t[a] - j.r[a]) - D2 * j.v[a]) * q; j.r[a] += j.v[a] * q; } } sqV += (-170 * (sq - 1) - 10 * sqV) * q; sq += sqV * q; }
        for (const m in J) J[m].o.rotation.set(...J[m].r); high += (c.up - high) * soft(16); ahead += (c.fwd - ahead) * soft(20); sq = clamp(sq, .3, 1.5); const grow = titan ? .35 + .65 * ease(clamp(born * 3)) : 1, S = D.size * size * grow, wide = 1 / Math.sqrt(sq); body.position.set(h.x + sin(yaw) * ahead * S, Math.max(0, h.y || 0) + high * S, h.z + cos(yaw) * ahead * S); body.rotation.set(lean + c.pitch, yaw + c.turn, roll + (h.flash > 0 ? rnd(-.03, .03) : 0)); body.scale.set(S * wide, S * sq, S * wide); D.after?.(c, api);
      },
    };
    return api;
  }

  // ================================================================ the Nine-Tail Fox
  const FO = GIFT.fox, F = () => fires('foxfire'), N = 9, X = { fire: 0, foot: 0, ear: 0, twitch: 0, look: 0, lookT: 0, rest: 0 }, V1 = new THREE.Vector3();
  const LEGS = [['A', -1, 'mid', .30, -.12, .60], ['B', 1, 'mid', .30, -.12, .60], ['C', -1, 'rear', .27, -.04, -.40], ['D', 1, 'rear', .27, -.04, -.40]];
  const fox = giant({
    size: 1.12, grow: 1.45, first: 3.2, again: 1.9, out: .64,
    build(part, joint, body) {
      const thin = { shadow: false }, mid = joint('mid', body, 0, 1.34, 0); part('fxchest', mid); const rear = joint('rear', mid, 0, 0, -.16); part('fxrear', rear).position.z = .16;
      const neck = joint('neck', mid, 0, .16, .66); part('fxneck', neck); const head = joint('head', neck, 0, .58, .50); part('fxhead', head); part('fxfang', head, thin); part('fxjaw', joint('jaw', head, 0, -.075, .28)); const hat = makeStatic('strawhat', { shadow: false }); hat.position.set(0, .30, -.16); hat.rotation.x = -.34; hat.scale.setScalar(.80); head.add(hat);
      for (const [n, s] of [['earR', -1], ['earL', 1]]) { part('fxear', joint(n, head, s * .185, .25, -.02), thin); } part('fxbell', joint('bell', neck, 0, -.20, .36), thin);
      for (const [n, s, up, x, y, z] of LEGS) { const l = joint('leg' + n, up === 'mid' ? mid : rear, s * x, y, z), p = joint('paw' + n, l, 0, n < 'C' ? -.62 : -.56, n < 'C' ? -.03 : .06); part(n < 'C' ? 'fxarm' : 'fxhaunch', l); part(n < 'C' ? 'fxpaw' : 'fxhock', p); }
      X.hips = new THREE.Group(); X.hips.position.set(0, .16, -.66); rear.add(X.hips); X.fan = new THREE.Group(); X.fan.userData.n = 'fxfan'; body.parent.add(X.fan); X.tails ||= makeTails(scene, N, low);
    },
    pose(T, c) {
      const { h, dt, time, run, phase, swing, born, act, k, st, api } = c, set = o => { for (const n in o) T[n] = o[n]; }; if (!X.soft) { X.soft = true; for (const [n, s, l] of [['earR', .7, .42], ['earL', .7, .42], ['bell', .22, .16], ['jaw', 1.4, 1], ['neck', .8, .95], ['head', .8, .9], ['rear', .7, .8]]) { api.J[n].soft = s; api.J[n].loose = l; } }
      const P = phase * 1.18, gal = clamp((c.sp - 4.2) / 3.5), leg = (n, a, fold, out = 0) => { T['leg' + n] = [a, 0, out]; T['paw' + n] = [fold, 0, 0]; };
      // walking: legs across from each other move together. Galloping: both hind legs push, the body flies, both front legs catch it
      const step = (n, off, hind) => { const s = sin(P + off), q = cos(P + off), A = mix(.52, hind ? 1.0 : .95, gal) * run; leg(n, -s * A + (hind ? -.05 : .05), hind ? -Math.max(0, q) * .85 * run - .12 * s * run : Math.max(0, q) * 1.25 * run); };
      step('A', mix(0, .30, gal)); step('B', mix(Math.PI, -.30, gal)); step('C', mix(Math.PI, 2.55, gal), 1); step('D', mix(0, 3.05, gal), 1); const G2 = sin(P + .35), beat = Math.abs(sin(P));
      set({ mid: [.16 * G2 * gal * run, 0, .03 * sin(P) * run * (1 - gal)], rear: [-.34 * sin(P + 1.0) * gal * run + .02 * sin(time * 1.7), .05 * sin(P) * run * (1 - gal), 0] }); c.up = beat * mix(.05, .20, gal) * run + .018 * sin(time * 1.7);
      X.lookT -= dt; if (X.lookT < 0) { X.lookT = rnd(1.2, 3.2); X.look = rnd(-.55, .55); X.twitch = .16; } X.twitch -= dt; const look = X.look * (1 - run);
      let H = [.04 + .05 * sin(time * 1.5) - .16 * run * gal, look, .05 * sin(time * .9) + look * .22], jaw = .07 + .05 * Math.max(0, sin(time * 3.2)) + .18 * gal * run, ears = [-.05 - .55 * gal * run, .1, .16], lift = .24, fan = .43, curl = 1.15, wave = .17, hard = 1, sway = 0, w = 1;
      const all4 = (a, b, c2, d) => { leg('A', a, b); leg('B', a, b); leg('C', c2, d); leg('D', c2, d); };
      if (born < 1) { const o = clamp(born * 6) * clamp((1 - born) * 3); set({ mid: [-.42 * o, 0, 0], rear: [.36 * o, 0, 0] }); H = [-.75 * o, 0, sin(time * 42) * .03 * o]; jaw = .95 * o; leg('A', -.75 * o, 1.0 * o); leg('B', -.45 * o, .7 * o); c.up = .16 * o; lift = 1.25; fan = .33; wave = .34; ears = [-.6 * o, 0, .3]; w = 1.6; }
      else if (swing) {
        const [t, n, , HI, L] = swing, go = t < HI * .62, u = clamp((t - HI) / (L - HI)); w = 2.6; ears = [-.8, 0, .3]; hard = 1.7;
        if (n === 0) { set({ mid: [go ? .10 : -.02, 0, 0], rear: [go ? -.22 : .12, 0, 0] }); H = go ? [-.30, -.15, -.35] : [.18, .1, u < .4 ? .55 : -.45]; jaw = go ? 1.05 : u < .12 ? .8 : 0; c.fwd = go ? -.42 : .85 * (1 - u * .6); c.up = go ? -.20 : .02; all4(go ? .45 : -.85, go ? .1 : .15, go ? -.55 : .75, go ? -.5 : -.05); lift = go ? .5 : 1.05; }      // it ducks, jumps at them, bites and shakes its head
        else if (n === 1) { const a = go ? -2.35 : -.55; set({ mid: [go ? -.52 : -.10, go ? .38 : -.42, go ? .12 : -.10], rear: [go ? .46 : .10, 0, 0] }); H = [go ? .30 : .18, go ? -.3 : .35, 0]; jaw = .75; leg('A', a, go ? .5 : -.15, go ? -.75 : .55); leg('B', go ? -.7 : -.3, .7); leg('C', .25, -.30); leg('D', .25, -.30); c.fwd = go ? -.1 : .55; c.up = go ? .14 : -.05; lift = .9; sway = go ? -.25 : .35; }      // up on its hind legs, and one great paw comes down across
        else if (n === 2) { set({ mid: [go ? -.12 : .10, 0, 0], rear: [go ? .1 : -.16, 0, 0] }); H = [go ? -.55 : .10, 0, 0]; jaw = go ? .35 : 1.05 + .06 * sin(time * 55); c.fwd = go ? -.25 : -.12 - .16 * u; c.up = -.14; all4(-.35, .15, .30, -.25); lift = 1.35; fan = .31; wave = .30; ears = [-1, 0, .35]; }
        else if (n === 3) { const q = ease(clamp((t - HI * .30) / (L - HI * .30) * 1.12)); c.turn = q * TAU; set({ mid: [.10, .30, -.16], rear: [.10, .25, 0] }); H = [0, .65, 0]; lift = -.10; curl = .06; fan = .33; wave = .06; sway = -.55 * sin(q * Math.PI); c.up = .10 * sin(q * Math.PI); all4(-.35, .5, .3, -.45); hard = 2.4; }      // the tails sweep once around it
        else if (t < HI) { const q = clamp(t / HI); c.up = 1.75 * sin(q * Math.PI * .72); c.fwd = -.1 + .3 * q; set({ mid: [-.42 + .3 * q, 0, 0], rear: [.40, 0, 0] }); H = [-.15, 0, 0]; jaw = .85; all4(-1.35, .9, .95, -.9); lift = 1.65; curl = .45; fan = .24; hard = 3; } else { set({ mid: [.20, 0, 0], rear: [-.30, 0, 0] }); H = [.05, 0, 0]; jaw = 1.05; c.up = -.30; c.fwd = .25; all4(-.95, .55, -.25, -.55); lift = 2.55 - u * 1.1; curl = .50; fan = .17; wave = .03; hard = 8; }      // a high leap, and all nine tails come down over its head
      }
      else if (act === 'howl') { const o = clamp(k * 8) * clamp((1 - k) * 6); set({ mid: [-.24 * o, 0, 0], rear: [-.20 * o, 0, 0] }); H = [-1.05 * o, 0, .04 * sin(time * 30) * o]; jaw = (.8 + .10 * sin(time * 40)) * o; leg('C', -.55 * o, -.75 * o); leg('D', -.55 * o, -.75 * o); leg('A', .25 * o, 0); leg('B', .25 * o, 0); c.up = -.10 * o; ears = [-.9, 0, .3]; lift = 1.15; fan = .33; wave = .34; w = 1.7; }
      else if (act === 'fan') { set({ mid: [.16, 0, 0], rear: [-.18, 0, 0] }); H = [.02, 0, 0]; jaw = .75; c.up = -.16; all4(-.45, .25, .25, -.40); ears = [-.8, 0, .3]; lift = 1.45; curl = .30; fan = .34; wave = .36; w = 1.9; }
      else if (st === 'hurt') { set({ mid: [-.22, .24, .14], rear: [.2, -.2, 0] }); H = [-.5, .5, .45]; jaw = .8; ears = [-1.1, 0, .5]; c.fwd = -.35; lift = .3; w = 1.7; }
      else if (st === 'dash') { set({ mid: [.02, 0, 0], rear: [.12, 0, 0] }); H = [.02, 0, 0]; jaw = .3; all4(-1.45, .05, 1.25, .15); ears = [-1.25, 0, .1]; lift = .02; curl = .10; fan = .085; wave = .07; c.up = .22; c.fwd = .3; w = 2.3; hard = 1.4; }
      else if (st !== 'free' || h.act) { const e = h.ch.bones, q = e.torso.rotation; set({ mid: [q.x * .4, q.y * .3, 0], rear: [-q.x * .4, 0, 0] }); H = [e.head.rotation.x * .6 - .1, 0, 0]; jaw = .6 + .2 * sin(time * 20); lift = 1.15; wave = .32; w = 1.8; }
      else { lift -= run * mix(.18, .55, gal); curl -= .25 * run * gal; fan -= .07 * gal * run; sway = run * sin(phase * .6) * .12; X.rest = run > .1 ? 0 : X.rest + dt; if (X.rest > 5) { const o = ease(clamp((X.rest - 5) * .8)); set({ mid: [-.42 * o, 0, 0], rear: [-.30 * o, 0, 0] }); leg('C', -1.05 * o, -1.15 * o, -.10 * o); leg('D', -1.05 * o, -1.15 * o, .10 * o); leg('A', .44 * o, -.02); leg('B', .44 * o, -.02); c.up = -.30 * o; H[0] += .38 * o; } }      // nobody near: after a while it sits down
      if (st !== 'free' || swing || run > .1) X.rest = 0;
      T.neck = [H[0] * .55 + (T.mid[0] < 0 ? -T.mid[0] * .35 : 0), H[1] * .5, H[2] * .35]; T.head = [H[0] * .55, H[1] * .6, H[2] * .7]; T.jaw = [jaw, 0, 0]; const tw = X.twitch > 0 ? .55 : 0; T.earR = [ears[0] - (look < 0 ? tw : 0), ears[1], ears[2]]; T.earL = [ears[0] - (look >= 0 ? tw : 0), -ears[1], -ears[2]]; T.bell = [-(T.mid[0] + T.neck[0]) + .10 * sin(P * 2) * run, 0, .18 * sin(P) * run];
      X.want = { lift, fan, curl, wave, hard, sway }; return w;
    },
    after(c, api) {
      const { h, dt, time } = c, L = X.now ||= { lift: .7, fan: .27, curl: .9, wave: .17, hard: 1, sway: 0 }, q = 1 - Math.exp(-dt * 14); for (const n in L) L[n] += (X.want[n] - L[n]) * q; X.hips.updateWorldMatrix(true, false); const s = api.size * (c.born < 1 ? .45 + .55 * ease(clamp(c.born * 2.4)) : 1); X.hips.getWorldPosition(X.fan.position); X.hips.getWorldQuaternion(X.fan.quaternion); X.fan.scale.set(s, s * (L.lift + 2), s * (L.fan + 1));
      fanShape(X.tails, X.fan, s, L.lift, L.fan, time, { ...L, grow: c.born < 1 ? i => ease(clamp(c.born * 5 - .2 - Math.abs(i - 4) * .28)) : undefined }); X.tails.step(dt);
      X.fire -= dt; if (X.fire < 0) { X.fire = low ? .06 : .028; const i = X.i = ((X.i || 0) + 1) % N, p = X.tails.tip(i); F().flame(p.x, p.y + .1, p.z, rnd(-.4, .4), rnd(.8, 1.8), rnd(-.4, .4), rnd(.26, .46), rnd(.35, .55)); }
      // every step leaves a small blue flame, exactly under the paw
      const side = Math.sign(sin(c.phase * 1.18)); if (c.run > .4 && side !== X.foot) { X.foot = side; const p = api.at(side > 0 ? 'pawA' : 'pawB', 0, -.55, .05); F().burst(p.x, .12, p.z, 3, 2, .38); if (c.sp > 5) { fx.dust(p.x, p.z, 2, 2.5); } }
    },
    // ---- the change: blue fires light up one after the other, and with every fire the hero grows a tail. They fold around the hero, turn faster and faster, and out of the ball leaps the fox
    start() { if (!X.g) { X.g = new THREE.Group(); X.balls = Array.from({ length: N }, () => { const b = makeStatic('fxwisp', { shadow: false }); X.g.add(b); return b; }); X.egg = F().ball(1); X.g.add(X.egg); X.g.visible = false; X.back = new THREE.Group(); scene.add(X.g, X.back); X.small = makeTails(scene, N, low); } X.n = 0; X.step = 0; X.a = 0; X.born = Array(N).fill(-1); },
    rite(h, k, dt) {
      const x = h.x, z = h.z, up = ease(clamp(k / .5)), close = ease(clamp((k - .62) / .22)), egg = clamp((k - .76) / .14); X.g.visible = true; X.a += (dt || 0) * (1.3 + 13 * k * k); h.y = 1.1 * up + .06 * sin(h.t * 5); h.ch.pose = { torso: [.45 * up - .95 * close, 0, 0], head: [.35 - 1.05 * close, 0, 0], armR: [.4 * up - 1.2 * close, 0, -.7 * up], armL: [.4 * up - 1.2 * close, 0, .7 * up], foreR: [-.6, 0, 0], foreL: [-.6, 0, 0], legR: [.2, 0, -.1], shinR: [.9 * up, 0, 0], legL: [-.6 * up, 0, .1], shinL: [1.2 * up, 0, 0] };
      X.balls.forEach((b, i) => { const on = clamp((k - .04 - i * .05) / .05), a = i / N * TAU + X.a, r = 2.6 * (1 - close) + .2, y = 1.1 + h.y * .8 + .35 * sin(X.a * 1.3 + i * 1.4); b.visible = on > 0 && close < 1; b.position.set(x + sin(a) * r, y, z + cos(a) * r); b.rotation.set(.1 * sin(X.a + i), a + Math.PI / 2, 0); b.scale.setScalar((.95 + .08 * sin(h.t * 25 + i)) * (1 + .7 * clamp(1 - Math.abs(on - .7) * 3)) * clamp(on * 3) + .001); if (dt && on > 0 && Math.random() < dt * (low ? 9 : 18)) F().flame(b.position.x, y, b.position.z, -cos(a) * 1.5, rnd(1, 2.4), sin(a) * 1.5, rnd(.25, .45), .4); });
      while (X.n < N && k > .06 + X.n * .05) { const a = X.n / N * TAU + X.a; X.born[[4, 3, 5, 2, 6, 1, 7, 0, 8][X.n]] = h.t; X.n++; play(X.n % 3 ? 'shot' : 'special'); F().burst(x + sin(a) * 2.6, 1.4, z + cos(a) * 2.6, 8, 5, .7); F().burst(x, .9 + h.y, z - .4, 6, 4, .5); fx.ring(x, .12, z, 1.5 + X.n * .3, FO, .3); X.small.push(0, 5, 0); G.shake = Math.max(G.shake, .1 + X.n * .02); }
      X.back.position.set(x - sin(h.yaw) * .16, .92 + h.y, z - cos(h.yaw) * .16); X.back.rotation.set(0, h.yaw, 0); if (egg < 1) { fanShape(X.small, X.back, .62, mix(.75, 2.15, close), mix(.30, .42, close), h.t * 1.5, { curl: mix(.8, 1.9, close), wave: .22, hard: 1 + close, grow: i => X.born[i] < 0 ? 0 : ease(clamp((h.t - X.born[i]) * 3)) * (1 + .3 * clamp(1 - Math.abs((h.t - X.born[i]) * 3 - 1))) }); X.small.step(dt); } else X.small.clear();
      X.egg.visible = egg > 0; X.egg.position.set(x, 1.2 + h.y * .8, z); X.egg.scale.setScalar(2.0 * ease(egg) * (1 + .07 * sin(h.t * 55)) + .001); if (egg > .6) h.hide = .1; if (X.step < 1 && k > .62) { X.step = 1; play('hakiUp'); play('roar'); } if (X.step < 2 && egg > .5) { X.step = 2; G.shake = Math.max(G.shake, .6); fx.shock(x, 0, z, 5, '#a8e6ff', .4); }
    },
    hatch(h) { X.g.visible = false; X.small.clear(); X.tails.clear(); X.rest = 0; h.y = 0; play('boom'); play('ult'); play('roar'); G.shake = Math.max(G.shake, 1.1); G.stop = Math.max(G.stop, .07); const x = h.x, z = h.z; F().burst(x, 1.6, z, 54, 14, 1.2); F().crash(x, z, 5.5); F().ring(x, z, 7.5, 2, .7); fx.shock(x, 0, z, 7.5, '#a8e6ff', .55); fx.slabs(x, z, 2.6, 8, undefined, 16); fx.crater(x, z, 3, FO, 2); for (let i = 0; i < N; i++) { const a = i / N * TAU; F().whirl(x + sin(a) * 4.5, z + cos(a) * 4, .7, 4.5, .7); } },
    leave(h) { X.tails?.clear(); F().burst(h.x, 1.4, h.z, 34, 9, .9); F().crash(h.x, h.z, 2.4); play('special'); }, clear() { if (X.g) { X.g.visible = false; X.small.clear(); } },
  });
  const gone = fox.clear; fox.clear = () => { gone(); X.tails?.clear(); }; fox.tails = () => X.tails;

  // ---- tails that hit the ground (js/gifts.js, "Nine Hammers"), and the foxes of friends. Both are plain objects that also come over the net: "fxlash" looks along the tail, "fxfan" stands at the hips
  const lashes = new Set(), guests = new Map(); let whip = null, clock = 0; const B = new THREE.Vector3(), C = new THREE.Vector3(), S = new THREE.Vector3(), O = new THREE.Vector3(), QQ = new THREE.Quaternion();
  const alive = o => { while (o.parent) o = o.parent; return o === scene; };
  function special(n) { if (n !== 'fxlash' && n !== 'fxfan') return null; const o = new THREE.Group(); o.userData.n = n; if (n === 'fxlash') lashes.add(o); else guests.set(o, makeTails(scene, N, true)); return o; }
  function tick(dt) {
    giftTick(dt); furTime.value += dt; clock += dt; for (const [o, t] of guests) { if (!alive(o)) { t.dispose(); guests.delete(o); continue; } const s = Math.max(.01, o.scale.x); fanShape(t, o, s, o.scale.y / s - 2, clamp(o.scale.z / s - 1, 0, .5), clock); t.step(dt); }
    if (!lashes.size) { if (whip?.on) whip.clear(); return; } whip ||= makeTails(scene, N, low); let i = 0; for (const o of lashes) { if (!alive(o)) { lashes.delete(o); continue; } if (i >= N) continue; o.updateWorldMatrix(true, false); o.matrixWorld.decompose(O, QQ, S); B.set(0, 0, 1).applyQuaternion(QQ); C.set(0, 1, 0).applyQuaternion(QQ); V1.set(1, 0, 0).applyQuaternion(QQ).negate(); whip.set(i++, O, B, C, V1, S.x, clock, { lift: 0, curl: -.18, wave: .10, hard: 3.2, pace: 9, phase: i * 2 }); } whip.step(dt);
  }
  return { fox, tick, special, get(k) { return k === 'fox' ? fox : null; }, clear() { fox.clear(); lashes.clear(); whip?.clear(); for (const t of guests.values()) t.dispose(); guests.clear(); }, get root() { return fox.root; } };
}
