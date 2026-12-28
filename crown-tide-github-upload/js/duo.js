// For one duel you are not the captain: you play Renzo or Basil yourself, against the right hand of the ruler.
// A fighter here has the same fields as a fruit, so the HUD and the buttons work the same way. The powers of the fruit rest meanwhile.
import { CREW } from './crew.js';
import { MATE_MOVES } from './mates.js';
const KIND = { pip: 'fist', mira: 'sword', tuft: 'claw', vesna: 'fist', gantry: 'sword', calavo: 'sword', boro: 'fist' };      // the other seven are played in their own past only (past.js), with the skills they use as mates
export const FIGHTERS = {
  ...Object.fromEntries(Object.entries(KIND).map(([id, style]) => [id, { name: CREW[id].name, color: CREW[id].color, style, move: CREW[id].skill, text: CREW[id].text, move2: MATE_MOVES[id].skill2, text2: '', ult: MATE_MOVES[id].ult, drives: [], pct: [0, 0, 0] }])),
  renzo: { name: 'Renzo', color: '#e0484a', style: 'sword', move: 'Twin Whirl', text: 'Spins with two swords and cuts everyone around.', move2: 'Crossing Cuts', text2: 'Two flying cuts cross in front of you and go through everyone.', ult: 'Ten Quiet Steps', drives: [], pct: [0, 0, 0] },
  basil: { name: 'Basil', color: '#ff8a2b', style: 'kick', move: 'Hot Pan Kick', text: 'A storm of six burning kicks.', move2: 'Dinner Bell', text2: 'Jumps high and comes down heel first, in flames.', ult: 'Kitchen on Fire', drives: [], pct: [0, 0, 0] },
};
// chapter -> name of the right hand, what is said before the duel, and how strong they are
export const DUELS = {
  court: { name: 'Inspector Varn', say: 'Inspector Varn, the right hand of Talon, blocks the stairs. "One of you. Any one of you. I am not picky."', hp: 2.4 },
  toys: { name: 'General Tinsel', say: 'A tall toy soldier steps out of the line: General Tinsel, who pulls the strings when Corvo sleeps.', hp: 2.6 },
  // self = nobody else can take this one: here the captain learns to see the future
  sweet: { name: 'Baron Brittle', hp: 1.5, self: [['sweet_r', 'Stop. You will jump to the left now, and I will hit you there. I have already seen it.'], ['hero', 'Then I will jump to the right.'], ['sweet_r', 'I saw that too. Send your crew away. This is only between us.'], ['hero', 'Stay back, everyone. I want to learn how he does that.']] },
  blossom: { name: 'Hagane the Gatekeeper', say: 'Hagane the Gatekeeper puts his club on his shoulder. "The lord of this isle fights captains. I fight everybody else."', hp: 2.8 },
};

export function makeDuo(K) {
  const { G, play, rnd, area, later, burn, hitFoe, slam, blast } = K, sin = Math.sin, cos = Math.cos, ours = h => G.hero === h && G.mode === 'play' && h.hp > 0;
  const cut = (h, a, dmg, color) => { const g = K.crescentMesh(color); g.scale.setScalar(2.1); g.rotation.y = a; K.scene.add(g); G.shots.push({ obj: g, x: h.x + sin(a), z: h.z + cos(a), y: 1, vx: sin(a) * 19, vz: cos(a) * 19, r: 1.9, dmg, life: .7, pierce: true, hit: new Set(), color, knock: 8 }); };
  const flame = () => Math.random() < .5 ? '#ff6a2b' : '#ffd23c';
  // the captain's body with the name of the mate: the skills of the crew work with it as they are
  const as = h => ({ me: true, id: G.as, C: CREW[G.as], ch: h.ch, get x() { return h.x; }, set x(v) { h.x = v; }, get z() { return h.z; }, set z(v) { h.z = v; }, get yaw() { return h.yaw; }, set yaw(v) { h.yaw = v; } });
  const aim = h => { const n = K.nearest(h.x, h.z, 12); if (n) { h.yaw = Math.atan2(n.x - h.x, n.z - h.z); h.dirX = sin(h.yaw); h.dirZ = cos(h.yaw); } }, M1 = {}, MB = {}, U = {};
  for (const id in KIND) {
    M1[id] = (h, m) => { aim(h); K.SKILLS[id](as(h)); if (id === 'tuft') K.moves.beast(h, m); if (id === 'calavo') area(h.x, h.z, 4.6, 16 * m, 2); };
    MB[id] = (h, m) => { aim(h); K.M2.SKILL2[id](as(h)); if (id === 'tuft') { K.fx.ring(h.x, .15, h.z, 5, '#ffd23c', .4); area(h.x, h.z, 4.4, 30 * m, 13); } if (id === 'mira') area(h.x, h.z, 5, 16 * m, 4); };
    U[id] = { time: 1.9, zoom: 1.25, go(h, m) { aim(h); K.M2.ULT[id][1](as(h)); if (id === 'tuft') for (let i = 0; i < 5; i++) later(.3 + i * .26, () => { if (!ours(h)) return; const l = alive(h, 11), f = l[i % (l.length || 1)], x = f ? f.x : h.x, z = f ? f.z : h.z; K.fx.star(x, 1, z, 3, '#ff7a4a'); K.fx.ring(x, .15, z, 4, '#ff7a4a', .4); K.fx.dust(x, z, 9, 6); G.shake = Math.max(G.shake, .6); play('boom'); area(x, z, 3.4, 40 * m, 9); }); } };
  }
  const alive = (h, r) => G.foes.filter(f => f.alive && f.state !== 'jump' && Math.hypot(f.x - h.x, f.z - h.z) < r);
  return {
    MOVES: { ...M1,
      renzo(h, m) { play('swing'); play('special'); h.inv = Math.max(h.inv, .4); for (let k = 0; k < 2; k++) later(k * .16, () => { if (!ours(h)) return; for (let i = 0; i < 3; i++) K.fx.arc(h.x, .6 + i * .4, h.z, h.yaw + i * 2.1 + k, 3.3, i % 2 ? '#ffffff' : '#e0484a', { tilt: (i - 1) * .2, life: .3 }); play('swing'); area(h.x, h.z, 3.4, 22 * m, k ? 11 : 1); }); },
      basil(h, m) { play('special'); h.inv = Math.max(h.inv, .5); for (let i = 0; i < 6; i++) later(i * .09, () => { if (!ours(h)) return; const end = i === 5, x = h.x + h.dirX * 1.7, z = h.z + h.dirZ * 1.7; h.ch.pose = end ? 'heel' : i % 2 ? 'kick2' : 'kick'; h.ch.rate = 70; play(end ? 'boom' : 'swing'); K.fx.arc(h.x, .7 + (i % 3) * .35, h.z, h.yaw + rnd(-.3, .3), 3.3, flame(), { flip: i % 2 > 0, tilt: rnd(-.5, .5), life: .2 }); for (let k = 0; k < 4; k++) K.fx.puff(x + rnd(-.6, .6), rnd(.3, 1.4), z + rnd(-.6, .6), 0, 2, 0, flame(), .32, .4); if (end) { K.fx.ring(x, .15, z, 4.4, '#ff8a2b', .4); G.shake = Math.max(G.shake, .5); } area(x, z, end ? 3.4 : 2.5, (end ? 20 : 6) * m, end ? 11 : 1, f => burn(f, 4 * m)); }); },
    },
    MOVES2: { ...MB,
      renzo(h, m) { play('swing'); play('zap'); for (const s of [-.2, .2]) cut(h, h.yaw + s, 27 * m, s < 0 ? '#e0484a' : '#ffffff'); },
      basil(h, m) { slam(h, 4.8, 50 * m, '#ff8a2b', f => burn(f, 7 * m)); },
    },
    ULTS: { ...U,
      renzo: { time: 1.9, zoom: 1.25, go(h, m) {             // ten steps, ten cuts; the pain comes at the end
        for (let i = 0; i < 9; i++) later(i * .13, () => { if (!ours(h)) return; const l = alive(h, 13), f = l[i % (l.length || 1)]; if (!f) return; const a = rnd(0, 6.28); K.fx.puff(h.x, 1, h.z, 0, .4, 0, '#7b2d3b', .6, .4); h.x = f.x + sin(a) * (f.r + 1.2); h.z = f.z + cos(a) * (f.r + 1.2); h.yaw = Math.atan2(f.x - h.x, f.z - h.z); h.ch.pose = i % 2 ? 'slash1b' : 'slash2b'; h.ch.rate = 80; play('swing'); K.fx.arc(f.x, 1.2, f.z, a, 3, i % 2 ? '#ffffff' : '#e0484a', { tilt: rnd(-.7, .7), life: .28 }); hitFoe(f, 17 * m, { knock: 0, color: '#e0484a' }); });
        later(1.3, () => { if (!ours(h)) return; h.ch.pose = 'spin'; play('heavy'); play('boom'); G.shake = 1; G.stop = .12; for (const f of alive(h, 13)) { K.fx.arc(f.x, 1.2, f.z, rnd(0, 6), 4, '#ffffff', { vertical: true, life: .35 }); hitFoe(f, 95 * m, { knock: 8, color: '#e0484a' }); } K.fx.ring(h.x, .15, h.z, 9, '#e0484a', .5); });
      } },
      basil: { time: 2, zoom: 1.25, go(h, m) {               // turns like a burning top, then everything goes off
        for (let i = 0; i < 9; i++) later(i * .15, () => { if (!ours(h)) return; h.ch.pose = i % 2 ? 'kick' : 'kick2'; h.ch.rate = 80; h.yaw += 2.2; play('swing'); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + i; K.fx.puff(h.x + sin(a) * (1 + i * .4), .3 + i * .12, h.z + cos(a) * (1 + i * .4), cos(a) * 6, 2, -sin(a) * 6, flame(), .5, .5); } K.fx.arc(h.x, .8, h.z, h.yaw, 3 + i * .25, flame(), { life: .22 }); area(h.x, h.z, 3.5 + i * .3, 13 * m, 1, f => burn(f, 6 * m)); });
        later(1.45, () => { if (!ours(h)) return; h.ch.pose = 'heel'; G.shake = 1; blast(h.x, h.z, 7, 85 * m); K.fx.ring(h.x, .2, h.z, 9, '#ffd23c', .6); });
      } },
    },
  };
}