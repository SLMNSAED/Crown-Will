// Two players in one fight. Each browser plays its own hero completely by itself; the host also plays all enemies.
// Twenty times a second both send: how the hero stands, which effects, sounds and flying things there were. The host adds the enemies.
// The guest sees the enemies as puppets: a blow on one is sent to the host, who counts it. Blows of enemies on the guest are sent the other way.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';
import { animate } from './anim.js';
import { makeLink, WHY } from './link.js';

const V = 2, RATE = .05, FX = ['ring', 'disc', 'lane', 'arc', 'star', 'bolt', 'burst', 'dust', 'num', 'slice', 'shock', 'shatter', 'crater', 'slabs'], LOUD = new Set(['haki1', 'haki2', 'haki3', 'hakiUp', 'sense', 'boom', 'heavy', 'roar', 'ult', 'zap', 'shot', 'special', 'dash', 'hit', 'swing', 'bump']), DOWN = 9, HELP = 3;      // seconds until you stand up by yourself; how many times faster with your friend at your side
const r2 = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), num = (v, a, b) => Math.max(a, Math.min(b, +v || 0));

export function makeCoop(K) {
  const { G, fx, UI, scene, save } = K; let pal = null, host = false, live = false, kinds = {}, round = null, shown = -1, last = null, acc = 0, nid = 0, gid = 0, mute = 0, wasPause = false, level = 0, revive = 0;
  const out = { x: [], s: new Set(), ev: [] }, ghosts = new Map(), GEO = K.geos, NAME = new Map(Object.entries(GEO).map(([k, g]) => [g, k])), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  const quiet = f => { mute++; try { return f(); } finally { mute--; } };
  FX.forEach((n, i) => { const f = fx[n].bind(fx); fx[n] = (...a) => { if (live && !mute && out.x.length < 90) out.x.push([i, ...a.map(v => v && typeof v === 'object' ? v : r2(v))]); return f(...a); }; });
  const link = makeLink({
    up: hello, down(why) { gone(why); },
    got(m) { try { take(m); } catch (e) { console.warn('friend:', e); } },
  });
  function hello() { link.send({ t: 'hi', v: V, c: save.cleared, fruit: save.fruit, suit: K.suit() }); }
  const playing = () => live && G.mode === 'play' && G.bout?.B.duo;
  function gone(why) {
    const was = live, had = pal; live = false; pal = null; clear(); G.mates = G.mates.filter(m => !m.net || m.ch.dispose()); if (!had && !was) return;
    if (G.bout?.B.duo && !G.bout.over) { if (host) { UI.toast('Your friend has left. You fight on alone!', 4); if (G.hero.state === 'dead') G.hero.t = 0; } else { K.endBout(false); } } else if (['room', 'card'].includes(document.body.dataset.screen)) UI.room({ say: WHY[why] || WHY.gone });
  }
  function clear() { for (const g of ghosts.values()) g.o.removeFromParent(); ghosts.clear(); out.x = []; out.s.clear(); out.ev = []; }
  // ---------------------------------------------------------------- what comes in
  function take(m) {
    if (m.t === 'hi') { if (m.v !== V) { link.shut(); return UI.room({ say: WHY.old }); } if (pal) return; hello(); /* the first hello can be too early for the other side */ pal = { c: num(m.c, 0, 99) | 0, fruit: m.fruit, suit: String(m.suit || 'hero') }; return UI.room({ pal: true, host }); }
    if (m.t === 'full') { link.shut(); pal = null; return UI.room({ say: WHY.full }); } if (!pal) return;
    if (m.t === 'bye') { link.shut(); return gone('gone'); }
    if (m.t === 'go' && !host) return begin(m);
    if (m.t === 'pause') { pal.paused = !!m.on; if (live) UI.toast(m.on ? 'Your friend has paused' : 'Your friend is back', m.on ? 3 : 1.5); return; }
    if (m.t === 'end' && !host && live) { round = null; if (G.bout && !G.bout.over) { G.bout.n = num(m.n, 0, 9999) | 0; G.score = num(m.score, 0, 1e12); live = false; K.endBout(false); } return; }
    if (m.t !== 's' || !live) return; pal.me = m.me;
    if (m.n) for (const [id, kind, hp] of m.n) kinds[id] = [kind, hp]; if (m.r) round = m.r; if (m.w) last = m; if (!playing()) return;
    quiet(() => { for (const [i, ...a] of (m.x || []).slice(0, 120)) if (FX[i]) fx[FX[i]](...a); }); for (const s of (m.s || []).slice(0, 12)) if (LOUD.has(s)) { K.play0(s); if (s === 'boom') G.shake = Math.max(G.shake, .25); }
    show(m.g || []); for (const e of m.ev || []) event(e);
  }
  function event([k, ...a]) {
    const f = G.foes.find(o => o.nid === a[0]);
    if (k === 'hurt') K.hurtHero(num(a[0], 0, 500), num(a[1], -50, 50), num(a[2], -50, 50)); else if (k === 'press') K.pressed(num(a[0], 0, 500), +a[1], +a[2]); else if (k === 'up') stand(); else if (k === 'look') return K.look(...a);
    if (!host || !f || !f.alive) return; const m = G.mates.find(o => o.net), ally = { net: true, id: pal.fruit, C: { name: 'Friend', color: '#ffd23c' }, x: m?.x ?? f.x, z: m?.z ?? f.z };
    if (k === 'hit') { const [, dmg, dx, dz, knock, melee, color, plain, how] = a; quiet(() => { K.how(how || null); try { K.hitFoe(f, num(dmg, 0, 1e6), { dx: num(dx, -1, 1), dz: num(dz, -1, 1), knock: num(knock, 0, 40), melee: !!melee, color: String(color), plain: !!plain, ally }); } finally { K.how(null); } }); if (m && Math.random() < .3) { f.aim = m; f.aimT = G.time + 3; } }
    if (k === 'freeze') { K.freeze(f, num(a[1], 0, 12)); if (a[2]) f.held = true; } if (k === 'burn') K.burn(f, num(a[1], 0, 1e5)); if (k === 'crack' && f.coat > 0) K.crack(f);
  }
  // the flying things of the other side
  function list() {
    const l = [], own = K.drake(); for (const e of [...(own ? [{ obj: own }] : []), ...G.vis, ...G.shots]) e.obj.traverseVisible(o => { const n = o.userData.n || (o.isMesh && NAME.get(o.geometry)); if (!n || l.length > 68) return; o.updateWorldMatrix(true, false); o.matrixWorld.decompose(P, Q, S); if (S.x < .02 && S.z < .02) return; l.push([o.userData.gid ||= ++gid, n, ...[P.x, P.y, P.z, Q.x, Q.y, Q.z, Q.w, S.x, S.y, S.z].map(r2), ...(o.isMesh ? ['#' + o.material.color.getHexString(), r2(o.material.opacity)] : [])]); }); return l;
  }
  function show(l) {
    const now = new Set(); for (const [id, n, x, y, z, qx, qy, qz, qw, sx, sy, sz, c, a] of l.slice(0, 80)) { now.add(id); let g = ghosts.get(id); if (!g) { let o; if (GEO[n]) o = new THREE.Mesh(GEO[n], new THREE.MeshBasicMaterial({ color: c, transparent: a < 1, opacity: a, side: THREE.DoubleSide })); else try { o = makeStatic(n, { shadow: false }); } catch { continue; } g = { o, p: new THREE.Vector3(x, y, z), q: new THREE.Quaternion(), s: new THREE.Vector3() }; o.position.copy(g.p); o.scale.set(sx, sy, sz); o.quaternion.set(qx, qy, qz, qw); scene.add(o); ghosts.set(id, g); } g.p.set(x, y, z); g.q.set(qx, qy, qz, qw); g.s.set(sx, sy, sz); }
    for (const [id, g] of ghosts) if (!now.has(id)) { g.o.removeFromParent(); ghosts.delete(id); }
  }
  // ---------------------------------------------------------------- what goes out
  const pose = ch => typeof ch.pose === 'string' ? ch.pose : 0, turn = b => [b.rotation.x, b.rotation.y, b.rotation.z, b.position.y, b.position.z].map(r2);
  function self() { const h = G.hero, ch = h.ch, c = ch.mat.emissive; return [r2(h.x), r2(h.y), r2(h.z), r2(h.yaw), pose(ch), r2(ch.run), ch.rate | 0, ...turn(ch.body), r2(h.big), h.hide > 0 || h.wyrm ? 0 : 1, Math.max(0, Math.round(h.hp)), h.maxHp, h.state === 'dead' ? 1 : 0, c.getHex(), ch.coat[0].visible ? 1 : 0, ch.bones.weapon.scale.x > .5 ? 1 : 0, r2(h.vx), r2(h.vz)]; }
  function sendState() {
    const m = { t: 's', me: self(), x: out.x, s: [...out.s], g: list(), ev: out.ev }; out.x = []; out.s.clear(); out.ev = [];
    if (host && G.bout) { const S = G.bout; m.f = G.foes.map(f => { const ch = f.ch; if (!f.nid) { f.nid = ++nid; (m.n ||= []).push([f.nid, f.from, Math.round(f.maxHp)]); } return [f.nid, r2(f.x), r2(f.y), r2(f.z), r2(f.yaw), pose(ch), r2(ch.run), ch.rate | 0, ...turn(ch.body), Math.round(f.hp), f.coatMax ? r2(Math.max(0, f.coat) / f.coatMax) : 0, f.state, f.frozen > 0 ? f.held ? 2 : 1 : 0, f.rage ? 1 : 0, r2(ch.root.scale.y)]; }); m.w = [G.wave, G.queue.length, G.score, S.wait ? 1 : 0]; if (shown !== S.n && !S.wait) { shown = S.n; const R = S.B.rounds[S.n]; m.r = [S.n, R.title, R.sub, R.boss ? 1 : 0]; } }
    link.send(m);
  }
  function tick(raw) {
    if (!live) return; const S = G.bout; if (!S?.B.duo) return; const paused = G.mode === 'pause'; if (paused !== wasPause) { wasPause = paused; link.send({ t: 'pause', on: paused }); }
    for (const g of ghosts.values()) { const k = 1 - Math.exp(-raw * 24); g.o.position.lerp(g.p, k); g.o.quaternion.slerp(g.q, k); g.o.scale.lerp(g.s, k); }
    if (G.mode !== 'play' || S.over) return; if (!G.mates.some(m => m.net) && pal) puppet(); if (!host) follow();
    if ((acc += raw) >= RATE) { acc = Math.min(RATE, acc - RATE); sendState(); }
  }
  // ---------------------------------------------------------------- the friend as we see them
  function puppet() { let ch; try { ch = K.body(pal.suit); } catch { ch = K.body('hero'); } const h = G.hero, x = host ? 1.6 : 0; if (!host && !pal.me) h.x = 1.6; ch.armed = false; G.mates.push({ net: true, id: 'hero', C: { ...K.guest, name: 'Friend' }, ch, x, z: 2, y: 0, vx: 0, vz: 0, yaw: Math.PI, r: .45, state: 'move', t: 0, wait: 0, cd: 0, n: 0, inv: 1, ult: 0, down: 0, beast: 0, flash: 0, hp: 100, maxHp: 100 }); }
  function pull(o, a, k) { o.x += (a[0] - o.x) * k; o.y += (a[1] - o.y) * k; o.z += (a[2] - o.z) * k; o.yaw += wrap(a[3] - o.yaw) * k; }
  function limbs(ch, a, dt, k) { ch.pose = a[0] || null; ch.run = a[1]; ch.rate = a[2]; const b = ch.body; b.rotation.x += wrap(a[3] - b.rotation.x) * k; b.rotation.y += wrap(a[4] - b.rotation.y) * k; b.rotation.z += wrap(a[5] - b.rotation.z) * k; b.position.y += (a[6] - b.position.y) * k; b.position.z += (a[7] - b.position.z) * k; animate(ch, dt); }
  function mate(m, dt) {
    const a = pal?.me, ch = m.ch; m.inv -= dt; m.cd = 0; if (a) { if (Math.hypot(a[0] - m.x, a[2] - m.z) > 7) { m.x = a[0]; m.z = a[2]; } pull(m, a, 1 - Math.exp(-dt * 18)); limbs(ch, a.slice(4, 12), dt, 1 - Math.exp(-dt * 22)); ch.root.scale.setScalar(num(a[12], .3, 4)); ch.root.visible = !!a[13]; m.hp = num(a[14], 0, 1e6); m.maxHp = num(a[15], 1, 1e6); m.down = a[16] ? 1 : 0; ch.mat.emissive.setHex(a[17] >>> 0); for (const c of ch.coat) c.visible = !!a[18]; ch.armed = !!a[19]; ch.bones.weapon.scale.setScalar(a[19] ? 1 : .001); m.vx = num(a[20], -40, 40); m.vz = num(a[21], -40, 40); }
    ch.root.position.set(m.x, m.y, m.z); ch.root.rotation.y = m.yaw;
  }
  // ---------------------------------------------------------------- the enemies as the guest sees them
  function follow() {
    G.spawnT = 9; G.queue = []; if (round && round[0] !== shown) { shown = round[0]; G.bout.n = shown; G.bout.wait = false; stand(); UI.banner(round[1], round[2]); K.play0(round[3] ? 'roar' : 'wave'); K.music(round[3] ? 'boss' : 'fight'); }
    if (!last) return; const { f: L, w } = last, now = new Set(); G.wave = w[0]; G.score = num(w[2], 0, 1e12); G.left = num(w[1], 0, 999); if (w[3] && !G.bout.wait) { G.bout.wait = true; K.play0('win'); UI.banner('WELL FOUGHT!', 'The next wave is harder'); K.heal(G.hero.maxHp * .22); stand(); }
    for (const a of (L || []).slice(0, 40)) { now.add(a[0]); let f = G.foes.find(o => o.nid === a[0]); if (!f) { const k = kinds[a[0]]; if (!k || a[15] === 'dead') continue; K.spawn(k[0]); f = G.foes.at(-1); Object.assign(f, { nid: a[0], puppet: true, maxHp: num(k[1], 1, 1e9), x: a[1], y: a[2], z: a[3] }); } f.S = a; }
    for (const f of G.foes) if (f.puppet && !now.has(f.nid)) { if (f.alive) fall(f); f.gone = true; } last = null;
  }
  function fall(f) { f.alive = false; f.state = 'dead'; f.frozen = 0; K.fallen(f); }
  function foe(f, dt, raw) {
    const a = f.S, ch = f.ch; if (!a) return; const k = 1 - Math.exp(-dt * 18); f.flash -= raw; f.vx = f.vz = 0; pull(f, a.slice(1, 5), Math.hypot(a[1] - f.x, a[3] - f.z) > 6 ? 1 : k); limbs(ch, a.slice(5, 13), dt, 1 - Math.exp(-dt * 22)); const hp = f.hp, coat = f.coat; f.hp = a[13]; f.coatMax = 1; f.coat = a[14]; f.frozen = a[16] ? .2 : 0; f.held = a[16] > 1; f.rage = !!a[17];
    if (a[15] === 'dead') { if (f.alive) fall(f); } else f.state = a[15]; ch.root.scale.setScalar(num(a[18], .01, 5)); ch.mat.color.setRGB(...(a[14] > 0 ? [.24, .2, .32] : [1, 1, 1])); if (f.flash > 0) ch.mat.emissive.setScalar(.9); else if (f.held) ch.mat.emissive.setRGB(.3, .04, .16); else if (f.frozen) ch.mat.emissive.setRGB(.05, .35, .6); else ch.mat.emissive.setRGB(f.rage ? .2 : 0, 0, 0);
    ch.root.position.set(f.x, f.y, f.z); ch.root.rotation.y = f.yaw; if (f === G.boss && (hp !== f.hp || coat !== f.coat)) K.bossBar();
  }
  // a blow of the guest: seen at once here, counted by the host
  function hit(f, dmg, { dx = 0, dz = 0, knock = 5, melee = false, color = '#ffffff', plain = false }, crit) {
    if (!f.alive || f.state === 'jump') return false; const d = Math.max(1, Math.round(dmg * (crit ? 2 : 1))), top = 1.25 * f.K.scale, c = color === '#ffffff' ? '#ffd23c' : color; f.flash = .1; out.ev.push(['hit', f.nid, d, r2(dx), r2(dz), r2(knock), melee ? 1 : 0, color, plain ? 1 : 0, K.over()]);
    quiet(() => { fx.num(f.x, top + .9, f.z, d, crit ? 'crit' : plain ? 'burn' : ''); if (!plain) { fx.star(f.x - dx * .3, top, f.z - dz * .3, crit ? 1.7 : 1.05, c); fx.burst(f.x, top, f.z, c, 6, 8); } });
    if (!plain) { G.combo++; G.comboT = 2.2; G.best = Math.max(G.best || 0, G.combo); const h = G.hero; if (h.state !== 'ult') h.ult = Math.min(100, h.ult + (melee ? 1.4 : .5) * (1 + .015 * save.cleared)); } return true;
  }
  // ---------------------------------------------------------------- down and up again
  function stand() { const h = G.hero; if (h.state !== 'dead') return; h.state = 'free'; h.t = 0; h.y = 0; h.hp = Math.round(h.maxHp * .5); h.inv = 2; h.ch.pose = null; h.ch.body.rotation.x = 0; revive = 0; K.play0('ult'); fx.ring(h.x, .15, h.z, 5, '#ffd23c', .5); fx.num(h.x, 2.4, h.z, 'BACK ON YOUR FEET!', 'heal'); K.music(G.boss ? 'boss' : 'fight'); }
  function fallen(h, dt) {                                  // you lie on the ground, but your friend still fights
    const m = G.mates.find(o => o.net); if (!live || !m) return false; if (m.down > 0) { if (host && !G.bout.over) { K.endBout(false); } return true; }
    if (!revive) UI.toast('You are down! You stand up again in a moment, and sooner if your friend comes to you', 4); const near = Math.hypot(m.x - h.x, m.z - h.z) < 2.6; revive += dt * (near ? HELP : 1); if (near && Math.random() < dt * 20) fx.puff(h.x, .4, h.z, 0, 2, 0, '#ffd23c', .25, .5); if (revive > DOWN) stand(); return true;
  }
  // ---------------------------------------------------------------- the start and the end of a fight
  function start() { if (!host || !pal || !link.on) return; const c = Math.min(save.cleared, pal.c), R = K.run(c); link.send({ t: 'go', c, id: R.id }); begin({ c, id: R.id }, R); }
  function begin({ c, id }, R) {
    level = num(c, 0, 99) | 0; const old = save.duo || 0; kinds = {}; round = last = null; shown = -1; nid = 0; acc = 0; revive = 0; wasPause = false; pal.me = null; clear(); live = true; if (!host) R = K.run(level, id);
    K.bout({ stage: R.stage, solo: true, duo: true, puppet: !host, level, place: 'With a friend', label: n => `Wave ${n + 1}`, rest: .22, next: 'The next wave is harder', rounds: [], make: R.make, passed: n => { save.duo = Math.max(save.duo || 0, n); K.store(); }, done(win, n, score) {
      const lost = !link.on; live = false; clear(); save.duo = Math.max(save.duo || 0, n); K.store(); const best = n > old;
      UI.card({ title: lost ? 'Your friend has left' : best ? 'New record together!' : 'You fought well together', text: `Together you cleared ${n} wave${n === 1 ? '' : 's'} and got ${score.toLocaleString('en')} points.${best ? '' : ` Your record together: wave ${save.duo}.`}${lost ? '' : host ? '' : ' Your friend can start the next fight.'}`, pics: [['hero', 'You'], ...(lost ? [] : [['hero', 'Friend']])], opts: [...(lost ? [['Open a new room', () => UI.room({})]] : host ? [['Fight again', start]] : []), ['Back to port', () => { leave(); K.title(); }]] });
    } });
  }
  function leave() { if (link.on) link.send({ t: 'bye' }); live = false; pal = null; clear(); link.shut(); }
  return {
    get on() { return live; }, get pal() { return pal; }, get host() { return host; }, get level() { return level; }, get link() { return link; }, get ghosts() { return ghosts.size; }, sound(n) { if (live && !mute && LOUD.has(n)) out.s.add(n); }, tick, mate, foe, hit, fallen, start, leave, up: stand,
    async open() { host = true; UI.room({ busy: 'Opening a room...' }); try { const code = await link.host(); UI.room({ code }); } catch (e) { if (e.type !== 'stop') UI.room({ say: WHY[e.type] || WHY.network }); } },
    async join(code) { host = false; code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) return UI.room({ say: 'A code has five letters or numbers.' }); UI.room({ busy: 'Looking for your friend...' }); try { await link.join(code); } catch (e) { if (e.type !== 'stop') UI.room({ say: WHY[e.type] || WHY.network }); } },
    ended(n, score) { if (live && host) link.send({ t: 'end', n, score }); },
    tell(...e) { if (live) out.ev.push(e); },                // something that happens to an enemy (to the host) or to the friend
    hurt(m, dmg, dx, dz) { if (m.inv > 0 || m.down > 0 || !host || G.mode !== 'play' || pal?.paused) return false; m.inv = .45; out.ev.push(['hurt', r2(dmg), r2(dx), r2(dz)]); return true; },
    target(f, dt) {                                          // who an enemy goes for: mostly the nearer one, and it changes its mind now and then
      const h = G.hero, m = G.mates.find(o => o.net), ok = m && !(m.down > 0) && !pal?.paused; if (!ok) return h; if (h.state === 'dead') return m; if (!(f.aimT > G.time)) { f.aimT = G.time + 1.5 + Math.random() * 2; const near = Math.hypot(h.x - f.x, h.z - f.z) < Math.hypot(m.x - f.x, m.z - f.z); f.aim = (Math.random() < .8 ? near : !near) ? h : m; } return f.aim === m ? m : h;
    },
    inside(x, z, r, dmg) { const m = live && host && G.mates.find(o => o.net); if (m && Math.hypot(m.x - x, m.z - z) < r + .2) this.hurt(m, dmg, m.x - x, m.z - z); },
  };
}