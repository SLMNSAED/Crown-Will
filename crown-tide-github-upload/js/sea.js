// The secrets of the sea: what waits on a voyage besides ships. Every voyage has one of three: a sea beast, a storm or a bounty hunter,
// and once per chapter a small island with a treasure lies next to the way.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';

const sin = Math.sin, rnd = (a, b) => a + Math.random() * (b - a);
// which secret belongs to this voyage: fixed for the first try of a chapter, by chance after that
export const secretOf = (cleared, last, again) => cleared < 4 ? '' : ['beast', 'storm', 'hunter'][again || cleared > last ? Math.floor(rnd(0, 3)) : cleared % 3];

// the beast: head and neck, two arches of the body and the tail. z = 0 is the water line
export function makeBeast(wide = false) {
  const g = new THREE.Group(), head = makeStatic('beasthead', { world: true }), a = makeStatic('beasthump', { world: true }), b = makeStatic('beasthump', { world: true }), tail = makeStatic('beasttail', { world: true }); head.rotation.order = 'YXZ'; g.add(head, a, b, tail);
  if (wide) { a.position.set(-8.5, 0, -4); b.position.set(8.5, 0, -4); tail.position.set(15, 0, -3); } else { a.rotation.y = b.rotation.y = Math.PI / 2; a.position.z = -4.5; b.position.z = -11; tail.position.z = -15.5; tail.rotation.y = Math.PI / 2; }
  const swim = t => { a.position.y = sin(t * 1.5) * .5; b.position.y = sin(t * 1.5 + 1.6) * .5; tail.position.y = sin(t * 1.5 + 3) * .6; tail.rotation.z = sin(t * 2.2) * .16; };
  return { g, head, swim, idle(t) { swim(t); head.rotation.set(sin(t * 1.1) * .05, sin(t * .7) * .16, sin(t * .9) * .05); head.position.y = sin(t * 1.3) * .3; } };
}
const water = new THREE.MeshBasicMaterial({ color: '#4fc0ff' }), ball = new THREE.IcosahedronGeometry(1, 2);
export const waterBall = r => { const m = new THREE.Mesh(ball, water); m.scale.setScalar(r); return m; };

// a treasure chest with a lid that opens
export function makeChest(scale = 1) { const g = new THREE.Group(), lid = makeStatic('chestlid'); lid.position.set(0, .86, -.47); g.add(makeStatic('chest'), lid); g.scale.setScalar(scale); return { g, open: k => { lid.rotation.x = -1.9 * k; } }; }
export function makeIslet() { const g = makeStatic('islet', { world: true, shadow: false }), c = makeChest(1.15); g.scale.setScalar(1.4); c.g.position.set(1.4, .72, 1.1); g.add(c.g); return { g, chest: c }; }

// rain: short lines that fall around the camera
export function makeRain(scene) {
  const N = 460, P = new Float32Array(N * 6), g = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(P, 3), l = Array.from({ length: N }, () => [rnd(-24, 24), rnd(0, 26), rnd(-24, 24), rnd(30, 44)]); g.setAttribute('position', a);
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#d6ebff', transparent: true, opacity: 0, depthWrite: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m);
  return (k, dt, x, z) => { m.visible = k > .02; if (!m.visible) return; m.material.opacity = .6 * k; m.position.set(x, -3, z); l.forEach((p, i) => { p[1] -= p[3] * dt; if (p[1] < 0) { p[1] += 26; p[0] = rnd(-24, 24); p[2] = rnd(-24, 24); } P[i * 6] = p[0]; P[i * 6 + 1] = p[1]; P[i * 6 + 2] = p[2]; P[i * 6 + 3] = p[0] + .16; P[i * 6 + 4] = p[1] + 1.1; P[i * 6 + 5] = p[2]; }); a.needsUpdate = true; };
}
