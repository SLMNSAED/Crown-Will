// How every attack moves. A clip is a line of key frames: pose@time and what the whole body does there.
//   y = height, p = pitch (forward +), r = roll, s = full turns, k = push along the look direction, q = stretch (+) or squash (-), d = dust, c = pieces that fly
//   w/h/l/f/g = a trail behind the weapon, right hand, left hand, right foot, left foot.  '-' keeps the pose the power gives itself.  !time = the end
// Blows: 0 = start, 1 = the moment of the hit, 2 = the end. Powers: seconds; E and R go off at .14, an ultimate at .4.
import { POSES } from './anim.js';

const LOW = { legR: [.75, 0, -.18], shinR: [.75, 0, 0], legL: [-1.05, 0, .18], shinL: [1.15, 0, 0] }, WIDE = { legR: [-.25, 0, -.42], shinR: [.55, 0, 0], legL: [-.25, 0, .42], shinL: [.55, 0, 0] }, KNEEL = { legR: [.25, 0, -.1], shinR: [1.9, 0, 0], legL: [-1.45, 0, .15], shinL: [1.5, 0, 0] };
const STEP = { legR: [.7, 0, -.1], shinR: [.3, 0, 0], legL: [-.85, 0, .1], shinL: [.7, 0, 0] }, STEP2 = { legL: [.7, 0, .1], shinL: [.3, 0, 0], legR: [-.85, 0, -.1], shinR: [.7, 0, 0] }, HANG = { legR: [.35, 0, -.08], shinR: [.7, 0, 0], legL: [-.25, 0, .08], shinL: [.95, 0, 0] };
Object.assign(POSES, {
  // sword
  low: { torso: [.45, -.65, 0], head: [-.3, .5, 0], armR: [.55, -.4, -.55], foreR: [-.25, 0, 0], weapon: [1.1, 0, 0], armL: [-1.0, .2, .2], foreL: [-.9, 0, 0], ...LOW },
  rise: { torso: [-.3, .5, 0], head: [-.1, -.3, 0], armR: [-2.85, .35, 0], foreR: [-.1, 0, 0], weapon: [1.45, 0, 0], armL: [.5, 0, .8], foreL: [-.6, 0, 0], cape: [1.1, 0, 0], ...STEP },
  sheath: { torso: [.4, .95, 0], head: [-.25, -.85, 0], armR: [-.75, 1.0, 0], foreR: [-1.25, 0, 0], weapon: [2.5, 0, 0], armL: [-.35, 0, .35], foreL: [-1.2, 0, 0], ...LOW },
  iai: { torso: [.3, -.95, 0], head: [-.2, .8, 0], armR: [-1.5, -1.75, 0], foreR: [0, .4, 0], weapon: [1.5, 0, 0], armL: [.4, 0, .5], foreL: [-1.4, 0, 0], cape: [1.0, 0, 0], ...STEP2 },
  stabA: { torso: [.15, -1.0, 0], head: [0, .85, 0], armR: [.35, 0, -.35], foreR: [-1.85, 0, 0], weapon: [1.45, 0, 0], armL: [-1.5, .35, 0], foreL: [0, 0, 0], ...LOW },
  stabB: { torso: [.45, .95, 0], head: [-.3, -.8, 0], armR: [-1.6, -.9, 0], foreR: [0, 0, 0], weapon: [1.5, 0, 0], armL: [.8, 0, .5], foreL: [-.4, 0, 0], cape: [1.0, 0, 0], legR: [.95, 0, -.08], shinR: [.15, 0, 0], legL: [-1.15, 0, .1], shinL: [1.1, 0, 0] },
  backA: { torso: [.1, .85, 0], head: [0, -.6, 0], armR: [-1.6, 1.25, 0], foreR: [-1.1, -.4, 0], weapon: [1.5, 0, 0], armL: [-.4, 0, .9], foreL: [-.5, 0, 0], ...STEP },
  plantA: { torso: [-.35, 0, 0], head: [.2, 0, 0], armR: [-2.6, .4, 0], foreR: [-1.1, 0, 0], weapon: [2.9, 0, 0], armL: [-2.6, -.4, 0], foreL: [-1.1, 0, 0], legR: [.3, 0, -.1], shinR: [1.3, 0, 0], legL: [-.7, 0, .1], shinL: [1.5, 0, 0], cape: [1.2, 0, 0] },
  plant: { torso: [.65, 0, 0], head: [-.3, 0, 0], armR: [-1.05, .35, 0], foreR: [-.35, 0, 0], weapon: [2.6, 0, 0], armL: [-1.05, -.35, 0], foreL: [-.35, 0, 0], ...KNEEL },
  salute: { torso: [-.05, 0, 0], head: [.1, 0, 0], armR: [-1.0, .5, 0], foreR: [-1.7, 0, 0], weapon: [1.2, 0, 0], armL: [.1, 0, .2], legR: [0, 0, -.05], legL: [0, 0, .05] },
  // hands
  hookA: { torso: [.15, -1.0, .1], head: [0, .8, 0], armR: [-1.0, -1.3, 0], foreR: [-1.3, 0, 0], armL: [-1.3, .3, .1], foreL: [-1.6, 0, 0], ...LOW },
  hookB: { torso: [.25, .95, -.15], head: [-.1, -.75, 0], armR: [-1.5, .65, 0], foreR: [-.75, -.6, 0], armL: [.3, 0, .6], foreL: [-1.7, 0, 0], cape: [.8, 0, 0], ...STEP },
  upperA: { torso: [.6, -.55, 0], head: [-.4, .4, 0], armR: [.45, 0, -.3], foreR: [-1.5, 0, 0], armL: [-1.1, .2, .1], foreL: [-1.5, 0, 0], ...LOW },
  upperB: { torso: [-.35, .6, 0], head: [-.25, -.3, 0], armR: [-2.75, .2, 0], foreR: [-.35, 0, 0], armL: [.5, 0, .5], foreL: [-1.6, 0, 0], cape: [1.0, 0, 0], legR: [-.9, 0, -.05], shinR: [1.4, 0, 0], legL: [.25, 0, .05], shinL: [.1, 0, 0] },
  elbow: { torso: [.35, 1.15, 0], head: [-.2, -.95, 0], armR: [-1.6, .15, 0], foreR: [-2.3, 0, 0], armL: [.6, 0, .5], foreL: [-1.5, 0, 0], cape: [.8, 0, 0], ...STEP },
  pushA: { torso: [.1, 0, 0], head: [0, 0, 0], armR: [.25, 0, -.35], foreR: [-2.0, 0, 0], armL: [.25, 0, .35], foreL: [-2.0, 0, 0], ...LOW },
  pushB: { torso: [.5, 0, 0], head: [-.35, 0, 0], armR: [-1.6, .12, 0], foreR: [0, 0, 0], armL: [-1.6, -.12, 0], foreL: [0, 0, 0], cape: [.9, 0, 0], ...STEP },
  scoop: { torso: [.85, 0, 0], head: [-.5, 0, 0], armR: [-.1, .2, -.25], foreR: [-.2, 0, 0], armL: [-.1, -.2, .25], foreL: [-.2, 0, 0], weapon: [1.3, 0, 0], ...WIDE },
  heave: { torso: [-.35, 0, 0], head: [-.15, 0, 0], armR: [-2.5, .1, -.15], foreR: [-.1, 0, 0], armL: [-2.5, -.1, .15], foreL: [-.1, 0, 0], weapon: [1.4, 0, 0], cape: [1.0, 0, 0], ...STEP },
  sky: { torso: [-.2, 0, 0], head: [-.45, 0, 0], armR: [-3.0, 0, -.35], foreR: [0, 0, 0], armL: [-3.0, 0, .35], foreL: [0, 0, 0], weapon: [1.5, 0, 0], cape: [.7, 0, 0], legR: [.05, 0, -.2], legL: [-.05, 0, .2] },
  pound: { torso: [1.05, 0, 0], head: [-.7, 0, 0], armR: [-1.15, .1, 0], foreR: [0, 0, 0], armL: [-1.15, -.1, 0], foreL: [0, 0, 0], weapon: [1.5, 0, 0], cape: [1.3, 0, 0], ...KNEEL },
  spread: { torso: [-.25, 0, 0], head: [-.2, 0, 0], armR: [-.9, 0, -1.55], foreR: [-.1, 0, 0], armL: [-.9, 0, 1.55], foreL: [-.1, 0, 0], weapon: [1.4, 0, 0], cape: [.9, 0, 0], ...WIDE },
  cross: { torso: [.4, 0, 0], head: [.15, 0, 0], armR: [-1.25, .75, 0], foreR: [-1.35, .3, 0], armL: [-1.25, -.75, 0], foreL: [-1.35, -.3, 0], weapon: [1.0, 0, 0], legR: [-.5, 0, -.12], shinR: [1.0, 0, 0], legL: [-.5, 0, .12], shinL: [1.0, 0, 0] },
  clap: { torso: [.35, 0, 0], head: [-.2, 0, 0], armR: [-1.55, .42, 0], foreR: [-.1, 0, 0], armL: [-1.55, -.42, 0], foreL: [-.1, 0, 0], cape: [.7, 0, 0], ...WIDE },
  grasp: { torso: [.3, .5, 0], head: [-.1, -.4, 0], armR: [-1.65, -.3, 0], foreR: [-.15, 0, 0], armL: [.3, 0, .5], foreL: [-1.0, 0, 0], ...STEP },
  crush: { torso: [-.15, -.5, 0], head: [0, .4, 0], armR: [-1.0, .2, 0], foreR: [-2.0, 0, 0], armL: [.4, 0, .5], foreL: [-1.0, 0, 0], ...LOW },
  smash: { torso: [1.0, -.35, .1], head: [-.75, .3, 0], armR: [-1.0, .05, .05], foreR: [0, 0, 0], armL: [1.0, .5, .9], foreL: [-.5, 0, 0], weapon: [1.5, 0, 0], cape: [1.5, 0, 0], ...KNEEL },
  throwA: { torso: [-.4, -.9, 0], head: [.1, .7, 0], armR: [-2.7, -.6, -.3], foreR: [-1.0, 0, 0], weapon: [1.0, 0, 0], armL: [-1.6, .3, 0], foreL: [0, 0, 0], legR: [.35, 0, -.1], shinR: [.6, 0, 0], legL: [-1.2, 0, .1], shinL: [.7, 0, 0] },
  throwB: { torso: [.75, .85, 0], head: [-.5, -.6, 0], armR: [-1.0, .35, 0], foreR: [0, 0, 0], weapon: [1.5, 0, 0], armL: [.7, 0, .5], foreL: [-.8, 0, 0], cape: [1.0, 0, 0], legR: [1.05, 0, 0], shinR: [.7, 0, 0], legL: [-.7, 0, .1], shinL: [.8, 0, 0] },
  point: { torso: [.05, .55, 0], head: [0, -.45, 0], armR: [-1.6, -.45, 0], foreR: [0, 0, 0], weapon: [1.5, 0, 0], armL: [.2, 0, .45], foreL: [-1.6, 0, 0], legR: [.35, 0, -.12], legL: [-.35, 0, .12], shinL: [.25, 0, 0] },
  pray: { torso: [.2, 0, 0], head: [.35, 0, 0], armR: [-1.25, .42, 0], foreR: [-1.25, .2, 0], armL: [-1.25, -.42, 0], foreL: [-1.25, -.2, 0], weapon: [.2, 0, 0], legR: [-.1, 0, -.06], legL: [.1, 0, .06] },
  conduct: { torso: [0, .35, .1], head: [-.05, -.2, 0], armR: [-2.2, -.6, 0], foreR: [-.5, 0, 0], weapon: [1.3, 0, 0], armL: [-1.4, -.9, 0], foreL: [-.7, 0, 0], legR: [.2, 0, -.15], legL: [-.3, 0, .15], shinL: [.3, 0, 0] },
  conduct2: { torso: [.1, -.45, -.1], head: [0, .3, 0], armR: [-1.4, .9, 0], foreR: [-.6, 0, 0], weapon: [1.3, 0, 0], armL: [-2.2, .6, 0], foreL: [-.5, 0, 0], legL: [.2, 0, .15], legR: [-.3, 0, -.15], shinR: [.3, 0, 0] },
  // claws, legs, the whole body
  clawA: { torso: [.3, -.95, -.15], head: [-.2, .8, 0], armR: [-2.3, -.9, -.4], foreR: [-.8, 0, 0], armL: [-.7, 0, .6], foreL: [-1.2, 0, 0], ...LOW },
  clawB: { torso: [.65, .85, .15], head: [-.45, -.6, 0], armR: [-.9, .85, 0], foreR: [-.25, 0, 0], armL: [.8, 0, .7], foreL: [-.9, 0, 0], cape: [1.0, 0, 0], ...STEP },
  clawC: { torso: [.65, -.85, -.15], head: [-.45, .6, 0], armL: [-.9, -.85, 0], foreL: [-.25, 0, 0], armR: [.8, 0, -.7], foreR: [-.9, 0, 0], cape: [1.0, 0, 0], ...STEP2 },
  rip: { torso: [.7, 0, 0], head: [-.5, 0, 0], armR: [-1.1, .65, 0], foreR: [-.3, 0, 0], armL: [-1.1, -.65, 0], foreL: [-.3, 0, 0], cape: [1.1, 0, 0], ...STEP },
  beastly: { torso: [1.05, 0, 0], head: [-.95, 0, 0], armR: [-1.0, 0, -.35], foreR: [-.35, 0, 0], armL: [-1.0, 0, .35], foreL: [-.35, 0, 0], legR: [-.9, 0, -.3], shinR: [1.4, 0, 0], legL: [-.9, 0, .3], shinL: [1.4, 0, 0], cape: [.9, 0, 0] },
  tuck: { torso: [.95, 0, 0], head: [.35, 0, 0], armR: [-1.0, .3, 0], foreR: [-1.4, 0, 0], armL: [-1.0, -.3, 0], foreL: [-1.4, 0, 0], legR: [-2.0, 0, 0], shinR: [2.0, 0, 0], legL: [-2.0, 0, 0], shinL: [2.0, 0, 0], weapon: [1.4, 0, 0], cape: [1.4, 0, 0] },
  dive: { torso: [.25, 0, 0], head: [-.5, 0, 0], armR: [-3.0, 0, .1], foreR: [0, 0, 0], armL: [-3.0, 0, -.1], foreL: [0, 0, 0], legR: [.25, 0, 0], shinR: [.1, 0, 0], legL: [.1, 0, 0], shinL: [.2, 0, 0], weapon: [1.5, 0, 0], cape: [.3, 0, 0] },
  glide: { torso: [.3, 0, 0], head: [-.45, 0, 0], armR: [.35, 0, -1.35], foreR: [-.15, 0, 0], armL: [.35, 0, 1.35], foreL: [-.15, 0, 0], weapon: [.9, 0, 0], cape: [1.0, 0, 0], ...HANG },
  float: { torso: [-.12, 0, 0], head: [.1, 0, 0], armR: [-.35, 0, -.75], foreR: [-.35, 0, 0], armL: [-.35, 0, .75], foreL: [-.35, 0, 0], weapon: [.7, 0, 0], cape: [.8, 0, 0], ...HANG },
  stompA: { torso: [-.3, 0, .1], head: [.2, 0, 0], armR: [-1.6, 0, -.9], foreR: [-.6, 0, 0], armL: [-1.6, 0, .9], foreL: [-.6, 0, 0], legR: [-1.9, 0, -.2], shinR: [1.6, 0, 0], legL: [.1, 0, .1], shinL: [.15, 0, 0], weapon: [1.2, 0, 0] },
  stompB: { torso: [.55, 0, -.05], head: [-.35, 0, 0], armR: [.2, 0, -.95], foreR: [-.7, 0, 0], armL: [.2, 0, .95], foreL: [-.7, 0, 0], legR: [-.55, 0, -.35], shinR: [.65, 0, 0], legL: [-.2, 0, .4], shinL: [.7, 0, 0], weapon: [1.0, 0, 0], cape: [1.1, 0, 0] },
  round: { torso: [-.2, -.7, .3], head: [.1, .5, 0], armR: [.3, 0, -1.0], foreR: [-.7, 0, 0], armL: [-1.3, 0, .7], foreL: [-.7, 0, 0], legR: [-1.6, 0, -.75], shinR: [0, 0, 0], legL: [.15, 0, .15], shinL: [.25, 0, 0], cape: [1.1, 0, 0] },
  sweep: { torso: [.75, .5, 0], head: [-.5, -.4, 0], armR: [-.5, 0, -.8], foreR: [-.2, 0, 0], armL: [-.8, 0, .5], foreL: [-.1, 0, 0], legR: [-1.35, 0, -.7], shinR: [.05, 0, 0], legL: [-1.4, 0, .2], shinL: [2.1, 0, 0] },
});

const parse = str => {
  const F = []; let end = 1; for (const part of str.split('|')) { const [head, ...rest] = part.trim().split(/\s+/); if (head[0] === '!') { end = +head.slice(1); continue; } const [pose, t] = head.split('@'), f = { pose: pose === '-' ? null : pose, t: +t, y: 0, p: 0, r: 0, s: F.length ? F.at(-1).s : 0, k: 0, q: 0, d: 0, c: 0, trail: '' }; if (f.pose && !POSES[f.pose]) throw new Error('no pose ' + f.pose); for (const a of rest) { if (a.length === 1) f.trail = a; else f[a[0]] = +a.slice(1); } F.push(f); }
  F.end = end; return F;
};

// ---------------------------------------------------------------- the first four blows of every style
const COMBO = {
  sword: ['slash1a@0 r.12 q-3 | slash1b@.8 r-.14 w q5 | !2', 'backA@0 r-.1 q-3 | iai@.8 r.16 w q5 | !2', 'low@0 q-6 | rise@.75 y.35 p-.15 w q8 | rise@1.5 y.1 | !2', 'spin@0 q-3 | spin@.6 s1 y.22 w q6 | slash1b@1.6 s1 | !2'],
  fist: ['punch1a@0 q-3 | punch1b@.8 h q6 | !2', 'punch1b@0 | punch2b@.8 l q6 | !2', 'hookA@0 r.12 q-3 | hookB@.75 r-.18 h q5 | !2', 'upperA@0 q-7 | upperB@.75 y.4 p-.12 h q9 | !2'],
  claw: ['clawA@0 r.14 q-3 | clawB@.75 r-.2 h q6 | !2', 'clawB@0 r-.1 | clawC@.75 r.2 l q6 | !2', 'beastly@0 q-7 | rip@.7 y.45 p.2 h q8 | !2', 'clawA@0 | clawB@.6 s1 y.3 h q6 | clawB@1.6 s1 | !2'],
  kick: ['charge@0 q-3 | kick@.75 f q6 | !2', 'kick@0 r.1 | round@.7 s1 r.15 f q5 | round@1.5 s1 | !2', 'scoop@0 q-6 | sweep@.65 s-1 f q5 | sweep@1.5 s-1 | !2', 'tuck@0 y.3 | kick2@.75 y.55 p-.35 g q7 | !2'],
};
// the last, strong blow: every fruit has its own
const LAST = {
  tide: 'low@0 q-8 | rise@.7 y.7 r-.25 s1 w q9 c6 | slash3b@1.35 s1 d5 q-8 | !2', light: 'stabA@0 q-8 | stabB@.8 k9 w q12 c5 | stabB@1.7 | !2', gravity: 'slash3a@0 y.5 q6 | slash3b@.85 y0 w q-13 c6 d8 | plant@1.4 | !2', storm: 'sheath@0 q-8 | iai@.8 s1 k7 w q10 c5 | iai@1.7 s1 | !2',
  shadow: 'backA@0 r.3 q-5 | spin@.6 s-2 w q6 c5 | iai@1.5 s-2 | !2', soul: 'salute@0 q3 | iai@.85 k8 w q8 c4 | sheath@1.35 | !2', quake: 'plantA@0 y.7 q8 | plant@.85 w q-13 c8 d9 | !2',
  vine: 'scoop@0 q-8 | heave@.75 y.4 h q9 c8 | !2', bloom: 'spread@0 q5 | clap@.8 h q-6 c8 | !2', sand: 'stompA@0 r.2 | stompB@.8 f q-10 c8 d6 | !2', bomb: 'throwA@0 y.4 q6 | pound@.85 h q-12 c7 d8 | !2', flame: 'punch1a@0 q-7 | upperB@.7 s1 y.95 h q10 c7 | upperB@1.5 s1 | !2', ice: 'hookA@0 | sweep@.65 s1 f q5 c7 | elbow@1.4 s1 h | !2',
  magma: 'throwA@0 y.55 q7 | pound@.85 h q-13 c8 d9 | !2', rubber: 'charge@0 s-.5 q-9 | punch1b@.75 s1 k4 h q14 | punch1b@1.7 s1 | !2', phoenix: 'beastly@0 q-8 | glide@.6 y1.1 s1 h q8 c6 | rip@1.4 s1 | !2', beast: 'beastly@0 q-10 | upperB@.75 y.8 p-.4 h q10 c6 d7 | !2', dragon: 'beastly@0 q-8 | round@.65 s1 y.5 f q7 c6 | rip@1.4 s1 | !2',
  renzo: 'sheath@0 q-8 | spin@.7 s2 y.4 w q8 | iai@1.6 s2 | !2', basil: 'tuck@0 y.8 p1 | heel@.8 y.4 p.2 f q-10 d6 | !2', sword: 'slash3a@0 y.4 q7 | slash3b@.85 w q-11 d7 | !2', fist: 'charge@0 q-8 | palm@.8 k5 h q9 d5 | !2', claw: 'beastly@0 q-9 | rip@.8 y.6 h q9 d5 | !2',
};
// ---------------------------------------------------------------- every power: E, R, Q and in the Awakening e, r and f (= press F again)
const MOVE = {
  tide: { E: 'scoop@0 q-8 | heave@.13 y.35 w k-7 q10 c14 | slash1b@.34 | !.62', R: 'low@0 | spin@.12 s2 y.3 w q6 c12 | point@.6 s2 | !.85', Q: 'scoop@0 q-8 | sky@.4 y.6 q9 c14 | conduct@.95 | conduct2@1.5 | sky@2 y.8 | pound@2.32 q-14 c20 d10 | !2.7',
    e: 'scoop@0 q-10 | heave@.14 y.7 w k-9 q13 c18 | pushB@.42 k6 | !.85', r: 'conduct@0 | grasp@.14 y.2 q5 c10 | grasp@.9 y.2 | crush@1.3 q-7 c12 | !1.6', f: 'cross@0 q-8 | spread@.1 s1 y.9 q11 c18 | spread@.6 s1 | !.8' },
  vine: { E: 'cross@0 q-8 | spread@.13 s.5 q9 c16 | spread@.4 s1 | !.6', R: 'stompA@0 | pound@.13 q-12 c14 d6 | !.65', Q: 'pray@0 q-5 | sky@.4 y.4 q10 c14 | conduct@.9 y.3 | conduct2@1.4 y.3 | conduct@1.9 y.3 | pound@2.48 q-14 c22 d10 | !2.85',
    e: 'scoop@0 q-10 | sky@.14 y.6 q13 c18 | sky@.6 | !.8', r: 'pray@0 | spread@.14 s1 y.25 q5 c16 | float@.9 s1 y.3 | !1.5', f: 'pound@0 q-12 c16 d8 | heave@.22 y.4 q8 | !.7' },
  bloom: { E: 'pray@0 q-4 | spread@.13 y.25 r.1 q7 c16 | !.6', R: 'throwA@0 y.3 | throwA@.3 | pound@.5 q-12 d8 c12 | !.85', Q: 'pray@0 | conduct@.4 s1 y.3 q6 c14 | conduct2@.8 s2 y.3 | spread@1.35 s2 y.4 q8 | clap@1.9 s2 q-12 c22 | !2.7',
    e: 'conduct@0 | conduct2@.14 c10 | conduct@.32 c8 | conduct2@.5 c8 | clap@.72 q-6 c10 | !1', r: 'pray@0 q-6 | sky@.14 y.8 q10 c20 | spread@.8 y.3 | !1.2', f: 'sky@0 y.4 q8 c14 | sky@.32 y.4 | pound@.42 q-13 d9 c14 | !.85' },
  sand: { E: 'stompA@0 q5 | stompB@.13 q-12 d8 c14 | point@.35 | !.65', R: 'low@0 | spread@.13 s2 y.2 q5 c14 | spread@.8 s3 | !1', Q: 'scoop@0 q-8 | heave@.4 y.4 q9 c14 | conduct@1 s1 | conduct2@1.6 s2 | crush@2.36 s2 q-12 c22 d10 | !2.75',
    e: 'clawA@0 r.2 | clawB@.13 s1 h q8 c14 | clawC@.34 s1 l q6 c10 | !.65', r: 'grasp@0 | grasp@.14 r.08 q4 c10 | grasp@1.4 r-.08 | crush@1.95 q-7 | !2.2', f: 'stompA@0 | pound@.16 q-13 c16 d9 | crush@.6 | !.9' },
  bomb: { E: 'throwA@0 q5 | throwB@.13 h q8 | throwA@.22 | throwB@.32 h | throwA@.42 | throwB@.52 h | !.72', R: 'scoop@0 q-12 | tuck@.15 p3.14 c14 | tuck@.42 p6.28 | stompA@.6 p6.28 q10 | stompB@.76 p6.28 q-15 d10 c14 | !1.05', Q: 'cross@0 q-10 | spread@.4 y.5 s1 q10 c14 | cross@.8 y.4 s2 | spread@1.2 y.4 s3 c10 | cross@1.7 y.2 s3 q-10 | spread@2.16 y.9 s3 q15 c24 | !2.6',
    e: 'point@0 | point@.14 q4 | crush@.42 q-8 c12 | spread@.85 q9 c10 | !1.1', r: 'sky@0 y.4 q6 | sky@.6 y.3 | throwB@.72 | cross@.86 q-13 c18 d9 | !1.25', f: 'throwA@0 | throwB@.1 h s.5 | throwB@.25 h s1 c8 | cross@.55 s1 q-7 | !.95' },
  flame: { E: 'throwA@0 r.15 | throwB@.13 h k-6 q9 c10 | !.5', R: 'charge@0 s-.4 q-11 | punch1b@.13 s0 k-9 h q14 c14 | punch1b@.5 | !.7', Q: 'scoop@0 q-8 | sky@.4 q10 c14 | sky@1.2 p-.15 | throwA@1.75 | throwB@2.02 p.3 q9 h | pound@2.25 q-9 c22 | !2.6',
    e: 'cross@0 q-7 | spread@.13 s1 y.7 q11 c16 | glide@.4 s1 y.5 | !.8', r: 'spread@0 | stompB@.14 q-13 c16 d9 | spread@.35 s1 q7 c10 | spread@.75 s2 | !.95', f: 'cross@0 q-9 | spread@.08 y1 s1 q13 c18 | spread@.55 s1 | !.8' },
  ice: { E: 'sky@0 y.4 q6 | pound@.13 q-13 c18 d6 | !.65', R: 'hookA@0 | round@.13 s1 f q6 c10 | iai@.34 s1 h | !.6', Q: 'cross@0 q-5 | spread@.4 y.25 q6 c14 | float@1 y.35 | pray@1.7 y.2 | clap@2.22 q-13 c26 | !2.7',
    e: 'scoop@0 q-9 | heave@.14 y.4 k-6 q12 c18 | grasp@.4 | !.75', r: 'glide@0 y.3 r.15 | pushB@.14 y.2 k-7 q10 c14 | glide@.45 | !.8', f: 'pray@0 | spread@.1 y.5 q10 c22 | spread@.55 y.2 | !.8' },
  light: { E: 'stabA@0 q-6 | stabB@.13 k-8 w q13 c10 | !.6', R: 'sky@0 y.35 q7 | slash3b@.14 w q-9 c12 | sky@.4 y.2 | slash3b@.55 w | !.75', Q: 'sheath@0 q-5 | glide@.4 s1 q7 c12 | glide@1.9 s4 | sky@2.05 s4 q9 | dive@2.3 s4 c22 | !2.65',
    e: 'sky@0 q8 | sky@.14 y.35 c14 | conduct@.7 y.4 | sky@1.05 y.3 | !1.35', r: 'low@0 q-8 | -@.14 p.2 f c6 | -@.45 p-.2 s1 f | kick@.8 s1 q9 c12 f | !1.05', f: 'point@0 q8 | point@.16 r.12 | point@.5 r-.12 | point@1.1 | !1.25' },
  gravity: { E: 'sky@0 y.6 q8 | pound@.13 q-16 c14 d8 | pound@.55 | !.75', R: 'grasp@0 | grasp@.14 y.25 q5 c10 | sky@1.1 y.4 q7 | slash3b@1.7 w q-12 | !2', Q: 'pray@0 | float@.4 y.8 q5 c14 | sky@1 y1.2 | sky@1.95 y1.2 q8 | pound@2.14 q-17 c26 d12 | !2.75',
    e: 'sky@0 q7 c10 | slash3b@.5 w q-7 | sky@.7 | slash3b@.95 w q-7 | !1.3', r: 'cross@0 | pushB@.14 y.5 q6 c12 | crush@1.3 y.6 | spread@2.12 y.2 q12 c18 | !2.4', f: 'scoop@0 q-6 | heave@.08 y.6 q10 c12 | pound@.55 q-16 d10 c14 | !.95' },
  storm: { E: 'sky@0 q9 | slash3b@.13 w q-10 c10 | !.55', R: 'sheath@0 q-9 | iai@.13 s1 w q14 c14 | iai@.4 s1 | !.6', Q: 'plantA@0 y.4 | sky@.4 q8 c10 | conduct@.9 | conduct2@1.4 | plantA@2 q9 | plant@2.24 p.2 q-14 c24 | !2.65',
    e: 'throwA@0 r.2 q-7 | throwB@.13 k-7 h q13 c12 | !.55', r: 'cross@0 q-6 | spread@.14 y.4 q9 c12 | spread@1.4 y.45 s1 | !1.8', f: 'plantA@0 y.3 | sky@.1 y.5 q10 c12 | conduct@.9 y.4 | conduct2@1.8 y.4 | !2.4' },
  shadow: { E: 'sheath@0 q-8 | -@.14 s1 w c6 | -@.5 s3 w | iai@.72 s3 | !.95', R: 'conduct@0 | grasp@.14 y.2 q5 c14 | crush@1.3 y.1 | spread@1.95 q12 c18 | !2.2', Q: 'cross@0 q-8 | sheath@.4 c14 | sheath@1.7 q-9 | iai@2.1 s2 w q13 c24 | salute@2.45 s2 | !2.75',
    e: 'pound@0 q-9 c12 | grasp@.3 c10 | crush@1.1 | heave@1.74 y.6 q13 c20 | !2.1', r: 'grasp@0 q7 | grasp@.14 k-3 | crush@.4 q-7 | stabB@.56 w k5 q12 c12 | !.95', f: 'cross@0 q-7 | spread@.1 s1 y.4 q9 c18 | point@.5 s1 | !.95' },
  soul: { E: 'conduct@0 r.1 | conduct2@.13 s.5 w q5 c12 | conduct@.42 s1 | !.7', R: 'sheath@0 q-9 | iai@.13 w q13 c10 | sheath@.5 | salute@.75 | !1', Q: 'salute@0 | conduct@.4 y.3 c10 | conduct2@.8 y.3 s1 | conduct@1.2 y.3 s2 | sky@1.6 y.5 s2 q8 | plant@2.14 s2 q-14 c22 | !2.7',
    e: 'conduct@0 | point@.14 w q8 c12 | conduct2@.5 | point@.8 w | !1.1', r: 'pray@0 q-4 | float@.12 y.5 c14 | !.6', f: 'pray@0 | spread@.1 s1 y.6 q7 c18 | float@.7 s1 y.3 | !1.1' },
  magma: { E: 'hookA@0 q-10 | punch1b@.13 k-10 h q13 c14 | !.6', R: 'throwA@0 y.4 | pound@.13 h q-14 c16 d9 | heave@.42 q7 | !.8', Q: 'pound@0 q-9 c10 | heave@.4 y.3 q9 c14 | hookA@.9 | upperB@1.2 h c10 | hookA@1.6 | upperB@1.9 h c10 | pound@2.52 q-15 c26 d12 | !2.95',
    e: 'beastly@0 q-9 | pushB@.13 k-6 h q10 c16 | point@.4 | !.75', r: 'throwA@0 y.6 q8 | pound@.14 q-16 c22 d12 | heave@.5 q9 | sky@.9 | !1.5', f: 'stompA@0 | stompB@.12 q-15 c22 d12 | crush@.5 | !.9' },
  phoenix: { E: 'cross@0 q-8 | glide@.13 y.9 k-5 h q10 c14 | glide@.5 y.4 | !.75', R: 'beastly@0 q-10 | glide@.15 q9 c10 | dive@.45 p2.6 | stompB@.75 p6.28 q-14 c16 d9 | !1.05', Q: 'cross@0 q-6 | -@.45 r.5 c14 | -@.9 r-.5 c10 | -@1.35 r.5 c10 | glide@1.95 s1 r0 | sky@2.4 s1 q11 c24 | !2.95',
    e: 'cross@0 q-9 | spread@.13 y1 q12 c18 | glide@.5 y.6 | !.95', r: 'pray@0 | glide@.14 y.6 q6 c16 | glide@1.2 y.75 | float@1.8 y.3 | !2.1', f: 'cross@0 q-8 | spread@.1 y1.2 s1 q12 c20 | glide@.7 y.8 s1 | !1.2' },
  beast: { E: 'beastly@0 q-10 | -@.14 p.35 c10 | -@.4 p.1 | -@.65 p.4 | -@.9 p.1 | -@1.15 p.4 | -@1.4 p.1 | stompB@1.74 q-13 c14 d10 | !2', R: 'beastly@0 q-13 | dive@.15 p-.5 q9 | tuck@.4 p3.14 | stompA@.6 p6.28 | stompB@.76 p6.28 q-16 c18 d12 | !1.1', Q: '-@0 q-8 | -@.4 c14 | -@1 r.15 | -@1.6 r-.15 | roar@2.1 | pound@2.58 q-14 c24 d12 | !2.85',
    e: 'roar@0 q-7 | stompB@.14 q-12 d10 c14 | point@.4 q7 | !.9', r: 'cross@0 q-10 | roar@.14 y.2 q12 c18 | !1', f: 'beastly@0 q-9 c12 | -@.12 p.4 | -@.7 p.1 | -@1.3 p.4 | -@2 p.1 | -@2.6 p.4 | stompB@2.9 q-13 d10 c16 | !3.15' },
  quake: { E: 'plantA@0 y.7 q9 | plant@.13 w q-15 c20 d10 | !.7', R: 'hookA@0 q-9 | elbow@.13 k-8 h q13 c14 | !.6', Q: 'slash3a@0 y.3 | plant@.4 w q-13 c14 d8 | low@1.1 | plantA@1.7 y.9 q10 | plant@2.08 q-16 c28 d14 | !2.7',
    e: 'cross@0 q-10 | spread@.13 q14 c22 | spread@.5 | !.75', r: 'spread@0 q6 | clap@.14 q-10 c12 | sky@.7 y.3 | pound@1.14 q-14 c18 d10 | !1.5', f: 'grasp@0 r.2 q6 | hookB@.1 r-.45 q-9 c18 d8 | hookB@.5 r-.3 | !.85' },
  dragon: { E: 'crouch@0 p-.25 q-8 | roar@.14 p.25 k-6 q9 c10 | roar@.6 p.15 r.08 | roar@.95 p.15 r-.08 | !1.12', R: 'beastly@0 q-12 | glide@.15 p-.4 q9 c10 | dive@.45 p2.4 r.5 | stompB@.75 p6.28 r0 q-15 c18 d11 | !1.1', Q: 'beastly@0 q-8 | roar@.4 y.3 q8 c14 | -@.8 r.1 | -@1.4 r-.1 | -@2 r.1 | rip@2.62 q-10 c24 | !3',
    e: 'beastly@0 p-.2 q-9 | roar@.14 p.3 k-4 q11 c12 | roar@1.3 p.2 | !1.5', r: 'clawA@0 | clawB@.13 s1 y.4 h q9 c14 | clawC@.4 s2 y.3 l | !.75', f: 'beastly@0 q-9 | rip@.1 y.6 h q12 c18 | rip@.45 | !.7' },
  rubber: { E: 'charge@0 q-9 | -@.14 r.12 | -@.35 r-.12 | -@.6 r.12 | charge@.86 s-.6 q-11 | punch1b@1.04 s1 k5 h q17 d8 | !1.4', R: 'scoop@0 q-15 | dive@.15 p1.2 q15 | tuck@.38 p5 s0 | stompA@.6 p6.28 q12 | stompB@.76 p6.28 q-20 d12 | !1.1', Q: 'charge@0 q-12 | -@.4 q8 | -@1 r.12 | -@1.6 r-.12 | charge@1.95 s-.6 q-13 | punch1b@2.6 s1 q18 | !3', f: 'scoop@0 q-16 | sky@.1 y1.3 q18 | tuck@.4 p3.14 y.8 | sky@.7 p6.28 q-14 | sky@.9 y1.2 p6.28 q15 | stompB@1.4 p6.28 q-16 d8 | !1.7',
    Q2: 'low@0 q-9 | -@.4 r.08 | -@1 r-.08 | -@1.6 r.08 | charge@1.98 s-.5 q-10 | punch1b@2.2 s1 h q17 d8 | !2.65', Q3: 'stompA@0 q8 | -@.4 r.08 | -@1.1 r-.08 | -@1.8 r.05 | tuck@2.35 y1.1 | stompB@2.85 q-20 d14 | !3.15', Q4: 'pushA@0 q-10 | sky@.4 q11 | pushA@1.05 q-7 | pushB@1.35 h q10 | pushB@2.1 p.25 | pound@2.45 q-18 | !3.05', Q5: 'scoop@0 q-13 | -@.4 s1 y.3 q9 | -@.85 s0 | -@1.25 s1 y.3 | sky@1.55 s1 q12 | punch1b@1.82 s2 h q10 | punch1b@2.46 s2 p.2 q-14 | !3.3',
    E2: 'charge@0 q-7 | -@.14 r.08 | -@.6 r-.08 | -@1.1 r.08 | punch1b@1.22 s1 h q14 | !1.5', R2: 'low@0 q-8 | -@.14 r.25 f | -@.5 r-.25 f | -@.9 | spread@1 s2 q10 d8 | !1.25', E3: 'charge@0 s-.5 q-10 | charge@.36 s-.7 q-6 | punch1b@.42 s1 k-9 q18 d10 | !.95', R3: 'stompA@0 q8 | stompA@.45 y.5 q6 | stompB@.56 q-19 d12 | !.95', E4: 'pushA@0 q-9 | pushA@.4 q-12 | pushB@.54 k-12 h q20 d12 | !1.05', R4: 'hookA@0 s-.3 q-7 | punch1b@.14 s0 h q12 | punch1b@.8 r.12 | crush@1.45 q-8 | !1.7', E5: 'sky@0 y.5 q10 | sky@.5 y.9 s1 | -@.58 y.4 s1 | -@1.2 y.2 s1 q8 | !1.5', R5: 'tuck@0 y.6 p3.14 q-10 | sky@.2 p6.28 q18 | -@.55 p6.28 | -@3.2 p6.28 | !3.4' },
};
MOVE.dragon.E = MOVE.dragon.E.replace('crouch', 'beastly');
// the mates you play yourself, and everything without an own line
const PLAIN = { sword: { E: 'low@0 q-6 | spin@.13 s2 w q8 | iai@.5 s2 | !.7', R: 'slash3a@0 y.3 | slash3b@.13 w k5 q-8 d5 | !.6', Q: 'sheath@0 q-7 | -@.4 | -@1.6 | iai@1.72 s1 w q12 | !2.1' }, fist: { E: 'charge@0 q-6 | pushB@.13 h k-4 q10 | !.6', R: 'throwA@0 | pound@.13 h q-10 d6 | !.65', Q: 'cross@0 q-7 | -@.4 | -@1.6 | spread@1.75 q12 | !2.1' }, claw: { E: 'clawA@0 | clawB@.13 s1 h q8 | !.6', R: 'beastly@0 q-9 | rip@.13 y.6 h q10 | !.65', Q: 'beastly@0 q-8 | -@.4 | roar@1.7 q9 | !2.1' }, kick: { E: 'low@0 q-6 | -@.14 r.12 f | -@.45 r-.12 g | -@.75 | !.9', R: 'scoop@0 q-11 | tuck@.15 p3.14 | tuck@.45 p6.28 | heel@.6 p6.28 f | stompB@.76 p6.28 q-13 d9 | !1.05', Q: 'cross@0 q-7 | -@.4 f | -@1 g | -@1.6 f | heel@1.8 f q-10 | !2.2' } };

// ---------------------------------------------------------------- the crew at your side: hit = the normal blows (like COMBO), s and t = first and second skill (go off at .35), u = ultimate (goes off at .4)
const CREW = {
  renzo: { hit: ['sheath@0 r.1 q-3 | iai@.8 r-.15 w q5 | !2', 'low@0 | rise@.75 s1 y.3 w q6 | !2', 'slash3a@0 y.25 | plant@.85 w q-8 d3 | !2'], s: 'sheath@0 q-7 | spin@.35 s3 w q7 c6 | iai@.7 s3 | !.8', t: 'cross@0 q-6 | spread@.35 w k-5 q9 c6 | !.8', u: 'sheath@0 q-7 | -@.42 w | -@1.4 w | sheath@1.45 q-5 | salute@1.65 c10 | !1.9' },
  pip: { hit: ['aim@0 r.06 | recoil@1 k-4 q-4 | !2', 'aim@0 r-.08 q3 | throwB@1 k-2 q5 | !2'], s: 'conduct@0 | aim@.12 q5 | recoil@.35 k-9 y.35 p-.3 q-7 c6 | !.8', t: 'throwA@0 q-5 | throwB@.35 s1 q8 c8 | !.8', u: 'sky@0 q6 | -@.42 | -@1 y.2 | -@1.6 | salute@1.95 | !2.2' },
  basil: { hit: ['tuck@0 y.6 p.6 | heel@.85 y.2 f q-9 d3 | !2', 'charge@0 q-3 | kick@.75 f q6 | !2', 'scoop@0 | sweep@.75 s1 f q5 | !2'], s: 'jump@0 y.3 | -@.35 r.15 f | -@.6 r-.15 g | -@.8 r.1 f | heel@.94 y.3 f q-9 d6 | !1.25', t: 'low@0 q-6 | round@.35 s1 f q5 | round@.9 s4 f | !1.2', u: 'scoop@0 q-12 | sky@.4 q12 | tuck@.6 p6.28 | tuck@.9 p12.56 | heel@1.14 p12.56 f q-16 d14 c14 | !1.7' },
  tuft: { hit: ['clawA@0 r.14 q-3 | clawB@.8 r-.2 h q7 | !2', 'clawB@0 | clawC@.8 r.2 l q7 | !2', 'beastly@0 q-8 | rip@.8 y.5 h q9 c4 | !2'], beast: ['sky@0 q6 | pound@.85 q-13 d10 c8 | !2', 'clawA@0 | clawB@.8 s1 h q9 c5 | !2', 'stompA@0 | stompB@.85 q-14 d12 c8 | !2'], s: 'beastly@0 q-11 | beastly@.33 p.25 q9 c8 d6 | beastly@.5 p0 | beastly@.65 p.25 | beastly@.8 p0 | rip@.95 y.6 h q10 c8 | !1.25', h: 'pray@0 q-3 | sky@.35 y.3 q7 c6 | !.8', t: 'cross@0 q-8 | spread@.35 q9 c8 | !.8', u: 'scoop@0 q-12 | roar@.4 y.4 q16 c16 d10 | !1' },
  vesna: { hit: ['pray@0 | grasp@1 h q3 | !2', 'conduct@0 | point@1 q3 | !2'], s: 'conduct@0 | crush@.35 q-4 c8 | !.8', t: 'cross@0 | pushB@.35 h k-3 q7 c8 | !.8', u: 'pray@0 | float@.4 y.5 c10 | float@.9 y.7 | clap@1.06 q-9 c14 | !1.8' },
  gantry: { hit: ['slash3a@0 y.2 q5 | pound@.9 w q-10 d5 | !2', 'backA@0 | slash1b@.85 s1 w q7 | !2'], s: 'plantA@0 y.6 q7 | pound@.35 w q-14 d10 c10 | !.8', t: 'hookA@0 q-8 | punch1b@.35 k-6 h q11 c8 | !.8', u: 'scoop@0 | cross@.4 q-6 | pushA@.8 q-9 | pushB@1 k-8 q13 c14 | !2' },
  calavo: { hit: ['salute@0 | stabB@.8 k3 w q6 | !2', 'sheath@0 r.1 | iai@.8 w q5 | !2', 'backA@0 | rise@.8 y.3 s1 w q5 | !2'], s: 'conduct@0 r.1 | conduct2@.35 r-.1 c8 | conduct@.6 r.1 | !.85', t: 'sheath@0 q-7 | stabB@.35 w q10 c8 | sheath@.6 | !.8', u: 'salute@0 | conduct@.4 y.2 s1 c8 | conduct2@.7 s0 | conduct@1 s1 | conduct2@1.3 s0 c8 | sky@1.6 y.3 | !2' },
  mira: { hit: ['conduct@0 | point@1 w q3 | !2', 'backA@0 | slash1b@1 s1 w q4 | !2'], s: 'spin@0 | sky@.35 s1 y.35 q8 c8 | !.8', t: 'low@0 q-5 | spin@.35 s2 w q6 c8 | spin@.7 s3 | !.85', u: 'conduct@0 | sky@.4 y.5 q9 c10 | conduct@1 y.3 | conduct2@1.6 y.3 | pound@2.35 q-9 c8 | !2.6' },
  boro: { hit: ['pushA@0 q-5 | palm@.85 h q7 | !2', 'hookA@0 r.1 | hookB@.85 r-.12 h q6 | !2'], s: 'stompA@0 | pushB@.35 h k-5 q10 c12 | !.8', t: 'stompA@0 y.4 | stompB@.35 q-14 d12 c10 | !.8', u: 'stompA@0 | palm@.55 h q8 c8 | punch2b@.87 s1 l q8 c8 | pushB@1.19 s1 h q12 c12 | !2' },
  vane: { hit: ['backA@0 | iai@.8 s1 w q6 | !2', 'stabA@0 q-4 | stabB@.8 k3 w q7 | !2', 'low@0 | rise@.8 y.4 w q6 | !2'], s: 'salute@0 | spin@.35 s1 w q6 c6 | iai@.6 s2 w | !.8', u: 'sky@0 | crush@.4 | iai@.65 s1 w q5 | slash1b@.95 s2 w | rise@1.3 s3 w y.3 | !1.9' },
  rusta: { hit: ['slash3a@0 y.3 q6 | pound@.9 w q-12 d7 | !2', 'hookA@0 | elbow@.85 k3 h q8 | !2'], s: 'plantA@0 y.7 q8 | pound@.35 w q-15 d12 c12 | !.8', u: 'sky@0 q8 | roar@.4 | sky@.7 | pound@1.1 d8 q-9 | sky@1.35 | pound@1.7 d8 q-9 | !2' },
  rowan: { hit: ['backA@0 | spin@.85 s1 w q5 | !2', 'slash3a@0 y.3 | pound@.9 w q-8 d5 | !2'], s: 'low@0 q-6 | spin@.35 s2 w q8 c12 | !.8', u: 'low@0 | spin@.55 s1 w c8 | spin@.95 s2 w | spin@1.35 s3 w c8 | rise@1.6 s3 y.4 | !2' },
  sable: { hit: ['hookA@0 | hookB@.8 h q6 | !2', 'charge@0 | round@.8 s1 f q6 | !2', 'upperA@0 q-6 | upperB@.8 y.5 h q8 | !2'], s: 'cross@0 q-8 | spread@.35 y.5 s1 q10 c12 | !.8', u: 'scoop@0 q-10 | sky@.4 y.8 q13 c18 | pound@.9 q-9 | !1.6' },
  hero: { hit: ['punch1a@0 | punch1b@.8 h q6 | !2', 'punch1b@0 | punch2b@.8 l q6 | !2', 'upperA@0 | upperB@.8 y.4 h q8 | !2'], s: 'charge@0 s-.4 q-9 | punch1b@.35 s0 h q14 c8 | !.8' },
};

const memo = new Map(), get = s => { if (!s) return null; let c = memo.get(s); if (!c) memo.set(s, c = parse(s)); return c; };
// the Iron Will of the hero (impact.js): the fist that fills up, the Flow Fist and the blow that breaks the ground
const WILL = {
  charge: 'low@0 q-5 | crush@.16 q-6 | throwA@.5 q4 | throwA@.75 r.05 | throwA@.9 r-.05 | throwA@1.05 q9 | throwA@1.3 r.04 | throwA@1.55 r-.04 | throwA@1.8 r.05 | throwA@2.05 r-.05 | throwA@2.3 r.05 | !3',
  flow: 'throwA@0 q-10 r.12 d6 | throwA@.09 q-14 r.2 d8 | palm@.15 h q16 d7 | palm@.24 r.05 q9 | palm@.33 r-.05 q6 | palm@.45 q-3 | !.6',
  lock: 'palm@0 h q14 d8 | palm@.12 r.07 q9 | palm@.24 r-.07 q11 | palm@.36 r.07 q9 | palm@.48 r-.07 q12 | palm@.6 r.08 q10 | palm@.72 r-.08 q13 | palm@.84 r.08 q11 | palm@.96 r-.08 q14 | palm@1.08 r.06 q12 | !1.4',
  wind: 'sky@.12 q9 h | sky@.24 q6 | throwA@.4 q-10 r.1 d8 | throwA@.5 q-13 r.22 d9 | throwA@.57 q-13 r.17 d9 | throwA@.64 q-14 r.24 d10 | throwA@.7 q-14 r.19 d10 | !.75',
  galaxy: 'scoop@0 q-13 d8 | throwA@.07 q12 h | throwA@.2 p-.35 h | smash@.36 h q-16 | smash@.72 q-13 | smash@.95 q-16 | low@1.2 q-4 | !1.36',
};
export const will = key => get(WILL[key]);
export const blow = (id, style, step, end) => get(step < end ? (COMBO[style] || COMBO.sword)[step] : LAST[id] || LAST[style] || LAST.sword);
export const mate = (id, key, n = 0) => { const c = CREW[id]?.[key]; return get(Array.isArray(c) ? c[n % c.length] : c); };
// a mate that you play yourself: the same skills, but they go off sooner
const quick = str => { const c = get('' + str), k = 'quick ' + str; if (!memo.has(k)) { const q = c.map(f => ({ ...f, t: f.t < .35 ? f.t * .4 : f.t - .21 })); q.end = c.end - .21; memo.set(k, q); } return memo.get(k); };
export const power = (id, style, key) => id === 'tuft' && key === 'E' ? get(MOVE.beast.E) : CREW[id]?.t && !['renzo', 'basil'].includes(id) && key !== 'Q' ? quick(CREW[id][key === 'E' ? 's' : 't']) : CREW[id]?.t && !['renzo', 'basil', 'tuft'].includes(id) ? get(CREW[id].u) : get(MOVE[id]?.[key] || MOVE[id]?.[key[0]] || (PLAIN[style] || PLAIN.sword)[key[0].toUpperCase()]);
export const all = () => { const o = []; for (const k in WILL) get(WILL[k]); for (const s in COMBO) COMBO[s].forEach(get); for (const k in LAST) get(LAST[k]); for (const k in MOVE) for (const m in MOVE[k]) { get(MOVE[k][m]); o.push(k + ' ' + m); } for (const k in PLAIN) for (const m in PLAIN[k]) get(PLAIN[k][m]); for (const k in CREW) for (const m in CREW[k]) { for (const c of [CREW[k][m]].flat()) get(c); o.push(k + ' ' + m); } return o; };      // for testing
