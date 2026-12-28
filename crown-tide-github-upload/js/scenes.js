// Two moments of the story as small films: the farewell of the White Gull, and Sable at the sea gate.
// A film is a list of shots. A shot: who, text, sec (how long), cam(t) -> [x, y, z, look x, y, z], start() once and run(t, dt) every frame.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic, makeHalves } from './models.js';
import { animate } from './anim.js';
import { CHAPTERS, PEOPLE } from './story.js';
import { CREW, GUESTS } from './crew.js';
import { HANDS } from './isles.js';
import { OPENS, AT } from './films.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const SIT = { torso: [.3, 0, 0], head: [.35, 0, 0], armR: [-.5, 0, .1], armL: [-.5, 0, -.1], foreR: [-.7, 0, 0], foreL: [-.7, 0, 0] };               // head down
const TOUCH = { torso: [.12, .2, 0], head: [-.25, -.1, 0], armR: [-1.6, .1, 0], foreR: [-.1, 0, 0], armL: [.1, 0, .2] };                                  // a hand on the wood
const HOLD = { torso: [-.06, 0, 0], head: [-.1, 0, 0], armR: [-2.95, 0, -.25], foreR: [-.15, 0, 0], armL: [-2.95, 0, .25], foreL: [-.15, 0, 0], legR: [-.25, 0, -.3], shinR: [.35, 0, 0], legL: [.2, 0, .3], shinL: [.25, 0, 0] };      // the gate on both hands
const WAVE = { torso: [0, 0, 0], head: [-.12, 0, 0], armR: [-2.7, 0, -.45], foreR: [-.35, 0, 0], armL: [.1, 0, .2] };

const COWER = { torso: [.55, 0, 0], head: [.3, 0, 0], armR: [-2.5, 0, .5], armL: [-2.5, 0, -.5], foreR: [-1.4, 0, 0], foreL: [-1.4, 0, 0], legR: [-.5, 0, -.1], shinR: [.9, 0, 0], legL: [-.5, 0, .1], shinL: [.9, 0, 0] };
const MINE = { sit: SIT, wave: WAVE, cower: COWER, hold: HOLD, touch: TOUCH };
const NAMES = { folk_a: 'Farmer', folk_b: 'Villager', folk_c: 'Child', folk_d: 'Old man', folk_f: 'Old woman', folk_e: 'Fisherman', grunt: 'Pirate', toy_a: 'Tin soldier', nord_c: 'Giant', shade: '???', rumble: 'Storm cloud', brute: 'Barlo the Anchor', kestrel: 'Old Kestrel', hero: 'You' };
for (const c of CHAPTERS) NAMES[c.boss] = c.bossName; for (const k of ['halo_l', 'halo_r', 'halo_k']) NAMES[k] = PEOPLE[k][0]; for (const k in HANDS) { NAMES[k + '_r'] = HANDS[k].r[0]; NAMES[k + '_l'] = HANDS[k].l[0]; }
const nameOf = who => !who || who === 'log' ? '' : (k => (CREW[k] || (k !== 'hero' && GUESTS[k]))?.name || NAMES[k] || '')(who.split('#')[0]);

// slow tunes for the violin: [note, beats]
const TUNES = {
  sea: { beat: .42, vol: .17, notes: [[67, 1], [71, 1], [74, 2], [72, 1], [71, 1], [69, 2], [67, 1], [69, 1], [71, 2], [62, 2], [67, 1], [71, 1], [74, 2], [76, 1], [74, 1], [71, 2], [69, 1], [71, 1], [67, 4]] },
  slow: { beat: .74, vol: .19, notes: [[64, 2], [67, 1], [71, 2], [69, 1], [67, 2], [66, 1], [64, 3], [59, 1], [62, 1], [64, 1], [67, 2], [66, 1], [62, 2], [59, 1], [64, 4]] },
  fair: { beat: .3, vol: .15, notes: [[72, 1], [76, 1], [79, 1], [76, 1], [74, 1], [77, 1], [74, 1], [71, 1], [72, 1], [75, 1], [79, 1], [75, 1], [74, 2], [68, 2]] },
  march: { beat: .36, vol: .17, notes: [[62, 2], [62, 1], [65, 1], [69, 2], [67, 1], [65, 1], [64, 2], [60, 1], [64, 1], [62, 3], [57, 1], [62, 2], [65, 1], [69, 1], [72, 2], [70, 1], [67, 1], [69, 4]] },
  ghost: { beat: .5, vol: .16, notes: [[69, 1], [72, 1], [76, 2], [75, 1], [72, 1], [69, 2], [68, 1], [71, 1], [74, 2], [72, 4], [69, 1], [72, 1], [77, 2], [76, 1], [72, 1], [71, 2], [68, 2], [69, 4]] },
  gull: { beat: .62, vol: .2, notes: [[62, 1], [67, 1], [69, 1], [71, 3], [69, 1], [67, 2], [64, 1], [67, 3], [62, 1], [67, 1], [69, 1], [71, 2], [74, 1], [72, 2], [71, 1], [69, 3], [71, 1], [72, 1], [74, 1], [76, 3], [74, 1], [71, 2], [69, 1], [67, 5]] },
  sable: { beat: .7, vol: .22, notes: [[57, 1], [60, 1], [64, 2], [62, 1], [60, 1], [59, 2], [57, 3], [57, 1], [60, 1], [64, 1], [69, 3], [67, 1], [64, 2], [65, 1], [64, 1], [62, 1], [60, 2], [59, 1], [57, 5]] },
};

export function makeScenes({ scene, world, fx, UI, play, note, music, actor, joined }) {
  let F = null;
  const Y = -1.85;                                          // top of the pier
  const add = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); F.props.push(o); return o; };
  const thing = (n, ...a) => add(makeStatic(n, { world: true }), ...a);
  const cast = (id, x, z, yaw = 0, y = Y) => { const ch = actor(id); const m = { id, ch, x, y, z, yaw, run: 0, pose: null, hop: 0 }; ch.rate = 7; scene.add(ch.root); F.cast.push(m); return m; };
  const say = who => F.cast.find(m => m.id === who);
  const puff = (n, x, y, z, w, up, colors, size = .5, life = .8) => { for (let i = 0; i < n; i++) fx.puff(x + rnd(-w, w), y, z + rnd(-w, w), rnd(-1, 1), rnd(.4, 1) * up, rnd(-1, 1), colors[Math.floor(rnd(0, colors.length))], rnd(.5, 1) * size, rnd(.6, 1) * life); };

  const FILMS = {
    // ---- the ship that carried them this far stays behind
    gull() {
      world.film('dusk'); thing('pier', 0, Y, 0); thing('pier', 17, Y, 0); thing('pier', -17, Y, 0);
      const old = thing('caravel', 0, -3.7, -5.3, PI / 2), fox = thing('foxship', -70, -3, 10.5, PI / 2), gulls = [];
      old.rotation.order = 'YXZ'; old.rotation.z = -.13; old.rotation.x = .05;
      const all = ['hero', ...joined()].filter((v, i, a) => a.indexOf(v) === i), spots = { hero: [0, -.5], pip: [1.7, -1.1], gantry: [3.5, -.3], renzo: [-1.9, -.1], mira: [-3.4, -.5], basil: [-5, 0], tuft: [-1, .5], vesna: [5.2, -.2] };
      for (const id of all) if (spots[id]) cast(id, ...spots[id], PI);
      const pip = say('pip'), hero = say('hero'), gantry = say('gantry'), crew = F.cast;
      for (let i = 0; i < 7; i++) { const g = new THREE.Group(), w = [1, -1].map(s => { const e = makeStatic('gullwing', { outline: false }); const p = new THREE.Group(); p.scale.x = s; p.add(e); g.add(p); return p; }); g.add(makeStatic('seagull')); g.scale.setScalar(1.25); scene.add(g); F.props.push(g); gulls.push({ g, w, a: i * .9, r: 7 + i % 3 * 2.4, h: 6.4 + i % 4, k: 0, to: [[-2.6, 5.4, -5.1], [2.2, 4.9, -5], [-.9, 6.8, -5], [3.4, 1.1, -3.4], [-3.3, .9, -3.4], [1, .75, -3.4], [-1.4, .8, -3.4]][i] }); }
      let land = 0, away = false;
      const every = (t, dt) => {
        old.position.y = -3.7 + sin(t * .8) * .05; if (away) land = Math.min(2, land + dt * .55);
        gulls.forEach((b, i) => { b.a += dt * .7; const k = ease(land * 1.25 - i * .12), fly = [cos(b.a) * b.r, b.h + sin(b.a * 2) * .4, -5 + sin(b.a) * b.r * .6]; b.g.position.set(mix(fly[0], b.to[0], k), mix(fly[1], b.to[1], k), mix(fly[2], b.to[2], k)); b.g.rotation.y = k > .98 ? i * 1.3 : -b.a; const f = k > .98 ? -1.25 : sin(t * 11 + i) * .55; b.w.forEach(p => { p.rotation.z = p.scale.x * f; }); });
      };
      return { mood: 'dusk', tune: 'gull', every, shots: [
        { who: 'log', text: 'Evening in Smokestack Harbor. Gantry has knocked on every plank of the White Gull, twice.', sec: 6, cam: t => [9 - t * .35, 2.6, 9.5 - t * .2, .5, .6, -3.5] },
        { who: 'gantry', text: 'Her back is broken, Pip. She carried you as far as she could. And then a little further.', sec: 6, start() { gantry.yaw = PI - .9; if (pip) pip.pose = SIT; }, cam: t => [3.2 - t * .1, Y + 1.75, -4.1 + 1.1, 2.7, Y + 1.25, .2] },
        { who: 'pip', text: 'She always found the way home. So this will be her home. Here, where the gulls are.', sec: 6.5, start() { pip.pose = TOUCH; pip.z = -1.5; }, cam: t => [2.9 - t * .06, Y + 1.55, -3.5, 1.6, Y + 1.2, -1.4] },
        { who: 'log', text: 'Pip nails a small sign to the mast: "Gulls only. No taxes."', sec: 6.5, start() { away = true; pip.z = -1.1; pip.pose = null; play('pick'); }, cam: t => [-6 + t * .5, -.2 + t * .25, 5.5, 0, 2.7 + t * .2, -5] },
        { who: 'hero', text: 'Thank you for the ride, old girl.', sec: 4.6, start() { hero.pose = 'hat'; }, cam: t => [1.1 - t * .05, Y + 1.2, -2.75, .1, Y + 1.5, 0] },
        { who: 'gantry', text: 'And now all of you, turn around. I did not sleep for five nights, so please be loud.', sec: 6, start() { hero.pose = null; for (const m of crew) { m.yaw = .15 - m.x * .05; m.pose = null; } fox.position.x = -34; play('wave'); }, run(t) { fox.position.x = mix(-34, .5, ease(t / 5)); if (Math.random() < .5) puff(1, fox.position.x + 8, -2.8, 10.5, 1.4, 2.4, ['#ffffff', '#dff7ff']); }, cam: t => [-2 + t * .2, Y + 3.4, -4.6, -1 + t * .25, 1.4, 8] },
        { who: 'pip', text: 'SHE HAS A FOX ON THE FRONT! Gantry! She has a FOX!', sec: 5, start() { fox.position.x = .5; play('win'); for (const m of crew) { m.pose = 'win'; m.hop = 1; m.yaw = 0; } }, run() { if (Math.random() < .3) fx.burst(rnd(-6, 6), rnd(1, 4), 6, ['#ffd23c', '#ff8a2b', '#ffffff'][Math.floor(rnd(0, 3))], 6, 6); }, cam: t => [1.7, Y + 1.5, 4.4 - t * .1, .4, Y + 1.35, 0] },
        { who: 'log', text: 'The Golden Fox sails at sunset. Behind her sits an old ship full of gulls, and none of them looks lonely.', sec: 8, start() { for (const m of crew) m.ch.root.visible = false; fox.rotation.y = 1.15; }, run(t) { fox.position.set(8 + t * 2.4, -3 + sin(t) * .1, 10 + t * 1.9); if (Math.random() < .5) puff(1, fox.position.x - 6, -2.8, fox.position.z - 3, 1.2, 1.6, ['#ffffff', '#dff7ff']); }, cam: t => [-11, 3.4 + t * .1, -12 - t * .15, 6, 1.6, 5] },
      ] };
    },
    // ---- the strings of Corvo break the Golden Fox, and Gantry builds the last and biggest ship
    ninetail() {
      world.film('dusk'); for (const x of [0, 17, -17]) thing('pier', x, Y, 0);
      const wreck = new THREE.Group(), tail = thing('tailship', -80, -3, 12.5, PI / 2, .92); wreck.position.set(0, -3.2, -5.6); wreck.rotation.y = PI / 2; const halves = makeHalves('foxship'); wreck.add(...halves); scene.add(wreck); F.props.push(wreck);
      const spots = { hero: [0, -.5], pip: [1.7, -1.1], gantry: [3.5, -.3], renzo: [-1.9, -.1], mira: [-3.4, -.5], basil: [-5, 0], tuft: [-1, .7], vesna: [5.2, -.2], calavo: [6.8, .3], boro: [-6.8, .1] };
      for (const id of ['hero', ...joined()].filter((v, i, a) => a.indexOf(v) === i)) if (spots[id]) cast(id, ...spots[id], PI);
      const hero = say('hero'), pip = say('pip') || hero, gantry = say('gantry') || hero, tuft = say('tuft') || hero, crew = F.cast; let open = 0, shot = false;
      const every = (t, dt) => { open = Math.min(1, open + dt * .5); halves.forEach((h, i) => { const s = i ? -1 : 1; h.rotation.x = -s * open * .34; h.rotation.z = s * open * .16; h.position.z = s * open * 1.5; h.position.y = -open * .9; }); if (F.n % 4 === 0 && Math.random() < .1) puff(1, rnd(-7, 7), -1.5, -6, 1.2, 1.6, ['#4a4258', '#8a8098'], .9, 1.2); };
      return { mood: 'dusk', tune: 'gull', every, shots: [
        { who: 'log', text: 'The last strings of Corvo did not reach for the captain. They reached for the ship.', sec: 6, start() { play('boom'); play('heavy'); F.shake = .8; puff(24, 0, 0, -5, 6, 7, ['#ffd9a0', '#8a5128', '#ffffff'], 1.2, 1.2); }, cam: t => [9 - t * .4, 2.8, 9.8 - t * .2, .4, .8, -4] },
        { who: 'gantry', text: 'Both masts. The keel. Forty ribs. He broke her like a biscuit.', sec: 5.4, start() { gantry.yaw = PI - .7; gantry.pose = 'hat'; }, cam: t => [4.9 - t * .05, Y + 1.7, -2.3, 3.5, Y + 1.35, -.3] },
        { who: 'pip', text: 'First the Gull, now the Fox... Do ships break because I like them?', sec: 5.4, start() { gantry.pose = null; pip.pose = SIT; }, cam: t => [2.9 - t * .06, Y + 1.3, -3.6, 1.6, Y + .9, -1.1] },
        { who: 'gantry', text: 'No, little one. She broke so that we did not. A good ship does that once. And I saved every plank that has a story.', sec: 7.4, start() { pip.pose = null; gantry.yaw = PI - .5; gantry.pose = 'touch'; }, cam: t => [4.7 - t * .04, Y + 1.5, -2.5, 3.4, Y + 1.25, -.3] },
        { who: 'log', text: 'Nine days and nine nights. The toy makers of the town, people again at last, hammered beside him.', sec: 6.5, start() { F.hammer = 0; }, run(t) { if (t > F.hammer) { F.hammer = t + .42; play('hit'); fx.burst(rnd(-6, 6), rnd(-1, 2), -4.4, '#ffd23c', 8, 6); } }, cam: t => [-7 + t * .5, .6 + t * .2, 6, 0, .4, -4] },
        { who: 'gantry', text: 'All of you: turn around. Slowly. I want to see your faces.', sec: 5.6, start() { for (const m of crew) { m.yaw = .1 - m.x * .04; m.pose = null; } wreck.visible = false; tail.position.x = -40; play('wave'); }, run(t) { tail.position.x = mix(-40, .5, ease(t / 5)); if (Math.random() < .6) puff(1, tail.position.x + 10, -2.8, 12.5, 1.6, 2.6, ['#ffffff', '#dff7ff']); }, cam: t => [-3 + t * .2, Y + 4.2, -7, -1 + t * .25, 2.6, 10] },
        { who: 'tuft', text: 'One, two, three... NINE TAILS! She has NINE of them!', sec: 5, start() { tail.position.x = .5; play('win'); for (const m of crew) { m.pose = 'win'; m.hop = 1; m.yaw = 0; } }, run() { if (Math.random() < .3) fx.burst(rnd(-6, 6), rnd(1, 4), 5, ['#ffd23c', '#ff8a2b', '#ffffff'][Math.floor(rnd(0, 3))], 6, 6); }, cam: t => [-1.2, Y + 1.6, 4.6 - t * .1, -.6, Y + 1.2, 0] },
        { who: 'gantry', text: 'That is not all. Cover your ears. FOXFIRE!', sec: 5.6, start() { for (const m of crew) { m.hop = 0; m.pose = null; } gantry.pose = 'aim'; }, run(t) { if (t > 1.8 && !shot) { shot = true; play('boom'); play('heavy'); play('ult'); F.shake = 1.2; UI.white(.35); } if (t > 1.8 && t < 4) for (let i = 0; i < 4; i++) puff(1, 13 + (t - 1.8) * 34 - i * 2, -.9 + sin((t - 1.8) * 1.4) * 5, 12.5, .8, 1.5, ['#ff8a2b', '#ffd23c', '#8fd8ff'], 1.6, .8); }, cam: t => [2 + t * .3, 3.6, -9, 13, 1.4, 12] },
        { who: 'log', text: 'They call her Nine-Tail. The nose of the old Fox hangs above the kitchen door, and everybody touches it before a storm.', sec: 8, start() { for (const m of crew) m.ch.root.visible = false; tail.rotation.y = 1.15; }, run(t) { tail.position.set(8 + t * 2.4, -3 + sin(t) * .1, 10 + t * 1.9); if (Math.random() < .5) puff(1, tail.position.x - 7, -2.8, tail.position.z - 3, 1.3, 1.7, ['#ffffff', '#dff7ff']); }, cam: t => [-12, 4 + t * .1, -13 - t * .15, 6, 2.4, 5] },
      ] };
    },
    // ---- the gate, the boats, and the one who stays
    sable() {
      world.film('fort'); const S = 1.5, gate = thing('seagate', 0, -3, 0, 0, S), walls = [-21, 21, -42, 42].flatMap(x => [thing('seagate', x, -3, 0, 0, S), thing('gatedoor', x, -3, 0, 0, S)]), door = thing('gatedoor', 0, 7.3, 0, 0, S), step = thing('pier', -3.7, .4, 1.6, PI / 2, .55), wall = [gate, ...walls];
      const boats = [0, 1, 2].map(i => thing('sloop', 1.7, -3, -14 - i * 13, 0, .6)), sable = cast('sable', -3.4, 1.4, 0, .4), hero = cast('hero', 1.7, -40, PI, -2.35), GAP = .4 + 2.2; let fire = false, down = 0, hold = false;
      sable.ch.root.visible = false; const seat = (b, x, z) => { b.position.set(x, -3 + sin(F.t * 1.6 + z) * .08, z); };
      const every = (t, dt) => {
        if (fire) { puff(1, sable.x, sable.y + .1, sable.z - .7, .45, 3, ['#ff6a2b', '#ffd23c', '#ff8a2b'], .42, .6); if (Math.random() < .55) puff(1, sable.x + rnd(.9, 2.4) * (Math.random() < .5 ? -1 : 1), GAP, .4, .3, 2.2, ['#ff6a2b', '#ffd23c'], .5, .5); }
        if (!down) { if (Math.random() < .28) puff(1, rnd(-20, 20), rnd(4, 12), -1, 1, 1.5, ['#4a4258', '#6a6078', '#ff8a2b'], 1.3, 1.1); if (Math.random() < .1) fx.splash(rnd(-14, 14), rnd(4, 14)); }
        if (hold) door.position.y = GAP + sin(t * 23) * .025;
      };
      return { mood: 'fort', tune: 'sable', every, shots: [
        { who: 'log', text: 'The fortress breaks apart. The prisoners row for their lives, and the sea gate begins to fall.', sec: 6.5, start() { play('boom'); }, run(t) { door.position.y = mix(7.3, 4.2, ease(t / 6)); boats.forEach((b, i) => seat(b, 1.7, -10 - i * 13 + t * 3.6)); F.shake = .1; }, cam: t => [8 - t * .3, 2.4, 25 - t * .8, 0, 2.4, 0] },
        { who: 'sable', text: 'Oh no you do not.', sec: 4.4, start() { sable.ch.root.visible = true; }, run(t) { const k = clamp(t / .9); sable.x = mix(-9, -3.4, k); sable.y = .4 + sin(k * PI) * 1.6; sable.yaw = k < 1 ? PI / 2 : 0; sable.pose = k < 1 ? 'jump' : HOLD; door.position.y = t < 1 ? 4.2 - t * 1.2 : mix(3, GAP, clamp((t - 1) * 5)); boats.forEach((b, i) => seat(b, 1.7, 13 - i * 13 + t * 3)); if (t > 1.15 && !hold) { hold = fire = true; F.shake = .5; play('boom'); play('heavy'); fx.ring(-3.4, .5, 1.4, 5, '#ff8a2b', .5); } }, cam: t => [-.4, 2.2, 8.2 - t * .15, -2.6, 2, 0] },
        { who: 'sable', text: 'Go! Somebody has to hold this thing, and you were always the faster one of us. So row, little brother.', sec: 7, run(t) { boats.forEach((b, i) => seat(b, 1.7, 26 - i * 13 + t * 1.6)); hero.x = 1.7; hero.z = boats[2].position.z - 1.1; hero.y = boats[2].position.y + .62; }, cam: t => [-5.2, 3.1, -3.2 + t * .1, .6, .2, 6] },
        { who: 'hero', text: 'You said back to back! You SAID!', sec: 4.4, start() { hero.pose = 'roar'; }, run(t) { seat(boats[2], 1.7, 9 + t * 1.5); seat(boats[1], 1.2, 24 + t); seat(boats[0], 4, 34 + t); hero.z = boats[2].position.z - 1.1; hero.y = boats[2].position.y + .62; }, cam: t => { const z = hero.z; return [3.3, hero.y + 1.4, z - 3.4, 1.5, hero.y + 1.25, z]; } },
        { who: 'sable', text: 'I know. This is my half. And make some noise out there! I want to hear where you are.', sec: 7.5, start() { hero.pose = null; boats.forEach(b => { b.visible = false; }); hero.ch.root.visible = false; sable.pose = { ...HOLD, head: [.05, -.12, .06] }; }, cam: t => [-2.2, 1.7, 4.6 - t * .13, -3.3, 1.95, 1.4] },
        { who: '', text: '', sec: 5, start() { boats[2].visible = hero.ch.root.visible = true; hero.pose = null; play('roar'); }, run(t) { seat(boats[2], 1.7, 27 + t * .8); hero.z = boats[2].position.z - 1.1; hero.y = boats[2].position.y + .62; if (t > 1.6 && !down) { down = 1; hold = fire = false; F.shake = 1; play('boom'); play('heavy'); sable.ch.root.visible = false; fx.ring(0, -2.8, 2, 16, '#ff8a2b', .9); puff(26, -1, 0, 1, 5, 9, ['#ff6a2b', '#ffd23c', '#ffffff'], 1.7, 1.4); UI.white(.35); } if (down) { door.position.y = Math.max(-3, GAP - (t - 1.6) * 22) - Math.max(0, t - 2.2) * 1.1; for (const w of wall) w.position.y = -3 - Math.max(0, t - 2.2) * 1.1; step.position.y = .4 - Math.max(0, t - 2.2) * 1.1; if (Math.random() < .6) puff(1, rnd(-16, 16), -2.7, 2, 2, 5, ['#ffffff', '#bfefff', '#4a4258'], 1.2, 1); } }, cam: t => [6.8, 2.6, 34 + t * .5, -.6, 1, 8] },
        { who: 'log', text: 'The fortress went down, and Sable with it. The last boat stayed on that spot until dark.', sec: 6.5, start() { for (const w of [...wall, door, step, boats[0], boats[1]]) w.visible = false; sable.ch.root.visible = hold = fire = false; down = 1; boats[2].visible = hero.ch.root.visible = true; world.mood('grave'); hero.pose = 'hat'; hero.yaw = PI + .5; }, run(t) { seat(boats[2], 0, 0); hero.x = 0; hero.z = -1.1; hero.y = boats[2].position.y + .62; }, cam: t => [2.6 + t * .1, hero.y + 1.1, -4.6 - t * .1, .1, hero.y + 1.2, -1] },
        { who: 'log', text: 'Then the captain rowed out and sang the whole night. Badly, and as loud as anybody can. So that someone could hear where he was.', sec: 9, start() { hero.pose = 'win'; hero.yaw = 0; }, run(t) { seat(boats[2], 0, t * 1.5); hero.z = boats[2].position.z - 1.1; hero.y = boats[2].position.y + .62; }, cam: t => [-7, .4 + t * .35, -8 - t * .4, 0, -.4 + t * .25, 6 + t] },
      ] };
    },
  };

  // ---- the scenes of films.js
  function open(id) {
    const S = OPENS[id], Y0 = S.y || 0, T = {}, who = k => say(k), dflt = {}; world.film(S.mood || S.isle || id, S.sea ? null : S.isle || id);
    for (const [k, [a, x, z, yaw = 0, size]] of Object.entries(S.cast)) { const m = cast(k, AT[a] + x, z, yaw, Y0); m.s = size || m.ch.root.scale.x; m.ch.root.scale.setScalar(m.s); m.big = Math.max(.7, m.s); dflt[k] = m; }
    for (const [k, [n, a, x, y, z, ry = 0, s = 1]] of Object.entries(S.things || {})) { const o = add(makeStatic(n, { world: !['rumble', 'ghost', 'lostbag'].includes(n) }), AT[a] + x, y, z, ry, s); T[k] = { o, a: AT[a], from: o.position.clone(), to: o.position.clone(), k: 1, s }; }
    const vis = (l, on) => { for (const k of l || []) who(k).ch.root.visible = on; }; vis(S.start?.hide, false);
    const DO = {
      boom: (x, z, c) => { play('boom'); fx.ring(x, .2, z, 4, c, .45); fx.burst(x, .8, z, c, 16, 9); puff(9, x, .5, z, 1.2, 3, [c, '#ffffff', '#6a6078'], .9, .9); F.shake = Math.max(F.shake, .35); }, burst: (x, z, c) => { play('pick'); fx.burst(x, Y0 + 1.6, z, c, 16, 8); }, ring: (x, z, c) => { play('special'); for (let i = 0; i < 3; i++) fx.ring(x, .2 + i * .6, z, 6 - i, c, .5); },
      bolt: (x, z, c) => { play('zap'); for (let i = 0; i < 3; i++) fx.bolt(x + rnd(-1.5, 1.5), 11, z, x, .2, z, i ? c : '#ffffff'); fx.ring(x, .15, z, 2.4, c, .35); }, splash: (x, z) => { play('wave'); fx.splash(x, z); puff(8, x, -2.6, z, 1.6, 4, ['#ffffff', '#bfefff'], .9, .9); }, slash: (x, z, c) => { play('swing'); fx.arc(x, 1.4, z, .3, 3.6, c, { vertical: true, life: .35 }); },
    };
    const cam = c => {                                      // the camera words of films.js
      const [w, a, b, d] = c, on = m => { const s = m.big, y = m.y; return [m.x, y + 1.42 * s, m.z, s]; };
      if (w === 'fly') return t => [-OFFX * 1.5 + t * 6, 9 - t * .25, 27 - t * .2, -OFFX + t * 7.5, 2, -3]; if (w === 'wide') return t => [AT[a] + b + 2.4 - t * .28, Y0 + 3.6 - t * .06, 12.5 - t * .22, AT[a] + b, Y0 + 1.3, 0]; if (w === 'at') return t => [AT[a] + b - t * .1, d, c[4] - t * .12, AT[a] + c[5], c[6], c[7]];
      const m = who(a); if (w === 'low') return t => { const [x, y, z, s] = on(m), f = m.yaw + .35; return [x + sin(f) * (3.7 - t * .08) * s, m.y + .5 * s, z + cos(f) * (3.7 - t * .08) * s, x, y - .05 * s, z]; };
      return t => { const [x, y, z, s] = on(m), f = m.yaw + (b ?? .3), r = d || (2.6 - t * .05) * s; return [x + sin(f) * r, y + .12 * s, z + cos(f) * r, x, y - .08 * s, z]; };
    };
    const OFFX = -AT.v; let spin = null, fire = null, list = [];
    const every = (t, dt) => {
      for (const m of F.cast) if (m.go) { const g = m.go; g.t += dt; const k = clamp(g.t / g.sec); m.x = mix(g.x0, g.x1, k); m.z = mix(g.z0, g.z1, k); m.run = k < 1 && g.sec > .1 ? 1 : 0; if (k < 1 && g.sec > .1) m.yaw = Math.atan2(g.x1 - g.x0, g.z1 - g.z0); else { m.yaw = g.yaw; m.go = null; } }
      for (const k in T) { const q = T[k]; if (q.k < 1) { q.k = Math.min(1, q.k + dt / 1.6); q.o.position.lerpVectors(q.from, q.to, ease(q.k)); } if (q.o.visible && ['cloud', 'g1', 'g2', 'g3'].includes(k)) q.o.position.y = q.to.y * ease(q.k) + q.from.y * (1 - ease(q.k)) + sin(t * 2 + q.a) * .12; if (spin === k) { const m = who('mira'); q.o.position.set(m.x + cos(t * 3) * 2.2, 2.6 + sin(t * 2), m.z + sin(t * 3) * 1.4); } }
      if (fire) { const m = who(fire); puff(1, m.x + rnd(-.3, .3), .2, m.z, .3, 2.6, ['#ff6a2b', '#ffd23c', '#ff8a2b'], .4, .5); }
      for (const f of list) if (!f.done && F.st > (f.at || 0)) { f.done = true; f.go(); }
    };
    const shots = S.shots.map(([w, text, c, A = {}]) => ({ who: w, text, sec: A.sec || (text ? 3.4 : 2.4), cam: null, start() {
      this.cam = cam(c); fire = A.fire || null; spin = A.spin || null; list = []; for (const f of A.fx || []) { const [k, a, x, z, at, col] = f; list.push({ at, go: () => DO[k](AT[a] + x, z, col || '#ffffff') }); }
      for (const m of F.cast) if (m.go) { m.x = m.go.x1; m.z = m.go.z1; m.yaw = m.go.yaw; m.go = null; m.run = 0; } for (const k in T) if (T[k].k < 1) { T[k].k = 1; T[k].o.position.copy(T[k].to); }
      vis(A.show, true); vis(A.hide, false); for (const k in A.pose || {}) { who(k).pose = MINE[A.pose[k]] || A.pose[k]; who(k).ch.rate = 10; } for (const k in A.yaw || {}) who(k).yaw = A.yaw[k]; for (const k of A.still || []) who(k).hop = 0; for (const k of A.hop || []) who(k).hop = 1;
      for (const k in A.go || {}) { const m = who(k), [a, x, z, sec] = A.go[k]; m.go = { t: 0, sec, x0: m.x, z0: m.z, x1: AT[a] + x, z1: z, yaw: A.end?.[k] ?? A.yaw?.[k] ?? m.yaw }; if (sec < .1) { m.x = m.go.x1; m.z = z; m.go = null; } }
      for (const k in A.thing || {}) { const q = T[k], [x, y, z] = A.thing[k]; q.from.copy(q.o.position); q.to.set(q.a + x, y, z); q.k = 0; } if (A.drop) list.push({ at: A.dropAt ?? .5, go: () => { T[A.drop].o.visible = false; } }); if (A.shake) F.shake = A.shake; if (A.snd) play(A.snd); if (A.flash) UI.white(A.flash); if (A.night !== undefined) { F.night = 1; UI.dark(A.night ? 90 : 0, '#080618', A.night); } if (A.tune) { F.film.tune = A.tune; F.tn = 0; }
    } }));
    return { mood: id, tune: S.tune, names: S.names, every, shots };
  }
  function next(n) { F.n = n; F.st = 0; const s = F.film.shots[n]; if (!s) return stop(); F.snap = true; s.start?.(); const m = say(s.who); UI.movie(s.who, s.text, () => { if (F && F.st > .35) next(F.n + 1); }, stop, F.film.names?.[s.who] || nameOf(s.who)); F.sec = Math.max(s.sec, s.text.length * .062 + 1.6); F.who = m; }
  function stop() { if (!F) return; const f = F; F = null; if (f.night) UI.dark(0, '#080618', 0); f.cast.forEach(m => m.ch.dispose()); f.props.forEach(o => o.removeFromParent()); fx.clear(); f.done(); }
  return {
    get on() { return !!F; }, get x() { return F?.at?.[3] || 0; }, has: id => !!(OPENS[id] || FILMS[id]), get shot() { return F?.n; }, next: () => F && next(F.n + 1),
    start(id, done) { if (F) { F.done = () => {}; stop(); } music(null); F = { done, props: [], cast: [], t: 0, st: 0, shake: 0, tn: 0, tt: 1.2 }; F.film = FILMS[id] ? FILMS[id]() : open(id); next(0); },
    update(dt) {
      if (!F) return; const s = F.film.shots[F.n]; F.t += dt; F.st += dt; F.film.every(F.t, dt); s.run?.(F.st, dt);
      for (const m of F.cast) { const talk = m === F.who && !m.hop, ch = m.ch; ch.pose = m.pose; ch.run = m.run; ch.heavy = m.s > 1.4; ch.root.position.set(m.x, m.y + (m.hop ? Math.abs(sin(F.t * 7 + m.x)) * .22 : talk && !m.pose ? Math.abs(sin(F.t * 6)) * .05 : 0), m.z); ch.root.rotation.y = m.yaw; animate(ch, dt); if (m.pose === 'dead') { ch.body.rotation.x = -1.5; ch.root.position.y += .12; m.lay = 1; } else if (m.lay) { m.lay = 0; ch.body.rotation.x = 0; } }
      const T = TUNES[F.film.tune]; if ((F.tt -= dt) < 0) { const [n, b] = T.notes[F.tn++ % T.notes.length]; note(n, b * T.beat * .96, T.vol); F.tt += b * T.beat + (F.tn % T.notes.length ? 0 : 3); }
      F.shake = Math.max(0, F.shake - dt * 1.4); if (F.st > F.sec) next(F.n + 1);
    },
    camera(cam, W, H) { if (!F) return; const [x, y, z, a, b, c] = F.at = F.film.shots[F.n].cam(F.st), k = W < H ? 1.55 : 1, s = F.shake * .25; cam.position.set(a + (x - a) * k + rnd(-s, s), b + (y - b) * k + rnd(-s, s), c + (z - c) * k); cam.lookAt(a, b, c); },
  };
}
