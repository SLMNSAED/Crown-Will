// The Dragon Fruit: the hero does not call a dragon, the hero IS the dragon. A long body made of rings follows the head like a rope.
// It is there for the whole Dragon Form (F), and for a moment in Dragon Fall (R) and Dragon Emperor (Q). While it is there the small hero is hidden (h.wyrm).
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';

const N = 17, GAP = .66, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(sin(a), cos(a));
const thick = i => i < 3 ? .66 + i * .11 : i < 10 ? 1 : 1 - (i - 9) / (N - 9) * .74;      // thin neck, strong middle, thin tail

export function makeDrake({ G, scene, fx, play, low, tell, fires }) {
  let told = 0;
  let root = null, head, jaw, tail, rings, legs, K = 0, size = 1, yaw = 0, pitch = 0, open = 0, blow = 0, bite = 0, time = 0, minis = [];
  const P = Array.from({ length: N + 1 }, () => new THREE.Vector3()), Q = P.map(() => new THREE.Vector3()), H = new THREE.Vector3(), T = new THREE.Vector3(), M = new THREE.Vector3();
  const part = n => makeStatic(n, { shadow: !low });
  function build() {
    root = new THREE.Group(); head = part('wyrmhead'); head.rotation.order = 'YXZ'; jaw = part('wyrmjaw'); jaw.position.set(0, -.13, .12); head.add(jaw); tail = part('wyrmtail'); rings = P.slice(1).map(() => part('wyrmbody')); legs = [];
    for (const i of [3, 9]) for (const s of [-1, 1]) { const l = part('wyrmleg'); l.position.set(s * .44, -.12, 0); l.rotation.z = s * .35; rings[i].add(l); legs.push({ l, s, i }); } root.add(head, tail, ...rings); root.visible = false; scene.add(root);
  }
  const burst = h => { for (let i = 0; i < 3; i++) fx.ring(h.x, .2 + i, h.z, 5 - i, i % 2 ? '#ffd23c' : '#ff4a2b', .5); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; fx.puff(h.x + sin(a), .4, h.z + cos(a), sin(a) * 5, rnd(3, 8), cos(a) * 5, ['#ff4a2b', '#ff8a2b', '#ffd23c'][i % 3], rnd(.5, 1), rnd(.4, .7)); } fx.dust(h.x, h.z, 12, 7); };
  return {
    get on() { return K > 0; }, get root() { return K > 0 ? root : null; },
    mouth() { return M; },
    roar(sec) { blow = Math.max(blow, sec); },
    clear() { K = 0; blow = 0; if (root) root.visible = false; if (G.hero) G.hero.wyrm = false; minis = []; },
    // swing = null or [how far the blow is (1 = it hits), number of the blow, is it the last one, fire instead of claws]
    update(h, dt, mine, swing) {
      time += dt; blow -= dt; for (const m of minis) wave(m, dt); minis = minis.filter(m => m.g.parent);
      const born = h.state === 'titan', want = mine && h.hp > 0 && (born ? h.born > 0 : h.drive === 5 || h.state === 'slam' || (h.state === 'ult' && h.t > .2)); if (!want && K <= 0) return;
      if (!root) build();
      if (want && K <= 0) { yaw = h.yaw; pitch = 0; H.set(h.x, 1.2, h.z); P.forEach((p, i) => p.set(h.x + sin(i * .9) * .5, .5 + i * .02, h.z + cos(i * .9) * .5)); play('roar'); burst(h); G.shake = Math.max(G.shake, .5); }
      K = clamp(K + dt * (want ? 2.6 : -3.4)); root.visible = h.wyrm = K > .12; if (!K) { h.wyrm = false; fx.dust(h.x, h.z, 8, 4, '#ffd9a0'); return; }
      const ult = h.state === 'ult', slam = h.state === 'slam', sp = Math.min(1, Math.hypot(h.vx, h.vz) / 6); size += ((ult ? 1.4 : 1.08) - size) * (1 - Math.exp(-dt * 7));
      // ---- the head: glides, darts forward and bites, rears up, dives
      let y = 1.95 + sin(time * 2.1) * .13, go = .55 + sp * .4, dip = 0, gap = .06, l = 0; const sx = sin(h.yaw), sz = cos(h.yaw);
      if (swing?.[3]) { const [k, , last] = swing; y = 1.55; go = .8 + (last ? -.5 * Math.max(0, 1 - k) + .6 * clamp(k) : 0); dip = last && k < 1 ? -.35 : .12; gap = .72 + sin(time * 42) * .06; }      // breathes fire
      else if (swing) { const [k, step, last] = swing; l = k < 1 ? (k < .45 ? -.35 * sin(k / .45 * Math.PI) : ((k - .45) / .55) ** 2) : Math.max(0, 1 - (k - 1) * 1.5); go += l * (last ? 2.5 : 1.8); y -= Math.max(0, l) * .75; dip = l * .3; gap = k < 1 ? .85 * clamp(k * 1.6) : .05; bite = step % 2 ? 1 : -1; if (last) dip -= .25; }
      if (blow > 0 || h.state === 'breath') { y = ult ? 3.1 : 1.75; go = ult ? .4 : .9; gap = .7 + sin(time * 40) * .05; dip = ult ? .34 : .04; }
      if (ult && blow <= 0) { y = 3.4; dip = -.35; gap = .5; } if (slam) { y = h.y * 1.15 + 1.1; go = .8; dip = clamp((H.y - y) * .9, -.9, 1.1); gap = dip > 0 ? .7 : .1; } if (h.state === 'dash') { go = 1.5; y = 1.35; gap = .3; } if (h.state === 'hurt') { go = -.3; y = 2.3; dip = -.5; gap = .5; }
      const q = 1 - Math.exp(-dt * (swing || slam || born || h.state === 'dash' ? 26 : 11)); T.set(h.x + sx * go * size, y * (ult ? 1 : size), h.z + sz * go * size); let to = h.yaw, calm = 1;
      if (born) { const r = h.born, c = clamp(r / .62), A = c * TAU * 1.6 + .3, m = clamp((r - .62) / .16), e = m * m * (3 - 2 * m), R = 2.2 - .9 * c, u = c * c * (3 - 2 * c); T.set(h.x + sin(A) * R, 1 + 4.7 * u, h.z + cos(A) * R).lerp(M.set(h.x + sx * 1.0, 2.7 - .6 * clamp((r - .85) * 7), h.z + sz * 1.0), e); if (m < .3) { to = A + Math.PI / 2; dip = -.45; } else dip = r < .9 ? -.10 : .08; gap = m > .5 ? .72 + sin(time * 42) * .06 : .15; calm = r < .75 ? .06 : .5; }      // it winds itself up around the place where the hero stood (js/change.js)
      if (H.distanceTo(T) > 9) { const d = T.clone().sub(H); H.copy(T); for (const p of P) p.add(d); } H.lerp(T, q); H.y = Math.max(H.y, .5);
      const w = wrap(to - yaw); yaw += w * (1 - Math.exp(-dt * 15)); pitch += (dip - pitch) * (1 - Math.exp(-dt * 18)); open += (gap - open) * (1 - Math.exp(-dt * 30));
      head.position.copy(H); head.rotation.set(pitch, yaw, clamp(-w, -.6, .6) * .7 + (swing ? bite * l * .35 : 0) + (h.flash > 0 ? rnd(-.2, .2) : 0)); head.scale.setScalar(size * clamp(K * 2) + .001); jaw.rotation.x = open; M.set(H.x + sin(yaw) * 1.15 * size, H.y - sin(pitch) * size - .1, H.z + cos(yaw) * 1.15 * size);
      // ---- the body: at rest it lies in a loose ring around its place, on the way it is pulled behind the head
      P[0].set(H.x - sin(yaw) * .12, H.y, H.z - cos(yaw) * .12); const rest = (1 - Math.exp(-dt * 3.2)) * (1 - sp * .85) * calm, R = 2.5 * size;
      for (let i = 1; i <= N; i++) {
        const p = P[i], o = P[i - 1], s = thick(i - 1) * size, a = yaw + Math.PI * .5 * Math.min(1, i / 4) + Math.max(0, i - 4) * .27, r = R * Math.min(1, i / 4), up = i < 5 ? H.y + (1.0 - H.y) * (i / 5) + .25 : 1.0 - (i - 5) * .035 + (i > N - 4 ? (i - N + 4) * .16 : 0);
        p.x += (h.x + sin(a) * r - p.x) * rest; p.z += (h.z + cos(a) * r - p.z) * rest; p.y += (up + h.y * .8 - p.y) * Math.max(rest, (1 - Math.exp(-dt * 2.5)) * calm);
        T.copy(p).sub(o); const d = T.length() || 1; p.copy(o).addScaledVector(T, GAP * size * Math.max(.25, K) * (.55 + .45 * thick(i - 1)) / d); p.y = Math.max(p.y, .42 * s);
      }
      for (let i = 0; i <= N; i++) { const b = P[Math.max(0, i - 1)], c = P[Math.min(N, i + 1)], dx = c.x - b.x, dz = c.z - b.z, d = Math.hypot(dx, dz) || 1, v = sin(time * (3.2 + sp * 5) - i * .62) * .2 * clamp(i / 4) * size; Q[i].set(P[i].x + dz / d * v, P[i].y + cos(time * (2.6 + sp * 4) - i * .62) * .13 * clamp(i / 4), P[i].z - dx / d * v); }
      for (let i = 0; i < N; i++) { const o = rings[i], k = clamp(K * 2.6 - i * .09); o.position.copy(Q[i + 1]); o.lookAt(Q[i]); o.scale.setScalar(thick(i) * size * k + .001); o.visible = k > .01; }
      tail.position.copy(Q[N]); T.copy(Q[N]).multiplyScalar(2).sub(Q[N - 1]); T.subVectors(Q[N - 1], Q[N]).add(Q[N]); tail.lookAt(T); tail.scale.setScalar(size * .62 * clamp(K * 2.6 - 1.5) + .001);
      for (const { l: o, s, i } of legs) o.rotation.x = .25 + sin(time * (3 + sp * 7) + s + i) * (.18 + sp * .3) - (swing && !swing[3] && i === 3 && s === bite ? Math.max(0, l) * 1.7 : 0) - (slam ? .8 : 0);
      if (Math.random() < dt * (low ? 8 : 18)) { const p = Q[Math.floor(rnd(1, N))]; fx.puff(p.x, p.y + .4, p.z, 0, rnd(1, 2.4), 0, Math.random() < .5 ? '#ff7a2b' : '#ffd23c', rnd(.14, .32), .45); }
    },
    // fire out of the mouth
    flame(n = 3, wide = .2, v = 26) { if (Math.abs(time - told) > .09) { told = time; tell('fire', ...[M.x, M.y, M.z, yaw, wide, v].map(q => Math.round(q * 100) / 100)); } this.gust(M, yaw, n, wide, v); },
    ghost(x, y, z, a, wide, v) { this.gust({ x, y, z }, a, low ? 7 : 12, wide, v); },      // the fire of a friend
    gust(M, yaw, n, wide, v) { const F = fires('red'); for (let i = 0; i < n; i++) { const b = yaw + rnd(-wide, wide), q = rnd(.45, 1.1), s = q * v * 1.25, o = rnd(0, .9); F.flame(M.x + sin(b) * o, M.y, M.z + cos(b) * o, sin(b) * s, -M.y * rnd(1, 2.2), cos(b) * s, .45 + q * rnd(.4, .9), rnd(.32, .56), 5, 2.4); } },      // real tongues of fire: thin at the mouth, wide and licking at the end
    // a smaller dragon made of fire, as something that flies: its body winds while it goes
    mini(s = .6) { const g = new THREE.Group(), l = [part('wyrmhead'), ...Array.from({ length: 8 }, () => part('wyrmbody')), part('wyrmtail')]; l.forEach((o, i) => { o.scale.setScalar(s * (i ? i > 8 ? .5 : 1 - i * .07 : 1.1)); g.add(o); }); const j = part('wyrmjaw'); j.position.set(0, -.13, .12); j.rotation.x = .7; l[0].add(j); const m = { g, l, s, t: rnd(0, 6), fresh: true }; wave(m, 0); minis.push(m); return g; },
  };
  function wave(m, dt) { m.t += dt * 9; m.l.forEach((o, i) => { const f = j => T.set(sin(m.t - j * .75) * .55 * Math.min(1, j / 2) * m.s, cos(m.t * .8 - j * .75) * .4 * Math.min(1, j / 2) * m.s, -j * .62 * m.s); o.position.copy(f(i)); if (i) { const a = f(i - 1).clone(), b = f(i); o.rotation.set(-Math.atan2(a.y - b.y, a.z - b.z), Math.atan2(a.x - b.x, a.z - b.z), 0); } }); }
}