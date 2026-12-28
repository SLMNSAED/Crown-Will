// Life on the big deck. While the ship sails on, you walk around and the crew does what it loves:
// Tuft heals you, Basil cooks, Calavo plays, Mira and Vesna water the flowers, Renzo trains ... and each of them helps you on the next island.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';
import { animate } from './anim.js';
import { music, loopOf } from './sound.js';
import { Siege } from './siege.js';
import { Hall } from './hall.js';
import { makeChest } from './sea.js';

const sin = Math.sin, cos = Math.cos, rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(sin(a), cos(a)), V = new THREE.Vector3(), wave = (t, k, a, b) => a + (b - a) * (.5 + .5 * sin(t * k));
// things on the deck: model, x, z, turn, radius that you cannot walk into (r2, dx = a second circle for long things)
const THINGS = {
  tuft: [['sickbay', 2.6, -5.5, 0, .8, .8]], basil: [['stove', -4.6, -4.7, Math.PI / 2, .75], ['dinner', -.9, -4.9, 0, .75, .8]], mira: [['planter', -9.5, -5.2, 0, .55, .9], ['charts', 9.9, -3.7, -.35, .75, .5]], vesna: [['planter', -12.3, -1.9, Math.PI / 2, .6]],
  renzo: [['dummy', 9.6, 2.7, -.5, .5]], gantry: [['workbench', -4.6, 5.5, 0, .55, .7]], all: [['helmwheel', -11.3, 4, Math.PI / 2, .5]],
};
// where everybody works: x, z, look direction, seconds it takes, name of the gift, what it does, and what they say
const JOBS = {
  tuft: { x: 2.7, z: -3.7, yaw: .1, sec: 2.6, key: 'tuft', act: 'First aid', gift: 'Healed! +20% max HP on the next island', say: 'All better! No, I am not happy about your compliment. Not at all!' },
  basil: { x: -3.35, z: -4.7, yaw: -Math.PI / 2 + .35, sec: 2.6, key: 'food', act: 'Sea stew', gift: 'Full stomach: you run faster and heal more between waves', say: 'Eat while it is hot. Nobody on this ship goes hungry.', hero: 'eat' },
  calavo: { x: 5.2, z: -.6, yaw: .35, sec: 4, key: 'song', act: 'A song', gift: 'Brave heart: your ultimate starts 60% full', say: 'Your ears are the best audience on the whole sea!', hero: 'cheer' },
  mira: { x: -8.3, z: -4, yaw: Math.PI + .6, sec: 2.4, key: 'flowers', act: 'Watering flowers', gift: 'Good mood: +20% coins on the next island', say: 'My mandarins never grew this well at home.' },
  vesna: { x: -11, z: -1.2, yaw: -Math.PI / 2 - .5, sec: 2.4, key: 'flowers', act: 'Watering flowers', gift: 'Good mood: +20% coins on the next island', say: 'This one only opens at night. Like the good stories.' },
  renzo: { x: 7.4, z: 3.5, yaw: .2, sec: 0, key: 'train', act: 'Training', gift: 'Warmed up: +12% damage on the next island', say: 'Not bad. One thousand more, then we take a nap.' },
  gantry: { x: -4.6, z: 4.5, yaw: .05, sec: 2.4, key: 'ship', act: 'Repairs', gift: 'New planks: the ship takes 3 more hits', say: 'She will hold. She is SUPER solid now!' },
  pip: { x: 11.6, z: -.4, yaw: 1.2, sec: 2.4, key: 'guns', act: 'Lookout', gift: 'Good aim: the cannons load faster', say: 'I see an island! Or a whale. Or... no, an island!' },
  boro: { x: -12.5, z: 4, yaw: Math.PI / 2, sec: 2, key: 'helm', act: 'At the helm', gift: 'Good wind: the ship sails faster', say: 'The wind likes us today. Let it work.' },
};
// moving poses, t = time
const ACTS = {
  tuft: t => ({ torso: [.15, 0, 0], head: [.05, sin(t * 2) * .2, 0], armR: [-1.35, wave(t, 5, -.1, .25), 0], foreR: [-.5, 0, 0], armL: [-1.35, wave(t, 5, .1, -.25), 0], foreL: [-.5, 0, 0], legR: [0, 0, -.06], legL: [0, 0, .06] }),
  basil: t => ({ torso: [.14, sin(t * 4) * .06, 0], head: [.18, sin(t * .9) * .25, 0], armR: [-1.15, sin(t * 4) * .3, 0], foreR: [-.35, cos(t * 4) * .3, 0], armL: [-.2, 0, .75], foreL: [-1.3, 0, -1], legR: [.05, 0, -.1], legL: [-.05, 0, .1] }),
  calavo: t => ({ torso: [-.04, .2 + sin(t * 1.9) * .12, sin(t * 1.9) * .05], head: [.12, .45, .16], armL: [-1.35, -.35, .1], foreL: [-.55, -.5, 0], armR: [-1.25, wave(t, 7.6, -.2, .35), -.2], foreR: [-1.1, wave(t, 7.6, .9, .35), 0], weapon: [.9, 0, 0], legR: [sin(t * 3.8) * .12, 0, -.1], legL: [-sin(t * 3.8) * .12, 0, .1], shinR: [.1, 0, 0] }),
  water: t => ({ torso: [.2, sin(t * 1.1) * .3, 0], head: [.25, -sin(t * 1.1) * .15, 0], armR: [-1.15, sin(t * 1.1) * .25, 0], foreR: [-.35, 0, 0], armL: [-.15, 0, .3], foreL: [-.5, 0, 0], legR: [.05, 0, -.08], legL: [-.05, 0, .08] }),
  renzo: t => { const k = .5 + .5 * sin(t * 2.6); return { torso: [-.05, 0, 0], head: [-.12 * k, 0, 0], armR: [-1.0 - 1.85 * k, 0, -.42], foreR: [-1.75 * (1 - k), 0, 0], armL: [-1.0 - 1.85 * k, 0, .42], foreL: [-1.75 * (1 - k), 0, 0], legR: [-.35 * (1 - k), 0, -.22], shinR: [.7 * (1 - k), 0, 0], legL: [-.35 * (1 - k), 0, .22], shinL: [.7 * (1 - k), 0, 0] }; },
  gantry: t => { const k = Math.max(0, sin(t * 4)) ** .6; return { torso: [.12 - .3 * k, 0, 0], head: [.2, 0, 0], armR: [-1.0 - 1.4 * k, 0, 0], foreR: [-.3 - .5 * k, 0, 0], weapon: [.9, 0, 0], armL: [-.7, .1, .1], foreL: [-.6, 0, 0], legR: [.1, 0, -.12], legL: [-.1, 0, .12] }; },
  pip: t => ({ torso: [-.05, sin(t * .7) * .45, 0], head: [-.08, sin(t * .7) * .3, 0], armR: [-2.0, .5, 0], foreR: [-1.35, .3, 0], armL: [.1, 0, .6], foreL: [-1.2, 0, -.9], legR: [0, 0, -.1], legL: [-.4, 0, .12], shinL: [.5, 0, 0] }),
  boro: t => ({ torso: [.05, sin(t * .8) * .12, 0], head: [0, -sin(t * .8) * .2, 0], armR: [-1.35, .1, sin(t * .8) * .2 - .1], foreR: [-.3, 0, 0], armL: [-1.35, -.1, sin(t * .8) * .2 + .1], foreL: [-.3, 0, 0], legR: [.1, 0, -.12], legL: [-.1, 0, .12] }),
  eat: t => ({ torso: [.1, 0, 0], head: [wave(t, 11, -.05, .15), 0, 0], armR: [wave(t, 11, -1.35, -1.7), .5, 0], foreR: [-1.5, 0, 0], armL: [-1.0, -.3, 0], foreL: [-1.1, 0, 0] }),
  cheer: t => ({ torso: [0, sin(t * 7.6) * .2, sin(t * 3.8) * .08], armR: [-2.7, 0, -.4 + sin(t * 7.6) * .25], foreR: [-.3, 0, 0], armL: [-2.7, 0, .4 + sin(t * 7.6) * .25], foreL: [-.3, 0, 0], legR: [Math.max(0, sin(t * 7.6)) * -.6, 0, -.1], shinR: [Math.max(0, sin(t * 7.6)) * .9, 0, 0], legL: [Math.max(0, -sin(t * 7.6)) * -.6, 0, .1], shinL: [Math.max(0, -sin(t * 7.6)) * .9, 0, 0] }),
};
// Calavo's own songs (tools/music/songs.js): file, name, what he says about it
export const TUNES = [
  ['shanty', 'Home Is a Moving Ship', 'My oldest song. It smells a little, like me!'], ['bones', 'Dance of the Thin Man', 'I wrote it about a very thin man. No, not about me. ...A little about me.'],
  ['lantern', 'Lanterns on the Water', 'For the friends in the fog. They always know when I play it.'], ['hats', 'Throw Your Hat Up High', 'This one is about you, Captain! You have to throw your hat now. That is the rule!'],
];

export class Aboard {
  constructor(k) { this.k = k; this.root = new THREE.Group(); this.root.visible = false; k.scene.add(this.root); this.made = {}; this.held = []; this.siege = new Siege(k); this.acts = ACTS; this.hall = new Hall(this); }
  thing(id, i, [n, x, z, ry]) { const key = id + i; if (!this.made[key]) { const g = makeStatic(n, { world: true }); g.position.set(x, 0, z); g.rotation.y = ry; this.root.add(g); this.made[key] = g; } return this.made[key]; }
  hold(ch, name, rx) { const o = makeStatic(name, { shadow: false }); if (ch.bones.weapon) o.position.copy(ch.bones.weapon.position); else o.position.y = -.24; o.rotation.x = rx; ch.bones.foreR.add(o); ch.bones.weapon?.scale.setScalar(.001); this.held.push([ch, o]); return o; }
  enter(crew, to) {
    const { G, world, fx } = this.k; this.siege.end(); this.crew = crew; this.t = 0; this.songT = .3; this.newTune(((this.tuneI ?? Math.floor(rnd(0, 4))) + 1) % 4, true); this.hits = 0; this.told = null; world.aboard(to.id); fx.clear(); this.root.visible = true; for (const g of Object.values(this.made)) g.visible = false; G.props = []; G.care = {}; this.tuftWalk = true; this.next = 1.2; this.gift = null;
    if (!this.door) { this.door = makeStatic('cabindoor', { world: true }); this.door.position.set(-13.95, 0, 0); this.root.add(this.door); } this.away = false; const ids = ['all', ...crew.map(m => m.id)]; for (const id of ids) (THINGS[id] || []).forEach((d, i) => { const g = this.thing(id, i, d), [n, x, z, ry, r, dx] = d; g.visible = true; for (const s of dx ? [-1, 0, 1] : [0]) G.props.push({ obj: g, x: x + cos(ry) * s * (dx || 0), z: z - sin(ry) * s * (dx || 0), r, type: n === 'dummy' ? 'dummy' : 'fix' }); });
    this.kids = []; for (const m of crew) {
      const J = JOBS[m.id], r = m.ch.root; this.k.scene.add(r); m.J = J; m.p = 0; m.out = false; m.fly = null; m.pose = 0; m.x = J.x; m.z = J.z; m.yaw = J.yaw; r.scale.setScalar(m.C.scale); r.visible = true; if (m.id === 'mira' || m.id === 'vesna') this.hold(m.ch, 'wateringcan', 1.75); if (m.id === 'renzo') { const b = makeStatic('barbell'); this.root.add(b); this.kids.push(b); this.bar = b; m.ch.bones.weapon?.scale.setScalar(.001); }
      if (m.id === 'basil') { const l = this.hold(m.ch, 'ladle', 1.0); l.scale.setScalar(.9); }
    }
    const h = G.hero; Object.assign(h, { x: 0, z: 2.2, y: 0, vx: 0, vz: 0, yaw: Math.PI, state: 'free', inv: 0, hide: 0 }); h.ch.pose = null; h.ch.root.visible = true; h.ch.root.rotation.order = 'XYZ'; this.k.scene.add(h.ch.root); this.steam = 0;
  }
  // ---- Calavo's songs: each one is played twice, then comes the next. With the button G you wish for another one
  newTune(i, quiet) { this.tuneI = i; const T = TUNES[i]; this.tuneT = loopOf(T[0]) * 2; if (quiet) return; music(T[0]); this.k.UI.toast(`Calavo: ${T[2]}\n♪ ${T[1]}`, 4.5); this.k.play('pick'); }
  get tune() { return this.crew?.some(m => m.id === 'calavo') ? TUNES[this.tuneI][0] : 'sail'; }
  hint() {
    if (this.siege.on || this.siege.s) return null; if (this.hall.on) return this.hall.hint(); const h = this.k.G.hero, c = this.crew.find(m => m.id === 'calavo'); if (!c || h.hp <= 0 || Math.hypot(h.x - c.x, h.z - c.z) > 2.9) return null;
    return { label: 'Another song', go: () => this.newTune((this.tuneI + 1) % 4) };
  }
  tools(m, on) { for (const [ch, o] of this.held) if (ch === m.ch) o.visible = on; if (m.id === 'renzo') { this.bar.visible = on; m.ch.bones.weapon?.scale.setScalar(on ? .001 : 1); } }      // barbell and ladle go away while they fight
  leave() {
    const { G, fx, UI, voyage } = this.k; this.hall.leave(); if (this.gift) { this.gift.g.removeFromParent(); if (!this.gift.done) { voyage.isle.got = true; voyage.on.loot(voyage.cleared); } this.gift = null; } this.siege.end(); this.root.visible = false; for (const [ch, o] of this.held) { o.removeFromParent(); ch.bones.weapon?.scale.setScalar(1); } this.held = []; for (const o of this.kids || []) o.removeFromParent(); for (const m of this.crew) if (m.id === 'renzo') m.ch.bones.weapon?.scale.setScalar(1);
    G.props = []; G.hero.act = null; fx.clear(); for (let i = 0; i < 25; i++) UI.tag(i, null);
  }
  give(m) {
    const { G, fx, UI, play, heal } = this.k, J = m.J, h = G.hero; G.care[J.key] = true; m.done = true; play('pick'); UI.toast(`${m.C.name}: ${J.say}\n${J.gift}`, 5); UI.care(G.care, J); fx.ring(h.x, .15, h.z, 2.6, m.C.color, .5); fx.burst(h.x, 1.2, h.z, m.C.color, 14, 5);
    if (m.id === 'tuft') heal(999); for (const o of this.crew) if (o.J.key === J.key) o.done = true;
  }
  hit(p) {                                                 // the training dummy was hit
    const { fx, play } = this.k; p.shake = 1; play('hit'); fx.star(p.x, 1.2, p.z + .3, 1); fx.burst(p.x, 1.1, p.z, '#d8b878', 7, 5); const m = this.crew.find(o => o.id === 'renzo'); if (m && !m.done) { this.hits++; m.p = this.hits / 8; if (this.hits >= 8) this.give(m); }
  }
  update(dt, cam, W, H) {
    if (this.hall.on) return this.hall.update(dt, cam, W, H); const { G, fx, UI, play } = this.k, h = G.hero; this.t += dt; this.cabin(cam, W, H); const still = Math.hypot(h.vx, h.vz) < .6 && h.state === 'free'; h.act = null;
    this.siege.update(dt, cam, W, H); this.secrets(dt, cam, W, H);
    for (const m of this.crew) {
      if (this.siege.man(m, dt, (a, b) => this.tools(a, b))) { animate(m.ch, dt); continue; }
      const J = m.J, ch = m.ch, d = Math.hypot(h.x - m.x, h.z - m.z); let walk = 0; ch.pose = ACTS[m.id === 'mira' || m.id === 'vesna' ? 'water' : m.id](this.t + J.x); ch.rate = 14;
      if (m.id === 'tuft') {                                 // the doctor comes to you when you are hurt, then goes back to the sick bay
        const hurt = !m.done && h.hp < h.maxHp - 1, tx = hurt ? h.x : J.x, tz = hurt ? h.z : J.z, l = Math.hypot(tx - m.x, tz - m.z), stop = hurt ? 1.15 : .15; if (l > stop) { const v = Math.min(5.5, (l - stop) * 6 + .8); m.x += (tx - m.x) / l * v * dt; m.z += (tz - m.z) / l * v * dt; m.yaw += wrap(Math.atan2(tx - m.x, tz - m.z) - m.yaw) * (1 - Math.exp(-dt * 10)); walk = 1; ch.pose = null; } else m.yaw += wrap((hurt ? Math.atan2(h.x - m.x, h.z - m.z) : J.yaw) - m.yaw) * (1 - Math.exp(-dt * 6));
        if (l <= 1.5 && hurt && Math.random() < dt * 14) { fx.spark(h.x + rnd(-.6, .6), rnd(.4, 1.6), h.z + rnd(-.6, .6), 0, 1.6, 0, '#7ef08a', .1, .6, 2, 0); h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .012); }
      }
      if (!m.done && J.sec && d < 2.3 && (still || m.id === 'tuft')) { m.p += dt / J.sec; if (J.hero) h.act = ACTS[J.hero](this.t); if (still && Math.random() < dt * 3) play(m.id === 'tuft' ? 'heal' : 'click'); if (m.p >= 1) this.give(m); }
      this.work(m, dt); ch.run = walk; ch.root.position.set(m.x, 0, m.z); ch.root.rotation.y = m.yaw; animate(ch, dt);
    }
    for (const p of G.props) if (p.shake > 0) { p.shake -= dt * 1.8; p.obj.rotation.z = sin(p.shake * 22) * .16 * Math.max(0, p.shake); }
    const s = this.crew.map((m, i) => ({ m, i, d: Math.hypot(h.x - m.x, h.z - m.z) })); let shown = 0; for (const { m, i, d } of s.sort((a, b) => a.d - b.d)) {      // names of the ones close to you
      V.set(m.x, 2.05 * m.C.scale + .35, m.z).project(cam); if (this.siege.on || d > 8 || shown > 3 || Math.abs(V.x) > .95) { UI.tag(i, null); continue; } shown++; const n = Math.round(m.p * 6); UI.tag(i, { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, name: `${m.C.name}: ${m.J.act}`, sub: m.done ? 'Done' : m.p > 0 ? '■'.repeat(n) + '□'.repeat(Math.max(0, 6 - n)) : m.id === 'renzo' ? 'Hit the dummy 8 times' : 'Come closer', next: !m.done && d < 2.6, dir: '' });
    }
    const c = this.crew.find(m => m.id === 'calavo'); if (c && !this.siege.s) { if ((this.songT -= dt) < 0) { this.songT = rnd(.25, .5); fx.spark(c.x + rnd(-.3, .5), 1.6, c.z + .2, rnd(-.6, .6), 1.3, .2, ['#f7d0fa', '#ffd23c', '#9be4ff'][Math.floor(rnd(0, 3))], .11, 1.1, 1.4, 0); } if ((this.tuneT -= dt) < 0) { this.newTune((this.tuneI + 1) % 4, true); music(this.tune); } }
    const at = this.k.voyage.drift(dt); if (at === 'foe') { if (!this.siege.s) this.siege.start(this.k.voyage.near()); } else if (at === 'land' && this.told !== at) { this.told = at; play('wave'); UI.toast('Land ahead! Take the helm, Captain!', 4); } UI.way(typeof at === 'number' ? `${at} m to go` : this.siege.on || this.siege.s?.sink !== undefined || this.siege.s?.away ? '' : at === 'foe' ? (this.k.voyage.near()?.beast ? 'What is that?' : 'Enemy ship ahead!') : 'Land ahead!');
  }
  cabin(cam, W, H) {                                       // the open door in the stern: walk in and you are in the hall
    const { G, UI, voyage } = this.k, h = G.hero, d = Math.hypot(h.x + 13, h.z), shut = this.siege.on || !!this.siege.s || voyage.gale; if (d > 2) this.away = true;
    V.set(-13.6, 3.75, 0).project(cam); UI.tag(23, d > 9 || shut || Math.abs(V.x) > .95 ? null : { x: Math.max(70, (V.x + 1) / 2 * W), y: Math.max(40, (1 - V.y) / 2 * H), name: 'Captain\'s hall', sub: 'Walk in', next: d < 4, dir: '' });
    if (this.away && h.x < -12.1 && Math.abs(h.z) < 1.15 && h.state !== 'dead') { this.away = false; if (shut) UI.toast('Not now, Captain! We are needed on deck.'); else this.k.cabin(true); }
  }
  secrets(dt, cam, W, H) {                                 // lightning on deck, and the chest that the crew brings from a small island
    const { G, fx, UI, play, voyage, zone, inside, save } = this.k, h = G.hero;
    if (voyage.gale && (this.next -= dt) < 0) { this.next = 1.25; const [x, z] = inside(h.x + h.vx * .5 + rnd(-3, 3), h.z + h.vz * .5 + rnd(-2.5, 2.5)); zone(x, z, 1.8, 1.3, 5 + save.cleared * .5, o => { play('zap'); play('boom'); G.shake = Math.max(G.shake, .4); for (let i = 0; i < 3; i++) fx.bolt(o.x + rnd(-2, 2), 16, o.z + rnd(-2, 2), o.x, .1, o.z, i ? '#c9d8ff' : '#fff27a'); fx.ring(o.x, .12, o.z, 2.3, '#fff27a', .3); }); }
    const C = this.gift; if (!C) { if (voyage.chestNear() && !this.siege.s) { const c = this.gift = { ...makeChest(.72), x: 3.6, z: 4.6, k: 0, t: 0 }; c.g.position.set(c.x, 0, c.z); this.root.add(c.g); play('pick'); fx.dust(c.x, c.z, 8, 4); UI.toast('Your crew rowed to a small island and found a chest! Go and open it.', 4.5); } return; }
    C.t += dt; const d = Math.hypot(h.x - C.x, h.z - C.z); if (!C.done && d < 1.9) { C.done = true; voyage.isle.got = true; play('win'); fx.burst(C.x, 1, C.z, '#ffc93c', 26, 8, .11); fx.ring(C.x, .15, C.z, 3.4, '#ffd23c', .5); voyage.on.loot(voyage.cleared); } if (C.done) { C.k = Math.min(1, C.k + dt * 3); C.open(1 - (1 - C.k) ** 3); }
    V.set(C.x, 1.4, C.z).project(cam); UI.tag(24, C.done || this.siege.on ? null : { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, name: 'Treasure', sub: 'Come closer', next: true, dir: '' });
  }
  work(m, dt) {                                            // steam, water drops, sparks
    const { fx } = this.k, w = Math.random(), x = m.x, z = m.z;
    if (m.id === 'basil' && w < dt * 7) fx.puff(-4.6 + rnd(-.2, .2), 1.5, -4.25 + rnd(-.2, .2), 0, 1.1, 0, '#ffffff', rnd(.16, .3), 1);
    if ((m.id === 'mira' || m.id === 'vesna') && w < dt * 26) { m.ch.bones.foreR.getWorldPosition(V); fx.spark(V.x + sin(m.yaw) * .75, V.y - .15, V.z + cos(m.yaw) * .75, sin(m.yaw) * 1.3, -.6, cos(m.yaw) * 1.3, '#9be4ff', .035, .42, 3, 7); }
    if (m.id === 'renzo') { const k = .5 + .5 * sin((this.t + m.J.x) * 2.6), y = (1.32 + .78 * k - .06 * (1 - k)) * m.C.scale; this.bar.position.set(x + sin(m.yaw) * (.42 - .28 * k), y, z + cos(m.yaw) * (.42 - .28 * k)); this.bar.rotation.y = m.yaw; if (w < dt * 3) fx.spark(x + rnd(-.3, .3), 1.75, z, rnd(-1, 1), 1, .5, '#c9f7ff', .04, .4, 2, 6); }
    if (m.id === 'gantry') { const k = Math.max(0, sin((this.t + m.J.x) * 4)); if (m.k > 0 && !k) { fx.burst(x + .1, .95, z + .95, '#ffd23c', 5, 4, .04); } m.k = k; }
  }
}
