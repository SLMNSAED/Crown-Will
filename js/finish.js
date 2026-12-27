// The last blow against a captain: the world nearly stands still and the camera flies. Every captain gets one of six flights, always the same one.
import * as THREE from './vendor/three.module.min.js';
export const LONG = 2.3;                                        // seconds
const FREEZE = .16, SLOW = .15, P = new THREE.Vector3(), L = new THREE.Vector3(), BOX = new THREE.Box3(), SIZE = new THREE.Vector3(), ease = t => t * t * (3 - 2 * t);
// t from 0 to 1, s = size of the captain, a = direction from the hero to the captain; [x, y, z] of the camera as seen from the captain, and how high it looks
const FLIGHT = [
  (t, s, a) => [Math.sin(a + 2.2 - t * 2.4) * 4.6 * s, 1.1 * s + t, Math.cos(a + 2.2 - t * 2.4) * 4.6 * s, 1.2 * s],                    // once round them
  (t, s, a) => [Math.sin(a + .9) * (2.9 + t) * s, .35, Math.cos(a + .9) * (2.9 + t) * s, 1.7 * s],                                     // from the ground up
  (t, s, a) => [Math.sin(a + t * 2) * 2.2 * s, (3 + 5 * t) * s, Math.cos(a + t * 2) * 2.2 * s + 1, .6 * s],                              // turning, up into the sky
  (t, s, a) => [Math.sin(a + 1.57) * 4 * s + Math.sin(a) * (t * 5 - 3.5), 1.3 * s, Math.cos(a + 1.57) * 4 * s + Math.cos(a) * (t * 5 - 3.5), 1.2 * s],      // along the blow
  (t, s, a) => { const d = (8 - 5.4 * ease(Math.min(1, t * 2.4)) + t * .8) * s; return [Math.sin(a + .5) * d, 1.6 * s, Math.cos(a + .5) * d, 1.5 * s]; },  // a crash towards the face
  (t, s, a) => [-Math.sin(a + .35) * (4.2 - t) * s, (1.5 + 1.4 * t) * s, -Math.cos(a + .35) * (4.2 - t) * s, 1.1 * s],                    // over the shoulder of the hero
];
export function makeFinish({ G, fx, play, UI, bounds }) {
  let F = null; const hidden = new Set(), back = () => { for (const o of hidden) o.visible = true; hidden.clear(); };
  return {
    get on() { return F; }, clear() { F = null; back(); },
    start(f, i, name) {
      const h = G.hero, c = f.K.color || '#ffd23c'; F = { f, t: 0, way: FLIGHT[i % FLIGHT.length], a: Math.atan2(f.x - h.x, f.z - h.z), s: Math.min(2, f.K.scale), n: 0, c, x: f.x, z: f.z }; f.vy = Math.max(f.vy, 9); h.inv = Math.max(h.inv, LONG); G.cine = null; G.slow = 0; G.stop = 0;
      play('boom'); play('heavy'); play('ult'); UI.dark(LONG, '#0c0610', .5); fx.star(f.x, 1.3 * F.s, f.z, .7, '#ffffff'); for (let k = 0; k < 4; k++) fx.ring(f.x, .2 + k * .6, f.z, 8 - k, k % 2 ? '#ffffff' : c, .6 + k * .12); fx.burst(f.x, 1.3 * F.s, f.z, c, 26, 13, .06); UI.cutin(name.toUpperCase() + ' FALLS!');
    },
    rate(raw) {                                              // how fast the world runs now
      if (!F) return 1; F.t += raw; G.hero.inv = Math.max(G.hero.inv, .4); const { f, c } = F; if ((F.n -= raw) < 0 && F.t < LONG * .7) { F.n = .1; fx.spark(f.x, 1 + f.y, f.z, (Math.random() - .5) * 26, Math.random() * 12, (Math.random() - .5) * 26, Math.random() < .5 ? c : '#ffffff', .045, .5, 8, 4); } if (F.t > LONG) { F = null; back(); return 1; }
      return F.t < FREEZE ? .01 : F.t < LONG * .72 ? SLOW : SLOW + (1 - SLOW) * ease((F.t / LONG - .72) / .28);
    },
    camera(cam, tall) {
      if (!F) return false; const t = Math.min(1, F.t / LONG), { f } = F, x = f.x, z = f.z, o = F.way(t, F.s * (tall ? 1.4 : 1.1), F.a); const [lo, hi, half] = bounds(x); P.set(Math.max(lo, Math.min(hi, x + o[0])), Math.max(.3, o[1]), Math.max(-half, z + Math.sqrt(o[2] * o[2] + 1.5))); /* always from the open side: houses stand behind and at the ends */ const q = F.t < .3 ? .06 : .015; P.x += (Math.random() - .5) * q; P.y += (Math.random() - .5) * q; cam.position.copy(P); for (const { obj } of G.vis) if (!hidden.has(obj)) { BOX.setFromObject(obj); if (Math.max(...BOX.getSize(SIZE)) < 30 && BOX.expandByScalar(.8).containsPoint(P)) { obj.visible = false; hidden.add(obj); } } /* a giant fist must not fill the picture */ cam.lookAt(L.set(x, o[3] * .8 + f.y * .6, z)); return true;
    },
  };
}