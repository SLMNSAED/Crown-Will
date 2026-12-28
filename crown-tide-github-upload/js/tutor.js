// The tutorial for new players: a quiet beach and eight small lessons. Each one shows one button, says why it is useful, and is finished by doing it.
import * as THREE from './vendor/three.module.min.js';

const GOLD = '#ffc93c';
// k = key caps on a keyboard [code, label], b = the round button on a phone ('stick' = the left side of the screen)
const LESSONS = [
  { id: 'move', title: 'Move', b: 'stick', k: [['KeyW', 'W'], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D']], text: 'Walk into the gold rings.', touch: 'Put your left thumb on the left side of the screen and drag. Walk into the gold rings.', want: 3 },
  { id: 'hit', title: 'Fight', b: 'attack', k: [['KeyJ', 'J'], ['Mouse', 'Left click']], text: 'Go to the enemy and press J or left click to land a five-blow combo. The last blow is the strongest!', touch: 'Go to the enemy and tap the big red button to land a five-blow combo. The last blow is the strongest!', want: 5 },
  { id: 'dash', title: 'Dash', b: 'dash', k: [['Space', 'Space']], text: 'Hold a direction and press. You burst forward and slide to a stop. Smash through the barrels!', touch: 'Hold a direction and tap Dash. You burst forward and slide to a stop. Smash through the barrels!', want: 3 },
  { id: 'dodge', title: 'Dodge', b: 'dash', k: [['Space', 'Space']], text: 'A red circle means: a blow lands here soon. Dash out of it. Nothing can hurt you while you dash.', touch: 'A red circle means: a blow lands here soon. Dash out of it. Nothing can hurt you while you dash.', want: 3 },
  { id: 'rush', title: 'Dash blow', b: 'dash attack', k: [['Space', 'Space'], ['KeyJ', 'J']], text: 'Dash at the enemy, then hit at once. A blow out of a dash is always the strong one.', touch: 'Dash at the enemy, then tap the red button at once. A blow out of a dash is always the strong one.', want: 2 },
  { id: 'power', title: 'Fruit power', b: 'special', k: [['KeyE', 'E']], text: 'This is the power of your sea fruit: {power}. It hits many at once. When the button is bright again, it is ready.', touch: 'This is the power of your sea fruit: {power}. It hits many at once. When the button is bright again, it is ready.', want: 1 },
  { id: 'ult', title: 'Ultimate', b: 'ult', k: [['KeyQ', 'Q']], text: 'Every blow fills the gold bar under your health. It is full now: use {ult}!', touch: 'Every blow fills the gold bar under your health. It is full now: use {ult}!', want: 1 },
  { id: 'fight', title: 'A real fight', b: 'attack dash special ult', k: [['KeyJ', 'J'], ['Space', 'Space'], ['KeyE', 'E'], ['KeyQ', 'Q']], text: 'Now they hit back. The green bar is your health, and meat fills it. A star over an enemy means: the blow comes now. Beat all four!', touch: 'Now they hit back. The green bar is your health, and meat fills it. A star over an enemy means: the blow comes now. Beat all four!', want: 4 },
];

export function makeTutor(K) {
  const { G, UI, fx, play, scene, spawn, later, zone, inside, drop, input, rnd } = K, ringGeo = new THREE.RingGeometry(.86, 1.12, 40).rotateX(-Math.PI / 2), arrowGeo = new THREE.ConeGeometry(.3, .62, 4).rotateX(Math.PI);
  const mark = (geo, x, y, z) => { const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: GOLD, side: THREE.DoubleSide })); o.position.set(x, y, z); scene.add(o); G.tutor.objs.push(o); return o; };
  const drain = () => { const T = G.tutor; for (const o of T.objs) { o.removeFromParent(); o.material.dispose(); } T.objs = []; T.rings = []; T.arrow = null; };
  const calmFoe = (x, z, hp) => { const f = foe(x, z, hp); f.K.speed = 0; f.wait = 1e9; return f; };      // a partner who only stands there
  function foe(x, z, hp, dmg = 5) { spawn('grunt'); const f = G.foes.at(-1); Object.assign(f, { x, z, z0: z, z1: z, hp, maxHp: hp, dmg, y: 0, state: 'move', t: 0, wait: rnd(.6, 1.6) }); f.ch.pose = null; f.ch.root.position.set(x, 0, z); fx.dust(x, z, 8, 3); return f; }
  const clean = () => { for (const f of G.foes) { fx.dust(f.x, f.z, 6, 3, '#ffffff'); f.ch.dispose(); } G.foes = []; G.zones = []; G.queue = []; for (const p of G.props) if (p.lesson && !p.dead) { p.dead = true; p.obj.removeFromParent(); } };
  const spot = (a, r) => inside(G.hero.x + Math.sin(a) * r, G.hero.z + Math.cos(a) * r);

  const SETUP = {
    move(T) { T.rings = [[-4.5, -1.2], [4.5, -1.8], [0, 3.4]].map(([x, z]) => mark(ringGeo, x, .08, z)); T.rings.slice(1).forEach(o => { o.visible = false; }); },
    hit(T) { T.foe = calmFoe(...spot(Math.PI, 4), 9999); },
    dash(T) { T.smashed = 0; T.put = 0; barrels(T); },
    dodge(T) { T.next = 1.2; },
    rush(T) { T.foe = calmFoe(...spot(Math.PI, 5.5), 9999); },
    power() { for (let i = 0; i < 4; i++) calmFoe(...spot(Math.PI + (i - 1.5) * .32, 4.2), 12); G.hero.special = 0; },
    ult() { for (let i = 0; i < 6; i++) calmFoe(...spot(i / 6 * 6.283, 4), 30); },
    fight(T) { const h = G.hero; h.hp = Math.min(h.hp, h.maxHp * .55); h.special = 0; T.kos = G.kos; for (let i = 0; i < 4; i++) foe(...spot(Math.PI + (i - 1.5) * .7, 6), 60); const [x, z] = spot(0, 3); drop('meat', x, z, 25); },
  };
  function barrels(T) { T.put = 3; for (const [x, z] of [[-3.4, -1.4], [0, -2.6], [3.4, -1.4]]) K.barrel(x, z); fx.dust(0, -2.4, 12, 6); }
  // returns how much of the lesson is done
  const DO = {
    move(T, h) { const o = T.rings[T.got]; if (!o) return T.got; o.visible = true; o.scale.setScalar(1 + Math.sin(G.time * 6) * .08); if (Math.hypot(o.position.x - h.x, o.position.z - h.z) < 1.2) { o.visible = false; play('coin'); fx.ring(o.position.x, .15, o.position.z, 2.6, GOLD, .35); fx.burst(o.position.x, .6, o.position.z, GOLD, 12, 6); return T.got + 1; } return T.got; },
    hit: (T) => Math.max(T.got === 5 ? 5 : 0, Math.min(5, G.combo)),
    dash(T) { if (T.smashed < 3 && !G.props.some(p => p.lesson && !p.dead)) barrels(T); return Math.min(3, T.smashed); },      // cut to pieces instead of dashed through: new ones come
    dodge(T, h, dt) {
      if (h.state === 'dash') T.dashed = true; T.next -= dt; if (T.next < 0 && T.got < 3) {
        T.next = 2.3; T.dashed = false; const hits = T.hits; zone(h.x, h.z, 2.5, 1.15, 6, o => { play('boom'); fx.ring(o.x, .12, o.z, 2.8, '#ff6a5a', .3); fx.dust(o.x, o.z, 9, 4); G.shake = Math.max(G.shake, .3); later(.06, () => { if (G.tutor !== T || T.L.id !== 'dodge') return; if (T.hits > hits) UI.toast('Hit! Dash as soon as you see the circle'); else if (!T.dashed) UI.toast('Good feet! Now do it with a dash'); else { T.got++; play('pick'); fx.num(G.hero.x, 2.2, G.hero.z, 'DODGED!', 'skill'); } }); });
      } return T.got;
    },
    rush(T, h) { if (h.state === 'attack' && h.rush && h.hitDone && !T.was) { T.was = true; if (Math.hypot(T.foe.x - h.x, T.foe.z - h.z) < 3.6) return T.got + 1; UI.toast('Get a little closer before you hit'); } if (h.state !== 'attack') T.was = false; return T.got; },
    power(T, h) { if (h.state === 'special') T.was = true; return T.was && h.state === 'free' ? 1 : 0; },
    ult(T, h) { if (h.state === 'ult') T.was = true; else if (!T.was) h.ult = 100; return T.was && h.state === 'free' ? 1 : 0; },
    fight: T => Math.min(4, G.kos - T.kos),
  };
  function lesson(n) {
    const T = G.tutor; drain(); clean(); const L = T.L = LESSONS[n]; Object.assign(T, { n, got: 0, was: false, rest: 0, hits: 0, foe: null }); G.combo = 0; G.hero.dashCd = 0; SETUP[L.id](T);
    if (T.foe) T.arrow = mark(arrowGeo, T.foe.x, 3, T.foe.z); const N = K.names(), fill = t => t.replace('{power}', N.e).replace('{ult}', N.q); UI.lesson({ n, of: LESSONS.length, title: L.title, text: fill(L.text), touch: fill(L.touch), keys: L.k, pads: L.b, known: LESSONS.slice(0, n + 1).map(l => l.b).join(' '), want: L.want }); UI.lessonAt(0, L.want); play('wave');
  }
  return {
    LESSONS,
    begin() { G.tutor = { objs: [], rings: [], smashed: 0, hits: 0 }; UI.teach(true); lesson(0); },
    next() { const T = G.tutor; if (!T || G.mode !== 'play' || T.rest > 0) return; T.got = T.L.want; },      // the button "Skip"
    stop() { if (!G.tutor) return; drain(); G.tutor = null; UI.teach(false); },
    update(dt) {
      const T = G.tutor, h = G.hero; UI.lessonKeys(input.keys); if (T.arrow && T.foe) T.arrow.position.set(T.foe.x, 2.7 + Math.sin(G.time * 5) * .16, T.foe.z), T.arrow.rotation.y += dt * 3;
      if (T.rest > 0) { T.rest -= dt; if (T.rest <= 0) T.n + 1 < LESSONS.length ? lesson(T.n + 1) : K.done(); return; }
      const was = T.got; if (T.got < T.L.want) T.got = DO[T.L.id](T, h, dt); if (T.got !== was || T.shown !== T.got) { T.shown = T.got; UI.lessonAt(T.got, T.L.want); if (T.got > was && T.L.id !== 'hit') play('pick'); }
      if (T.got >= T.L.want) { T.rest = 1.1; UI.lessonOk(); play('win'); h.hp = h.maxHp; }
    },
  };
}
