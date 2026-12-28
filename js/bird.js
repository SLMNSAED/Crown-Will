// The Phoenix Fruit: the hero becomes the phoenix, like the dragon in drake.js. Wings with two joints that whip after each other, a tail of three long ribbons
// that hangs behind like a rope, and blue fire along the feathers. It is there for the whole Phoenix Form (F) and for a moment in Phoenix Dive (R) and Blue Rebirth (Q).
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(sin(a), cos(a)), ease = t => t * t * (3 - 2 * t);
const N = 6, GAP = .46;

export function makeBird({ G, scene, fx, fire, play, low }) {
  let root = null, body, head, wings, legs, tails, glow = [], K = 0, size = 1, yaw = 0, pitch = 0, roll = 0, beat = 0, time = 0, fold = 0, foldV = 0, reach = 0, lift = 0, liftV = 0, spin = 0, neck = 0, vy = 0, sp = 0, turn = 0;
  const H = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), old = new THREE.Vector3(), part = n => makeStatic(n, { shadow: !low });
  const flame = new THREE.MeshBasicMaterial({ color: '#4fb4ff', transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  function hot(o, s = 1.1) { if (low) return; const m = new THREE.Mesh(o.children[0].geometry, flame); m.scale.setScalar(s); o.add(m); glow.push(m); }      // a second, bigger layer of light over the feathers
  function build() {
    root = new THREE.Group(); body = part('phxbody'); body.rotation.order = 'YXZ'; head = part('phxhead'); head.rotation.order = 'YXZ'; head.position.set(0, .16, .60); body.add(head);
    wings = [1, -1].map(s => { const n = s > 0 ? 'L' : 'R', a = part('phxwing' + n), b = part('phxtip' + n); a.position.set(s * .26, .17, .26); a.rotation.order = 'YXZ'; b.position.set(s * 1.25, 0, .10); b.rotation.order = 'YXZ'; a.add(b); body.add(a); hot(a, 1.06); hot(b, 1.1); return { s, a, b, o: 0, v: 0, sweep: 0 }; });
    legs = [1, -1].map(s => { const o = part('phxleg'); o.position.set(s * .17, -.20, -.10); body.add(o); return { o, s }; });
    tails = [-1, 0, 1].map(s => ({ s, P: Array.from({ length: N + 1 }, () => new THREE.Vector3()), l: Array.from({ length: N }, (_, i) => part(i === N - 1 ? 'phxeye' : 'phxtail')) })); root.add(body, ...tails.flatMap(t => t.l)); for (const t of tails) hot(t.l[N - 1], 1.12); root.visible = false; scene.add(root);
  }
  const plume = (x, y, z, n, v = 4, s = .5) => fire.burst(x, y, z, n, v, s * 1.2);
  // the change: a whirl of fire closes around the hero, and the bird breaks out of it
  const birth = h => { play('ult'); if (h.state !== 'titan') { fire.whirl(h.x, h.z, 1.5, 6.5, .75); fire.ring(h.x, h.z, 6, 2, .55); fire.burst(h.x, 1.4, h.z, 34, 10, 1); } fire.ground(h.x, h.z, 2.6, 1.4); for (let i = 0; i < (low ? 8 : 16); i++) { const a = i / 16 * TAU; fx.spark(h.x + sin(a), .4, h.z + cos(a), sin(a) * 3, 11, cos(a) * 3, i % 2 ? '#7fe0ff' : '#ffffff', .1, .6, 7, 6); } G.shake = Math.max(G.shake, .5); };
  // where the fire comes from: the open beak, the tip of a wing (s = 1 left, -1 right)
  const mouth = () => (body.updateMatrixWorld(true), W.set(0, .42, .95).applyMatrix4(head.matrixWorld)), tip = s => (body.updateMatrixWorld(true), W.set(s * .8, 0, -.4).applyMatrix4(wings[s > 0 ? 0 : 1].b.matrixWorld));
  return {
    get on() { return K > 0; }, get root() { return K > 0 ? root : null; }, get at() { return H; },
    clear() { K = 0; if (root) root.visible = false; if (G.hero?.bird) G.hero.bird = G.hero.wyrm = false; },
    plume, mouth, tip, open(v = 1) { foldV -= 14 * v; liftV += 5 * v; },
    // swing = null or [seconds since the blow began, number of the blow, is it the last one, seconds until the hit, whole length]
    update(h, dt, mine, swing) {
      time += dt; const born = h.state === 'titan', want = mine && h.hp > 0 && (born ? h.born > 0 : h.drive === 5 || h.state === 'slam' || (h.state === 'ult' && h.t > .2)); if (!want && K <= 0) return; if (!root) build();
      if (want && K <= 0) { yaw = h.yaw; pitch = -.9; roll = 0; fold = 1; foldV = 0; lift = 0; liftV = 3; sp = vy = turn = 0; H.set(h.x, .7, h.z); old.copy(H); for (const t of tails) t.P.forEach((p, i) => p.set(h.x - sin(yaw) * i * .1, .6 - i * .05, h.z - cos(yaw) * i * .1)); birth(h); }
      K = clamp(K + dt * (want ? 3.4 : -3.6)); h.bird = h.wyrm = root.visible = K > .1; if (!K) { h.bird = h.wyrm = false; plume(h.x, 1, h.z, 8, 3); return; } if (!dt) return;
      const ult = h.state === 'ult', slam = h.state === 'slam', dash = h.state === 'dash', soft = (r) => 1 - Math.exp(-dt * r); size += ((ult ? 1.35 : 1.06) - size) * soft(7);
      const sx = sin(h.yaw), sz = cos(h.yaw), run = Math.hypot(h.vx, h.vz), k = swing ? swing[0] / swing[3] : 0, u = swing ? clamp((swing[0] - swing[3] * .5) / (swing[4] - swing[3] * .5)) : 0, step = swing ? swing[1] : -1, last = swing?.[2];
      // ---- where it wants to be, and how it holds itself
      let y = 1.75, go = .15, nose = clamp(sp * .045, 0, .55), wantFold = 0, wantReach = clamp(sp * .05, 0, .5) * -1, wantSpin = 0, pace = 6.2 + clamp(sp, 0, 9) * .55, big = .62 - clamp((sp - 4) * .05, 0, .3), bow = 0;
      if (step === 0 || step === 1) { go = .3 + sin(u * Math.PI) * .9; y = 1.6; nose = .1; bow = -.15; }
      else if (step === 2) { go = k < 1 ? -.35 : .15; y = 1.95; nose = k < 1 ? -.5 : .12; bow = k < 1 ? -.55 : .30 * (1 - u); big = .35; pace = 13; }      // it draws its head back, then the fire shoots out of the beak
      else if (step === 3) { go = .3 + sin(u * Math.PI) * 1.3; y = 1.55; wantSpin = ease(u) * TAU; nose = .15; wantFold = .15; }                                                            // a roll with open wings
      else if (last) { if (k < 1) { y = 3.5; nose = -.6; go = .2; wantReach = -.3; } else { y = 1.05 + u * .5; nose = .8 * (1 - u); go = 1.5 * (1 - u); wantReach = 1.1; big = 1; } }
      if (dash) { go = .7; y = 1.35; nose = .5; wantFold = .85; wantReach = -.6; spin = 0; } if (h.state === 'hurt') { nose = -.8; go = -.4; y = 2.2; wantReach = .7; } if (h.state === 'special') { nose = -.45; big = 1; }
      if (slam) { y = h.y * .55 + 1.2; go = 0; const down = h.t > .34 && h.t < .6; wantFold = down ? .95 : 0; nose = down ? 1.25 : h.t < .34 ? -.9 : .1; wantReach = h.t > .55 ? 1.2 : -.4; big = 1; if (down) wantSpin = (h.t - .34) / .26 * TAU; }
      if (ult) { y = h.y + 1.5; go = 0; if (sp > 12) { wantFold = .3; nose = .25; } }
      if (born) { const r = h.born, up = ease(clamp(r / .32)) * (1 - ease(clamp((r - .62) / .38))); y = 1.75 + 2.4 * up - .9 * (1 - clamp(r * 5)); go = 0; wantFold = r < .30 ? .95 : -.12; nose = r < .30 ? -1.15 : -.22 * (1 - clamp((r - .7) * 4)); wantSpin = r < .34 ? ease(r / .34) * TAU * 2 : 0; big = r < .3 ? .15 : .42; wantReach = r > .3 ? .5 : -.4; }      // it shoots up, turning, and opens its wings in the sky (js/change.js)
      // ---- the place: like on a spring in the air; vy and sp are measured, so dives and flights of the powers look right by themselves
      T.set(h.x + sx * go * size, y + (slam ? 0 : sin(time * 2.3) * .10 - sin(beat) * .13 * (1 - fold)), h.z + sz * go * size); if (H.distanceTo(T) > 9) H.copy(T); H.lerp(T, soft(slam || dash || born || sp > 11 || swing ? 24 : 12)); H.y = Math.max(H.y, .75);
      const mx = (H.x - old.x) / dt, mz = (H.z - old.z) / dt; sp += (Math.min(26, Math.max(run, Math.hypot(mx, mz))) - sp) * soft(9); vy += (clamp((H.y - old.y) / dt, -16, 16) - vy) * soft(12); old.copy(H);
      const w = wrap(h.yaw - yaw); yaw += w * soft(14); turn += (clamp(-w * 1.5 - (mx * cos(yaw) - mz * sin(yaw)) * .035, -.85, .85) - turn) * soft(9); pitch += (nose - vy * .02 - pitch) * soft(swing || slam ? 20 : 9); spin = wantSpin ? wantSpin : 0; roll = turn + spin;
      reach += (wantReach - reach) * soft(18); foldV += (-190 * (fold - wantFold) - 17 * foldV) * Math.min(dt, .03); fold = clamp(fold + foldV * Math.min(dt, .03), -.18, 1.05); liftV += (-120 * lift - 12 * liftV) * Math.min(dt, .03); lift += liftV * Math.min(dt, .03);
      const grow = ease(clamp(K * 1.15)); body.position.copy(H); body.rotation.set(pitch, yaw, roll + (h.flash > 0 ? rnd(-.15, .15) : 0)); body.scale.setScalar(size * grow + .001);
      neck += (clamp(w * 1.4, -.8, .8) - neck) * soft(10); head.rotation.set(-pitch * .72 + bow + sin(time * 2.3) * .05, neck, -turn * .6);
      // ---- the wings: the beat goes down fast and up slowly, the outer half follows the inner one on a spring
      const up = cos(beat) > 0; beat += dt * pace * (cos(beat) < 0 ? 1.35 : .8); if (!up && cos(beat) > 0 && H.y < 2.6 && fold < .3) fx.dust(H.x, H.z, low ? 3 : 5, 4.5, '#d6ecff', .15);      /* the air of every beat blows over the ground */ const n = Math.max(1, Math.ceil(dt / .017)), q = dt / n;
      for (const g of wings) {
        let a = .16 + sin(beat) * big + lift, sweep = 0; if (step === 0 || step === 1) { const own = (step === 0) === (g.s < 0), c = clamp(k), t = clamp((k - .6) / 1.6); if (own) { a = .95 - ease(t) * 1.15; sweep = -.75 * (1 - ease(t)) * c + 1.35 * ease(t) * (1 - clamp((u - .75) * 4)); } else a = .35; }
        if (last && k >= 1) a = -.35 + u * .6; g.sweep += (sweep - g.sweep) * soft(26); const f = clamp(fold, -.2, 1.1); a = a * (1 - f) + f * -.30;
        for (let i = 0; i < n; i++) { g.v += (190 * (a * .85 - g.o) - 15 * g.v) * q; g.o += g.v * q; } const bend = clamp((g.o - a) * 1.25, -.75, .75) + .12 * (1 - f);
        g.a.rotation.set(-.10 + cos(beat) * .16 * (1 - f), g.s * (-g.sweep + f * .95), g.s * a); g.b.rotation.set(0, g.s * (-g.sweep * .45 + f * 1.15), g.s * bend);
      }
      for (const { o, s } of legs) { o.rotation.x = -reach + .45 + sin(time * 3 + s) * .06; o.rotation.z = s * (.06 + Math.max(0, reach) * .1); }
      // ---- the tail: three chains that hang from the body
      body.updateMatrixWorld(true); const drag = Math.exp(-dt * 5);
      for (const t of tails) {
        const P = t.P; P[0].set(t.s * .13, .04, -.72).applyMatrix4(body.matrixWorld);
        for (let i = 1; i <= N; i++) { const p = P[i], o = P[i - 1]; p.y -= dt * (1.5 + i * .12) * (1 - clamp(sp / 16)); const v = sin(time * 3.1 - i * .85 + t.s * 1.1) * dt * (.55 + sp * .05) * i * .5; p.x += (cos(yaw) * v - sin(yaw) * dt * 1.4 + cos(yaw) * t.s * dt * .55) * (1 + drag * .2); p.z += (-sin(yaw) * v - cos(yaw) * dt * 1.4 - sin(yaw) * t.s * dt * .55) * (1 + drag * .2); T.copy(p).sub(o); const d = T.length() || 1; p.copy(o).addScaledVector(T, GAP * size * Math.max(.2, grow) / d); p.y = Math.max(p.y, .14); }
        t.l.forEach((o, i) => { const s = size * grow * (i === N - 1 ? t.s ? .82 : 1 : .95) + .001; o.position.copy(P[i]); T.copy(P[i]).multiplyScalar(2).sub(P[i + 1]); o.lookAt(T); o.scale.setScalar(s); });
      }
      // ---- blue fire along the feathers
      flame.opacity = .22 + .08 * sin(time * 21) + .07 * sin(time * 13.7) + (h.flash > 0 ? .3 : 0) + (swing ? .12 : 0); glow.forEach((m, i) => m.position.set(0, .03 + .025 * sin(time * 15 + i), -.05 - .03 * sin(time * 11 + i * 2)));
      const cx = clamp(mx, -14, 14) * .35, cz = clamp(mz, -14, 14) * .35, hot = slam || dash || ult ? 1.7 : 1;      // flames keep a part of the speed of the bird
      for (let i = dt * (low ? 26 : 52) * (1 + sp * .07) * hot; i > 0; i--) if (Math.random() < i) { const g = wings[Math.random() < .5 ? 0 : 1], out = Math.random() < .65; W.set(g.s * rnd(.1, 1), .02, -rnd(.3, 1.2)).applyMatrix4((out ? g.b : g.a).matrixWorld); fire.flame(W.x, W.y, W.z, cx, rnd(.4, 1.6) + (slam ? 3 : 0), cz, rnd(.28, .62) * hot, rnd(.3, .55), 4, 2); }
      if (Math.random() < dt * (low ? 9 : 20)) { const t = tails[Math.floor(rnd(0, 3))], p = t.P[Math.floor(rnd(2, N + 1))]; fire.flame(p.x, p.y, p.z, cx * .5, rnd(.3, 1), cz * .5, rnd(.25, .5), rnd(.3, .5), 3, 2); }
    },
  };
}
