// The people of an island and the three small tasks: free the prisoners, dig up the treasure, and help one villager.
// save.tasks[chapter] remembers them: 1 = treasure, 2 = prisoners, 4 = the wish. All three together give one free fruit roll.
import { makeChar, makeStatic } from './models.js';
import { animate, animState } from './anim.js';
import { LIFE } from './isles.js';
import { BIG, OFF } from './world.js';
import { STONES, ROAD } from './stones.js';

const COWER = { torso: [.55, 0, 0], head: [.3, 0, 0], armR: [-2.5, 0, .5], armL: [-2.5, 0, -.5], foreR: [-1.4, 0, 0], foreL: [-1.4, 0, 0], legR: [-1.0, 0, -.1], shinR: [1.6, 0, 0], legL: [-1.0, 0, .1], shinL: [1.6, 0, 0] };
const HELLO = { torso: [0, 0, 0], head: [-.1, 0, 0], armR: [-2.7, 0, -.4], foreR: [-.4, 0, 0], armL: [.1, 0, .2] };
const FOLK = { folk_a: ['Farmer', 1], folk_b: ['Villager', .97], folk_c: ['Child', .72], folk_d: ['Elder', .95], folk_e: ['Fisherman', 1.05] };
export const TASKS = ['Hidden treasure', 'Prisoners', 'A villager\'s wish'];

export function makePlaces(K) {
  const { G, play, UI, save, store, rnd } = K; let P = null;
  const add = (o, x, z, s = 1, ry = 0) => { o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = ry; K.scene.add(o); P.objs.push(o); return o; };
  const bits = () => save.tasks[P.i] || 0, count = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1);
  function person(id, x, z, yaw, text, more = {}) { const ch = animState(makeChar(id)); ch.root.scale.setScalar(FOLK[id][1]); K.scene.add(ch.root); const p = { id, ch, x, z, yaw, home: yaw, name: FOLK[id][0], text, t: rnd(0, 6), ...more }; P.folk.push(p); return p; }
  function enter(s) {
    leave(); const L = LIFE[s.id]; if (!L) return; P = { i: s.i, L, s, objs: [], folk: [], bag: null, cage: null, spot: null, crates: [], left: 0, asked: false, has: false };
    const ids = Object.keys(FOLK), n = s.i, z = x => -(s.half(x) - 1.5), at = dx => [-OFF + dx * BIG, z(-OFF + dx * BIG) + .2], b = bits();
    person(ids[n % 5], ...at(-7.5), .3, L.a); person(ids[(n + 2) % 5], ...at(7), -.3, L.b); P.asker = person(ids[(n + 1) % 5], ...at(1.6), 0, b & 4 ? L.thanks : L.ask, { wish: !(b & 4) });
    if (n % 2) person('folk_c', -OFF - 6 * BIG, z(-OFF - 6 * BIG) + 1.1, .5, 'One day I will have a hat like yours!');
    if (!(b & 1)) { const list = [[-OFF + 10.2 * BIG, 3.6], [-OFF - 10 * BIG, 3.4], [-OFF - 1.5 * BIG, 7.6], [9.8 * BIG, 3.8], [-9.6 * BIG, 4.4]], [x, zz] = list[(n * 3 + 1) % 5]; P.spot = { x, z: zz, obj: add(makeStatic('digspot'), x, zz, .85, .4) }; }
    if (!(b & 2)) { const x = (n % 2 ? -9.4 : 9.6) * BIG, zz = z(x) + .7; P.cage = { x, z: zz, r: 1.5, type: 'fix', obj: add(makeStatic('cage'), x, zz, 1.05) }; G.props.push(P.cage); P.jail = [person(ids[(n + 3) % 5], x - .5, zz, .2, 'Free air! It smells of... well, of fish. Wonderful!', { jail: true }), person(ids[(n + 4) % 5], x + .55, zz + .15, -.2, 'Thank you! We will help you as soon as our knees stop shaking.', { jail: true })]; }
    const put = (S, model) => { const x = { v: -OFF, m: 0, k: OFF }[S.at[0]] + S.at[1] * BIG, zz = z(x) + .5, o = { x, z: zz, r: 1.15, type: 'fix', S, obj: add(makeStatic(model), x, zz, 1.05, S.at[1] < 0 ? .35 : -.35) }; G.props.push(o); return o; };
    if (STONES[s.id]) P.stone = put(STONES[s.id], 'oldstone'); if (ROAD[s.id]) P.road = put(ROAD[s.id], 'roadstone');
    UI.tasks(b, 'show');
  }
  // the plain old stones: only Vesna can read them
  function read() {
    const S = P.stone.S, id = P.s.id, log = text => ({ who: 'log', name: 'Old stone', role: K.place(), text }), first = !save.stones[id]; if (!K.reads()) { return K.talk([log('A grey stone, taller than you, covered in moss. Somebody cut small pictures into it, a very long time ago.'), log('You can not read it. But somebody who has studied old writing could.')], () => K.back(), false); }
    K.talk([log('A grey stone, covered in moss. Vesna cleans it carefully with her sleeve.'), ...S.text.map(text => ({ who: 'vesna', text })), ...(first && Object.keys(save.stones).length === 9 ? [{ who: 'vesna', text: 'That was the last one of the ten, Captain. I want to sit down for a moment. Nobody has read all of this for five hundred years.' }] : [])], () => {
      K.back(); if (!first) return; save.stones[id] = 1; const n = Object.keys(save.stones).length, all = Object.keys(STONES).length, c = 80 + P.i * 10 + (n === all ? 600 : 0), free = n === all ? 3 : n % 2 ? 0 : 1; G.coins += c; save.tickets += free; store(); play('win'); play('coin'); K.fx.ring(P.stone.x, .15, P.stone.z, 4, '#8fd8d0', .6); K.fx.burst(P.stone.x, 1.4, P.stone.z, '#8fd8d0', 24, 8); UI.toast2(`Old stone ${n} of ${all}: "${S.title}". +${c} coins${free ? `, and ${free > 1 ? free + ' free fruit rolls' : 'a free fruit roll'}!` : ''}`);
    }, false);
  }
  // the red road stones
  function readRoad() {
    const S = P.road.S, id = P.s.id, log = text => ({ who: 'log', name: 'Red stone', role: K.place(), text }), first = !save.roads[id]; if (!K.reads()) return K.talk([log('A red stone, as tall as a door. A wave, a star and one long line are cut into it.'), log('You can not read it. But somebody who has studied old writing could.')], () => K.back(), false);
    K.talk([log('A red stone, as tall as a door. A wave, a star and one long line are cut into it. Vesna puts her hand on it, and her hand is shaking.'), ...S.text.map(text => ({ who: 'vesna', text })), ...(first ? [{ who: 'vesna', text: ['I will copy it on red paper. The old books speak of more than one of these.', 'That is the second road. Two lines on a map cross somewhere. We are getting closer!', 'The third one. Captain, call Mira. And bring the big map!'][Object.keys(save.roads).length] || '' }] : [])], () => {
      K.back(); if (!first) return; save.roads[id] = 1; const n = Object.keys(save.roads).length, c = 200 + P.i * 10; G.coins += c; save.tickets++; store(); play('win'); play('coin'); for (let i = 0; i < 3; i++) K.fx.ring(P.road.x, .15 + i * .7, P.road.z, 5 - i, '#ff4a5c', .7); K.fx.burst(P.road.x, 1.6, P.road.z, '#ff4a5c', 30, 9);
      const tell = () => UI.toast2(`Road stone ${n} of 3: "${S.title}". +${c} coins, and a free fruit roll!`); if (n < 3) return tell(); G.mode = 'over'; UI.fade(() => K.movie('road', () => { K.back(); tell(); }));
    }, false);
  }
  function leave() { if (!P) return; if (P.road) P.road.dead = true; for (const p of P.folk) p.ch.dispose(); for (const o of P.objs) o.removeFromParent(); if (P.cage) P.cage.dead = true; if (P.stone) P.stone.dead = true; for (const c of P.crates) c.dead = true; P = null; UI.tasks(null); }
  function done(bit, text, coins) {
    const was = bits(); save.tasks[P.i] = was | bit; const n = count(save.tasks[P.i]); G.coins += coins; play('win'); play('coin'); let more = ` +${coins} coins`; if (n > 2 && count(was) < 3) { save.tickets++; more += ', and a free fruit roll for all three tasks!'; } store(); UI.tasks(save.tasks[P.i], 'show'); UI.toast2(text + more);
  }
  const quiet = () => !G.foes.some(f => f.alive), near = (o, r) => Math.hypot(G.hero.x - o.x, G.hero.z - o.z) < r;
  function wish() {                                          // the villager has told you what is wrong
    if (P.asked) return; P.asked = true; if (P.L.kind === 'bag') { const x = [-6, 5.5, 0, 8][P.i % 4] * BIG, z = [6.2, -6.4, 7.2, 5.4][P.i % 4]; P.bag = { x, z, obj: add(makeStatic('lostbag'), x, z, 1.15) }; }
    else for (const [x, z] of [[-10.4 * BIG, -3.6], [2.2, 6.9], [10.5 * BIG, 3.5]]) { const c = { x, z, r: .85, type: 'supply', obj: add(makeStatic('supply'), x, z, 1.1, x), gone: () => { P.left--; play('boom'); K.fx.ring(x, .15, z, 3, '#ffb52e', .4); if (P.left < 1) UI.toast2('All crates are broken. Go back to the village!'); else UI.toast2(`${P.left} more to go`); } }; P.crates.push(c); G.props.push(c); P.left++; }
    UI.toast2(P.L.kind === 'bag' ? `Look for the lost bag: ${K.wilds()}` : `Break 3 crates with the red sign: ${K.wilds()}`);
  }
  const speak = p => K.talk([{ who: p.id, name: p.name, role: K.place(), text: p.text }], () => { K.back(); if (p.wish) { if (P.has || (P.asked && P.L.kind === 'crates' && !P.left)) { p.wish = false; p.text = P.L.thanks; P.has = false; K.talk([{ who: p.id, name: p.name, role: K.place(), text: P.L.thanks }], () => { K.back(); p.cheer = 3; done(4, 'You helped!', 40 + P.i * 6); }, false); } else wish(); } }, false);
  // what the button G does here: { label, go }
  function hint() {
    if (!P || G.mode !== 'play') return null;
    if (P.cage && !P.cage.dead && near(P.cage, 3) && quiet()) return { label: 'Open the cage', go() { P.cage.dead = true; P.cage.obj.visible = false; play('heavy'); K.fx.burst(P.cage.x, 1.4, P.cage.z, '#8794a8', 22, 9, .1); K.fx.dust(P.cage.x, P.cage.z, 10, 5); P.jail.forEach((p, i) => { p.jail = false; p.cheer = 4; p.z += 1.2 + i * .3; p.x += i ? .8 : -.8; }); done(2, 'The prisoners are free!', 35 + P.i * 6); G.hero.ult = Math.min(100, G.hero.ult + 30); } };
    if (P.spot && near(P.spot, 2.4) && quiet()) return { label: 'Dig here', go() { const s = P.spot; P.spot = null; s.obj.visible = false; play('boom'); K.fx.dust(s.x, s.z, 18, 7, '#c9a468', .5); K.fx.burst(s.x, 1, s.z, '#ffd23c', 26, 9); const o = add(makeStatic('chest'), s.x, s.z, .6, .3); P.chest = { o, t: 0 }; done(1, 'A buried treasure!', 50 + P.i * 8); } };
    if (P.bag && near(P.bag, 2)) return { label: 'Pick it up', go() { P.bag.obj.visible = false; P.bag = null; P.has = true; play('pick'); UI.toast2('You found it! Bring it back to the village.'); } };
    if (P.stone && near(P.stone, 2.9) && quiet()) return { label: save.stones[P.s.id] ? 'Read it again' : 'Old stone', go: read };
    if (P.road && near(P.road, 2.9) && quiet()) return { label: save.roads[P.s.id] ? 'Read it again' : 'Red stone', go: readRoad };
    if (quiet()) for (const p of P.folk) if (!p.jail && near(p, 2.3)) return { label: 'Talk', go: () => speak(p) };
    return null;
  }
  function update(dt) {
    if (!P) return; const h = G.hero;
    for (const p of P.folk) {
      p.t += dt; const far = Math.abs(p.x - h.x) > 26; p.ch.root.visible = !far; if (far) continue; const danger = G.foes.some(f => f.alive && Math.hypot(f.x - p.x, f.z - p.z) < 13), look = !danger && near(p, 5) ? Math.atan2(h.x - p.x, h.z - p.z) : p.home; p.cheer = Math.max(0, (p.cheer || 0) - dt); p.yaw += (look - p.yaw) * Math.min(1, dt * 5);
      p.ch.pose = p.cheer ? 'win' : danger ? COWER : p.jail ? p.t % 5 < 2.5 ? HELLO : null : p.t % 9 < 1.6 || (p.wish && p.t % 4 < 2) ? HELLO : null; p.ch.rate = 9; p.ch.root.position.set(p.x, (p.jail ? .2 : 0) + (p.cheer ? Math.abs(Math.sin(p.t * 7)) * .2 : 0), p.z); p.ch.root.rotation.y = p.yaw; animate(p.ch, dt);
      if (p.wish && !p.sign) { p.sign = add(makeStatic('mark', { shadow: false }), p.x, p.z, 1.1); } if (p.sign) { p.sign.visible = !!p.wish && !far; p.sign.position.y = 2.15 + Math.sin(p.t * 3) * .1; p.sign.rotation.y = p.t * 2; }
    }
    if (P.bag) { P.bag.obj.position.y = .15 + Math.abs(Math.sin(G.time * 2.5)) * .25; P.bag.obj.rotation.y = G.time * 1.5; if (Math.random() < dt * 3) K.fx.spark(P.bag.x + rnd(-.5, .5), .4, P.bag.z + rnd(-.5, .5), 0, 1.4, 0, '#ffd23c', .06, .7, 2, 0); }
    if (P.spot && Math.random() < dt * 2) K.fx.spark(P.spot.x + rnd(-.8, .8), .3, P.spot.z + rnd(-.6, .6), 0, 1.6, 0, '#ffd23c', .06, .8, 2, 0);
    if (P.stone && !save.stones[P.s.id] && Math.random() < dt * 2) K.fx.spark(P.stone.x + rnd(-.8, .8), .5, P.stone.z + rnd(.3, .9), 0, 1.3, 0, '#8fd8d0', .06, .9, 2, 0);
    if (P.road && !save.roads[P.s.id] && Math.random() < dt * 5) K.fx.spark(P.road.x + rnd(-1, 1), .4, P.road.z + rnd(.3, 1), 0, 1.9, 0, '#ff4a5c', .08, 1, 2, 0);
    if (P.chest) { P.chest.t += dt; P.chest.o.position.y = Math.max(0, 1.2 * Math.sin(Math.min(1, P.chest.t * 1.6) * 3.14)); if (P.chest.t > 6) { P.chest.o.visible = false; P.chest = null; } }
  }
  return { enter, leave, hint, update, hide(on) { if (!P || !!P.hidden === on) return; P.hidden = on; for (const p of P.folk) p.ch.root.visible = !on; for (const o of P.objs) { if (on) o.userData.was = o.visible; o.visible = on ? false : o.userData.was ?? o.visible; } }, get now() { return P; } };
}
