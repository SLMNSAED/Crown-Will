// Poses. Each bone turns quickly towards a target angle [x, y, z]; quick turns between few strong poses give the anime feel.
// Arms: x -1.5 = straight forward, y = swing sideways. Elbow bends with negative x, knee with positive x.
const REST = { hips: [0, 0, 0], torso: [0, 0, 0], head: [0, 0, 0], armR: [-.15, 0, -.22], armL: [-.1, 0, .22], foreR: [-.45, 0, 0], foreL: [-.4, 0, 0], legR: [0, 0, -.06], legL: [0, 0, .06], shinR: [.05, 0, 0], shinL: [.05, 0, 0], weapon: [.35, 0, 0], cape: [.06, 0, 0] };
const LUNGE = { legR: [.55, 0, -.1], shinR: [.35, 0, 0], legL: [-.75, 0, .1], shinL: [.75, 0, 0] };
export const POSES = {
  punch1a: { torso: [.1, -.7, 0], head: [0, .5, 0], armR: [.5, 0, -.45], foreR: [-1.9, 0, 0], armL: [-1.2, .2, .1], foreL: [-1.3, 0, 0], legR: [.35, 0, -.1], legL: [-.4, 0, .1], shinL: [.4, 0, 0] },
  punch1b: { torso: [.25, .75, 0], head: [-.1, -.6, 0], armR: [-1.55, -.75, 0], foreR: [0, 0, 0], armL: [.5, 0, .45], foreL: [-1.9, 0, 0], cape: [.7, 0, 0], ...LUNGE },
  punch2b: { torso: [.25, -.75, 0], head: [-.1, .6, 0], armL: [-1.55, .75, 0], foreL: [0, 0, 0], armR: [.5, 0, -.45], foreR: [-1.9, 0, 0], cape: [.7, 0, 0], legL: [.55, 0, .1], shinL: [.35, 0, 0], legR: [-.75, 0, -.1], shinR: [.75, 0, 0] },
  hat: { torso: [-.08, .1, 0], head: [.12, .1, .04], armR: [-2.35, .55, 0], foreR: [-1.25, .2, 0], armL: [.25, 0, .62], foreL: [-1.25, 0, -1.0], legR: [0, 0, -.14], legL: [0, 0, .14], cape: [.45, 0, 0] },
  kick: { torso: [-.45, -.5, 0], head: [.3, .4, 0], armR: [-.4, 0, -1.0], armL: [-.6, 0, 1.0], foreR: [-.9, 0, 0], foreL: [-.9, 0, 0], legR: [-1.75, 0, -.1], shinR: [.05, 0, 0], legL: [.25, 0, .1], shinL: [.2, 0, 0] },
  kick2: { torso: [-.45, .6, 0], head: [.3, -.5, 0], armR: [-.6, 0, -1.0], armL: [-.4, 0, 1.0], foreR: [-.9, 0, 0], foreL: [-.9, 0, 0], legL: [-1.75, 0, .1], shinL: [.05, 0, 0], legR: [.25, 0, -.1], shinR: [.2, 0, 0] },
  heel: { torso: [-.15, 0, 0], head: [.15, 0, 0], armR: [.5, 0, -.9], armL: [.5, 0, .9], legR: [-2.6, 0, 0], shinR: [0, 0, 0], legL: [.15, 0, .1], shinL: [.15, 0, 0], cape: [.9, 0, 0] },
  palm: { torso: [.25, .4, 0], head: [-.1, -.3, 0], armR: [-1.55, .1, 0], foreR: [0, 0, 0], armL: [-1.45, -.1, 0], foreL: [0, 0, 0], legR: [-.6, 0, -.15], shinR: [.5, 0, 0], legL: [.6, 0, .15], shinL: [.4, 0, 0] },
  slash1a: { torso: [.1, -.8, 0], armR: [-1.4, -1.9, 0], foreR: [-.3, -1.5, 0], weapon: [1.5, 0, 0], armL: [-.9, .2, .3], legR: [.3, 0, -.1], legL: [-.3, 0, .1] },
  slash1b: { torso: [.25, .75, 0], armR: [-1.45, 1.0, 0], foreR: [-.1, -1.5, 0], weapon: [1.5, 0, 0], armL: [.6, 0, .7], cape: [.7, 0, 0], ...LUNGE },
  slash2b: { torso: [.2, -.8, 0], armR: [-1.5, -1.6, 0], foreR: [-.1, 1.5, 0], weapon: [1.5, 0, 0], armL: [-.8, 0, .5], cape: [.7, 0, 0], legL: [.5, 0, .1], shinL: [.4, 0, 0], legR: [-.7, 0, -.1], shinR: [.7, 0, 0] },
  slash3a: { torso: [-.3, 0, 0], head: [.2, 0, 0], armR: [-2.9, 0, 0], foreR: [-.6, 0, 0], weapon: [1.2, 0, 0], armL: [-2.6, 0, .1], legR: [.4, 0, -.1], shinR: [1.2, 0, 0], legL: [-.5, 0, .1], shinL: [1.3, 0, 0], cape: [1.1, 0, 0] },
  slash3b: { torso: [.6, 0, 0], head: [-.35, 0, 0], armR: [-.75, .15, 0], foreR: [-.05, 0, 0], weapon: [1.45, 0, 0], armL: [-.7, -.2, .1], cape: [.9, 0, 0], ...LUNGE },
  spin: { torso: [.15, -.2, 0], armR: [-1.45, -1.5, 0], foreR: [-.05, 1.5, 0], weapon: [1.5, 0, 0], armL: [-1.4, 1.4, 0], cape: [1.3, 0, 0], legR: [.3, 0, -.3], legL: [-.3, 0, .3], shinR: [.5, 0, 0], shinL: [.5, 0, 0] },
  charge: { hips: [0, 0, 0], torso: [.35, -.6, 0], head: [-.3, .5, 0], armR: [.4, -.4, -.3], foreR: [-.9, 0, 0], weapon: [.9, 0, 0], armL: [-1.1, -.7, 0], foreL: [-.9, 0, 0], legR: [.5, 0, -.2], shinR: [.7, 0, 0], legL: [-.9, 0, .2], shinL: [1.1, 0, 0] },
  dashIn: { torso: [.95, 0, 0], head: [-.7, 0, 0], armR: [-1.2, 0, -.3], foreR: [-1.5, 0, 0], armL: [.8, 0, .4], foreL: [-1.2, 0, 0], weapon: [.4, 0, 0], legR: [-1.3, 0, -.05], shinR: [1.7, 0, 0], legL: [.7, 0, .05], shinL: [.7, 0, 0], cape: [.3, 0, 0] },
  skid: { torso: [-.3, .35, 0], head: [.25, -.3, 0], armR: [.5, 0, -.9], foreR: [-.5, 0, 0], armL: [-1.0, 0, .8], foreL: [-.4, 0, 0], weapon: [.3, 0, 0], legL: [-.95, 0, .14], shinL: [.15, 0, 0], legR: [.15, 0, -.2], shinR: [1.15, 0, 0], cape: [1.2, 0, 0] },
  dash: { torso: [.75, 0, 0], head: [-.6, 0, 0], armR: [1.0, 0, -.3], foreR: [-.2, 0, 0], armL: [1.0, 0, .3], foreL: [-.2, 0, 0], weapon: [.2, 0, 0], legR: [.9, 0, 0], shinR: [.5, 0, 0], legL: [-.8, 0, 0], shinL: [1.2, 0, 0], cape: [1.3, 0, 0] },
  aim: { torso: [0, -.25, 0], head: [.05, .2, 0], armR: [-1.5, .15, 0], foreR: [0, 0, 0], weapon: [1.5, 0, 0], armL: [-1.4, -.45, 0], foreL: [-.2, 0, 0], legR: [.25, 0, -.12], legL: [-.25, 0, .12] },
  recoil: { torso: [-.2, -.25, 0], head: [0, .2, 0], armR: [-1.95, .15, 0], foreR: [0, 0, 0], weapon: [1.5, 0, 0], armL: [-1.7, -.45, 0], foreL: [-.2, 0, 0], legR: [.35, 0, -.12], legL: [-.25, 0, .12] },
  hurt: { torso: [-.45, .3, 0], head: [-.4, 0, .15], armR: [-.6, 0, -.9], armL: [-.6, 0, .9], legR: [-.3, 0, -.15], legL: [.2, 0, .15], shinL: [.5, 0, 0] },
  dead: { torso: [-.2, 0, 0], head: [-.3, .3, 0], armR: [-2.4, 0, -.9], armL: [-2.4, 0, .9], legR: [-.3, 0, -.3], legL: [-.1, 0, .3], shinR: [.4, 0, 0], shinL: [.2, 0, 0] },
  jump: { torso: [.2, 0, 0], armR: [-2.6, 0, -.3], armL: [-2.2, 0, .5], legR: [-.9, 0, 0], shinR: [1.4, 0, 0], legL: [.2, 0, 0], shinL: [1.0, 0, 0], cape: [1.2, 0, 0] },
  roar: { torso: [-.3, 0, 0], head: [-.35, 0, 0], armR: [-.6, 0, -1.3], foreR: [-.9, 0, 0], armL: [-.6, 0, 1.3], foreL: [-.9, 0, 0], legR: [0, 0, -.3], legL: [0, 0, .3], cape: [.5, 0, 0] },
  win: { torso: [-.1, 0, 0], head: [-.15, 0, 0], armR: [-3.0, 0, -.15], foreR: [0, 0, 0], weapon: [1.5, 0, 0], armL: [-.2, 0, .8], foreL: [-1.7, 0, -.6], legR: [0, 0, -.15], legL: [0, 0, .15] },
};

const P = {};
function base(a) {                                    // idle and run, mixed by speed
  const r = Math.min(1, a.run), s = Math.sin(a.phase), c = Math.cos(a.phase), b = Math.sin(a.time * 2.6), H = a.heavy;
  for (const k in REST) P[k] = REST[k].slice();
  P.torso[0] = b * .025 + r * (H ? .2 : .38); P.torso[1] = r * s * .12; P.head[0] = -r * (H ? .1 : .28);
  P.legR[0] = s * .95 * r; P.legL[0] = -s * .95 * r;
  P.shinR[0] = .08 + r * (.55 + .65 * c); P.shinL[0] = .08 + r * (.55 - .65 * c);
  if (/^(hero|suit_)/.test(a.name) && a.armed !== false) {                            // runs with the sword held low behind
    P.armR[0] = -.15 + r * .95; P.armR[2] = -.22 - r * .12; P.foreR[0] = -.45 + r * .2; P.weapon[0] = .35 + r * .5; P.armL[0] = -.1 - r * s * .9; P.foreL[0] = -.4 - r * .8;
  } else { P.armR[0] = -.2 + s * .6 * r - (H ? .35 : .2); P.armL[0] = -.1 - s * .7 * r; P.foreR[0] = -.7; if (a.role === 'gunner' || a.name === 'gunner') { P.weapon[0] = .1; P.foreR[0] = -1; P.armL[0] = -.7; P.foreL[0] = -.9; } }
  P.armR[2] += b * .03; P.armL[2] -= b * .03;
  P.cape[0] = .08 + r * .75 + Math.sin(a.time * 9) * .06 * (r + .3);
  return P;
}

// a = { name, bones, run, phase, time, heavy, pose, rate }
export function animate(a, dt) {
  a.time += dt; a.phase += dt * a.run * (a.heavy ? 8.5 : 13);
  const T = base(a), over = a.pose && (typeof a.pose === 'string' ? POSES[a.pose] : a.pose), k = 1 - Math.exp(-dt * (over ? a.rate || 26 : 14));
  for (const n in a.bones) {
    const t = (over && over[n]) || T[n], r = a.bones[n].rotation; if (!t) continue;
    r.x += (t[0] - r.x) * k; r.y += (t[1] - r.y) * k; r.z += (t[2] - r.z) * k;
  }
  const bob = Math.abs(Math.cos(a.phase)) * .07 * Math.min(1, a.run);
  a.bones.hips.position.y = a.bones.hips.userData.y0 + (over ? (over.legL && over.shinL && over.shinL[0] > .6 ? -.09 : 0) : bob - .02 * Math.sin(a.time * 2.6) * (1 - Math.min(1, a.run)));
}
export function animState(ch, heavy = false) { return Object.assign(ch, { run: 0, phase: Math.random() * 6, time: Math.random() * 6, heavy, pose: null, rate: 26 }); }
