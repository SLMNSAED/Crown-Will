// Breaking ships by hand. Renzo cuts, Basil jumps over and kicks, Pip shoots, all by themselves when an enemy ship is near.
// With Boro at the helm the captain is free too: blows that reach the other ship, a jump on board, and one attack of all together.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';

const W = new THREE.Vector3(), H = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const NEAR = 34, SEE = 58, JUMP = 6, AIR = .5, STAY = .3;      // reach of the blows, how far a target is kept, seconds between two jumps, time in the air, time on the other deck
export const RAIDERS = {
  renzo: { cd: 4.2, n: 1, kind: 'cut', pose: 'slash1b', color: '#7ff0c0', land: 'slash3b', say: 'Wood, iron, sails. All the same to a good blade.' },
  basil: { cd: 5.6, n: 2, kind: 'jump', pose: 'kick', color: '#ff8a2b', land: 'kick', say: 'One ship, well done!' },
  pip: { cd: 3.4, n: 1, kind: 'berry', pose: 'recoil', color: '#ffd23c', land: 'recoil', say: 'Did you see that shot? Tell me somebody saw that shot!' },
};
const LAND = { sword: 'slash3b', fist: 'palm', claw: 'slash2b' };

export class Raid {
  constructor(v) { this.v = v; this.shots = []; this.men = []; this.rage = 0; this.arrow = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.9, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#ff2b3d' })); this.arrow.visible = false; v.scene.add(this.arrow); }
  start() {                                                // everybody stands at a place on the ship: remember it
    const v = this.v; this.clear(); this.men = v.crew.filter(m => RAIDERS[m.id]).map(m => ({ id: m.id, R: RAIDERS[m.id], C: m.C, ch: m.ch, home: m.ch.root.position.clone(), cd: rnd(.6, 2.4), hold: 0 }));
    this.me = { me: true, ch: v.hero.ch, home: v.hero.ch.root.position.clone(), cd: 0, jump: 0, hold: 0 }; this.side = 0;
  }
  clear() { for (const s of this.shots) s.obj?.removeFromParent(); this.shots = []; this.mark = null; this.arrow.visible = false; for (const p of [...this.men, this.me]) if (p) p.fly = null; }
  face(p, k, dt) { const r = p.ch.root.rotation; r.y += wrap(k - r.y) * (1 - Math.exp(-dt * 12)); }
  at(p) { return this.v.world.sail.localToWorld(H.copy(p.home)); }
  busy() { return [...this.men, this.me].some(p => p?.fly); }

  update(dt) {
    const v = this.v, I = v.input; if (!this.me) return; v.world.sail.updateMatrixWorld(); const foes = v.done ? [] : v.foes.filter(f => f.hp > 0 && f.d < SEE);
    if (!foes.includes(this.mark)) this.mark = foes.sort((a, b) => a.d - b.d)[0] || null; let m = this.mark;
    if (v.auto) { const x = Math.abs(I.x) > .5 ? Math.sign(I.x) : 0; if (x && x !== this.side && foes.length > 1) { foes.sort((a, b) => this.angle(a) - this.angle(b)); m = this.mark = foes[(foes.indexOf(m) - x + foes.length) % foes.length]; v.play('click'); } this.side = x; }
    this.arrow.visible = !!m && (v.auto || this.men.length > 0); if (m) { this.arrow.position.set(m.x, 11.5 + Math.sin(v.t * 6) * .5, m.z); this.arrow.rotation.y = v.t * 3; }
    const me = this.me, look = m && m.d < SEE ? wrap(Math.atan2(m.x - v.x, m.z - v.z) - v.yaw) : 0; me.cd -= dt; me.jump -= dt;
    for (const p of this.men) {
      if (p.fly) { this.air(p, dt); continue; } this.rest(p, dt); p.cd -= dt; if (m) this.face(p, look, dt);
      if (m && p.cd < 0 && m.d < NEAR) { p.cd = p.R.cd * rnd(.85, 1.2) * (v.auto ? .85 : 1); if (p.R.kind === 'jump') this.jump(p, m, p.R.n); else { this.pose(p, p.R.pose); this.shoot(p, m, p.R.kind, p.R.n, p.R.color); } }
    }
    if (me.fly) this.air(me, dt); else if (v.auto) {
      this.rest(me, dt); this.face(me, look, dt);
      if ((I.held.attack || I.peek('attack')) && me.cd < 0) { I.take('attack'); this.strike(m); }
      if (I.take('special2') && me.jump < 0 && m && m.d < NEAR + 6) { me.jump = JUMP; v.UI.cutin('BOARD THEM!'); this.jump(me, m, 4); }
      if (I.take('ult') && this.rage >= 100 && m && m.d < NEAR + 6 && !this.busy()) this.together(m);
    }
    this.fly(dt); if (v.auto) v.UI.raid(Math.max(0, me.jump) / JUMP, this.rage / 100, !!m && m.d < NEAR + 6);
  }
  angle(f) { return wrap(Math.atan2(f.x - this.v.x, f.z - this.v.z) - (this.v.camA || 0)); }
  pose(p, name, t = .34) { p.ch.pose = name; p.ch.rate = 34; p.hold = t; }
  rest(p, dt) { if (p.hold > 0 && (p.hold -= dt) <= 0) p.ch.pose = null; }

  strike(m) {                                              // the normal blow of the captain; it also sends cannon balls back
    const v = this.v, me = this.me, F = v.on.fruit(), near = m && m.d < NEAR; me.n = (me.n || 0) + 1; me.cd = .46; this.pose(me, F.style === 'fist' ? (me.n % 2 ? 'punch1b' : 'punch2b') : me.n % 2 ? 'slash1b' : 'slash2b', .3); v.play('swing');
    for (const b of v.balls) if (b.foe && !b.gone && b.T - b.t < .65 && Math.hypot(b.x1 - v.x, b.z1 - v.z) < 7) { b.gone = true; b.obj.removeFromParent(); const p = b.obj.position; v.fx.star(p.x, p.y, p.z, 2.4); v.fx.num(p.x, p.y + 1, p.z, 'SENT BACK!', 'skill'); v.play('zap'); const f = m || v.foes.find(f => f.hp > 0); if (f) v.shoot(p.x, p.z, f.x, f.z, false); }
    if (near) this.shoot(me, m, F.id === 'rubber' ? 'arm' : F.style === 'fist' ? 'fist' : F.style === 'claw' ? 'claw' : 'cut', 1, F.color); else if (m && v.gun < 0) v.volley(m, m.d);
  }
  jump(p, f, n, team) { p.fly = { f, n, t: 0, team, off: team ? team - 2.5 : 0 }; p.ch.pose = 'jump'; p.ch.rate = 30; this.v.play('dash'); const a = this.at(p); this.v.fx.dust(a.x, a.z, 5, 3); }
  together(m) { const v = this.v; this.rage = 0; v.play('ult'); v.play('roar'); v.UI.cutin('ALL TOGETHER!'); v.UI.dark(1.3); [...this.men, this.me].forEach((p, i) => this.jump(p, m, p.me ? 999 : 0, i + 1)); v.on.shake(.6); }
  air(p, dt) {                                             // over to the enemy ship, one hard blow, and back home
    const v = this.v, a = p.fly, f = a.f, r = p.ch.root, home = this.at(p); a.t += dt; const dx = f.x + Math.sin(f.yaw) * a.off * 1.5, dz = f.z + Math.cos(f.yaw) * a.off * 1.5, dy = f.deck - Math.max(0, f.sink || 0) * 2;
    let k = 0, y = 0; if (a.t < AIR) { k = a.t / AIR; y = Math.sin(k * Math.PI) * 6; } else if (a.t < AIR + STAY) { k = 1; } else { k = Math.max(0, 1 - (a.t - AIR - STAY) / AIR); y = Math.sin(k * Math.PI) * 6; }
    if (!a.hit && a.t >= AIR) {
      a.hit = true; const F = v.on.fruit(), c = p.me ? F.color : p.R.color; p.ch.pose = p.me ? LAND[F.style] : p.R.land; p.ch.rate = 40; v.fx.star(dx, dy + 2, dz, 3.4); v.fx.ring(dx, dy + .6, dz, 7, c, .45); v.fx.burst(dx, dy + 1, dz, c, 14, 11, .13); if (!p.me || a.team) v.fx.arc(dx, dy + 1.4, dz, rnd(0, 6), 5, c, { tilt: rnd(-.6, .6), life: .3 }); v.play('heavy'); v.on.shake(p.me ? .7 : .35); if (a.n) v.hurtFoe(f, a.n, p);
    }
    if (a.t >= AIR + STAY && !a.back) { a.back = true; p.ch.pose = 'jump'; p.ch.rate = 30; }
    W.set(home.x + (dx - home.x) * k, home.y + (dy - home.y) * k + y, home.z + (dz - home.z) * k); const way = Math.atan2(dx - home.x, dz - home.z) + (a.back ? Math.PI : 0); r.position.copy(v.world.sail.worldToLocal(W)); this.face(p, wrap(way - v.yaw), dt * 2);
    if (a.t > AIR * 2 + STAY) { p.fly = null; r.position.copy(p.home); p.ch.pose = null; p.hold = 0; }
  }
  shoot(p, f, kind, n, color) {
    const v = this.v, a = this.at(p), T = kind === 'arm' ? .3 : kind === 'berry' ? .6 : .34, s = { p, f, kind, n, color, t: 0, T, x: a.x, y: a.y + 1, z: a.z }; let o = null;
    if (kind === 'arm') { o = new THREE.Group(); const arm = makeStatic('rubberarm', { shadow: false }), fist = makeStatic('fist', { shadow: false }); o.add(arm, fist); fist.scale.setScalar(4); s.arm = arm; s.fist = fist; }
    else if (kind === 'fist') { o = makeStatic('fist', { shadow: false }); o.scale.setScalar(3.6); } else if (kind === 'berry') { o = makeStatic('bullet', { shadow: false }); o.scale.setScalar(2.4); v.play('shot'); }
    else { const yaw = Math.atan2(f.x - a.x, f.z - a.z); s.arcs = (kind === 'claw' ? [-1.1, 0, 1.1] : [0]).map(d => ({ d, o: v.fx.arc(a.x, a.y + 1 + d, a.z, yaw, kind === 'claw' ? 3.2 : 4.4, color, { tilt: kind === 'claw' ? .3 : p.me && p.n % 2 ? -.6 : .6, life: T + .06 }) })); }
    if (o) { v.scene.add(o); s.obj = o; } this.shots.push(s);
  }
  fly(dt) {
    const v = this.v; for (const s of this.shots) {
      s.t += dt; const f = s.f, k = Math.min(1, s.t / s.T), ty = f.deck + .8;
      if (s.kind === 'arm') {                               // the arm stays at the shoulder, shoots out and snaps back
        const a = this.at(s.p), e = Math.sin(Math.min(1, k * 1.04) * Math.PI) ** .6; s.obj.position.set(a.x, a.y + 1, a.z); W.set(f.x, ty, f.z); const l = s.obj.position.distanceTo(W); s.obj.lookAt(W); s.arm.scale.set(2, 2, Math.max(.02, l * e)); s.fist.position.z = l * e; if (!s.hit && k > .45) this.hit(s); if (k >= 1) s.gone = true;
      } else {
        const x = s.x + (f.x - s.x) * k, z = s.z + (f.z - s.z) * k, y = s.y + (ty - s.y) * k + (s.kind === 'berry' ? Math.sin(k * Math.PI) * 5 : 0); if (s.obj) { s.obj.position.set(x, y, z); W.set(f.x, y, f.z); s.obj.lookAt(W); if (Math.random() < dt * 60) v.fx.puff(x, y, z, 0, 0, 0, s.color, .5, .35); } for (const a of s.arcs || []) a.o.m.position.set(x, y + a.d, z); if (k >= 1) { this.hit(s); s.gone = true; }
      }
      if (s.gone) s.obj?.removeFromParent();
    } this.shots = this.shots.filter(s => !s.gone);
  }
  hit(s) { const v = this.v, f = s.f; s.hit = true; const y = f.deck + 1; v.fx.star(f.x, y, f.z, 2.6); v.fx.burst(f.x, y, f.z, s.color, 12, 9, .12); v.fx.burst(f.x, y, f.z, '#a8703a', 8, 8, .16); if (s.kind === 'berry') v.fx.dust(f.x, f.z, 6, 5, '#ffb43c', .8); v.play(s.kind === 'berry' ? 'boom' : 'hit'); v.on.shake(.18); v.hurtFoe(f, s.n, s.p); }
}
