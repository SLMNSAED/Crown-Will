// Sailing between the islands. The ship always moves; you steer, boost, fire the cannons, pick up floating cargo and avoid rocks.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic, makeHalves } from './models.js';
import { Raid, RAIDERS } from './raid.js';
import { STAGES, LAST, DOCK, RIDGES, GAP } from './world.js';
import { secretOf, makeBeast, waterBall, makeIslet } from './sea.js';
import { hunterOf, HUNT_FROM, bounty, crowns } from './bounty.js';

const HOME = { x: 0, z: 18 }, V = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

const side = a => (a < 0 ? -1 : 1) * Math.max(innerWidth > innerHeight ? 1 : .6, Math.min(2.2, Math.abs(a)));      // never straight along the ship: the sails would hide everybody
const HELM = { torso: [.05, 0, 0], armR: [-1.35, .1, -.1], foreR: [-.3, 0, 0], armL: [-1.35, -.1, .1], foreL: [-.3, 0, 0], legR: [.1, 0, -.12], legL: [-.1, 0, .12] };
const SLOTS = [[-.8, -1.35], [.85, -1.3], [-1, -.1], [1, -.1], [-.95, 1.25], [.95, 1.25], [-.6, 2.5], [.6, 2.5], [0, 3.5]];      // where the crew stands on the ship
// your four ships: deck height, where the captain stands, how far apart the crew stands, camera distance, hull points, cannon balls per shot
const SHIP = [{ y: .72, hero: [.1, .72, -2.5], sx: 1, sz: 1, cam: 0, hp: 5, balls: 1 }, { y: .99, hero: [0, 2.56, -4.1], sx: 1.35, sz: 1.05, cam: 3, hp: 7, balls: 2 }, { y: 1.34, hero: [0, 2.9, -5.4], sx: 1.7, sz: 1.45, cam: 6, hp: 10, balls: 3 }, { y: 1.64, hero: [0, 3.55, -6.9], sx: 2.05, sz: 1.85, cam: 8.5, hp: 14, balls: 4, fox: true }], FOX = 20;      // fox = has the Foxfire Cannon, ready again after 20 seconds
export class Voyage {
  constructor(scene, world, fx, input, UI, play, on) {
    Object.assign(this, { scene, world, fx, input, UI, play, on, x: 0, z: 0, yaw: Math.PI, v: 0, t: 0, cargo: [], rocks: [], foes: [], balls: [], S: SHIP[0], hp: 5, camP: new THREE.Vector3(), camL: new THREE.Vector3(), bits: [], camA: 0 }); this.raid = new Raid(this);
    const path = [HOME, ...STAGES.map(s => ({ x: s.at[0], z: s.at[1] }))];
    for (let i = 0; i <= LAST; i++) for (let j = 0; j < 24; j++) {    // cargo and rocks lie along the way to each island
      const a = path[i], b = path[i + 1], t = (j + 1.2) / 26, side = (j % 2 ? 1 : -1) * rnd(3, 18), l = Math.hypot(b.x - a.x, b.z - a.z), x = a.x + (b.x - a.x) * t + (b.z - a.z) / l * side, z = a.z + (b.z - a.z) * t - (b.x - a.x) / l * side;
      if (STAGES.some(s => Math.hypot((x - s.at[0]) / (DOCK.x + 4), (z - s.at[1]) / (DOCK.z + 4)) < 1) || Math.hypot(x, z - 18) < 14 || RIDGES.some(r => Math.abs(r.z - z) < 26)) continue;
      const rock = j % 3 === 1, obj = makeStatic(rock ? 'searock' : j % 2 ? 'barrel' : 'crate', { shadow: false }); obj.position.set(x, -3, z); obj.rotation.y = rnd(0, 6); obj.visible = false; if (rock) obj.scale.setScalar(rnd(.8, 1.3)); else obj.scale.setScalar(1.5); scene.add(obj); (rock ? this.rocks : this.cargo).push({ x, z, obj, r: rock ? 2.5 * obj.scale.x : 2.6, got: false });
    }
  }
  enter(from, cleared, hero, crew, tier = 0) {                    // from = -1 home port, or the island just left
    const S = this.S = SHIP[tier]; this.fire = null; this.foxT = 0; this.hp = S.hp; this.gun = 0; this.UI.shipHp(1); this.drop();
    this.hero = hero; this.cleared = cleared; this.done = false; this.ridge = null; this.boost = 0; this.cd = 0; this.v = 4; this.warn = 0; this.bump = 0;
    const s = STAGES[from], to = STAGES[Math.min(cleared, LAST)], tx = to.at[0], tz = to.at[1]; let x = HOME.x, z = HOME.z;
    if (s) { let dx = tx - s.at[0], dz = tz - s.at[1]; const l = Math.hypot(dx, dz) || 1; if (to === s) { dx = 0; dz = l; } x = s.at[0] + dx / l * (DOCK.x + 6); z = s.at[1] + dz / l * (DOCK.z + 7); }
    this.x = x; this.z = z; this.yaw = to === s ? 0 : Math.atan2(tx - x, tz - z); for (const o of [...this.cargo, ...this.rocks]) o.got = false; this.crew = crew; this.chat = rnd(2.5, 4); this.said = null; this.quick = 1; this.fast = this.plus = this.greet = false; this.boro = cleared <= LAST && crew.find(m => m.id === 'boro'); const team = crew.filter(m => RAIDERS[m.id]).length;
    const n = cleared > LAST || !cleared ? 0 : Math.min(5, 1 + Math.floor(cleared / 5)) + (this.boro ? 1 : 0), tough = Math.round((3 + Math.floor(cleared / 4) + team) * (this.boro ? 1.7 : 1)), navy = ['navy', 'guard'].includes(to.squad);          // enemy ships wait on the way, more of them later in the story
    for (let i = 0; i < n; i++) { const t = .42 + .46 * i / n, l = Math.hypot(tx - x, tz - z), side = (i % 2 ? -1 : 1) * rnd(8, 22), obj = makeStatic(navy ? 'navyship' : 'raidship', { world: true }); this.scene.add(obj); this.foes.push({ obj, navy, x: x + (tx - x) * t + (tz - z) / l * side, z: z + (tz - z) * t - (tx - x) / l * side, yaw: rnd(0, 6), hp: tough, max: tough, deck: navy ? -1.7 : -1.95, gun: rnd(1, 3), orbit: i % 2 ? -1 : 1, v: 5 }); }
    this.to = to; this.total = Math.hypot(tx - x, tz - z); this.secrets(x, z, tx, tz, tough); this.board();
  }
  secrets(x, z, tx, tz, tough) {                            // what else is out there: see sea.js
    const c = this.cleared, l = this.total || 1, dx = (tx - x) / l, dz = (tz - z) / l, s = this.secret = this.force ?? secretOf(c, LAST, this.was === c); this.was = c; this.strikes = []; this.storm = s === 'storm' || (this.to.id === 'storm' && c <= LAST) ? { t: 18, on: false, next: 1.5 } : null; this.world.gale(false); if (this.isle) this.isle.g.removeFromParent(); this.isle = null;
    if (s === 'beast') { const b = makeBeast(); b.g.scale.setScalar(.62); this.scene.add(b.g); const hp = Math.round(tough * 1.7); this.foes.push({ obj: b.g, body: b, beast: true, name: 'Sea beast', x: x + dx * l * .32 + dz * 9, z: z + dz * l * .32 - dx * 9, yaw: Math.atan2(-dx, -dz), hp, max: hp, deck: -1.6, gun: 2, orbit: 1, v: 3 }); }
    if (s === 'hunter' && c >= HUNT_FROM) { const obj = makeStatic('raidship', { world: true }), flag = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.7, 2.6), new THREE.MeshBasicMaterial({ color: '#ffc93c' })), hp = Math.round(tough * 1.5); flag.position.set(0, 10.2, -1.2); obj.add(flag); this.scene.add(obj); this.foes.push({ obj, hunter: true, name: hunterOf(c), x: x - dx * 105 + dz * 62, z: z - dz * 105 - dx * 62, yaw: Math.atan2(dx, dz), hp, max: hp, deck: -1.95, gun: 2, orbit: -1, v: 12 }); }
    if (c > 0 && c <= LAST && !this.on.looted(c)) { const I = makeIslet(), e = c % 2 ? 1 : -1; this.isle = { ...I, x: x + dx * l * .24 + dz * 33 * e, z: z + dz * l * .24 - dx * 33 * e, got: false, k: 0 }; I.g.position.set(this.isle.x, -3, this.isle.z); I.g.rotation.y = Math.atan2(-dz * e, dx * e) + .3; I.g.visible = false; this.scene.add(I.g); }
  }
  weather(dt) {                                             // the storm comes after a while and lasts as long at the helm as on deck
    const S = this.storm; if (!S) return; if (!S.on) { if (this.total - Math.hypot(this.to.at[0] - this.x, this.to.at[1] - this.z) < this.total * .06) return; S.on = true; this.world.gale(true); this.play('roar'); this.play('boom'); const m = this.crew.find(m => m.id === 'mira'); this.UI.toast(m ? 'Mira: STORM! Red circles mean lightning. Do not stand in one!' : 'A storm! Keep away from the red circles: lightning!', 4.5); }
    if ((S.t -= dt) > 0) return; this.storm = null; this.strikes = []; this.world.gale(false); this.play('win'); const n = 10 + this.cleared * 2; this.on.cargo(n); this.UI.toast(`The storm is over! It washed ${n} coins on board.`, 3.5);
  }
  get gale() { return !!this.storm?.on; }
  hull(n = 1) { this.hp -= n; this.UI.shipHp(Math.max(0, this.hp / this.S.hp)); this.on.shake(.7); this.play('hurt'); if (this.hp > 0) return; this.hp = this.S.hp; this.UI.shipHp(1); this.on.lose(); this.foes.forEach(f => f.obj.removeFromParent()); this.foes = []; this.boost = 2; this.UI.toast('The ship is badly hit! You escape and patch it up, but some coins are lost.', 4); }
  gusts(dt) {                                               // storm at the helm: wind from the side, and lightning on the water
    const S = this.storm, sx = Math.sin(this.yaw), cz = Math.cos(this.yaw); this.yaw += Math.sin(this.t * .8) * .22 * dt; this.x += Math.sin(this.t * .5) * 2.4 * dt; if ((S.next -= dt) < 0) { S.next = 1.15; const T = 1.25, x = this.x + sx * this.v * T + rnd(-6, 6), z = this.z + cz * this.v * T + rnd(-6, 6); this.strikes.push({ x, z, t: T }); this.fx.ring(x, -2.8, z, 3.4, '#ff3b4e', T); }
    for (const s of this.strikes) if ((s.t -= dt) <= 0) { for (let i = 0; i < 3; i++) this.fx.bolt(s.x + rnd(-3, 3), 22, s.z + rnd(-3, 3), s.x, -2.8, s.z, i ? '#c9d8ff' : '#fff27a'); this.play('zap'); this.play('boom'); for (let i = 0; i < 7; i++) this.fx.puff(s.x + rnd(-1, 1), -2.6, s.z + rnd(-1, 1), rnd(-2, 2), rnd(4, 9), rnd(-2, 2), '#e8fbff', rnd(.4, .7), .7); if (Math.hypot(s.x - this.x, s.z - this.z) < 3.4) this.hull(); } this.strikes = this.strikes.filter(s => s.t > 0);
  }
  treasure(dt) {                                            // sail to the small island and the chest opens
    const I = this.isle; if (!I) return; const dx = this.x - I.x, dz = this.z - I.z, d = I.d = Math.hypot(dx, dz) || 1; I.g.visible = d < 230; if (I.got) { I.k = Math.min(1, I.k + dt * 1.6); I.chest.open(I.k); return; }
    if (d < 95 && !I.told) { I.told = true; this.play('pick'); this.UI.toast('A small island with a red cross! Sail close to it for the treasure.', 4); } if (d < 13.5 || (this.auto && d < 46)) { I.got = true; this.fx.burst(I.x, 0, I.z, '#ffc93c', 26, 11, .13); this.fx.ring(I.x, -2.6, I.z, 13, '#ffd23c', .6); this.on.loot(this.cleared); }
  }
  prize(f) { return Math.round((12 + this.cleared * 2) * (f.beast ? 3 : f.hunter ? 2.5 : 1)); }
  board() {                                                // everybody takes a place on the ship on the map
    const S = this.S, h = this.hero; this.world.voyage(Math.min(this.cleared, LAST)); this.world.mood(this.to.id, true);
    this.crew.forEach((m, i) => { const r = m.ch.root; r.position.set(SLOTS[i][0] * S.sx, S.y, SLOTS[i][1] * S.sz + (S.cam ? .4 : 0)); r.scale.setScalar(m.C.scale * .92); r.rotation.y = rnd(-.5, .5); m.ch.run = 0; m.ch.pose = null; this.world.sail.add(r); });
    this.world.sail.add(h.ch.root); h.ch.root.position.set(...S.hero); h.ch.root.rotation.y = 0; h.ch.root.scale.setScalar(1); h.ch.root.visible = true; h.ch.pose = null; h.ch.run = 0; h.ch.body.rotation.set(0, 0, 0); this.auto = !!this.boro && !this.hands; if (this.auto) { const b = this.boro.ch, p = b.root.position.clone(); b.root.position.copy(h.ch.root.position); b.root.rotation.y = 0; b.pose = HELM; h.ch.root.position.copy(p); for (const q of [h, ...this.crew]) q.ch.root.scale.multiplyScalar(1.4); }
    this.camA = this.yaw; this.place(0); this.raid.start(); this.UI.pilot(!!this.boro, this.auto); this.follow(1); if (this.auto && !this.greet) { this.greet = true; this.chat = 14; this.UI.toast('Boro: I take the helm, young one. You and the others break their ships.', 5); }
  }
  pilot() { if (!this.boro || this.done || this.raid.busy()) return; this.hands = !this.hands; this.play('click'); this.board(); this.UI.toast(this.auto ? 'Boro takes the helm.' : 'You take the helm. A and D steer, J fires the cannons.', 3); }
  below() { this.raid.clear(); this.boro && (this.boro.ch.pose = null); for (const o of [...this.cargo, ...this.rocks, ...this.foes, ...this.balls, ...this.bits]) o.obj.visible = false; if (this.isle) this.isle.g.visible = false; this.strikes = []; for (const m of [this.hero, ...this.crew]) this.scene.add(m.ch.root); }      // the map is hidden while you walk on the big deck
  near() { return this.foes.filter(f => f.hp > 0 && Math.hypot(f.x - this.x, f.z - this.z) < 62).sort((a, b) => Math.hypot(a.x - this.x, a.z - this.z) - Math.hypot(b.x - this.x, b.z - this.z))[0]; }
  drift(dt) {                                              // meanwhile the ship sails slowly on; it waits when something needs the captain
    const dx = this.to.at[0] - this.x, dz = this.to.at[1] - this.z, d = Math.hypot(dx, dz) || 1; this.weather(dt); for (const f of this.foes) if (f.hunter && f.hp > 0) { const a = this.x - f.x, b = this.z - f.z, l = Math.hypot(a, b) || 1; if (l > 60) { f.x += a / l * 9 * dt; f.z += b / l * 9 * dt; } } for (const f of this.foes) if (f.hp > 0 && Math.hypot(f.x - this.x, f.z - this.z) < 62) return 'foe'; if (d < DOCK.x + 25) return 'land';
    this.yaw = Math.atan2(dx, dz); this.x += dx / d * 3.2 * dt; this.z += dz / d * 3.2 * dt; for (const r of this.rocks) if (!r.got && Math.hypot(r.x - this.x, r.z - this.z) < r.r + 2) r.got = true; return Math.round(d - DOCK.x);
  }
  // after a fight on deck the voyage goes on from the same place; whoever was near has left
  back(o) { for (const f of this.foes) f.obj.removeFromParent(); this.foes = []; this.storm = null; this.x = o.x; this.z = o.z; this.yaw = o.yaw; this.hp = Math.min(o.hp, this.S.hp + 3); this.plus = o.plus; if (this.isle && o.got) this.isle.got = true; this.UI.shipHp(this.hp / this.S.hp); this.greet = true; this.board(); }
  get quiet() { return !this.done && !this.storm && !this.fire && !this.raid.busy() && !this.foes.some(f => f.hp > 0 && Math.hypot(f.x - this.x, f.z - this.z) < 100) && !(this.isle && !this.isle.got && this.chestNear()); }
  drop() { this.raid.clear(); for (const f of [...this.foes, ...this.balls, ...this.bits]) f.obj.removeFromParent(); this.foes = []; this.balls = []; this.bits = []; }
  chestNear() { const I = this.isle; return !!I && !I.got && Math.hypot(I.x - this.x, I.z - this.z) < 42; }
  leave() { this.drop(); this.storm = null; this.strikes = []; this.world.gale(false); if (this.isle) { this.isle.g.removeFromParent(); this.isle = null; } this.UI.pilot(false, false); this.UI.fox(null); this.fire = null; this.hero.ch.pose = null; for (const o of [...this.cargo, ...this.rocks]) o.obj.visible = false; this.scene.add(this.hero.ch.root); this.hero.ch.root.scale.setScalar(1); }
  shoot(x, z, tx, tz, foe, wet) { const obj = wet ? waterBall(.5) : makeStatic('bullet', { shadow: false }), l = Math.hypot(tx - x, tz - z), t = Math.max(.35, l / 27); obj.scale.setScalar(wet ? .75 : 2.6); this.scene.add(obj); this.balls.push({ obj, x0: x, z0: z, x1: tx, z1: tz, t: 0, T: t, foe, h: 1.5 + l * .1 }); this.play('shot'); for (let i = 0; i < 4; i++) this.fx.puff(x, -1.4, z, (tx - x) / l * 5 + rnd(-1, 1), 1, (tz - z) / l * 5 + rnd(-1, 1), '#ffffff', .5, .6); if (foe) this.fx.ring(tx, -2.8, tz, 2.6, '#ff3b4e', t); }
  volley(near, nd) { this.gun = this.fast ? .55 : .85; const t = nd / 27, sx = Math.sin(this.yaw), cz = Math.cos(this.yaw); for (let i = 0; i < this.S.balls; i++) { const e = i ? 1.6 : .3, tx = near ? near.x + Math.sin(near.yaw) * near.v * t : this.x + sx * 34, tz = near ? near.z + Math.cos(near.yaw) * near.v * t : this.z + cz * 34; this.shoot(this.x + rnd(-1, 1), this.z + rnd(-1, 1), tx + rnd(-e, e), tz + rnd(-e, e), false); } }
  foxfire(dt) {                                            // the special cannon of Nine-Tail: one huge shot from the bow
    if (!this.S.fox) return; this.foxT = Math.max(0, this.foxT - dt); this.UI.fox(this.foxT / FOX); const I = this.input, sx = Math.sin(this.yaw), cz = Math.cos(this.yaw), bow = [this.x + sx * 12, -.6, this.z + cz * 12]; let F = this.fire;
    if (I.take('will') && !F && !this.done) {
      const near = this.foes.filter(f => f.hp > 0 && Math.hypot(f.x - this.x, f.z - this.z) < 95).sort((a, b) => a.d - b.d)[0];
      if (this.foxT > 0) this.UI.toast(`The Foxfire Cannon is still hot: ${Math.ceil(this.foxT)} seconds.`, 2); else if (!near) this.UI.toast('No target for the Foxfire Cannon. Save it for an enemy ship!', 2.4); else { this.foxT = FOX; F = this.fire = { t: 0, f: near }; this.play('special'); this.UI.cutin('FOXFIRE!'); }
    }
    if (!F) return; F.t += dt; const f = F.f, tx = f.x, tz = f.z;
    if (F.t < .55) { for (let i = 0; i < 3; i++) this.fx.puff(bow[0] + rnd(-2, 2), bow[1] + rnd(-1, 2), bow[2] + rnd(-2, 2), 0, 1, 0, i % 2 ? '#8fd8ff' : '#ffb52e', rnd(.4, .9), .3); return; }
    if (!F.shot) { F.shot = true; F.x = bow[0]; F.z = bow[2]; this.play('boom'); this.play('heavy'); this.on.shake(1); this.v = Math.min(this.v, 2); for (let i = 0; i < 14; i++) this.fx.puff(bow[0], bow[1], bow[2], sx * rnd(4, 14) + rnd(-3, 3), rnd(0, 3), cz * rnd(4, 14) + rnd(-3, 3), '#ffffff', rnd(.8, 1.6), .8); }
    const k = Math.min(1, (F.t - .55) / .5), x = F.x + (tx - F.x) * k, z = F.z + (tz - F.z) * k; for (let i = 0; i < 7; i++) this.fx.puff(x + rnd(-.9, .9), .2 + rnd(-.9, .9), z + rnd(-.9, .9), rnd(-2, 2), rnd(0, 2), rnd(-2, 2), ['#ff8a2b', '#ffd23c', '#8fd8ff'][i % 3], rnd(1, 2.1), .5); if (k < 1) return;
    this.fire = null; this.play('boom'); this.play('ult'); this.on.shake(1); this.UI.white(.2); for (let i = 0; i < 4; i++) this.fx.ring(tx, -2.4 + i * .9, tz, 15 - i * 2, i % 2 ? '#8fd8ff' : '#ff8a2b', .6 + i * .1); this.fx.burst(tx, 1, tz, '#ff8a2b', 34, 16, .18); this.fx.burst(tx, 1, tz, '#8fd8ff', 20, 13, .15); for (const o of [...this.foes]) if (o.hp > 0 && Math.hypot(o.x - tx, o.z - tz) < 14) this.hurtFoe(o, o === f ? 10 : 5);
  }
  hurtFoe(f, n, by) {                                      // planks fly; a beaten ship breaks in two
    if (f.hp <= 0) return; f.hp = Math.max(0, f.hp - n); this.raid.rage = Math.min(100, this.raid.rage + (by ? by.me ? 6 : 5 : 3)); this.fx.num(f.x, 4, f.z, `${f.hp} / ${f.max}`, 'crit'); f.shake = .4; if (f.hp > 0) return;
    f.sink = 0; this.play('win'); this.play('boom'); const c = this.prize(f); if (f.beast) { this.on.cargo(c); this.on.shake(.6); this.play('roar'); this.UI.toast(`The sea beast has had enough and dives away! +${c} coins`, 3.5); this.fx.ring(f.x, -2.6, f.z, 13, '#ffffff', .7); return; } this.on.cargo(c); this.on.shake(.6); this.UI.toast(by && !by.me && !f.hunter && Math.random() < .6 ? `${by.C.name}: ${by.R.say} (+${c} coins)` : f.hunter ? `${f.name} gives up the hunt! +${c} coins` : `Enemy ship broken! +${c} coins`, 3); this.fx.burst(f.x, 0, f.z, '#ffc93c', 26, 12, .14); this.fx.ring(f.x, -2.6, f.z, 13, '#ffffff', .7); f.obj.clear(); f.half = makeHalves(f.navy ? 'navyship' : 'raidship'); f.obj.add(...f.half);
    for (let i = 0; i < 7; i++) { const obj = makeStatic(i % 2 ? 'barrel' : 'crate', { shadow: false }); obj.scale.setScalar(rnd(.8, 1.4)); this.scene.add(obj); this.bits.push({ obj, x: f.x, y: 0, z: f.z, vx: rnd(-9, 9), vy: rnd(9, 17), vz: rnd(-9, 9), s: rnd(3, 9) }); }
  }
  steer() {                                                // Boro's way: around the enemy ships, through the gates, to the next island
    const f = this.raid.mark || this.foes.find(f => f.hp > 0 && f.d < 85), gate = RIDGES.find(r => this.z > r.z - 14 && this.to.at[1] < r.z - 14 && this.z - r.z < 70); let tx = this.to.at[0], tz = this.to.at[1], want; if (gate) { tx = gate.gap; tz = gate.z - 24; if (Math.abs(this.x - gate.gap) > GAP - 10 && this.z - gate.z > 20) tz = gate.z + 22; }
    want = Math.atan2(tx - this.x, tz - this.z); if (f && !gate) { const a = Math.atan2(f.x - this.x, f.z - this.z); want = f.d > 24 ? a : f.d < 13 ? a + 2.4 * f.orbit : a + 1.5 * f.orbit; }
    for (const r of this.rocks) { if (r.got) continue; const dx = r.x - this.x, dz = r.z - this.z, d = Math.hypot(dx, dz); if (d < 24) { const a = wrap(Math.atan2(dx, dz) - this.yaw); if (Math.abs(a) < Math.atan2(r.r + 3.4, d)) { want = this.yaw + a + (a > 0 ? -1 : 1) * (Math.atan2(r.r + 4.5, d) + .15); break; } } }
    return Math.max(-1, Math.min(1, -wrap(want - this.yaw) * 2.6));
  }
  battle(dt) {
    const I = this.input, sx = Math.sin(this.yaw), cz = Math.cos(this.yaw); this.gun -= dt; let near = null, nd = 52; for (const f of this.foes) { const d = Math.hypot(f.x - this.x, f.z - this.z); f.d = d; if (f.hp > 0 && d < nd) { nd = d; near = f; } }
    if (near && !this.seen) { this.seen = true; this.play('wave'); if (!this.auto) this.UI.toast(document.body.classList.contains('touch') ? 'Enemy ship! Tap Fire to use the cannons' : 'Enemy ship! Press J or click to fire the cannons', 3.5); }
    if (!this.auto && (I.held.attack || I.peek('attack')) && this.gun < 0) { I.take('attack'); this.volley(near, nd); }
    for (const f of this.foes) {
      if (f.hp <= 0) { f.sink += dt; f.obj.position.y = -3 - Math.max(0, f.sink - .5) * 2.4; if (f.half) { const k = Math.min(1.5, f.sink * .8); f.half.forEach((h, i) => { const s = i ? -1 : 1; h.rotation.x = -s * k * .55; h.rotation.z = s * k * .25; h.position.z = s * f.sink * 1.1; }); } if (Math.random() < dt * 12) this.fx.puff(f.x + rnd(-2, 2), -1, f.z + rnd(-3, 3), 0, 3, 0, Math.random() < .5 ? '#ff8a2b' : '#4a4456', .8, .8); if (f.sink > 3.8) { f.gone = true; f.obj.removeFromParent(); } continue; }
      if (f.hunter && !f.told && f.d < 80) { f.told = true; this.play('wave'); this.UI.toast(`Bounty hunter behind us! ${f.name}: "${crowns(bounty(this.cleared))} crowns for that hat? Get them!"`, 5); } if (f.beast) { f.body.idle(this.t); if (!f.told && f.d < 75) { f.told = true; this.play('roar'); this.on.shake(.6); this.UI.toast('A SEA BEAST! Hit it until it dives away.', 4); } }
      let want = f.yaw; if (f.d < 85 || f.hunter) { const to = Math.atan2(this.x - f.x, this.z - f.z); want = f.d > 30 ? to : f.d < 15 ? to + Math.PI : to + f.orbit * 1.45; } f.yaw += Math.max(-1, Math.min(1, wrap(want - f.yaw))) * dt * 1.2; const v = f.hunter && f.d > 32 ? 18 : f.d < 85 ? 9.5 : f.beast ? 0 : 3; f.v += (v - f.v) * dt; f.x += Math.sin(f.yaw) * f.v * dt; f.z += Math.cos(f.yaw) * f.v * dt;
      for (const s of STAGES) { const rx = DOCK.x + 3, rz = DOCK.z + 3, dx = (f.x - s.at[0]) / rx, dz = (f.z - s.at[1]) / rz, e = Math.hypot(dx, dz); if (e < 1 && e > .01) { f.x = s.at[0] + dx / e * rx; f.z = s.at[1] + dz / e * rz; } }
      if (f.d < 5.5) { const dx = f.x - this.x, dz = f.z - this.z, l = f.d || 1; f.x += dx / l * (5.5 - f.d); f.z += dz / l * (5.5 - f.d); }
      f.gun -= dt; if (f.gun < 0 && f.d < 44) { f.gun = rnd(2.6, 3.8) * (this.auto ? .7 : 1); const t = f.d / 27; this.shoot(f.x, f.z, this.x + sx * this.v * t * rnd(.5, 1.15) + rnd(-2.5, 2.5), this.z + cz * this.v * t * rnd(.5, 1.15) + rnd(-2.5, 2.5), true, f.beast); }
      f.obj.position.set(f.x, -3 + Math.sin(this.t * 1.8 + f.x) * .15, f.z); f.obj.rotation.set(0, f.yaw, Math.sin(this.t * 1.2 + f.z) * .04 + ((f.shake = Math.max(0, (f.shake || 0) - dt)) && Math.sin(f.shake * 45) * f.shake * .4)); f.obj.visible = f.d < 230;
    }
    for (const b of this.balls) {
      b.t += dt; const k = Math.min(1, b.t / b.T); b.obj.position.set(b.x0 + (b.x1 - b.x0) * k, -1.6 + Math.sin(k * Math.PI) * b.h - k, b.z0 + (b.z1 - b.z0) * k); if (k < 1) continue; b.gone = true; b.obj.removeFromParent(); let hit = false;
      if (b.foe) { if (Math.hypot(b.x1 - this.x, b.z1 - this.z) < 2.7 + this.S.cam * .2) { hit = true; this.hull(); } }
      else for (const f of this.foes) if (f.hp > 0 && Math.hypot(b.x1 - f.x, b.z1 - f.z) < 4.6) { hit = true; this.hurtFoe(f, 1); break; }
      if (hit) { this.play('boom'); this.fx.burst(b.x1, -1, b.z1, '#ff8a2b', 16, 9, .12); this.fx.dust(b.x1, b.z1, 7, 5, '#5a5566', .8); } else for (let i = 0; i < 6; i++) this.fx.puff(b.x1 + rnd(-.5, .5), -2.6, b.z1 + rnd(-.5, .5), rnd(-1, 1), rnd(4, 9), rnd(-1, 1), '#e8fbff', rnd(.3, .6), .7);
    }
    for (const b of this.bits) { b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.obj.position.set(b.x, b.y, b.z); b.obj.rotation.x += b.s * dt; b.obj.rotation.z += b.s * .7 * dt; if (b.y < -3.4) { b.gone = true; b.obj.removeFromParent(); this.fx.splash(b.x, b.z); } } this.bits = this.bits.filter(b => !b.gone); this.foes = this.foes.filter(f => !f.gone); this.balls = this.balls.filter(b => !b.gone);
  }
  update(dt) {
    if (this.crew.length && (this.chat -= dt) < 0) { const l = this.crew.filter(m => m !== this.said), m = (l.length ? l : this.crew)[Math.floor(rnd(0, l.length || 1))]; this.said = m; this.chat = rnd(9, 13); this.UI.toast(`${m.C.name}: ${m.C.say}`, 4.5); }
    const I = this.input; this.t += dt; this.cd -= dt; this.boost -= dt; this.warn -= dt; this.bump -= dt; if (this.done) { this.place(dt); this.raid.update(dt); this.follow(dt); return; } if (I.take('form') && this.boro) this.pilot(); const X = this.auto ? this.steer() : I.x || 0, slow = this.auto ? this.boost < 0 && this.foes.some(f => f.hp > 0 && f.d < 85) : I.y > .4;
    if (I.take('dash') && this.cd < 0) { this.boost = 1.4; this.cd = 3; this.play('special'); }
    const want = this.bump > 0 ? -5 : slow ? (this.auto ? 9 : 5) : (this.boost > 0 ? 26 : this.auto || I.y < -.4 ? 17 : 14) * this.quick; this.v += (want - this.v) * (1 - Math.exp(-dt * 2.2)); this.turn = (this.turn || 0) + (X - (this.turn || 0)) * (1 - Math.exp(-dt * 5)); this.yaw = wrap(this.yaw - this.turn * dt * 1.15);
    this.x += Math.sin(this.yaw) * this.v * dt; this.z += Math.cos(this.yaw) * this.v * dt;
    for (const c of this.cargo) if (!c.got && Math.hypot(c.x - this.x, c.z - this.z) < c.r) { c.got = true; c.obj.visible = false; this.on.cargo(4); this.play('coin'); this.fx.burst(c.x, -1.6, c.z, '#ffc93c', 12, 6, .1); }
    for (const r of this.rocks) { if (r.got) continue; const dx = this.x - r.x, dz = this.z - r.z, d = Math.hypot(dx, dz) || 1; if (d < r.r + 1) { this.x = r.x + dx / d * (r.r + 1.05); this.z = r.z + dz / d * (r.r + 1.05); if (this.bump < 0) { this.bump = .7; r.got = true; r.obj.visible = false; this.fx.dust(r.x, r.z, 8, 5, '#8c9bb0', .7); this.v = -6; this.play('boom'); this.on.shake(.5); this.fx.burst(this.x, -1.5, this.z, '#c4844a', 12, 7, .1); this.yaw += (wrap(Math.atan2(dx, dz) - this.yaw) > 0 ? .5 : -.5); } } }
    STAGES.forEach((s, i) => {
      const rx = s.land ? DOCK.x : 19, rz = s.land ? DOCK.z : 17, dx = (this.x - s.at[0]) / rx, dz = (this.z - s.at[1]) / rz, d = Math.hypot(dx, dz); if (d > 1) return;
      if (i <= this.cleared) { this.done = true; this.on.dock(i); } else { this.x = s.at[0] + dx / d * rx; this.z = s.at[1] + dz / d * rz; if (this.warn < 0) { this.warn = 2.5; this.UI.toast(`The sea is too rough here. Clear ${STAGES[this.cleared].name} first.`); } }
    });
    for (const r of RIDGES) {                              // the red cliffs: only the gate lets you through
      const dz = this.z - r.z, dx = this.x - r.gap, side = dz > 0 ? 1 : -1; if (Math.abs(dz) < 90 && side > 0 && this.ridge !== r) { this.ridge = r; this.UI.toast(r.i === 5 ? 'The Red Ridge! The river through the gate leads into the Grand Current.' : 'The Red Ridge again: half way around the world! Behind it lies the Far Sea.', 5); }
      if (Math.abs(dz) < 20) { if (Math.abs(dx) > GAP) { if (Math.abs(dx) < GAP + 14 && Math.abs(dz) < 14) this.x += (dx > 0 ? -1 : 1) * 14 * dt; this.z = r.z + side * 20; if (this.bump < 0) { this.bump = .5; this.v = -4; this.on.shake(.4); this.play('boom'); this.yaw += wrap(Math.atan2(r.gap - this.x, 0) - this.yaw) * .35; if (this.warn < 0) { this.warn = 3; this.UI.toast('Nobody climbs the Red Ridge. Look for the gate.'); } } } }
    }
    if ((Math.abs(this.x) > 260 || this.z > 120) && this.warn < 0) { this.warn = 6; this.UI.toast(this.cleared > 5 ? 'The Still Belt: no wind, only sea beasts. Turn back!' : 'The edge of the Calm Sea. The wind turns you back.', 3); }
    const end = STAGES[LAST].at[1] - 110; if (Math.abs(this.x) > 260 || this.z > 120 || this.z < end) { const mz = Math.max(end + 60, Math.min(60, this.z)); this.x -= this.x * dt * .1; this.yaw += wrap(Math.atan2(-this.x, mz - this.z) - this.yaw) * dt * 2.5; }      // the wind turns you back at the edge of the map
    if (this.isle && !this.isle.got) { const I = this.isle, dx = this.x - I.x, dz = this.z - I.z, d = Math.hypot(dx, dz) || 1; if (d < 9.5) { this.x = I.x + dx / d * 9.5; this.z = I.z + dz / d * 9.5; } } this.treasure(dt); this.weather(dt); if (this.gale) this.gusts(dt); this.battle(dt); this.foxfire(dt);
    let best = STAGES[Math.min(this.cleared, LAST)], bd = 1e9; for (const s of STAGES) { const d = Math.hypot(s.at[0] - this.x, s.at[1] - this.z); if (d < bd) { bd = d; if (d < 150) best = s; } } this.world.mood(best.id);
    this.place(dt); this.raid.update(dt); this.follow(dt);
  }
  place(dt) {
    const s = this.world.sail, f = this.fx, sx = Math.sin(this.yaw), cz = Math.cos(this.yaw); s.position.set(this.x, -3.05 + Math.sin(this.t * 2.1) * .14, this.z); s.rotation.order = 'YXZ'; s.rotation.set(Math.sin(this.t * 1.7) * .035 - Math.max(0, this.v - 13) * .006, this.yaw, (this.turn || 0) * .16 + Math.sin(this.t * 1.3) * (this.gale ? .13 : .03));
    for (const o of [...this.cargo, ...this.rocks]) o.obj.visible = !o.got && Math.abs(o.z - this.z) < 210;
    for (const c of this.cargo) if (c.obj.visible) { c.obj.position.y = -3.6 + Math.sin(this.t * 1.8 + c.x) * .2; c.obj.rotation.z = Math.sin(this.t * 1.4 + c.z) * .2; }
    this.w = (this.w || 0) - dt; if (dt && this.w < 0 && this.v > 3) { this.w = this.boost > 0 ? .025 : .055; for (const k of [-1, 1]) { f.puff(this.x + sx * 3.4 + cz * k * .8, -2.9, this.z + cz * 3.4 - sx * k * .8, cz * k * 3.4, .8, -sx * k * 3.4, '#f2fdff', .42, .7); f.puff(this.x - sx * 4 + cz * k * .9, -2.95, this.z - cz * 4 - sx * k * .9, cz * k * 1.4, .3, -sx * k * 1.4, '#dff7ff', .55, 1); } }
  }
  follow(dt) {
    const m = this.auto && this.raid.mark; this.camA = wrap(this.camA + wrap((m ? this.yaw + side(wrap(Math.atan2(m.x - this.x, m.z - this.z) - this.yaw)) : this.yaw + (this.auto ? .9 : 0)) - this.camA) * (dt >= 1 ? 1 : 1 - Math.exp(-dt * (m ? 2.6 : 6))));      // with Boro at the helm the camera looks at the ship you fight
    const k = dt >= 1 ? 1 : 1 - Math.exp(-dt * 3.6), sx = Math.sin(this.camA), cz = Math.cos(this.camA), b = (this.boost > 0 ? 3 : 0) + this.S.cam * (this.auto ? .35 : 1), tall = innerWidth < innerHeight ? 1.35 : 1;
    V.set(this.x - sx * (14 + b) * tall, (8.6 + this.S.cam * 1.4) * tall, this.z - cz * (14 + b) * tall); this.camP.lerp(V, k); const far = m ? 7 : 11; V.set(this.x + sx * far, 1.6, this.z + cz * far); this.camL.lerp(V, k);
  }
  camera(cam, W, H, shake) {
    cam.position.set(this.camP.x + rnd(-shake, shake), this.camP.y + rnd(-shake, shake), this.camP.z); cam.lookAt(this.camL); cam.updateMatrixWorld();
    { const I = this.isle; V.set(I?.x || 0, 5, I?.z || 0).project(cam); this.UI.tag(STAGES.length, I && !I.got && I.d < 170 && V.z < 1 && Math.abs(V.x) < .92 && Math.abs(V.y) < .9 ? { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, name: 'Treasure', sub: `${Math.max(0, Math.round(I.d - 13))} m`, next: false, dir: '' } : null); }
    const used = [], order = STAGES.map((s, i) => i).sort((a, b) => (b === this.cleared) - (a === this.cleared)), space = 100 / W * 2.4;
    order.forEach(i => { const s = STAGES[i];              // name tags; the next island always has one, at the screen edge if it is out of view
      V.set(s.at[0], s.land ? 13 : 18, s.at[1]).project(cam); const next = i === this.cleared, behind = V.z > 1; let x = V.x, y = V.y; if (behind) { x = -x; y = -1; }
      const out = behind || Math.abs(x) > .86 || y > .74; if (!next && (out || Math.hypot(s.at[0] - this.x, s.at[1] - this.z) > 330)) return this.UI.tag(i, null); if (behind) x = x < 0 ? -.86 : .86;
      if (!next && used.some(u => Math.abs(u - x) < space * 1.5)) return this.UI.tag(i, null); used.push(x);          // no two names on top of each other
      const d = Math.max(0, Math.round(Math.hypot(s.at[0] - this.x, s.at[1] - this.z) - DOCK.x)); this.UI.tag(i, { x: (Math.max(-.86, Math.min(.86, x)) + 1) / 2 * W, y: (1 - Math.max(-.2, Math.min(.74, y))) / 2 * H, name: i > this.cleared ? '???' : s.name, sub: i < this.cleared ? 'Cleared' : i > this.cleared ? 'Locked' : `${d} m`, next, dir: out ? (x < 0 ? 'left' : 'right') : '' });
    });
  }
}
