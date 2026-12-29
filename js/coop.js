// A room for friends (up to eight). The host chooses what they play: the story together, endless waves or all captains (everybody in one fight), or a duel / a tournament.
// All players in one fight: each browser plays its own hero completely by itself; the host also plays all enemies.
// Ten to twenty times a second everybody sends: how the hero stands, which effects, sounds and flying things there were. The host adds the enemies, and passes on to each guest what the other guests do.
// crew = the friends in the same fight; pal = the other one in a duel.
// The guest sees the enemies as puppets: a blow on one is sent to the host, who counts it. Blows of enemies on the guest are sent the other way.
// In a duel there are no other enemies: each side sees the other hero as a puppet, sends its blows, and the one who is hit counts them. The host passes the messages of two guests on.
import * as THREE from './vendor/three.module.min.js';
import { makeStatic } from './models.js';
import { animate } from './anim.js';
import { makeLink, WHY, SEATS } from './link.js';
import { makeBracket } from './bracket.js';

const LIFE = 560, HIT = 85, BURST = 130, PAUSE = 30, SUDDEN = 45;      // a duel: how many points of damage a whole life is, the most that one blow and that one second can take, and how long somebody may pause
const ANSWER = 1.1, BUSY = ['dead', 'ult', 'shadow', 'slam', 'clash', 'titan', 'impact'];      // the Crown Will of a friend in a duel: so long you can answer it with your own; and when a clash can not begin
const V = 10, FX = ['ring', 'disc', 'lane', 'arc', 'star', 'bolt', 'burst', 'dust', 'num', 'slice', 'shock', 'shatter', 'crater', 'slabs', 'surge', 'maelstrom'], LOUD = new Set(['haki1', 'haki2', 'haki3', 'hakiUp', 'sense', 'boom', 'heavy', 'roar', 'ult', 'zap', 'shot', 'special', 'dash', 'hit', 'swing', 'bump', 'sw1', 'sw2', 'sw3', 'swL', 'cut', 'cutL', 'draw', 'sheath', 'stab', 'whirl', 'rend', 'fist1', 'fist2', 'fistL', 'thud', 'thudL', 'claw', 'clawL', 'rip', 'iron1', 'iron2', 'crack', 'flow', 'flowIn', 'suck', 'galaxy', 'crown']), heard = n => typeof n === 'string' && (LOUD.has(n) || n.startsWith('f_')), DOWN = 9, HELP = 3;      // seconds until you stand up by yourself; how many times faster with your friend at your side
const r2 = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), num = (v, a, b) => Math.max(a, Math.min(b, +v || 0));

export function makeCoop(K) {
  const { G, fx, UI, scene, save } = K, crew = new Map(), TAGS = new Map(); let ending = null, placed = false, slot = 0, pal = null, host = false, live = false, kinds = {}, round = null, shown = -1, last = null, acc = 0, nid = 0, gid = 0, mute = 0, wasPause = false, level = 0, revive = 0;
  const out = { x: [], s: new Set(), ev: [] }, ghosts = new Map(), GEO = K.geos, NAME = new Map(Object.entries(GEO).map(([k, g]) => [g, k])), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  const quiet = f => { mute++; try { return f(); } finally { mute--; } };
  FX.forEach((n, i) => { const f = fx[n].bind(fx); fx[n] = (...a) => { if (live && !mute && out.x.length < 90) out.x.push([i, ...a.map(v => v && typeof v === 'object' ? v : r2(v))]); return f(...a); }; });
  // ---------------------------------------------------------------- the room: who is here. The host keeps the list and sends it to everybody
  let me = 'h', list_ = [], code = '', busy = false, wait_ = null, prep = null, D = null, cup = null, showing = null;      // busy = in a fight, a scene or a talk; wait_ = what the host has started meanwhile; D = the duel I am in; cup = the tournament (host only)
  const link = makeLink({
    up(id) { link.send(host ? { t: 'ask' } : card0('hi'), id); /* whoever is later answers: a first message can be too early for the other side */ }, down(why, id) { host ? left(id, why) : gone(why); },
    got(m, id) { try { host ? desk(m, id) : take(m, m.from || 'h'); } catch (e) { console.warn('friend:', e); } },
  });
  const nameNow = () => String(save.name || '').replace(/[<>&"]/g, '').trim().slice(0, 12) || 'Captain', card0 = t => ({ t, v: V, c: save.cleared, fruit: save.fruit, suit: K.suit(), name: nameNow() });
  const person = (id, m) => ({ id, name: String(m.name || 'Captain').slice(0, 12), c: num(m.c, 0, 99) | 0, fruit: m.fruit, suit: K.suits.includes(m.suit) ? m.suit : 'hero' });
  const who = id => list_.find(p => p.id === id), nm = id => id === me ? 'You' : who(id)?.name || 'Friend', others = () => list_.filter(p => p.id !== me), pic = p => ['full_' + p.suit, p.id === me ? 'You' : p.name];
  const say = (m, to) => { if (host) to === 'h' ? take(m, 'h') : link.send(m, to); else link.send(to && to !== 'h' ? { ...m, to } : m); };
  const roomNow = () => { if (!busy && !prep) UI.room({ code: host ? code : '', list: list_, me, host }); }, PASS = ['s', 'ko', 'won', 'lost', 'walk', 'pause'];
  const tellRoom = () => { link.send({ t: 'room', list: list_ }); if (['room'].includes(document.body.dataset.screen)) roomNow(); };
  // the desk of the host: new guests come in, and messages from one guest to another are passed on
  function desk(m, id) {
    if (m.t === 'hi') { if (m.v !== V) { link.send({ t: 'hi', v: V }, id); return setTimeout(() => link.drop(id), 400); } if (who(id)) return; const p = person(id, m), same = list_.filter(o => o.name === p.name || o.name.startsWith(p.name + ' ')).length; if (same) p.name = `${p.name.slice(0, 10)} ${same + 1}`; list_.push(p); link.send({ t: 'hi', v: V, id }, id); K.play0('pick'); if (busy) UI.toast(`${p.name} came into the room`, 3); return tellRoom(); }
    if (!who(id)) return; if (m.to && m.to !== 'h') { const to = m.to, N = cup?.B.now; if (who(to) && N && [N.a, N.b].includes(to) && [N.a, N.b].includes(id) && PASS.includes(m.t)) link.send({ ...m, to: undefined, from: id }, to); return; } if (m.t === 'bye') { link.drop(id); return left(id, 'gone'); } take(m, id);
    if (live && !D && crew.has(id) && ['s', 'pause'].includes(m.t)) { const p = crew.get(id), many = crew.size > 3, o = m.t === 'pause' ? { t: 'pause', on: m.on, from: id } : { t: 's', from: id, me: m.me, x: (m.x || []).slice(0, cap()), s: m.s, g: many && (p.turn = !p.turn) ? undefined : m.g, ev: (m.ev || []).filter(e => e[0] === 'look').slice(0, cap()) }; for (const q of crew.values()) if (q.id !== id && q.in) link.send(o, q.id); }      // the others see this friend too
  }
  const cap = () => crew.size > 3 ? 24 : crew.size > 1 ? 45 : 120, rate = () => crew.size > 3 ? .1 : crew.size > 1 ? .07 : .05;      // more friends: a little less from each, so that the line of the host can carry it
  const mateOf = id => G.mates.find(m => m.net === id), friends = () => G.mates.filter(m => m.net), names = l => l.length < 2 ? l[0]?.name || 'your friend' : l.slice(0, -1).map(p => p.name).join(', ') + ' and ' + l.at(-1).name;
  // one of the group is gone; the others go on
  function lost(id, why) {
    const p = crew.get(id); if (!p) return; crew.delete(id); const m = mateOf(id); if (m) { m.ch.dispose(); G.mates = G.mates.filter(o => o !== m); } for (const f of G.foes) if (f.aim === m) f.aimT = 0; show([], id); if (!crew.size) return gone(why, p); if (live) UI.toast(`${p.name} has left. The others fight on!`, 3); if (prep && host) both();
  }
  function left(id, why) {                                    // somebody has left the room of the host
    const p = who(id); if (!p) return; list_ = list_.filter(o => o.id !== id); if (cup) { const over = cup.B.drop(id); if (over) { const w = cup.B.log.at(-1)[2]; say({ t: 'walk' }, w); after(); } else spread(); }
    if (crew.has(id)) lost(id, why); else if (busy || cup) UI.toast(`${p.name} has left`, 3); tellRoom();
  }
  const playing = () => live && G.mode === 'play' && G.bout?.B.duo;
  // the partner (or, for a guest, the whole room) is gone
  function gone(why, had = pal || crew.size) {
    const was = live; live = false; pal = null; crew.clear(); clear(); G.mates = G.mates.filter(m => !m.net || m.ch.dispose()); if (prep) prep = null; if (!host) { list_ = []; cup = null; wait_ = null; } if (!had && !was && host) return;
    if (G.bout?.B.duo && !G.bout.over) { if (host && !D) { UI.toast('Your friend has left. You fight on alone!', 4); if (G.hero.state === 'dead') G.hero.t = 0; } else { D = null; K.endBout(false); } } else if (['room', 'card'].includes(document.body.dataset.screen)) { D = null; busy = false; if (G.mode !== 'title') K.title(); host && code ? roomNow() : UI.room({ say: WHY[why] || WHY.gone }); }
  }
  function clear() { for (const g of ghosts.values()) g.o.removeFromParent(); ghosts.clear(); out.x = []; out.s.clear(); out.ev = []; }
  // ---------------------------------------------------------------- what comes in
  function take(m, id) {
    if (!host) {
      if (m.t === 'ask') return link.send(card0('hi')); if (m.t === 'hi') { if (m.v !== V) { link.shut(); return UI.room({ say: WHY.old }); } me = String(m.id || 'p1'); return; }
      if (m.t === 'room') { list_ = (m.list || []).slice(0, SEATS).map(p => person(String(p.id), p)); for (const id of [...crew.keys()]) if (!who(id)) lost(id, 'gone'); return document.body.dataset.screen === 'room' ? roomNow() : undefined; }
      if (m.t === 'full') { link.shut(); return UI.room({ say: WHY.full }); } if (m.t === 'bye') { link.shut(); return gone('gone'); }
      if (m.t === 'go' || m.t === 'match') { wait_ = m; return next(); } if (m.t === 'now') { if (prep?.ok) prep.ok(); else if (prep) prep.now = true; return; }
      if (m.t === 'cup') { showing = m; return board(); } if (m.t === 'open') { showing = null; if (!busy) roomNow(); return; }
    } else {
      if (m.t === 'ready') { if (!prep) link.send({ t: 'now' }, id); else if (crew.has(id)) { prep.there.add(id); both(); } return; }
      if (m.t === 'in') { const p = crew.get(id); if (!live || D || !p) return link.send({ t: 'end', n: 0, score: 0, win: 0 }, id); p.in = true; p.to = []; return link.send({ t: 'kinds', n: G.foes.filter(f => f.nid).map(f => [f.nid, f.from, Math.round(f.maxHp)]), r: G.bout && shown === G.bout.n ? roundNow() : undefined }, id); }      // this friend has begun to fight: from now on it gets everything
      if (m.t === 'free') return free(id); if (m.t === 'hp') { if (cup) { cup.hp[id] = [num(m.v, 0, 100) | 0, num(m.w, 0, 9) | 0]; spread(); } return; }
      if (m.t === 'result') { const N = cup?.B.now; if (N && cup.sent && m.k === cup.B.log.length && [N.a, N.b].includes(id) && cup.B.win(m.win)) after(); return; }
      if (m.t === 'chapter') { const p = who(id); if (p) { p.c = num(m.c, 0, 99) | 0; tellRoom(); } return; }
    }
    if (m.t === 'walk' && D && live) { UI.toast(`${pal?.name || 'Your friend'} has left`, 3); return over(true); } const p = D ? (id === pal?.id ? pal : null) : crew.get(id); if (!p) return; if (m.t === 'lost') { if (D && live) over(false); return; }
    if (m.t === 'pause') { p.paused = !!m.on; if (live) UI.toast(m.on ? `${p.name} has paused` : `${p.name} is back`, m.on ? 3 : 1.5); return; }
    if (m.t === 'kinds' && !host) { for (const [n, kind, hp] of m.n || []) kinds[n] = [kind, hp]; if (m.r) round = m.r; return; }
    if (m.t === 'end' && !host && live && !D) { round = null; if (!G.bout?.B.duo) { ending = m; return; } if (!G.bout.over) { G.bout.n = num(m.n, 0, 9999) | 0; G.score = num(m.score, 0, 1e12); live = false; K.endBout(!!m.win); } return; }
    if (D && live && (m.t === 'ko' || m.t === 'won')) return point(m); if (m.t !== 's' || !live || !m.me) return; p.me = m.me; if (D) D.quiet = 0;
    if (id === 'h' && m.n) for (const [id, kind, hp] of m.n) kinds[id] = [kind, hp]; if (id === 'h' && m.r) round = m.r; if (id === 'h' && m.w) last = m; if (!playing()) return;
    quiet(() => { for (const [i, ...a] of (m.x || []).slice(0, D ? 120 : cap())) if (FX[i]) fx[FX[i]](...a); }); for (const s of (m.s || []).slice(0, 12)) if (heard(s)) { K.play0(s); if (s === 'boom') G.shake = Math.max(G.shake, .25); }
    if (m.g) show(m.g, id); for (const e of m.ev || []) event(e, id);
  }
  function event([k, ...a], id) {
    if (D) { if (k === 'look') return K.look(...a); if (a[0] !== D.r || D.dead || D.done) return; if (k === 'duel') wound(num(a[1], 0, 400), num(a[2], -1, 1), num(a[3], -1, 1)); else if (k === 'hold') hold(num(a[1], 0, 9)); else crowns(k, a); return; }
    const f = G.foes.find(o => o.nid === a[0]); if (k === 'form') { if (!host && f?.puppet && f.alive && !f.form) K.transform(f); return; }
    if (k === 'hurt') K.hurtHero(num(a[0], 0, 500), num(a[1], -50, 50), num(a[2], -50, 50)); else if (k === 'press') K.pressed(num(a[0], 0, 500), +a[1], +a[2]); else if (k === 'up') stand(); else if (k === 'look') return K.look(...a);
    if (!host || !f || !f.alive) return; const p = crew.get(id), m = mateOf(id); if (!p) return; const ally = { net: id, id: p.fruit, C: { name: p.name, color: '#ffd23c' }, x: m?.x ?? f.x, z: m?.z ?? f.z };
    if (k === 'hit') { const [, dmg, dx, dz, knock, melee, color, plain, how] = a; quiet(() => { K.how(how || null); try { K.hitFoe(f, num(dmg, 0, 1e6), { dx: num(dx, -1, 1), dz: num(dz, -1, 1), knock: num(knock, 0, 40), melee: !!melee, color: String(color), plain: !!plain, ally }); } finally { K.how(null); } }); if (m && Math.random() < .3) { f.aim = m; f.aimT = G.time + 3; } }
    if (k === 'freeze') { K.freeze(f, num(a[1], 0, 12)); if (a[2]) f.held = true; } if (k === 'burn') K.burn(f, num(a[1], 0, 1e5)); if (k === 'crack' && f.coat > 0) K.crack(f);
  }
  // the flying things of the other side
  function list() {
    const most = crew.size > 3 ? 44 : 68, l = [], own = K.drake(); for (const e of [...(own ? [{ obj: own }] : []), ...G.vis, ...G.shots]) e.obj.traverseVisible(o => { const n = o.userData.n || (o.isMesh && NAME.get(o.geometry)); if (!n || l.length > most) return; o.updateWorldMatrix(true, false); o.matrixWorld.decompose(P, Q, S); if (S.x < .02 && S.z < .02) return; l.push([o.userData.gid ||= ++gid, n, ...[P.x, P.y, P.z, Q.x, Q.y, Q.z, Q.w, S.x, S.y, S.z].map(r2), ...(o.isMesh ? ['#' + o.material.color.getHexString(), r2(o.material.opacity)] : [])]); }); return l;
  }
  function show(l, from) {                                   // from = whose things these are
    const now = new Set(); for (const [no, n, x, y, z, qx, qy, qz, qw, sx, sy, sz, c, a] of l.slice(0, 80)) { const id = from + '|' + no; now.add(id); let g = ghosts.get(id); if (!g) { let o; if (GEO[n]) o = new THREE.Mesh(GEO[n], new THREE.MeshBasicMaterial({ color: c, transparent: a < 1, opacity: a, side: THREE.DoubleSide })); else try { o = K.special(n) || makeStatic(n, { shadow: false }); } catch { continue; } g = { o, from, p: new THREE.Vector3(x, y, z), q: new THREE.Quaternion(), s: new THREE.Vector3() }; o.position.copy(g.p); o.scale.set(sx, sy, sz); o.quaternion.set(qx, qy, qz, qw); scene.add(o); ghosts.set(id, g); } g.p.set(x, y, z); g.q.set(qx, qy, qz, qw); g.s.set(sx, sy, sz); }
    for (const [id, g] of ghosts) if (g.from === from && !now.has(id)) { g.o.removeFromParent(); ghosts.delete(id); }
  }
  // ---------------------------------------------------------------- what goes out
  const pose = ch => typeof ch.pose === 'string' ? ch.pose : 0, turn = b => [b.rotation.x, b.rotation.y, b.rotation.z, b.position.y, b.position.z].map(r2);
  function self() { const h = G.hero, ch = h.ch, c = ch.mat.emissive; return [r2(h.x), r2(h.y), r2(h.z), r2(h.yaw), pose(ch), r2(ch.run), ch.rate | 0, ...turn(ch.body), r2(h.big), h.hide > 0 || h.wyrm ? 0 : 1, Math.max(0, Math.round(h.hp)), h.maxHp, h.state === 'dead' ? 1 : 0, c.getHex(), ch.coat[0].visible ? 1 : 0, ch.bones.weapon.scale.x > .5 ? 1 : 0, r2(h.vx), r2(h.vz), K.steelNo()]; }
  const roundNow = () => { const S = G.bout, R = S.B.rounds[S.n]; return R && [S.n, R.title, R.sub, R.boss ? 1 : 0]; };
  function sendState() {
    const m = { t: 's', me: self(), x: out.x, s: [...out.s], g: list(), ev: out.ev }; out.x = []; out.s.clear(); out.ev = [];
    if (host && G.bout) { const S = G.bout; m.f = G.foes.map(f => { const ch = f.ch; if (!f.nid) { f.nid = ++nid; (m.n ||= []).push([f.nid, f.from, Math.round(f.maxHp)]); } return [f.nid, r2(f.x), r2(f.y), r2(f.z), r2(f.yaw), pose(ch), r2(ch.run), ch.rate | 0, ...turn(ch.body), Math.round(f.hp), f.coatMax ? r2(Math.max(0, f.coat) / f.coatMax) : 0, f.state, f.frozen > 0 ? f.held ? 2 : 1 : 0, f.rage ? 1 : 0, r2(ch.root.scale.y)]; }); m.w = [G.wave, G.queue.length, G.score, S.wait ? 1 : 0]; if (shown !== S.n && !S.wait) { shown = S.n; m.r = roundNow(); } }
    if (D) return say(m, pal?.id); if (!host) return link.send(m); for (const p of crew.values()) if (p.in) { link.send(p.to.length ? { ...m, ev: [...m.ev, ...p.to] } : m, p.id); p.to = []; }
  }
  const everybody = m => { if (D) say(m, pal?.id); else if (host) for (const p of crew.keys()) link.send(m, p); else link.send(m); };
  function tick(raw) {
    if (host && cup) clock(raw); if (!live) return; const S = G.bout; if (!S?.B.duo) return; const paused = G.mode === 'pause'; if (paused !== wasPause) { wasPause = paused; everybody({ t: 'pause', on: paused }); }
    if (ending) { const m = ending; ending = null; return take(m, 'h'); }
    if (D) { fight(raw, paused); if (!live) return; }
    for (const g of ghosts.values()) { const k = 1 - Math.exp(-raw * 24); g.o.position.lerp(g.p, k); g.o.quaternion.slerp(g.q, k); g.o.scale.lerp(g.s, k); }
    if (G.mode !== 'play' || S.over) return; if (D) rival(); else { if (!placed) { placed = true; G.hero.x += slot; } for (const p of crew.values()) if (p.me && !mateOf(p.id)) puppet(p); if (!host) follow(); }
    const R = D ? .05 : rate(); if ((acc += raw) >= R) { acc = Math.min(R, acc - R); sendState(); }
  }
  // ---------------------------------------------------------------- the friend as we see them
  // the name over the head, so that you know who is who
  function tag(p) {
    const key = p.name + p.fruit; if (!TAGS.has(key)) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 56; g.font = '700 34px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#1a1430'; g.strokeText(p.name, 128, 28, 244); g.fillStyle = '#ffffff'; g.fillText(p.name, 128, 28, 244); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TAGS.set(key, new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })); }
    const s = new THREE.Sprite(TAGS.get(key)); s.scale.set(4.2, .92, 1); s.position.y = 2.9; s.renderOrder = 20; return s;
  }
  function puppet(p) { let ch; try { ch = K.body(p.suit); } catch { ch = K.body('hero'); } ch.root.add(tag(p)); ch.armed = false; G.mates.push({ net: p.id, id: 'hero', C: { ...K.guest, name: p.name }, ch, x: p.me[0], z: p.me[2], y: 0, vx: 0, vz: 0, yaw: Math.PI, r: .45, state: 'move', t: 0, wait: 0, cd: 0, n: 0, inv: 1, ult: 0, down: 0, beast: 0, flash: 0, hp: 100, maxHp: 100 }); }
  function pull(o, a, k) { o.x += (a[0] - o.x) * k; o.y += (a[1] - o.y) * k; o.z += (a[2] - o.z) * k; o.yaw += wrap(a[3] - o.yaw) * k; }
  function limbs(ch, a, dt, k) { ch.pose = a[0] || null; ch.run = a[1]; ch.rate = a[2]; const b = ch.body; b.rotation.x += wrap(a[3] - b.rotation.x) * k; b.rotation.y += wrap(a[4] - b.rotation.y) * k; b.rotation.z += wrap(a[5] - b.rotation.z) * k; b.position.y += (a[6] - b.position.y) * k; b.position.z += (a[7] - b.position.z) * k; animate(ch, dt); }
  function mate(m, dt) {
    const a = crew.get(m.net)?.me, ch = m.ch; m.inv -= dt; m.cd = 0; if (a) { if (Math.hypot(a[0] - m.x, a[2] - m.z) > 7) { m.x = a[0]; m.z = a[2]; } pull(m, a, 1 - Math.exp(-dt * 18)); limbs(ch, a.slice(4, 12), dt, 1 - Math.exp(-dt * 22)); ch.root.scale.setScalar(num(a[12], .3, 4)); ch.root.visible = !!a[13]; m.hp = num(a[14], 0, 1e6); m.maxHp = num(a[15], 1, 1e6); m.down = a[16] ? 1 : 0; ch.mat.emissive.setHex(a[17] >>> 0); for (const c of ch.coat) c.visible = !!a[18]; ch.armed = !!a[19]; K.steel(ch, a[22]); ch.bones.weapon.scale.setScalar(a[19] ? 1 : .001); m.vx = num(a[20], -40, 40); m.vz = num(a[21], -40, 40); }
    ch.root.position.set(m.x, m.y, m.z); ch.root.rotation.y = m.yaw;
  }
  // ---------------------------------------------------------------- the enemies as the guest sees them
  function follow() {
    G.spawnT = 9; G.queue = []; if (round && round[0] !== shown) { shown = round[0]; G.bout.n = shown; G.bout.wait = false; stand(); UI.banner(round[1], round[2]); K.play0(round[3] ? 'roar' : 'wave'); K.music(round[3] ? 'boss' : 'fight'); }
    if (!last) return; const { f: L, w } = last, now = new Set(); G.wave = w[0]; G.score = num(w[2], 0, 1e12); G.left = num(w[1], 0, 999); if (w[3] && !G.bout.wait) { G.bout.wait = true; K.play0('win'); UI.banner('WELL FOUGHT!', G.bout.B.next); K.heal(G.hero.maxHp * G.bout.B.rest); stand(); }
    for (const a of (L || []).slice(0, 40)) { now.add(a[0]); let f = G.foes.find(o => o.nid === a[0]); if (!f) { const k = kinds[a[0]]; if (!k || a[15] === 'dead') continue; K.spawn(k[0]); f = G.foes.at(-1); Object.assign(f, { nid: a[0], puppet: true, maxHp: num(k[1], 1, 1e9), x: a[1], y: a[2], z: a[3] }); } f.S = a; }
    for (const f of G.foes) if (f.puppet && !now.has(f.nid)) { if (f.alive) fall(f); f.gone = true; } last = null;
  }
  function fall(f) { f.alive = false; f.state = 'dead'; f.frozen = 0; K.fallen(f); }
  function foe(f, dt, raw) {
    if (D) return other(f, dt, raw); const a = f.S, ch = f.ch; if (!a) return; const k = 1 - Math.exp(-dt * 18); f.flash -= raw; f.vx = f.vz = 0; pull(f, a.slice(1, 5), Math.hypot(a[1] - f.x, a[3] - f.z) > 6 ? 1 : k); limbs(ch, a.slice(5, 13), dt, 1 - Math.exp(-dt * 22)); const hp = f.hp, coat = f.coat; f.hp = a[13]; f.coatMax = 1; f.coat = a[14]; f.frozen = a[16] ? .2 : 0; f.held = a[16] > 1; f.rage = !!a[17];
    if (a[15] === 'dead') { if (f.alive) fall(f); } else f.state = a[15]; ch.root.scale.setScalar(num(a[18], .01, 5)); ch.mat.color.setRGB(...(a[14] > 0 ? [.24, .2, .32] : [1, 1, 1])); if (f.flash > 0) ch.mat.emissive.setScalar(.9); else if (f.held) ch.mat.emissive.setRGB(.3, .04, .16); else if (f.frozen) ch.mat.emissive.setRGB(.05, .35, .6); else ch.mat.emissive.setRGB(f.rage ? .2 : 0, 0, 0);
    ch.root.position.set(f.x, f.y, f.z); ch.root.rotation.y = f.yaw; if (f === G.boss && (hp !== f.hp || coat !== f.coat)) K.bossBar();
  }
  // a blow of the guest: seen at once here, counted by the host
  function hit(f, dmg, { dx = 0, dz = 0, knock = 5, melee = false, color = '#ffffff', plain = false }, crit) {
    if (!f.alive || f.state === 'jump') return false; if (D) return strike(f, dmg * (crit ? 1.4 : 1), { dx, dz, melee, color, plain }, crit); const d = Math.max(1, Math.round(dmg * (crit ? 2 : 1))), top = 1.25 * f.K.scale, c = color === '#ffffff' ? '#ffd23c' : color; f.flash = .1; out.ev.push(['hit', f.nid, d, r2(dx), r2(dz), r2(knock), melee ? 1 : 0, color, plain ? 1 : 0, K.over()]);
    quiet(() => { fx.num(f.x, top + .9, f.z, d, crit ? 'crit' : plain ? 'burn' : ''); if (!plain) { fx.star(f.x - dx * .3, top, f.z - dz * .3, crit ? 1.7 : 1.05, c); fx.burst(f.x, top, f.z, c, 6, 8); } });
    if (!plain) { G.combo++; G.comboT = 2.2; G.best = Math.max(G.best || 0, G.combo); const h = G.hero; if (h.state !== 'ult') h.ult = Math.min(100, h.ult + (melee ? 1.4 : .5) * (1 + .015 * save.cleared)); } return true;
  }
  // ---------------------------------------------------------------- down and up again
  function stand() { const h = G.hero; if (h.state !== 'dead') return; h.state = 'free'; h.t = 0; h.y = 0; h.hp = Math.round(h.maxHp * .5); h.inv = 2; h.ch.pose = null; h.ch.body.rotation.x = 0; revive = 0; K.play0('ult'); fx.ring(h.x, .15, h.z, 5, '#ffd23c', .5); fx.num(h.x, 2.4, h.z, 'BACK ON YOUR FEET!', 'heal'); K.music(G.boss ? 'boss' : 'fight'); }
  function fallen(h, dt) {                                  // you lie on the ground, but your friend still fights
    if (D && live) return true; if (!live || !crew.size) return false; const l = friends(), up = l.filter(m => !(m.down > 0)); if (!up.length && l.length >= crew.size) { if (host && !G.bout.over) { K.endBout(false); } return true; }      // only when all of you are down it is over
    if (!revive) UI.toast('You are down! You stand up again in a moment, and sooner if a friend comes to you', 4); const near = up.some(m => Math.hypot(m.x - h.x, m.z - h.z) < 2.6); revive += dt * (near ? HELP : 1); if (near && Math.random() < dt * 20) fx.puff(h.x, .4, h.z, 0, 2, 0, '#ffd23c', .25, .5); if (revive > DOWN) stand(); return true;
  }
  // ---------------------------------------------------------------- what the host can start
  const life = () => LIFE - 11 * Math.min(level, 22);         // who is far in the story blocks and dodges a lot, so a life is shorter there; the same number on both sides
  const reset = p => { kinds = {}; round = last = ending = null; shown = -1; nid = 0; acc = 0; revive = 0; wasPause = placed = false; crew.clear(); pal = p ? { ...p, me: null, paused: false } : null; clear(); D = null; };
  const group = () => host && !busy && !prep && !cup && list_.length > 1 && others(), lowest = l => Math.min(save.cleared, ...l.map(p => p.c));      // the one who is the least far decides how hard it is
  function next() { if (!wait_ || busy || prep) return; const m = wait_; wait_ = null; m.t === 'go' ? go(m) : duel(m); }      // a guest who is still in a scene or a talk starts when that is over
  const back = () => { busy = false; if (G.mode !== 'title') K.title(); if (!link.on && !link.open) return UI.room({ say: WHY.gone }); if (wait_) return next(); showing && !host ? board() : roomNow(); };
  const done = o => { busy = false; if (wait_) return next(); const here = link.on || link.open; UI.card({ ...o, opts: [...(o.opts || []), [here ? 'Back to the room' : 'Open a new room', () => here ? back() : UI.room({})], ['Back to port', () => { leave(); K.title(); }]] }); };
  function start(mode = 'endless', x = {}) {
    const l = group(); if (!l) return roomNow(); const c = lowest(l), m = { t: 'go', mode, c, who: list_.map(p => p.id), ...x }; let R = null; if (mode === 'endless') { R = K.run(c); m.id = R.id; } for (const p of l) link.send(m, p.id); go(m, R);
  }
  // the story together: the host chooses the island, up to the next one of whoever is behind
  function journey(i) {
    const l = group(); if (!l) return roomNow(); const top = Math.min(lowest(l), K.STAGES.length - 1); i = Math.max(0, Math.min(top, i ?? top)); const s = K.STAGES[i], new_ = [...l.filter(p => p.c === i), ...(save.cleared === i ? [{ name: 'you' }] : [])], far = l.filter(p => p.c !== save.cleared), chap = c => Math.min(c + 1, K.STAGES.length);
    UI.card({ title: `Chapter ${i + 1}: ${s.title}`, text: `${s.name}. ${new_.length ? `This is the next chapter for ${names(new_)}: it counts for the voyage.` : 'All of you know this island already. You get coins, but no new chapter.'} ${far.length ? `You are at chapter ${chap(save.cleared)}, ${far.map(p => `${p.name} at ${chap(p.c)}`).join(', ')}. ` : ''}You fight side by side, and whoever is down can be helped up.`, pics: [pic(who(me)), ...l.map(pic), ...(K.known(i) ? [[s.boss, s.bossName]] : [])], opts: [['Set sail together', () => start('journey', { i })], ['Island before', () => journey(i - 1), i > 0], ['Next island', () => journey(i + 1), i < top], ['Back', back]] });
  }
  function go(m, R) {
    const ids = (m.who || []).map(String), l = others().filter(p => ids.includes(p.id)); if (!l.length || !['endless', 'journey', 'rush'].includes(m.mode)) return; reset(null); for (const p of l) crew.set(p.id, { ...p, me: null, paused: false, in: false, to: [] }); slot = (Math.max(0, ids.indexOf(me)) - (ids.length - 1) / 2) * 1.5; showing = null; busy = true; if (m.mode !== 'journey') return begin(m, R);
    m.i = num(m.i, 0, K.STAGES.length - 1) | 0; const P = prep = { m, there: new Set() }; K.chapterStart(m.i, () => { if (prep !== P) return back(); P.here = true; if (host) return both(); link.send({ t: 'ready' }); P.ok = () => { prep = null; begin(m); }; P.now ? P.ok() : UI.card({ title: 'Almost there', text: 'Waiting for the others...', pics: l.map(pic), opts: [['Leave', () => { leave(); K.title(); }]] }); });
  }
  // the fight begins when everybody is through the scene, or when the host does not want to wait: whoever is late comes in later
  function both(now) { if (!prep?.here) return; const late = [...crew.values()].filter(p => !prep.there.has(p.id)); if (now || !late.length) { const m = prep.m, l = [...prep.there]; prep = null; for (const id of l) link.send({ t: 'now' }, id); return begin(m); } UI.card({ title: 'Almost there', text: `Waiting for ${names(late)}...`, pics: late.map(pic), opts: [['Start now', () => both(true)], ['Leave', () => { leave(); K.title(); }]] }); }
  function begin({ mode, c, id, i }, R) {
    live = true; if (!host) link.send({ t: 'in' }); if (mode === 'journey') { level = i; R = K.journey(i); } else { level = num(c, 0, 99) | 0; if (mode === 'rush') R = K.rush(level); else if (!host) R = K.run(level, id); } const long = R.rounds?.length, key = mode === 'rush' ? 'rush' : 'duo', old = save[key] || 0;
    const keep = n => { if (mode !== 'journey') { save[key] = Math.max(save[key] || 0, n); K.store(); } }, pics = () => [pic(who(me) || { id: me, suit: K.suit() }), ...[...crew.values()].map(pic)];
    K.bout({ stage: R.stage, solo: true, duo: true, gone: () => !live, puppet: !host, level, half: R.half, place: mode === 'journey' ? R.stage.name : mode === 'rush' ? 'Captain Rush' : 'With friends', label: n => mode === 'journey' ? `Wave ${n + 1} of ${long}` : mode === 'rush' ? `Captain ${n + 1} of ${long}` : `Wave ${n + 1}`, rest: mode === 'rush' ? .4 : .22, next: mode === 'rush' ? 'The next captain is waiting' : mode === 'journey' ? 'More of them are coming' : 'The next wave is harder', rounds: R.rounds || [], make: R.make, passed: keep, wonTitle: mode === 'rush' ? 'ALL CAPTAINS BEATEN!' : 'CAPTAIN DEFEATED!', done(win, n, score) {
      const lost = !crew.size, p = pics(), friend = who('h')?.name || 'Your friend'; live = false; clear();
      if (mode === 'journey') { if (!win) return done({ title: lost ? 'Your friend has left' : 'The island stands', text: `You reached wave ${n + 1} of ${long} on ${R.stage.name}. Try it once more!`, pics: p, opts: host && !lost ? [['Try again', () => start('journey', { i })]] : [] }); return K.chapterEnd(i, (first, text) => { const q = list_.length > 1; if (first) { const s = who(me); if (s) s.c = save.cleared; host ? tellRoom() : link.send({ t: 'chapter', c: save.cleared }); } done({ title: first ? `Chapter ${i + 1} complete!` : 'Island cleared!', text: text + (host || lost ? '' : ` ${friend} chooses the next island.`), pics: p, opts: host && q && i + 1 < K.STAGES.length ? [['The next island', () => journey(i + 1)]] : [] }); }); }
      if (win) n = long; keep(n); const best = n > old, coins = mode === 'rush' ? n * 25 : 0; if (coins) { save.coins += coins; K.store(); } const what = mode === 'rush' ? `Together you beat ${n} of ${long} captains.${coins ? ` (+${coins} coins)` : ''}` : `Together you cleared ${n} wave${n === 1 ? '' : 's'} and got ${score.toLocaleString('en')} points.`;
      done({ title: lost ? 'Your friend has left' : win ? 'All of them!' : best ? 'New record together!' : 'You fought well together', text: what + (best || win ? '' : ` Your record together: ${mode === 'rush' ? 'captain' : 'wave'} ${save[key]}.`) + (host || lost ? '' : ` ${friend} can start the next fight.`), pics: p, opts: host && !lost ? [['Once more', () => start(mode)]] : [] });
    } });
  }
  // ---------------------------------------------------------------- the duel and the tournament. The host leads it, also when two others fight
  function tournament() {
    if (!host || busy || prep || cup || list_.length < 2) return; cup = { B: makeBracket(list_.map(p => p.id)), names: Object.fromEntries(list_.map(p => [p.id, p])), n: list_.length, hp: {}, free: new Set(list_.map(p => p.id)), t: 0, wait: .1, sent: false };
  }
  const free = id => { if (cup) cup.free.add(id); };
  function after() { cup.t = 0; cup.sent = false; cup.wait = cup.n > 2 ? 4 : .6; cup.hp = {}; if (cup.n > 2) spread(); }
  function clock(raw) {                                       // the next fight begins when both are free again
    if (cup.sent || (cup.wait -= raw) > 0) return; const N = cup.B.next(); if (!N) return ended_(); const two = [N.a, N.b]; if (!two.every(id => cup.free.has(id)) && (cup.t += raw) < 14) return;
    cup.sent = true; const m = { t: 'match', a: N.a, b: N.b, n: cup.n, final: N.final ? 1 : 0, need: N.final || cup.n < 4 ? 2 : 1, k: cup.B.log.length }; if (cup.n > 2) spread(); for (const id of two) { cup.free.delete(id); if (id === 'h') { wait_ = m; next(); } else link.send(m, id); }
  }
  function ended_() { const w = cup.B.champion, P = cup.names[w], m = { t: 'cup', end: 1, champ: w, name: P?.name, n: cup.n, log: words(true) }; cup = null; if (!w) { link.send({ t: 'open' }); return roomNow(); } link.send(m); take_(m); }
  const words = all => cup.B.log.slice(all ? 0 : -4).map(([a, b, w, f]) => { const [x, y] = [w, w === a ? b : a].map(k => cup.names[k]?.name || 'Friend'); return `${f ? 'Final: ' : ''}${x} beat ${y}`; });
  function spread() {                                         // everybody who does not fight sees how it stands
    if (!cup) return; const N = cup.B.now, m = { t: 'cup', n: cup.n, log: words(), a: N?.a, b: N?.b, final: N?.final ? 1 : 0, hp: N ? [cup.hp[N.a] || [100, 0], cup.hp[N.b] || [100, 0]] : null }; for (const p of others()) if (!N || ![N.a, N.b].includes(p.id)) link.send(m, p.id); take_(m);
  }
  const take_ = m => { showing = m; board(); };
  function board() {
    const m = showing; if (!m || busy || prep) return; const L = (m.log || []).slice(0, 8).join('. '), P = id => who(id) || { id, name: 'Friend', suit: 'hero' };
    if (m.end) { showing = null; const won = m.champ === me, big = m.n > 2; if (won) { K.play0('win'); if (big) { save.coins += 60 * m.n; save.crowns = (save.crowns || 0) + 1; K.store(); } } return done({ title: won ? big ? 'Champion of the friends!' : 'You win the duel!' : `${m.name || 'Your friend'} wins!`, text: `${L}.${won && big ? ` (+${60 * m.n} coins)` : ''}${won ? '' : ' Ask for another round!'}`, pics: [pic(P(m.champ))], opts: host ? [['Fight again', () => { roomNow(); tournament(); }]] : [] }); }
    if (m.a && [m.a, m.b].includes(me)) return; const key = 'cup' + [m.a, m.b], text = m.a ? `${nm(m.a)} ${m.hp?.[0]?.[0] ?? 100}% against ${nm(m.b)} ${m.hp?.[1]?.[0] ?? 100}%. Rounds ${m.hp?.[0]?.[1] || 0} : ${m.hp?.[1]?.[1] || 0}. ${L}` : `${L || 'The fighters are getting ready'}. The next fight starts in a moment...`; if (UI.cardKey === key && document.body.dataset.screen === 'card') return UI.cardText(text);
    UI.card({ key, title: m.final ? 'THE FINAL' : 'Tournament', text, pics: m.a ? [pic(P(m.a)), pic(P(m.b))] : list_.map(pic), opts: [['Leave', () => { leave(); K.title(); }]] });
  }
  function duel(m) {                                          // my fight begins
    const o = who(m.a === me ? m.b : m.a); if (!o) return; reset(o); showing = null; busy = live = true; level = Math.min(save.cleared, o.c); D = { r: 1, won: 0, lost: 0, need: num(m.need, 1, 3) | 0, side: m.a === me ? -1 : 1, wait: 0, quiet: 0, pause: 0, time: 0, guard: 0, sum: 0, sumT: 0, holdT: 0, burnT: 0, hpT: 0, final: !!m.final, k: m.k }; const mine = D;
    mine.fin = () => { D = null; live = busy = false; clear(); if (host) free('h'); else link.send({ t: 'free' }); if (!link.on && !link.open) return UI.room({ say: WHY.gone }); if (wait_) return next(); if (showing && ![showing.a, showing.b].includes(me)) return board(); UI.card({ title: mine.won > mine.lost || mine.walk ? 'You win this fight!' : `${o.name} wins this fight`, text: m.n > 2 ? 'The next fight starts in a moment...' : 'One moment...', pics: [pic(o)], opts: [['Leave', () => { leave(); K.title(); }]] }); };
    K.bout({ stage: K.arena(level), solo: true, duo: true, duel: true, gone: () => D !== mine, puppet: true, level, place: m.final && m.n > 2 ? 'The final' : m.n > 2 ? 'Tournament' : 'Duel', label: () => `You ${mine.won} : ${mine.lost} ${o.name}`, rounds: [], done: mine.fin });
  }
  function rival() {                                          // the other hero stands in front of me as the "captain" of this fight
    if (D.f && G.foes.includes(D.f)) return; const h = G.hero; K.spawn({ model: pal.suit, name: pal.name, sub: '', color: K.color(pal.fruit), moves: [], hp: 1, scale: 1, r: .45, coins: 0, speed: 7 }); const f = D.f = G.foes.at(-1); f.ch.dispose(); f.ch = K.body(pal.suit); f.ch.armed = false; Object.assign(f, { puppet: true, state: 'move', y: 0, x: -5 * D.side, z: 1, w: {}, coat: 0, coatMax: 0, hp: 100, maxHp: 100, title: pal.name }); G.boss = f; K.bossBar(); place(); UI.banner(D.final ? 'THE FINAL' : 'DUEL', `First to ${D.need} win${D.need > 1 ? 's' : ''}. Every blow counts the same, whoever is further in the story`); K.play0('roar'); K.music('boss');
  }
  function place() { const h = G.hero; K.rested(h); h.x = 5 * D.side; h.z = 1; h.yaw = -D.side * Math.PI / 2; h.ult = 30; h.inv = 1.8; h.ch.body.rotation.x = 0; D.dead = D.done = false; D.guard = D.sum = D.time = D.sent = 0; D.inc = null; K.clash().stop(); D.heal = .08; }
  function fight(raw, paused) {
    if (G.bout.over) return; if (paused) { if ((D.pause += raw) > PAUSE) { K.unpause(); report(pal?.id); say({ t: 'walk' }, pal?.id); over(false); } return; } if ((D.quiet += raw) > PAUSE + 8) return over(true);
    D.heal = Math.min(.08, D.heal + raw * .006); for (const k of ['guard', 'holdT', 'burnT']) D[k] -= raw; if (D.sent > 0) D.sent -= raw; if (D.inc && (D.inc.t -= raw) <= 0) { const { u } = D.inc, h = G.hero, f = D.f, was = h.hp, d = Math.hypot(h.x - f.x, h.z - f.z) || 1; D.inc = null; if (!D.done && !D.dead) wound(u, (h.x - f.x) / d, (h.z - f.z) / d); out.ev.push(['crowned', D.r, Math.max(0, Math.round(was - h.hp))]); } if ((D.sumT -= raw) < 0) { D.sumT = 1; D.sum = 0; } const h = G.hero; if (!D.done && D.time < SUDDEN && (D.time += raw) >= SUDDEN) { UI.banner('SUDDEN DEATH', 'From now on every blow hurts more'); K.play0('roar'); } else D.time += D.time < SUDDEN ? 0 : raw; if (G.mode === 'play' && h.hp <= 0 && !D.dead && !D.done) { D.dead = true; say({ t: 'ko', r: D.r }, pal.id); }
    if ((D.hpT -= raw) < 0) { D.hpT = 1; const v = Math.round(100 * Math.max(0, h.hp) / h.maxHp); if (host) { if (cup) { cup.hp.h = [v, D.won]; if (cup.n > 2) spread(); } } else link.send({ t: 'hp', v, w: D.won }); }
    if (D.wait > 0 && (D.wait -= raw) <= 0) { if (D.won >= D.need || D.lost >= D.need) { if (D.won >= D.need) report(me); return over(D.won >= D.need); } D.r++; G.bout.n = D.r; place(); if (D.f) { D.f.alive = true; D.f.hp = D.f.maxHp; } UI.banner(`ROUND ${D.r}`, 'Fight!'); K.play0('roar'); K.music('boss'); }
  }
  function point(m) {                                         // ko = the other one is down; won = my friend got the point for it
    if (num(m.r, 0, 99) !== D.r || D.done) return; if (m.t === 'won') { D.done = true; D.lost++; D.wait = 3; return UI.banner(`${pal.name.toUpperCase()} GETS THE POINT`, D.lost < D.need ? 'Get up! Next round' : ''); }
    D.done = true; D.wait = 3; if (D.dead) return UI.banner('BOTH DOWN!', 'Nobody gets a point. Once more!'); D.won++; G.bout.n = D.r; G.hero.inv = 99; G.slow = 1; if (D.f) D.f.alive = false; say({ t: 'won', r: D.r }, pal.id); K.play0('win'); K.play0('boom'); UI.banner('K.O.!', D.won < D.need ? 'One point for you' : 'You win!');
  }
  const report = id => { if (!id) return; if (host) { if (cup?.B.now && cup.sent && D?.k === cup.B.log.length && cup.B.win(id)) after(); } else link.send({ t: 'result', win: id, k: D?.k }); };
  function over(win) { if (!D) return; const d = D; if (win && d.won < d.need) { d.walk = true; report(me); say({ t: 'lost' }, pal?.id); } live = false; if (G.bout?.B.duel && !G.bout.over) K.endBout(win); else d.fin(); }
  function other(f, dt, raw) {
    const a = pal?.me, ch = f.ch; if (!a) return animate(ch, dt); f.flash -= raw; if (Math.hypot(a[0] - f.x, a[2] - f.z) > 7) { f.x = a[0]; f.z = a[2]; } pull(f, a, 1 - Math.exp(-dt * 20)); limbs(ch, a.slice(4, 12), dt, 1 - Math.exp(-dt * 22)); const hp = f.hp; f.hp = num(a[14], 0, 1e6); f.maxHp = num(a[15], 1, 1e6); if (!D.done) f.alive = !a[16]; f.state = 'move';
    ch.root.scale.setScalar(num(a[12], .3, 4)); ch.root.visible = !!a[13]; f.flash > 0 ? ch.mat.emissive.setScalar(.8) : ch.mat.emissive.setHex(a[17] >>> 0); for (const c of ch.coat) c.visible = !!a[18]; ch.armed = !!a[19]; K.steel(ch, a[22]); ch.bones.weapon.scale.setScalar(a[19] ? 1 : .001); ch.root.position.set(f.x, f.y, f.z); ch.root.rotation.y = f.yaw; if (hp !== f.hp) K.bossBar();
  }
  // my blow on the other one: counted in points, so that a high level does not help; they see it at once here
  function strike(f, dmg, { dx = 0, dz = 0, melee = false, color = '#ffffff', plain = false }, crit) {
    if (D.done || D.dead) return false; const u = Math.min(HIT, dmg / K.base()), top = 1.25, c = color === '#ffffff' ? '#ffd23c' : color; f.flash = .1; out.ev.push(['duel', D.r, r2(u), r2(dx), r2(dz)]);
    quiet(() => { fx.num(f.x, top + .9, f.z, Math.max(1, Math.round(u * f.maxHp / life())), crit ? 'crit' : plain ? 'burn' : ''); if (!plain) { fx.star(f.x - dx * .3, top, f.z - dz * .3, crit ? 1.7 : 1.05, c); fx.burst(f.x, top, f.z, c, 6, 8); } });
    if (!plain) { G.combo++; G.comboT = 2.2; G.best = Math.max(G.best || 0, G.combo); const h = G.hero; if (h.state !== 'ult') h.ult = Math.min(100, h.ult + (melee ? 2.4 : 1)); } return true;
  }
  function wound(u, dx, dz, sure) {                                 // a blow on me. After one that shakes me I stand firm for a moment, so nobody can be held forever
    const h = G.hero, more = 1 + Math.max(0, D.time - SUDDEN) / 10; u = Math.min(u * more, HIT * more, BURST * more - D.sum); if (u <= 0 || h.inv > 0 || h.hp <= 0) return; const hard = u > 24 && D.guard <= 0; if (K.hurtHero(u * (D.guard > 0 ? .8 : 1) * h.maxHp / life(), dx, dz, sure ? 'sure' : hard ? 'hard' : 'soft') && !h.revived) { D.sum += u; h.inv = .05; h.ult = Math.min(100, h.ult + u * .12); if (hard) D.guard = 1; }
  }
  // Crown Will against Crown Will. 'crown' = theirs is coming (I count the blow myself when I do not answer in time), 'clash' = they answer mine, 'crowned' = mine has come down on them, 'unclash' = they can not right now.
  // Both at the same moment: each gets 'crown' while its own is still on the way, so on both sides the clash begins
  function crowns(k, [, x, u]) {
    const h = G.hero, f = D.f; if (!f) return; if (k === 'unclash') { D.sent = 0; return K.clash().stop(); }
    if (k === 'crowned') { D.sent = 0; if (x > 0) { f.flash = .1; quiet(() => { fx.num(f.x, 2.2, f.z, Math.round(num(x, 0, 1e4)), 'crit'); fx.star(f.x, 1.3, f.z, 1.7, '#ff3b5e'); }); } return; }
    if (k === 'clash' || (k === 'crown' && D.sent > 0)) { if (D.done || D.dead || h.hp <= 0 || BUSY.includes(h.state)) { D.sent = 0; out.ev.push(['unclash', D.r]); return; } return meet(num(x, 0, 40)); }
    if (k !== 'crown') return; D.inc = { t: ANSWER, x: num(x, 0, 40), u: num(u, 0, HIT) }; if (K.can().crown && h.will <= 0) UI.banner('THEIR CROWN WILL!', 'Answer with your own Crown Will now!');
  }
  function meet(power) { const h = G.hero; D.sent = 0; D.inc = null; h.act = null; h.will = K.willCd() * .6; D.guard = 0; UI.unbanner(); quiet(() => K.clash().start(D.f, true, power, u => { D.guard = D.sum = 0; wound(u, h.x - D.f.x, h.z - D.f.z, true); })); }
  function hold(t) { const h = G.hero; if (D.holdT > 0 || h.inv > 0 || h.hp <= 0 || ['ult', 'impact', 'titan'].includes(h.state)) return; D.holdT = 6; h.state = 'hurt'; h.t = -Math.min(.7, t * .3); h.ch.pose = 'hurt'; D.guard = 1.4; fx.num(h.x, 2.3, h.z, 'HELD!', 'skill'); }
  function leave() { if (link.on) link.send({ t: 'bye' }); live = busy = false; crew.clear(); pal = prep = ending = D = cup = wait_ = showing = null; list_ = []; code = ''; clear(); link.shut(); }
  return {
    get on() { return live; }, get pal() { return pal; }, get host() { return host; }, get level() { return level; }, get duel() { return D; }, get cup() { return cup; }, healing(n, max) { if (!D || !live) return n; if (D.time > SUDDEN || D.done) return 0; n = Math.min(n, D.heal * max); D.heal -= n / max; return n; /* in a duel only a little healing, and none in the sudden death */ },
    quiet, answer() { if (!D?.inc || !live || D.done || D.dead || !D.f) return false; const x = D.inc.x; out.ev.push(['clash', D.r, r2(K.clash().mine(G.hero))]); meet(x); return true; },      // my Crown Will while theirs is coming: the two meet
    crown(f) { if (D.done || D.dead) return; D.sent = 4; out.ev.push(['crown', D.r, r2(K.clash().mine(G.hero)), r2(Math.min(HIT, (f.hp + 1) / K.base()))]); },
    get list() { return list_; }, get busy() { return busy; }, journey, tournament,
    has(f, k, t) { if (D && live && !D.done) { if (k === 'freeze') out.ev.push(['hold', D.r, r2(t)]); else if (k === 'burn' && D.burnT <= 0) { D.burnT = 1.2; out.ev.push(['duel', D.r, r2(Math.min(14, t * 1.2 / K.base())), 0, 0]); } } else if (live) out.ev.push([k, f.nid, t]); }, get link() { return link; }, get ghosts() { return ghosts.size; }, sound(n) { if (live && !mute && heard(n)) out.s.add(n); }, tick, mate, foe, hit, fallen, start, leave, up: stand,
    async open() { leave(); host = true; me = 'h'; UI.room({ busy: 'Opening a room...' }); try { code = await link.host(); list_ = [person('h', card0('hi'))]; roomNow(); } catch (e) { if (e.type !== 'stop') UI.room({ say: WHY[e.type] || WHY.network }); } },
    async join(code) { leave(); host = false; me = ''; code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) return UI.room({ say: 'A code has five letters or numbers.' }); UI.room({ busy: 'Looking for your friend...' }); try { await link.join(code, busy => UI.room({ busy })); UI.room({ busy: 'You are in! One moment...' }); } catch (e) { if (e.type !== 'stop') UI.room({ say: WHY[e.type] || WHY.network }); } },
    ended(n, score, win) { if (live && host && !D) for (const p of crew.values()) if (p.in) link.send({ t: 'end', n, score, win: win ? 1 : 0 }, p.id); },
    get players() { return crew.size + 1; }, get crew() { return crew; },
    tough(K) { const n = crew.size + 1; return n < 3 ? 1.6 : K.heavy || K.boss ? 1.6 + .5 * (n - 2) : 1.6 + .2 * (n - 2); },      // how much more life an enemy has: captains need the whole group
    more(l) { const n = crew.size + 1, o = l.filter(k => ['grunt', 'gunner', 'brute'].includes(k)), add = Math.min(16, Math.round(o.length * .22 * Math.max(0, n - 2))); return [...l, ...Array.from({ length: add }, () => o[Math.floor(Math.random() * o.length)])]; },      // and there are more of them
    press(m, ...a) { crew.get(m.net)?.to.push(['press', ...a.map(r2)]); },
    tell(...e) { if (live) out.ev.push(e); },                // something that happens to an enemy (to the host) or to the friend
    hurt(m, dmg, dx, dz) { if (m.inv > 0 || m.down > 0 || !host || G.mode !== 'play') return false; const p = crew.get(m.net); if (!p || p.paused) return false; m.inv = .45; p.to.push(['hurt', r2(dmg), r2(dx), r2(dz)]); return true; },
    target(f, dt) {                                          // who an enemy goes for: mostly the nearer one, and it changes its mind now and then
      const h = G.hero, ok = m => m === h ? h.state !== 'dead' : m && G.mates.includes(m) && !(m.down > 0) && !crew.get(m.net)?.paused; if (f.aimT > G.time && ok(f.aim)) return f.aim; const l = [h, ...friends()].filter(ok); if (!l.length) return h; f.aimT = G.time + 1.5 + Math.random() * 2; const d = m => Math.hypot(m.x - f.x, m.z - f.z); return f.aim = Math.random() < .8 ? l.reduce((a, b) => d(b) < d(a) ? b : a) : l[Math.floor(Math.random() * l.length)];
    },
    inside(x, z, r, dmg) { if (live && host) for (const m of friends()) if (Math.hypot(m.x - x, m.z - z) < r + .2) this.hurt(m, dmg, m.x - x, m.z - z); },
  };
}