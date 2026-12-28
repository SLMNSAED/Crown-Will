// The captain's hall inside the ship. Walk through the cabin door on deck; after every chapter the crew celebrates in here.
// Eat at the long table, dance on the round carpet, raise a mug at the keg, sleep in the big bed. The gifts are the same as on deck.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';
import { animate } from './anim.js';

import { TUNES } from './aboard.js';
import { music } from './sound.js';

const sin = Math.sin, cos = Math.cos, rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(sin(a), cos(a)), V = new THREE.Vector3(), BEAT = 152 / 60, CONFETTI = ['#e8364a', '#ffc93c', '#2aa8f0', '#4fc25a', '#ff8fc8', '#ffffff'];
const RUG = [3.1, 1.4], BED = [-7.4, -3.5], KEG = [-7.9, 1.5], TABLE = [-1.6, -2.4], STAGE = [6.2, -3.7], DOOR = [8.9, 1];
const PROPS = [['feast', ...TABLE], ['bandstage', ...STAGE], ['bigbed', ...BED], ['juicekeg', ...KEG], ['dancerug', ...RUG]];
const SOLID = [...[-3.4, -2.6, -1.8, -1, -.2, .4].map(x => [x, -2.5, 1.0]), ...[-3.4, -1.6, .2].map(x => [x, -3.7, .7]), ...[4.8, 6.2, 7.6].map(x => [x, -3.7, 1.45]), [-7.4, -4.4, 1.35], [-7.4, -2.9, 1.3], [-7.9, 1.4, .95]];
// what you can do: place, reach, seconds, gift on the next island
const JOYS = {
  eat: { x: -1.6, z: -1.05, r: 1.75, sec: 2.6, name: 'The feast', sub: 'Come and eat', key: 'food', gift: 'Full stomach: you run faster and heal more between waves' },
  dance: { x: RUG[0], z: RUG[1], r: 1.25, sec: 4, name: 'Dance floor', sub: 'Come and dance', key: 'song', gift: 'Brave heart: your ultimate starts 60% full' },
  mug: { x: -6.9, z: 1.5, r: 1.5, sec: 1.3, name: 'Fruit juice', sub: 'Raise a mug', key: 'flowers', gift: 'Good mood: +20% coins on the next island' },
  sleep: { x: -5.75, z: -2.6, r: 1.2, sec: 1.2, name: 'Your bed', sub: 'Take a nap', key: 'tuft', gift: 'Well rested: healed, and +20% max HP on the next island' },
};
// where everybody is at the party. sit = height of the seat, mug = a mug in the right hand
const SPOT = {
  renzo: { x: -3.5, z: -3.55, sit: .47, mug: 1, act: 'drink', say: ['I am not asleep. I train my eyelids.', 'Another mug. For my balance.'] },
  vesna: { x: -2.1, z: -3.55, sit: .47, mug: 1, act: 'drink', say: ['I write this evening down. The old stones only tell of wars. That is a pity.', 'Fufu. Somebody has cake on his nose, Captain.'] },
  gantry: { x: -.4, z: -3.55, sit: .47, mug: 1, act: 'laugh', say: ['I built this table to carry a cannon. It ALMOST carries your dinner!', 'This hall is SUPER! I made every nail myself!'] },
  basil: { x: 1.75, z: -2.3, yaw: -1.4, act: 'serve', say: ['Slowly! There is enough for everybody. Except for you. For you I cooked double.', 'If one plate goes back full, I jump into the sea.'] },
  calavo: { x: 5.9, z: -3.2, y: .37, yaw: -.25, act: 'violin', say: ['A song needs friends. I waited ten years for this audience!', 'Any wishes? I know five songs, and four of them are happy!'] },
  pip: { x: 1.55, z: .75, yaw: .7, act: 'danceA', say: ['And then I beat TEN of them! Ask anybody! No, do not ask Renzo.', 'Look at my feet! They have never been so brave!'] },
  mira: { x: 4.65, z: .7, yaw: -.7, act: 'danceB', say: ['One dance is free. The second costs ten coins, Captain.', 'No storm on the chart until tomorrow. Tonight we dance!'] },
  tuft: { x: 3.1, z: -.25, yaw: 0, act: 'danceC', say: ['Nobody drinks more than five juices! Doctor\'s orders! ...This is my sixth.', 'I am not dancing because I am happy! ...Maybe a little!'] },
  boro: { x: -6.3, z: 3.1, sit: .1, yaw: .75, mug: 1, act: 'laugh', say: ['The sea is quiet tonight. She likes your laughter.', 'I have seen a hundred ships. None of them was this loud.'] },
};
// the words before the first cheers, one for every chapter
const WORDS = {
  cove: ['renzo', 'One ship, two fools and a barrel of juice. I have seen worse beginnings.'], circus: ['mira', 'To the smallest crew that ever closed a circus!'], meadow: ['pip', 'To our REAL ship! And to me, the great Captain P... to all of us!'], quay: ['basil', 'My first dinner on this ship. Whoever leaves something on the plate washes up!'],
  reef: ['mira', 'My village sings tonight. For the first time in eight years. Thank you... all of you.'], storm: ['renzo', 'The calm sea is behind us. Good. It was too calm.'], frost: ['tuft', 'Is this... for me too? I have never been to a party before!'], dune: ['vesna', 'It rains on Sunscorch Sands. Listen: you can almost hear them dance.'],
  sky: ['pip', 'To the ground! The beautiful, solid ground! And to the bell in the clouds!'], harbor: ['gantry', 'The White Gull carried you here. The Golden Fox carries you on. To both of them! I am NOT crying!'], court: ['vesna', 'You burned the flag of the whole Crown for me. I want to live. With you. On this ship!'], grave: ['calavo', 'Ten years I played for the fog. Tonight somebody claps!'],
  jungle: ['basil', 'Two years I cooked for strangers. Sit down, all of you. I missed your terrible manners.'], coral: ['boro', 'Humans and sea folk at one table. My old captain should have seen this.'], ember: ['tuft', 'All the children are healthy! Every single one! CHEERS!'], toys: ['pip', 'The toys are people again, and they remember everything. To everyone who was forgotten!'],
  sweet: ['basil', 'We did not beat her. But we are all here, and the cake is ours. To being alive!'], blossom: ['renzo', 'The morning has come to the Blossom Isles. Drink, Captain. You fought two storms.'], lab: ['gantry', 'I looked at their machines. Ours are better, because ours have a crew!'], giants: ['boro', 'The giants gave us a barrel as big as our ship. We only need a bigger ship!'],
  deck: ['mira', 'The Black Fleet is gone. The whole sea is open now. So... where do we go tomorrow, Captain?'],
};
const SIT = { legR: [-1.45, 0, -.12], shinR: [1.4, 0, 0], legL: [-1.45, 0, .12], shinL: [1.4, 0, 0] }, hop = (t, k = 1) => Math.abs(sin(t * BEAT * Math.PI * k));
const ACTS = {
  drink: t => { const k = Math.max(0, sin(t * .9)) ** 4; return { ...SIT, torso: [.06 - .2 * k, sin(t * .6) * .12, 0], head: [.05 - .3 * k, sin(t * .7) * .3, 0], armR: [-.75 - .55 * k, .35 * k, -.1], foreR: [-1.15 - .8 * k, .3 * k, 0], armL: [-.75, -.15, .1], foreL: [-.7, 0, 0] }; },
  laugh: t => { const b = sin(t * 9) * Math.max(0, sin(t * .8)); return { ...SIT, torso: [-.12 + b * .06, sin(t * .5) * .15, 0], head: [-.2 + b * .1, sin(t * .5) * .2, 0], armR: [-1.0 + sin(t * 2.2) * .3, 0, -.2], foreR: [-.95, 0, 0], armL: [-.5, 0, .5], foreL: [-1.5 + b * .2, 0, -.5] }; },
  serve: t => ({ torso: [.18, sin(t * 2) * .12, 0], head: [.12, sin(t * .9) * .3, 0], armR: [-1.1 + sin(t * 4) * .15, sin(t * 2) * .25, 0], foreR: [-.5, 0, 0], armL: [-1.05, -.1, .1], foreL: [-.7, 0, 0], legR: [.05, 0, -.1], legL: [-.05, 0, .1] }),
  danceA: t => { const s = sin(t * BEAT * Math.PI), a = Math.max(0, s), b = Math.max(0, -s); return { torso: [0, s * .25, s * .1], head: [-.1, -s * .2, 0], armR: [-1.6 - a, 0, -.6], foreR: [-1.2 * b, 0, 0], armL: [-1.6 - b, 0, .6], foreL: [-1.2 * a, 0, 0], legR: [-1.1 * a, 0, -.12], shinR: [1.1 * a, 0, 0], legL: [-1.1 * b, 0, .12], shinL: [1.1 * b, 0, 0] }; },
  danceB: t => { const s = sin(t * BEAT * Math.PI); return { torso: [-.05, s * .4, -s * .12], head: [0, -s * .3, s * .12], armR: [-2.7, 0, -.3 + s * .35], foreR: [-.5, 0, 0], armL: [-2.7, 0, .3 + s * .35], foreL: [-.5, 0, 0], legR: [s * .25, 0, -.15], shinR: [.25 + s * .2, 0, 0], legL: [-s * .25, 0, .15], shinL: [.25 - s * .2, 0, 0] }; },
  danceC: t => { const s = sin(t * BEAT * Math.PI), h = hop(t); return { torso: [.15, 0, s * .18], head: [.1, 0, -s * .2], armR: [-.4, 0, -1.3 - s * .5], foreR: [-.3, 0, 0], armL: [-.4, 0, 1.3 - s * .5], foreL: [-.3, 0, 0], legR: [-.5 * h, 0, -.35], shinR: [.8 * h, 0, 0], legL: [-.5 * h, 0, .35], shinL: [.8 * h, 0, 0] }; },
  up: t => ({ torso: [-.14, 0, sin(t * 6) * .05], head: [-.25, 0, 0], armR: [-2.75, 0, -.12 + sin(t * 6) * .12], foreR: [-.15, 0, 0], armL: [-2.4, 0, .5], foreL: [-.5, 0, 0] }),
  eat: t => { const k = .5 + .5 * sin(t * 10); return { torso: [.18, 0, 0], head: [.1 + k * .1, 0, 0], armR: [-1.2 - .4 * k, .45, 0], foreR: [-1.5, .2, 0], armL: [-1.2 - .4 * (1 - k), -.45, 0], foreL: [-1.5, -.2, 0] }; },
  nap: t => ({ torso: [.25 + sin(t * 1.6) * .03, 0, .08], head: [.5 + sin(t * 1.6) * .05, 0, .2], armR: [-.35, 0, -.12], foreR: [-.7, 0, 0], armL: [-.35, 0, .12], foreL: [-.7, 0, 0] }),
  lie: t => ({ torso: [sin(t * 1.6) * .02, 0, 0], head: [.12, .1, 0], armR: [-.1, 0, -.5], foreR: [-.3, 0, 0], armL: [-2.6, 0, .5], foreL: [-1.2, 0, 0], legR: [0, 0, -.22], legL: [-.35, 0, .12], shinR: [0, 0, 0], shinL: [.7, 0, 0] }),
};

export class Hall {
  constructor(aboard) { this.a = aboard; this.k = aboard.k; this.on = false; this.mugs = {}; }
  build() {
    const g = this.root = new THREE.Group(); this.k.scene.add(g); const hall = makeStatic('hall', { world: true }); hall.children[0].castShadow = false; g.add(hall);
    this.obj = {}; for (const [n, x, z] of PROPS) { const o = makeStatic(n, { world: n === 'bandstage' || n === 'bigbed' }); o.position.set(x, 0, z); if (n === 'dancerug') { o.children[0].castShadow = false; } this.obj[n] = o; g.add(o); }
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,210,120,.75)'); gr.addColorStop(.35, 'rgba(255,170,70,.28)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
    const glow = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false }); this.lamps = [-5.7, -3.2, .15, 4.7].map((x, i) => { const p = new THREE.Group(), l = makeStatic('partylamp', { shadow: false }), s = new THREE.Sprite(glow); s.position.y = -.88; s.scale.setScalar(2.6); p.add(l, s); p.position.set(x, 5.2, i % 2 ? -4.1 : -3.8); p.scale.setScalar(1.15); g.add(p); return p; });
    this.wall = document.createElement('canvas'); this.wall.width = 256; this.wall.height = 330; this.map = new THREE.CanvasTexture(this.wall); this.map.colorSpace = THREE.SRGBColorSpace; const pic = this.pic = new THREE.Group(), edge = new THREE.Mesh(new THREE.BoxGeometry(1.86, 2.36, .1), new THREE.MeshBasicMaterial({ color: '#5a3018' })), face = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 2.14), new THREE.MeshBasicMaterial({ map: this.map })); face.position.z = .06; pic.add(edge, face); pic.position.set(-1.6, 3.0, -5.36); pic.rotation.z = .025; g.add(pic);
    const tri = new THREE.Shape([new THREE.Vector2(-.15, 0), new THREE.Vector2(.15, 0), new THREE.Vector2(0, -.52)]), geo = new THREE.ShapeGeometry(tri); this.flags = this.k.STAGES.map((s, i) => { const f = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: this.k.color(s) })); f.position.set(-9.05 + i * .787, 1.98, -5.3); f.rotation.z = i % 2 ? .06 : -.06; g.add(f); return f; });
  }
  poster(s) {                                              // the captain you beat last hangs over the table
    if (this.shown === s?.id) return; this.shown = s?.id; this.pic.visible = !!s; if (!s) return; const x = this.wall.getContext('2d'), name = s.bossName.split(',')[0], im = new Image();
    im.onload = () => { x.fillStyle = '#f2dfb4'; x.fillRect(0, 0, 256, 330); x.drawImage(im, 22, 50, 212, 212); x.strokeStyle = '#4a2a1a'; x.lineWidth = 5; x.strokeRect(22, 50, 212, 212); x.fillStyle = '#4a2a1a'; x.textAlign = 'center'; x.font = '900 32px sans-serif'; x.fillText(s.lose ? 'GOT AWAY' : 'BEATEN', 128, 38); let px = 30; do x.font = `900 ${px--}px sans-serif`; while (x.measureText(name).width > 220); x.fillText(name, 128, 303); this.map.needsUpdate = true; }; im.src = this.k.FACES[s.boss];
  }
  enter(party) {
    const { G, fx, UI, world, save, STAGES } = this.k, A = this.a, h = G.hero; if (!this.root) this.build(); this.on = G.room = true; this.party = party; this.t = 0; this.up = 0; this.nap = 0; this.p = {}; this.done = new Set(); this.quiet = 0; this.told = false; this.left = false; this.rain = 0; this.wish = -1;
    A.root.visible = false; this.root.visible = true; fx.clear(); for (let i = 0; i < 25; i++) UI.tag(i, null); world.room(true); this.poster(STAGES[save.cleared - 1]); this.flags.forEach((f, i) => { f.visible = i < save.cleared; });
    this.deck = G.props; G.props = SOLID.map(([x, z, r]) => ({ x, z, r, type: 'fix', obj: this.obj.feast })); h.act = null; Object.assign(h, party ? { x: .6, z: 1.6, yaw: Math.PI } : { x: 7.6, z: 1, yaw: -Math.PI / 2 }, { vx: 0, vz: 0, y: 0, state: 'free' });
    for (const m of A.crew) { const S = SPOT[m.id], ch = m.ch; A.tools(m, false); m.sayI = 0; m.sayT = 0; m.yaw2 = S.yaw || 0; ch.pose = null; ch.run = 0; if (S.mug) { const o = this.mugs[m.id] = makeStatic('mug', { shadow: false }); if (ch.bones.weapon) { o.position.copy(ch.bones.weapon.position); ch.bones.weapon.scale.setScalar(.001); } else o.position.y = -.24; o.rotation.x = 1.9; ch.bones.foreR.add(o); } }
    UI.hall(true); UI.way(''); if (party) UI.banner('PARTY!', party.lose ? 'Everybody got away!' : `${party.name} is behind us`);
  }
  leave() {                                                // back on deck, or away from the ship
    if (!this.on) return; const { G, fx, UI, world } = this.k, h = G.hero; this.on = G.room = false; this.wake(); this.root.visible = false; fx.clear(); for (let i = 0; i < 25; i++) UI.tag(i, null); world.room(false); G.props = this.deck; h.act = null; this.meat?.removeFromParent();
    for (const m of this.a.crew) { this.mugs[m.id]?.removeFromParent(); const w = m.ch.bones.weapon; if (w && SPOT[m.id].mug) w.scale.setScalar(1); m.ch.pose = null; Object.assign(m, { x: m.J.x, z: m.J.z, yaw: m.J.yaw });      /* everybody goes back to their own work on deck */ m.ch.root.position.set(m.x, 0, m.z); m.ch.root.rotation.y = m.yaw; this.a.tools(m, true); if (G.care[m.J.key]) m.done = true; } this.mugs = {}; this.a.root.visible = true; Object.assign(h, { x: -10.6, z: .3, yaw: Math.PI / 2, vx: 0, vz: 0, y: 0 }); UI.hall(false);
  }
  hint() {                                                 // wish for a song at the stage: the party song, then the four songs of Calavo
    const h = this.k.G.hero; if (this.nap > 0 || this.speaker || !this.a.crew.some(m => m.id === 'calavo') || Math.hypot(h.x - STAGE[0], h.z - STAGE[1]) > 3.9) return null;
    return { label: 'Another song', go: () => { this.wish = this.wish > 2 ? -1 : this.wish + 1; const T = TUNES[this.wish]; music(T ? T[0] : 'party'); this.k.play('pick'); this.quiet = 4.4; this.k.UI.toast(T ? `Calavo: ${T[2]}\n♪ ${T[1]}` : 'Calavo: Back to the dance!\n♪ The Captain\'s Feast', 4); } };
  }
  joy(id) {
    const { G, fx, UI, play, heal, save } = this.k, J = JOYS[id], h = G.hero, first = !G.care[J.key]; this.done.add(id); G.care[J.key] = true; UI.care(G.care, J); if (id === 'eat' || id === 'sleep') heal(id === 'eat' ? h.maxHp * .5 : 999); play('pick'); fx.ring(h.x, .15, h.z, 2.4, '#ffc93c', .5); UI.toast((first ? J.gift : { eat: 'Delicious!', dance: 'What a dance!', mug: 'Cheers!', sleep: 'Good morning, Captain!' }[id]), 4); this.quiet = 4.2;
    if (this.party && this.done.size === 4 && !this.all) { this.all = true; const n = 30 + save.cleared * 5; G.coins += n; UI.banner('BEST PARTY EVER!', `The crew gives you ${n} coins`); this.cheers(true); }
  }
  cheers(silent) { const { play, UI } = this.k; this.up = 2.6; this.rain = 1.6; play('win'); if (!silent) UI.banner('CHEERS!', this.party ? this.party.lose ? 'To being alive!' : `To ${this.party.name}!` : 'To the best crew on the sea!'); }
  wake() { if (!this.nap) return; const h = this.k.G.hero; this.nap = 0; h.ch.body.rotation.x = 0; h.ch.root.rotation.x = 0; Object.assign(h, { x: JOYS.sleep.x + .2, z: JOYS.sleep.z + .4, yaw: 0, y: 0 }); }
  update(dt, cam, W, H) {
    const { G, fx, UI, play, input } = this.k, h = G.hero, A = this.a, t = this.t += dt, still = Math.hypot(h.vx, h.vz) < .6 && h.state === 'free'; h.act = null; let busy = null;
    if (this.party && !this.told && t > 2.4) { this.told = true; const w = WORDS[this.party.id], m = A.crew.find(m => m.id === w?.[0]) || A.crew[0]; this.quiet = 4.5; this.wordT = 4.3; UI.toast(`${m.C.name}: ${w && m.id === w[0] ? w[1] : 'To our captain, and to the next island!'}`, 4.6); this.speaker = m; } if (this.wordT > 0 && (this.wordT -= dt) <= 0) { this.speaker = null; this.cheers(); }
    if (this.nap > 0) {                                    // the captain sleeps, and so does the whole crew
      input.clear(); this.nap -= dt; Object.assign(h, { vx: 0, vz: 0, x: BED[0] + .45, z: BED[1] + .9, state: 'free', yaw: 0 }); h.act = h.ch.pose = ACTS.lie(t); h.ch.root.position.set(h.x, .92, h.z); h.ch.root.rotation.y = 0; h.ch.body.rotation.x = -Math.PI / 2; if ((this.zzz = (this.zzz || 0) - dt) < 0) { this.zzz = .75; const all = [{ x: h.x, z: h.z - 1.3 }, ...A.crew], o = all[Math.floor(rnd(0, all.length))]; fx.num(o.x, 1.9, o.z, 'Zzz', 'skill'); }
      if (this.nap <= 0) { this.nap = .001; this.wake(); play('heal'); this.joy('sleep'); }
    } else for (const id in JOYS) { const J = JOYS[id], near = Math.hypot(h.x - J.x, h.z - J.z) < J.r; if (!near) { this.p[id] = 0; continue; } if (this.p[id] < 0 || !still) continue; busy = id; this.p[id] = (this.p[id] || 0) + dt / J.sec; h.act = id === 'dance' ? ACTS.danceA(t) : id === 'eat' ? ACTS.eat(t) : id === 'mug' ? ACTS.up(t) : null; if (id === 'eat' && Math.random() < dt * 5) { play('click'); fx.spark(h.x, 1.4, h.z + .3, rnd(-1, 1), 1.5, rnd(0, 1), '#e8a04a', .05, .4, 1, 8); } if (this.p[id] >= 1) { this.p[id] = -1; if (id === 'sleep') { this.nap = 5; UI.dark(4.6, '#080a20', .62); UI.toast('Good night, Captain...', 3); } else { if (id === 'mug') this.cheers(); this.joy(id); } } }
    const stay = this.p.dance < 0 && still && Math.hypot(h.x - RUG[0], h.z - RUG[1]) < 2.2 && !busy; if (stay) h.act = ACTS.danceB(t);      // keep dancing as long as you like
    if (stay || busy === 'dance' || busy === 'mug') h.yaw += wrap((busy === 'mug' ? .5 : 0) - h.yaw) * (1 - Math.exp(-dt * 8));      // towards the camera
    this.up = Math.max(0, this.up - dt); if (this.up > 0 && !this.nap && still) h.act = ACTS.up(t); if (this.rain > 0) { this.rain -= dt; for (let i = 0; i < 2; i++) fx.spark(rnd(-7, 8), 5, rnd(-3.5, 3), rnd(-.6, .6), -.4, rnd(-.4, .4), CONFETTI[Math.floor(rnd(0, 6))], .085, 2.1, 1, 1.6); }
    if ((busy === 'dance' || stay) && Math.random() < dt * 6) fx.spark(RUG[0] + rnd(-2, 2), .3, RUG[1] + rnd(-1.6, 1.6), 0, 2.2, 0, CONFETTI[Math.floor(rnd(0, 6))], .09, .8, 1.2, 1); this.quiet -= dt;
    for (const m of A.crew) {
      const S = SPOT[m.id], ch = m.ch, sc = m.C.scale, dancer = /dance/.test(S.act), up = this.up > 0; let y = S.y || 0, look = S.yaw || 0; m.x = S.x; m.z = S.z; m.sayT -= dt;
      if (this.nap > 0) { ch.pose = { ...(S.sit != null || dancer ? SIT : {}), ...ACTS.nap(t + S.x) }; if (S.sit != null) y = S.sit; else if (dancer) y = .1; } else { const p = S.act === 'violin' ? A.acts.calavo(t) : ACTS[S.act](t + (dancer ? 0 : S.x)); ch.pose = up && S.act !== 'violin' ? { ...p, ...ACTS.up(t + S.x) } : p; if (S.sit != null) y = S.sit; else if (dancer) { m.hop = hop(t) * .14; look += S.act === 'danceB' ? sin(t * BEAT * .8) * .7 : 0; } }
      if (this.speaker === m) { ch.pose = { ...ch.pose, ...ACTS.up(t) }; look = m.yaw2; }
      const seated = S.sit != null || (this.nap > 0 && dancer); if (seated) y += .12 - ch.bones.hips.userData.y0 * sc; else if (dancer) y += m.hop || 0;
      const d = Math.hypot(h.x - m.x, h.z - m.z); if (!seated && !dancer && d < 2.6) look = Math.atan2(h.x - m.x, h.z - m.z); m.yaw2 += wrap(look - m.yaw2) * (1 - Math.exp(-dt * 7)); ch.run = 0; ch.rate = dancer ? 30 : 14; ch.root.position.set(m.x, y, m.z); ch.root.rotation.y = m.yaw2; animate(ch, dt);
      if (d < 2.35 && m.sayT < 0 && this.quiet < 0 && !this.nap && !this.speaker && t > 1.5) { m.sayT = 16; this.quiet = 4.4; UI.toast(`${m.C.name}: ${S.say[m.sayI++ % 2]}`, 4); }
    }
    if (A.crew.some(m => m.id === 'calavo') && Math.random() < dt * 2.4) fx.spark(STAGE[0] - .3 + rnd(-.4, .4), 1.9, STAGE[1] + .5, rnd(-.7, .7), 1.2, .2, CONFETTI[Math.floor(rnd(0, 6))], .1, 1.1, 1.4, 0); if (A.crew.some(m => m.id === 'basil') && Math.random() < dt * 4) fx.puff(TABLE[0] + rnd(-.3, .3), 1.4, TABLE[1], 0, .8, 0, '#ffffff', rnd(.12, .22), 1);
    this.lamps.forEach((l, i) => { l.rotation.z = sin(t * 1.1 + i) * .05; });
    const phone = H < 460, by = id => Math.hypot(h.x - JOYS[id].x, h.z - JOYS[id].z), close = Object.keys(JOYS).filter(id => !this.done.has(id)).sort((a, b) => by(a) - by(b))[0];      // on a phone only the nearest place has a big name
    let i = 0; for (const id in JOYS) { const J = JOYS[id], n = Math.round(Math.max(0, this.p[id] || 0) * 6), ok = this.done.has(id); V.set(J.x, id === 'eat' ? .55 : id === 'dance' ? .4 : 2, id === 'dance' ? J.z + 1.9 : id === 'eat' ? -1.2 : J.z).project(cam); const hide = this.nap > 0 || Math.abs(V.x) > .93 || ((V.x + 1) / 2 * W < 190 && (1 - V.y) / 2 * H < 150) || (phone && ((V.x + 1) / 2 * W > W - 190 && (1 - V.y) / 2 * H > H - 140 || (1 - V.y) / 2 * H < 58 || (1 - V.y) / 2 * H > H - 62 || (this.speaker && by(id) > 2.5))) || (ok && Math.hypot(h.x - J.x, h.z - J.z) > 2.5) || stay; UI.tag(i++, hide ? null : { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, name: J.name, sub: n ? '■'.repeat(n) + '□'.repeat(6 - n) : ok ? 'Done' : phone && id !== close ? '' : J.sub, next: !ok && (!phone || id === close), dir: '' }); }
    V.set(DOOR[0] + .4, 3.2, DOOR[1]).project(cam); const far = Math.hypot(h.x - DOOR[0], h.z - DOOR[1]); UI.tag(i, far > 5 || this.nap ? null : { x: Math.min(W - 70, (V.x + 1) / 2 * W), y: (1 - V.y) / 2 * H, name: 'Deck', sub: 'Walk out', next: false, dir: '' }); if (far > 1.6) this.left = true; if (this.left && !this.nap && h.x > 8.35 && Math.abs(h.z - DOOR[1]) < 1.1) { this.left = false; this.k.cabin(false); }
  }
}
