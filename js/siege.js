// A sea battle from the big deck: the enemy ship comes alongside, and you fight it with the powers of your fruit and with the cannons.
// For the powers the ship is one large enemy (f) that always stands behind the rail in front of you, so every move of game.js can hit it.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic, makeHalves } from './models.js';
import { makeBeast, waterBall } from './sea.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), V = new THREE.Vector3();
const GUNS = [-9.5, -2.5, 2.2, 9.6], BIG = 3, REACH = 3, SIDE = -17, COME = 3;       // our cannons on that side, how close you must stand, where the enemy ship stays, seconds until it is there
const MEN = { renzo: { x: -6.4, cd: 2.2, hit: .4, pose: 'slash1b' }, basil: { x: 5, cd: 3.4, hit: .6, pose: 'heel' }, pip: { x: 7.4, cd: 1.7, hit: .25, pose: 'recoil' } };

export class Siege {
  constructor(k) { this.k = k; this.s = null; }
  get on() { return !!this.s?.f.alive; }
  rail(x) { return -(this.k.half(x) - .8); }

  start(v) {                                                // v = the ship on the map; one of its hull points is worth `unit` damage here
    const { G, scene, UI, play, music, save, voyage } = this.k, unit = 55 * (1 + .055 * save.cleared), beast = v.beast ? makeBeast(true) : null, obj = beast ? beast.g : makeStatic(v.navy ? 'navyship' : 'raidship', { world: true }); if (!beast) { obj.scale.setScalar(1.5); obj.rotation.y = Math.PI / 2; } scene.add(obj);
    const f = { ship: true, alive: false, state: 'jump', K: { scale: 2, heavy: true, boss: true, coins: 0, score: 0 }, w: {}, ch: { dispose() {}, pose: null }, hp: v.hp * unit, maxHp: v.max * unit, x: 0, z: -14, y: 0, vx: 0, vz: 0, r: 5, burn: 0, burnT: 0, frozen: 0, coat: 0 };
    this.s = { v, f, obj, beast, unit, t: 0, x: -44, z: SIDE - 12, gun: 1.6, shake: 0, cd: GUNS.map(() => 0) }; play('wave'); music('fight');
    if (beast) { this.s.x = 0; this.s.z = SIDE; play('roar'); return UI.toast('Something huge is moving under the ship...', 3); } if (v.hunter) return UI.toast(`Bounty hunter! ${v.name}: "Smile, Woven Hat. You look worth a lot today!"`, 4.5);
    UI.toast(voyage.boro ? 'Enemy ship! Fight it from the deck, or send Boro to the helm.' : 'Enemy ship! Fight it from the deck, or take the helm.', 4);
  }
  end() {
    if (!this.s) return; const { G, UI, music } = this.k, s = this.s; this.s = null; s.obj.removeFromParent(); G.foes = G.foes.filter(f => f !== s.f); G.zones = []; document.body.classList.remove('siege'); UI.boss(null); for (let i = 20; i < 24; i++) UI.tag(i, null); if (G.mode === 'deck') music(G.crew.some(m => m.id === 'calavo') ? null : 'sail');
  }

  update(dt, cam, W, H) {
    const s = this.s; if (!s) return; const { G, fx, UI, play, hitFoe, save } = this.k, h = G.hero, f = s.f; s.t += dt; s.shake = Math.max(0, s.shake - dt);
    if (s.beast) return this.beast(dt, cam, W, H);
    if (s.sink !== undefined) {                             // it breaks in two and goes down
      s.sink += dt; const k = Math.min(1.4, s.sink * .7); s.half.forEach((o, i) => { const d = i ? -1 : 1; o.rotation.x = -d * k * .55; o.rotation.z = d * k * .25; o.position.z = d * s.sink; }); s.obj.position.y = -3 - Math.max(0, s.sink - .6) * 4; if (Math.random() < dt * 30) fx.puff(s.x + rnd(-9, 9), rnd(-1, 3), s.z + rnd(-2, 2), 0, 3, 0, Math.random() < .5 ? '#ff8a2b' : '#4a4456', 1.4, .8); if (s.sink > 3.4) this.end(); return;
    }
    if (s.away) { s.away += dt; s.x += dt * 9 * s.away; s.obj.position.x = s.x; if (s.away > 4.5) this.end(); return; }
    const k = Math.min(1, s.t / COME), e = 1 - (1 - k) ** 3; s.x = -44 * (1 - e) + 1; s.z = SIDE - 12 * (1 - e); s.obj.position.set(s.x, -3 + Math.sin(s.t * 1.6) * .18, s.z); s.obj.rotation.set(0, Math.PI / 2, Math.sin(s.t * 1.2) * .03 + Math.sin(s.shake * 45) * s.shake * .12);
    if (Math.random() < dt * 24) fx.puff(s.x + 13 - rnd(0, 24), -2.7, s.z + 3.6, rnd(-5, -2), 1, 1, '#f2fdff', rnd(.4, .8), .7);
    if (k < 1) return; if (f.state === 'jump') { f.state = 'move'; f.alive = true; G.foes = [f]; document.body.classList.add('siege'); UI.banner(s.v.hunter ? 'BOUNTY HUNTER!' : 'ENEMY SHIP!', 'Go to the rail and use your powers'); play('roar'); }
    f.x = clamp(h.x, s.x - 11, s.x + 11); f.z = this.rail(f.x) - 6.8; f.vx = f.vz = f.frozen = f.y = 0; f.state = 'move';
    if (f.burn > 0) { f.burn -= dt; f.burnT -= dt; if (Math.random() < dt * 24) fx.puff(f.x + rnd(-3, 3), rnd(0, 3), s.z + 3, 0, 2.4, 0, Math.random() < .5 ? '#ff6a2b' : '#ffd23c', rnd(.4, .8), .45); if (f.burnT < 0) { f.burnT = .5; hitFoe(f, f.burnDps * .5, { plain: true }); if (!f.alive) return; } }
    if (f.hp !== s.old) { if (f.hp < s.old) s.shake = .35; s.old = f.hp; s.v.hp = Math.max(1, Math.ceil(f.hp / s.unit)); UI.boss(s.v.name || (s.v.navy ? 'Navy ship' : 'Raider ship'), f.hp / f.maxHp); }
    if ((s.gun -= dt) < 0) { s.gun = rnd(2.7, 3.5); this.broadside(7 + save.cleared * .8); }
    this.names(dt, cam, W, H);
  }
  names(dt, cam, W, H) {
    const { UI } = this.k, s = this.s; GUNS.forEach((x, i) => { if (i === BIG && !this.big) return;                               // a name over the cannon you can use now
      s.cd[i] -= dt; if (this.near() !== i) return UI.tag(20 + i, null); V.set(x, 1.7, this.rail(x)).project(cam); UI.tag(20 + i, { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, name: s.cd[i] > 0 ? i === BIG ? `Foxfire: ${Math.ceil(s.cd[i])} s` : 'Loading...' : (i === BIG ? 'Foxfire ' : '') + (UI.touch ? 'Cannon: tap Hit' : 'Cannon: press J'), sub: '', next: s.cd[i] <= 0, dir: '' });
    });
  }
  // the sea beast: it rises beside the ship, bites down on the deck, spits water and beats the deck with its tail
  beast(dt, cam, W, H) {
    const s = this.s, { G, fx, UI, play, hitFoe, save, zone, inside } = this.k, h = G.hero, f = s.f, B = s.beast, foam = (n, up) => { for (let i = 0; i < n; i++) fx.puff(s.x + rnd(-3, 3), -2.6, s.z + 3 + rnd(-2, 2), rnd(-2, 2), rnd(.3, 1) * up, rnd(-1, 2), i % 2 ? '#ffffff' : '#bfefff', rnd(.5, 1), .7); }; B.swim(s.t);
    if (s.sink !== undefined || s.away) { const k = s.sink !== undefined ? (s.sink += dt) : (s.away += dt); s.obj.position.y = -3 - Math.max(0, k - .5) * 5; B.head.rotation.x += (-.35 - B.head.rotation.x) * (1 - Math.exp(-dt * 5)); B.head.scale.y += (1.1 - B.head.scale.y) * (1 - Math.exp(-dt * 6)); if (k > .4 && k < 2.6) foam(1, 7); if (k > 3.2) this.end(); return; }
    const k = Math.min(1, s.t / 2.2), e = 1 - (1 - k) ** 3, z = s.z + 4; if (k < 1) { s.obj.position.set(s.x, -16 + 13 * e, s.z); B.head.position.set(0, -2.8, 4); B.head.scale.setScalar(1.1); foam(2, 9); G.shake = Math.max(G.shake, .18); return; }
    if (f.state === 'jump') { f.state = 'move'; f.alive = true; G.foes = [f]; s.gun = 1.6; document.body.classList.add('siege'); UI.banner('SEA BEAST!', 'Hit it until it dives away'); play('roar'); G.shake = .8; }
    const b = s.bite, R = B.head.rotation; if (!b) s.x += clamp(h.x - s.x, -1, 1) * 2.4 * dt; s.x = clamp(s.x, -9, 7); s.obj.position.set(s.x, -3, s.z); let pitch = Math.sin(s.t * 1.2) * .06, turn = clamp(Math.atan2(h.x - s.x, h.z - z), -.7, .7), tall = 1.1, rate = 5; f.r = 5; f.x = clamp(h.x, s.x - 9, s.x + 9); f.z = this.rail(f.x) - 6.8;
    if (b) {
      b.t += dt; const d = Math.hypot(b.x - s.x, b.z - z); turn = Math.atan2(b.x - s.x, b.z - z); if (b.t < .95) { pitch = -.32; rate = 7; } else if (b.t < 2.5) { pitch = .95; tall = clamp((d - 1.4) / 6.5, .95, 1.6); rate = 16; if (b.t > 1.25) { f.x = b.x; f.z = b.z; f.r = 3; } } else s.bite = null;
    }
    const q = 1 - Math.exp(-dt * rate); R.x += (pitch - R.x) * q; R.y += (turn - R.y) * q; B.head.scale.y += (tall - B.head.scale.y) * q; B.head.position.y += ((b && b.t > .95 && b.t < 2.5 ? 0 : -2.8) - B.head.position.y) * q; f.vx = f.vz = f.frozen = f.y = 0; f.state = 'move'; if (Math.random() < dt * 14) foam(1, 3);
    if (f.burn > 0) { f.burn -= dt; f.burnT -= dt; if (Math.random() < dt * 24) fx.puff(s.x + rnd(-1.5, 1.5), rnd(0, 6), z + 1, 0, 2.4, 0, Math.random() < .5 ? '#ff6a2b' : '#ffd23c', rnd(.4, .8), .45); if (f.burnT < 0) { f.burnT = .5; hitFoe(f, f.burnDps * .5, { plain: true }); if (!f.alive) return; } }
    if (f.hp !== s.old) { s.old = f.hp; s.v.hp = Math.max(1, Math.ceil(f.hp / s.unit)); UI.boss('Sea beast', f.hp / f.maxHp); }
    if ((s.gun -= dt) < 0) {
      const dmg = 7 + save.cleared * .8, n = s.n = (s.n || 0) + 1, splash = (o, r) => { play('boom'); G.shake = Math.max(G.shake, .45); fx.ring(o.x, .12, o.z, r + .5, '#7fd8ff', .4); fx.dust(o.x, o.z, 10, 7, '#dff7ff', .5); };
      if (n % 3 === 1) { s.gun = 4.1; const [x, z1] = inside(clamp(h.x + h.vx * .3, s.x - 7, s.x + 7), Math.min(h.z + h.vz * .3, -1.2)); s.bite = { t: 0, x, z: z1 }; play('roar'); zone(x, z1, 3.1, 1.25, dmg * 1.5, o => { splash(o, 3.1); G.shake = 1; play('heavy'); }); }
      else if (n % 3 === 2) { s.gun = 3; play('special'); for (let i = 0; i < 4; i++) { const [x, z1] = inside(h.x + (i ? rnd(-6, 6) : h.vx * .4), h.z + (i ? rnd(-4, 5) : h.vz * .4)), o = waterBall(.6), x0 = s.x + Math.sin(R.y) * 3; this.k.show(o, 1.35, (m, t) => { m.position.set(x0 + (x - x0) * t, 5.6 + (.2 - 5.6) * t + Math.sin(t * Math.PI) * 4, z + 3 + (z1 - z - 3) * t); if (t && Math.random() < .5) fx.puff(m.position.x, m.position.y, m.position.z, 0, 0, 0, '#bfefff', .3, .35); }); zone(x, z1, 1.9, 1.35, dmg, o => splash(o, 1.9)); } }
      else { s.gun = 3.4; play('dash'); const [, z1] = inside(h.x, h.z); for (let i = 0; i < 6; i++) { const [x] = inside(-10 + i * 4, z1); zone(x, z1, 1.9, .95 + i * .15, dmg, o => splash(o, 1.9)); } }
    }
    this.names(dt, cam, W, H);
  }
  get big() { return this.k.shipNow() > 2; }
  near() { const h = this.k.G.hero; let n = -1, d = REACH; GUNS.forEach((x, i) => { if (i === BIG && !this.big) return; const l = Math.hypot(h.x - x, h.z - this.rail(x)); if (l < d) { d = l; n = i; } }); return n; }
  shell(x0, y0, z0, x1, y1, z1, sec, size, color, end) {    // a ball that flies in a curve
    const { show, fx } = this.k, o = makeStatic('bullet', { shadow: false }); o.scale.setScalar(size); show(o, sec, (b, t) => { b.position.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sec * 3.4, z0 + (z1 - z0) * t); if (t && Math.random() < .5) fx.puff(b.position.x, b.position.y, b.position.z, 0, 0, 0, color, .3, .35); }, end);
  }
  broadside(dmg) {                                          // they shoot: red circles show where the balls come down
    const { G, fx, play, zone, inside } = this.k, h = G.hero, s = this.s, T = 1.35; play('shot'); play('boom');
    for (let i = 0; i < 3; i++) { const [x, z] = inside(h.x + (i ? rnd(-6, 6) : h.vx * .4), h.z + (i ? rnd(-4, 5) : h.vz * .4)), gx = s.x - 6 + i * 6, gz = s.z + 4; for (let j = 0; j < 5; j++) fx.puff(gx, .6, gz, rnd(-1, 1), rnd(0, 1), rnd(3, 7), '#ffffff', rnd(.5, .9), .6); this.shell(gx, .6, gz, x, .2, z, T, 4.5, '#5a5566'); zone(x, z, 1.9, T, dmg, o => { play('boom'); G.shake = Math.max(G.shake, .4); fx.ring(o.x, .12, o.z, 2.3, '#ff8a2b', .35); fx.burst(o.x, .5, o.z, '#ffb52e', 14, 8, .1); fx.dust(o.x, o.z, 8, 4, '#5a5566', .45); }); }
  }
  gun(input) {                                              // next to a loaded cannon the attack button fires it
    const s = this.s, i = this.near(); if (i < 0 || s.cd[i] > 0 || !['free', 'attack'].includes(this.k.G.hero.state) || !(input.held.attack || input.peek('attack'))) return; input.take('attack');
    const { G, fx, play, hitFoe } = this.k, h = G.hero, x = GUNS[i], z = this.rail(x) - 1.2, tx = clamp(x + rnd(-1.5, 1.5), s.x - 11, s.x + 11); s.cd[i] = i === BIG ? 15 : G.care.guns ? 1 : 1.7; if (i === BIG) return this.foxfire(x, z, tx); h.yaw = Math.PI; h.dirX = 0; h.dirZ = -1; play('shot'); play('boom'); G.shake = Math.max(G.shake, .45);
    for (let j = 0; j < 9; j++) fx.puff(x + rnd(-.3, .3), .8, z, rnd(-2, 2), rnd(0, 2), rnd(-9, -3), j % 3 ? '#ffffff' : '#ffb52e', rnd(.4, .9), .6);
    this.shell(x, .8, z, tx, 1.4, s.z + 3.4, .42, 5.5, '#ffb52e', () => { if (this.s !== s || !s.f.alive) return; play('heavy'); this.splinter(tx, 1.4, s.z + 3.4); hitFoe(s.f, 2 * s.unit, { knock: 0, color: '#ff8a2b' }); });
  }
  foxfire(x, z, tx) {                                       // the special cannon of Nine-Tail
    const { G, fx, play, hitFoe, UI, later } = this.k, h = G.hero, s = this.s; h.yaw = Math.PI; play('special'); UI.cutin('FOXFIRE!'); for (let i = 0; i < 16; i++) fx.spark(x + rnd(-2, 2), rnd(.6, 3), z + rnd(-1, 2), 0, 1, 0, i % 2 ? '#8fd8ff' : '#ffb52e', .12, .5, 3, 0);
    later(.45, () => { if (this.s !== s || !s.f.alive) return; play('boom'); play('heavy'); G.shake = 1; UI.white(.2); for (let j = 0; j < 22; j++) fx.puff(x + rnd(-.6, .6), 1.8, z - 1.5, rnd(-4, 4), rnd(0, 3), rnd(-16, -4), ['#ffffff', '#ffb52e', '#8fd8ff'][j % 3], rnd(.6, 1.4), .7); this.shell(x, 1.9, z - 1.5, tx, 1.8, s.z + 3.4, .4, 13, '#8fd8ff', () => { if (this.s !== s || !s.f.alive) return; play('boom'); play('ult'); G.shake = 1; fx.ring(tx, 1.5, s.z + 4, 9, '#ff8a2b', .6); fx.ring(tx, 2.2, s.z + 4, 6, '#8fd8ff', .5); for (const d of [-4, 0, 4]) this.splinter(tx + d, 2, s.z + 3.4, d ? '#ff8a2b' : '#8fd8ff'); hitFoe(s.f, 9 * s.unit, { knock: 0, color: '#8fd8ff' }); }); });
  }
  splinter(x, y, z, color = '#ff8a2b') { const { fx } = this.k; fx.star(x, y, z, 2.6); fx.burst(x, y, z, color, 14, 10, .13); fx.burst(x, y, z, '#a8703a', 10, 8, .17); fx.dust(x, z, 5, 5, '#5a5566', .7); }

  broken() {                                                // called by ko() when the hull is gone
    const { G, UI, play, fx, voyage, show } = this.k, s = this.s, c = voyage.prize(s.v); s.f.alive = false; s.sink = 0; s.v.hp = 0; s.v.obj.removeFromParent(); voyage.foes = voyage.foes.filter(o => o !== s.v); document.body.classList.remove('siege'); UI.boss(null); for (let i = 20; i < 24; i++) UI.tag(i, null); G.zones = [];
    if (s.beast) { play('win'); play('roar'); G.shake = 1; voyage.on.cargo(c); fx.ring(s.x, -2, s.z + 3, 14, '#ffffff', .8); return UI.banner('IT DIVES AWAY!', `+${c} coins`); }
    play('win'); play('boom'); play('heavy'); G.shake = 1; voyage.on.cargo(c); UI.banner(s.v.hunter ? 'HUNTER BEATEN!' : 'SHIP BROKEN!', `+${c} coins`); s.obj.clear(); s.half = makeHalves(s.v.navy ? 'navyship' : 'raidship'); s.obj.add(...s.half); s.obj.rotation.set(0, Math.PI / 2, 0); for (const x of [-7, 0, 7]) this.splinter(s.x + x, 2, s.z + 3); fx.ring(s.x, -2, s.z, 16, '#ffffff', .8);
    for (let i = 0; i < 8; i++) { const o = makeStatic(i % 2 ? 'barrel' : 'crate', { shadow: false }), x = s.x + rnd(-8, 8), vx = rnd(-7, 7), vz = rnd(-8, 2), vy = rnd(9, 15), w = rnd(3, 9); show(o, 1.7, (b, t) => { const a = t * 1.7; b.position.set(x + vx * a, 1 + vy * a - 10 * a * a, s.z + vz * a); b.rotation.set(w * a, 0, w * a * .7); }); }
  }
  lost() {                                                  // you never die at sea: the ship gets away, but it costs coins
    const { G, UI, play, voyage } = this.k, h = G.hero, s = this.s; h.hp = Math.round(h.maxHp * .4); h.state = 'free'; h.ch.pose = null; h.inv = 2; if (!s) return UI.toast('The storm was too much for you. Sit down for a moment!', 3); s.f.alive = false; s.away = .01; for (const f of voyage.foes) f.obj.removeFromParent(); voyage.foes = []; G.zones = []; document.body.classList.remove('siege'); UI.boss(null); for (let i = 20; i < 24; i++) UI.tag(i, null); play('lose'); voyage.on.lose(); UI.toast(`You are badly hurt! The ship gets away from ${s.beast ? 'the beast' : 'them'}, but some coins are lost.`, 4.5);
  }

  man(m, dt, tools) {                                       // Renzo, Basil and Pip leave their work and fight at the rail; true = busy here
    const R = MEN[m.id], go = this.on; if (!R || (!go && !m.out)) return false; const { G, fx, play, hitFoe, show, crescent, save } = this.k, s = this.s, r = m.ch.root; if (!m.out) { m.out = true; m.wait = rnd(.8, 2); tools(m, false); }
    if (m.fly) {                                            // Basil jumps over, kicks and comes back
      m.fly.t += dt; const t = m.fly.t, a = m.fly, k = t < .45 ? t / .45 : t < .7 ? 1 : Math.max(0, 1 - (t - .7) / .45); r.position.set(m.x + (a.x - m.x) * k, k * 1.6 + Math.sin(k * Math.PI) * 4, m.z + (a.z - m.z) * k); if (!a.hit && t > .45) { a.hit = true; m.ch.pose = 'heel'; m.ch.rate = 60; if (go) { play('heavy'); this.splinter(a.x, 2, a.z); hitFoe(s.f, a.dmg, { ally: true, color: '#ff8a2b' }); } } if (t > .7) m.ch.pose = 'jump'; if (t > 1.15) { m.fly = null; m.ch.pose = null; } return true;
    }
    const tx = go ? R.x : m.J.x, tz = go ? this.rail(R.x) + .6 : m.J.z, dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz); m.ch.run = 0; if (m.pose > 0) m.pose -= dt; else m.ch.pose = null;
    if (d > .12) { const v = Math.min(d, 7.5 * dt); m.x += dx / d * v; m.z += dz / d * v; m.yaw += wrap(Math.atan2(dx, dz) - m.yaw) * (1 - Math.exp(-dt * 12)); m.ch.run = 1; }
    else if (!go) { m.out = false; tools(m, true); return false; }
    else {
      m.yaw += wrap(Math.PI - m.yaw) * (1 - Math.exp(-dt * 12)); if ((m.wait -= dt) < 0) {
        m.wait = R.cd * rnd(.85, 1.2); const dmg = R.hit * s.unit * (1 + .2 * (save.mates[m.id] || 0)), x = clamp(m.x + rnd(-1, 1), s.x - 11, s.x + 11), z = s.z + 3.4, land = c => () => { if (this.s !== s || !s.f.alive) return; play('hit'); this.splinter(x, 1.4, z, c); hitFoe(s.f, dmg, { ally: true, color: c }); }; m.ch.pose = R.pose; m.ch.rate = 45; m.pose = .4;
        if (m.id === 'basil') { m.fly = { t: 0, x, z, dmg }; m.ch.pose = 'jump'; play('dash'); }
        else if (m.id === 'pip') { play('shot'); this.shell(m.x, 1.2, m.z - .6, x, 1.4, z, .55, 3, '#ffd23c', land('#ffd23c')); }
        else { play('swing'); const o = crescent('#7ff0c0'), x0 = m.x, z0 = m.z; o.rotation.y = Math.PI; o.scale.setScalar(2.2); show(o, .4, (b, t) => b.position.set(x0 + (x - x0) * t, 1.1, z0 + (z - z0) * t), land('#7ff0c0')); }
      }
    }
    r.position.set(m.x, 0, m.z); r.rotation.y = m.yaw; return true;
  }
}
