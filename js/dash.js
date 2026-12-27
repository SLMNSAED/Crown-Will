// The dash: a body with weight. A burst of speed that fades, a slide at the end, a bounce off walls, barrels that burst,
// light enemies that are pushed aside; and the look of it: stretch and squash on a spring, lean, afterimages, a small camera kick.
import * as THREE from './vendor/three.module.min.js';
import { makeChar } from './models.js';

const SPEED = 30, FADE = 4.8, TIME = .2, SLIDE = .28;       // metres per second at the start, how fast it fades, seconds of dash, seconds of slide
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function makeDash({ G, fx, play, input, scene, cam, breakProp, color, low }) {
  // ---- afterimages: copies of the hero in one plain colour that stay behind and fade
  let ghosts = [], owner = null, turn = 0, next = 0, kick = 0;
  function build(ch) {
    for (const g of ghosts) { g.mat.dispose(); g.ch.dispose(); } owner = ch; turn = 0;
    ghosts = Array.from({ length: low ? 2 : 4 }, () => {
      const g = makeChar(ch.name), mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), skins = g.body.children.filter(m => m.isSkinnedMesh); g.mat.dispose(); g.mat = mat;
      skins[0].material = mat; skins[0].castShadow = skins[0].receiveShadow = false; skins[1].removeFromParent();
      for (const o of ch.bones.head.children) if (!o.isBone && o.children[0]?.geometry) { const hat = new THREE.Mesh(o.children[0].geometry, mat); hat.position.copy(o.position); hat.rotation.copy(o.rotation); hat.scale.copy(o.scale); g.bones.head.add(hat); }
      g.root.visible = false; scene.add(g.root); return { ch: g, mat, life: 0 };
    });
  }
  function ghost(h) {
    if (owner !== h.ch) build(h.ch); const g = ghosts[turn++ % ghosts.length], a = h.ch, b = g.ch;
    b.root.position.copy(a.root.position); b.root.rotation.copy(a.root.rotation); b.root.scale.copy(a.root.scale); b.body.rotation.copy(a.body.rotation); b.body.position.copy(a.body.position);
    for (const n in b.bones) { const s = a.bones[n]; b.bones[n].position.copy(s.position); b.bones[n].rotation.copy(s.rotation); b.bones[n].scale.copy(s.scale); }
    g.mat.color.set(turn % 2 ? color() : '#ffffff'); g.life = .3; b.root.visible = true;
  }
  const spring = (h, v) => { h.sqv = (h.sqv || 0) + v; };
  function stop(h, keep) {                                 // the feet dig in: the speed that is left becomes a slide
    h.state = 'free'; h.slide = SLIDE; h.vx *= keep; h.vz *= keep; h.y = 0; spring(h, -8);
  }
  return {
    ghost,
    start(h) {
      h.dashed = new Set(); h.pace = 1; h.ch.pose = 'dashIn'; h.ch.rate = 70; h.slide = 0; next = 0; spring(h, 9); if (!calm) kick = 1; play('dash');
      fx.dust(h.x - h.dirX * .4, h.z - h.dirZ * .4, 7, 3.5); fx.ring(h.x - h.dirX * .3, .14, h.z - h.dirZ * .3, 2.1, '#ffffff', .24);
      for (let i = 0; i < 5; i++) fx.puff(h.x, .2, h.z, -h.dirX * rnd(3, 7) + rnd(-1.4, 1.4), rnd(.4, 1.6), -h.dirZ * rnd(3, 7) + rnd(-1.4, 1.4), '#fff3dc', rnd(.18, .34), .4);
    },
    // one step of the dash; mag = how far the stick is pushed
    run(h, dt, mag) {
      let bank = 0; if (mag > .3) { const a = Math.atan2(h.dirX, h.dirZ), d = wrap(Math.atan2(input.x, input.y) - a), s = clamp(d, -5 * dt, 5 * dt); if (Math.abs(d) < 2.2) { h.dirX = Math.sin(a + s); h.dirZ = Math.cos(a + s); h.yaw = a + s; bank = clamp(d, -1, 1); } }
      const v = SPEED * Math.exp(-FADE * h.t) * h.pace; h.vx = h.dirX * v; h.vz = h.dirZ * v; h.y = Math.sin(Math.min(1, h.t / TIME) * Math.PI) * .2; h.bank = bank;
      if (h.t > .045) h.ch.pose = 'dash';
      if (h.t >= next) { next = h.t + .042; if (dt > 0 && !h.wyrm) ghost(h); }
      for (let i = 0; i < 2; i++) fx.spark(h.x + rnd(-.35, .35), rnd(.3, 1.7), h.z + rnd(-.35, .35), -h.dirX, 0, -h.dirZ, i ? '#ffffff' : color(), .035, .22, 22, 0);
      if (G.mode === 'play') {
        for (const p of G.props) if (!p.dead && (p.type === 'barrel' || p.type === 'crate') && Math.hypot(p.x - h.x - h.dirX * .3, p.z - h.z - h.dirZ * .3) < p.r + h.r + .35) { breakProp(p); h.pace *= .88; G.shake = Math.max(G.shake, .28); if (G.tutor) G.tutor.smashed++; }
        for (const f of G.foes) if (f.alive && !f.K.heavy && !(f.frozen > 0) && f.state !== 'jump' && !h.dashed.has(f)) {      // shoulder first: they fly aside, but it does not hurt them
          const dx = f.x - h.x, dz = f.z - h.z; if (Math.hypot(dx, dz) > f.r + h.r + .3) continue; h.dashed.add(f); h.pace *= .93; const side = Math.sign(h.dirZ * dx - h.dirX * dz) || 1;
          f.vx += h.dirX * 7 + h.dirZ * side * 8; f.vz += h.dirZ * 7 - h.dirX * side * 8; fx.star(f.x, 1.1, f.z, .6, '#ffffff'); fx.dust(f.x, f.z, 4, 2.5); play('hit');
        }
      }
      if (h.t > TIME) { stop(h, .62); h.chain = Math.max(h.chain, 0); return true; }
    },
    // after the move: something hard was in the way
    after(h, ox, oz, dt) {
      if (h.state !== 'dash' || h.t < .03 || dt < .002) return; const want = Math.hypot(h.vx, h.vz) * dt, got = Math.hypot(h.x - ox, h.z - oz); if (got > want * .3) return;
      stop(h, -.34); spring(h, -7); play('bump'); G.shake = Math.max(G.shake, .4); kick = 0; fx.star(h.x + h.dirX * .5, 1, h.z + h.dirZ * .5, 1, '#ffffff'); fx.dust(h.x + h.dirX * .4, h.z + h.dirZ * .4, 9, 4.5);
    },
    // the slide after the dash: how well the feet hold the ground (1 = normal)
    grip(h, dt, mag) {
      if (!(h.slide > 0)) return 1; h.slide -= dt; const v = Math.hypot(h.vx, h.vz); if (v > 2.5 && Math.random() < dt * 60) fx.puff(h.x + rnd(-.2, .2), .08, h.z + rnd(-.2, .2), h.vx * .25, rnd(.5, 1.3), h.vz * .25, '#fff3dc', rnd(.14, .28), .35);
      return 1 - (mag > .3 ? .4 : .74) * Math.max(0, h.slide) / SLIDE;      // whoever steers gets the feet back sooner
    },
    pose: (h, mag) => h.slide > .06 && mag < .3 ? 'skid' : null,
    // stretch, squash and lean of the whole body, every frame
    body(h, dt) {
      const b = h.ch.body.rotation, n = Math.max(1, Math.ceil(dt / .017)), s = dt / n; h.sq ||= 0; h.sqv ||= 0; for (let i = 0; i < n; i++) { h.sqv += (-420 * h.sq - 24 * h.sqv) * s; h.sq = clamp(h.sq + h.sqv * s, -.3, .36); }
      if (Math.abs(h.sq) + Math.abs(h.sqv) < .004) h.sq = h.sqv = 0; h.ch.root.scale.set(h.big * (1 - h.sq * .4), h.big * (1 - Math.abs(h.sq) * .4), h.big * (1 + h.sq));
      if (h.state === 'dead') return; const on = h.state === 'dash', k = 1 - Math.exp(-dt * 20), x = on ? .24 : h.slide > .06 && h.ch.pose === 'skid' ? -.2 : 0, z = on ? -(h.bank || 0) * .45 : 0;
      b.x += (x - b.x) * k; b.z += (z - b.z) * k; if (!on && Math.abs(b.x) + Math.abs(b.z) < .003) b.x = b.z = 0;
    },
    tick(raw) {                                            // runs in every mode: fades the afterimages and gives the camera back
      const on = G.mode === 'play' || G.mode === 'deck'; for (const g of ghosts) if (g.life > 0) { g.life = on ? g.life - raw : 0; g.mat.opacity = Math.max(0, g.life) * 1.5; if (g.life <= 0) g.ch.root.visible = false; }
      kick = on ? Math.max(0, kick - raw * 3.2) : 0; const z = 1 - .075 * kick * kick; if (cam.zoom !== z) { cam.zoom = z; cam.updateProjectionMatrix(); }
    },
  };
}
