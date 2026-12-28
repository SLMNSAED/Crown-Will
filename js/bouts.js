// Fights outside the chapters: the great tournament, the two rival captains, bounty hunters and Admirals who board the ship.
// game.js plays them (function bout); this file knows who comes, when, and what they say.
import { STAGES, LAST, PILLARS, disc } from './world.js';
import { HANDS } from './isles.js';
import { hunterOf } from './bounty.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// fighters: hp and dmg count in "captains": 1 = as strong as the captain of your chapter
export const WHO = {
  vane: { model: 'vane', name: 'Soren Vane', sub: 'The Grey Compass', color: '#8fd8d0', moves: ['charge', 'whirl', 'beam'], hp: 1.15, speed: 4.9, scale: 1.4, r: .8, q: .92 },
  rusta: { model: 'rusta', name: 'Brakka Rust', sub: 'The Scrapyard King', color: '#ff8a2b', moves: ['leap', 'charge', 'rain'], hp: 1.35, speed: 4, scale: 1.55, r: .95, q: 1 },
  admiral_a: { model: 'admiral_a', name: 'Admiral Morrow', sub: 'The White Tide', color: '#8fd8ff', moves: ['beam', 'volley', 'charge', 'rain'], hp: 2.2, dmg: 1.1, speed: 4.6, scale: 1.6, r: .95, q: .92, w: { iron: 1, sense: 1 } },
  admiral_b: { model: 'admiral_b', name: 'Admiral Basalt', sub: 'The Iron Cliff', color: '#ff8a2b', moves: ['leap', 'charge', 'rain', 'whirl'], hp: 2.5, dmg: 1.15, speed: 3.7, scale: 1.75, r: 1.2, q: 1, w: { iron: 2 } },
  hunter: { model: 'hunter', name: '', sub: 'Bounty hunter', color: '#ffc93c', moves: ['charge', 'volley', 'leap'], hp: .95, speed: 5, scale: 1.4, r: .8, q: .95 },
  champ: { model: 'champ', name: 'Goldmane Orso', sub: 'Champion for eleven years', color: '#ffd23c', moves: ['leap', 'whirl', 'charge', 'rain'], hp: .85, dmg: 1.05, speed: 4, scale: 1.75, r: 1.15, q: 1 },
};
// old enemies who serve in Morvane's fleet: wave -> fighter
export const COMMANDERS = { deck: {
  3: { model: 'brute', name: 'Barlo the Anchor', sub: 'First commander of the fleet', color: '#ffb52e', moves: ['leap', 'charge', 'whirl'], hp: .55, scale: 1.85, r: 1.1, q: 1, w: { iron: 1 } },
  6: { model: 'magda', name: 'Iron Magda', sub: 'Second commander of the fleet', color: '#ff8a2b', moves: ['whirl', 'rain', 'leap'], hp: .7, scale: 1.65, r: 1.1, q: .95, w: { iron: 1 } },
  9: { model: 'volkar', name: 'Volkar the Molten', sub: 'Third commander of the fleet', color: '#ff6a1f', moves: ['leap', 'rain', 'charge', 'nova'], hp: .85, scale: 1.7, r: 1.15, q: .95, w: { iron: 2 } },
} };
// the knights of the Crown who take what they want, and the one they serve
export const HALO = {
  l: { model: 'halo_l', name: 'Dame Virelle', sub: 'The Rose Halo', color: '#ff7a9a', moves: ['charge', 'volley', 'leap'], hp: .6, dmg: .95, speed: 5.4, scale: 1.45, r: .8, q: .95, w: { sense: 1 } },
  r: { model: 'halo_r', name: 'Sir Cassimer', sub: 'The Iron Halo', color: '#c9d2dc', moves: ['leap', 'charge', 'whirl'], hp: .85, dmg: 1.05, speed: 3.9, scale: 1.7, r: 1.1, q: 1.05, w: { iron: 2 } },
  k: { model: 'halo_k', name: 'Grand Knight Evander', sub: 'First of the Halo Knights', color: '#ffd23c', moves: ['beam', 'charge', 'rain', 'whirl'], hp: 1.15, dmg: 1.1, speed: 4.7, scale: 1.55, r: .9, q: .95, w: { iron: 1, sense: 1 } },
  shade: { model: 'shade', name: 'The Empty Chair', sub: 'Nobody has ever seen this face and told of it', color: '#ff2a3c', moves: ['beam', 'nova', 'whirl', 'rain'], hp: 1.9, dmg: 1.2, speed: 4.7, scale: 1.85, r: 1, q: .95, w: { iron: 2, sense: 1, crown: 2 }, smoke: true },
};
export const NIGHT_FROM = 23, nightCoins = c => 200 + 25 * c;
export function knightNight(c, first) {                      // the night under the old tree: Prince Brann fights at your side
  const { l, r, k, shade } = HALO, some = (n, m, b) => [...Array(n).fill('grunt'), ...Array(m).fill('gunner'), ...Array(b).fill('brute')].sort(() => Math.random() - .5);
  return { stage: ground('giants', c, { squad: 'halo', sky: 'night', bossName: shade.name }), film: 'unchain', solo: true, ally: ['brann'], place: 'Night of the Knights', label: n => `Fight ${n + 1} of 5`, rest: .42, wonTitle: 'THE SHADOW FALLS!', roll: first, fame: first ? 12 : 0, coins: nightCoins(c) * (first ? 1 : .4),
    next: n => ['Roses fall from the sky...', 'The ground shakes under iron boots...', 'The golden sun walks forward...', 'It gets cold. Very cold...'][n], rounds: [
      { title: 'THE HALO KNIGHTS', sub: 'The holy guard of the Crown', foes: some(9, 4, 2) },
      { title: 'DAME VIRELLE', sub: l.sub, foes: [l, ...some(4, 3, 1)], boss: true, say: [['halo_l', 'Two swords, and no scratch in eleven years. Mind the roses, please.'], ['brann', 'She smells like a garden, Captain. She fights like the thorns.']] },
      { title: 'SIR CASSIMER', sub: r.sub, foes: [r, ...some(4, 2, 2)], boss: true, say: [['halo_r', 'I was the one who closed your chains, prince. I can do it again.'], ['brann', 'Yes. I remember your boots. I had a year to look at them.']] },
      { title: 'GRAND KNIGHT EVANDER', sub: k.sub, foes: [k, ...some(4, 3, 2)], boss: true, say: [['halo_k', 'Holy is whatever the Crown calls holy. That is all you have to know about me.'], ['hero', 'My cook is holy. He makes soup for people he does not even like.']] },
      { title: 'THE EMPTY CHAIR', sub: shade.sub, foes: [shade, ...some(3, 3, 1)], boss: true, say: [['shade', 'Enough. Step back, Evander. I will put out this light myself.'], ['brann', 'My legs want to kneel... NO! They are MY legs!'], ['hero', 'Together, Brann! He bleeds like everybody else!'], ['shade', 'Do I?']] },
    ] };
}
// friends who arrive in the middle of a battle: wave -> who and what is said
export const ARRIVE = { deck: { 7: ['rowan', [['log', 'Horns in the east! Eleven small ships with green sails break into the black fleet from behind.'], ['rowan', 'You started without me, little brother! Eleven years, and you still can not wait for anybody!'], ['rowan', 'And before you ask: no, I did not kill the king. I held his hand. When this is over, the whole world will hear who did it.'], ['hero', 'ROWAN! Get over here, there is enough for everyone!']]] } };
// the rivals come and help against these captains
export const HELP = {
  bubble: [['vane', 'Woven Hat. This is not friendship. I just refuse to lose this island to a light bulb.'], ['rusta', 'HA! Who gets the last hit pays for dinner! ...No. The other way round!']],
  toys: [['vane', 'Corvo took something from me, long ago. Today I take it back. You may help.']],
  blossom: [['rusta', 'Three captains against two monsters! They should have brought a third one!'], ['vane', 'The Duchess is ours, Rust. Stand left. Your hammer is as blind as you are loud.']],
};
// a second captain in the last fight of an island
export const PAIR = { blossom: ['treacle', 'You ran away from my table, little hat! Tonight I eat you TOGETHER with my old friend here.'] };
const lv = c => STAGES[Math.min(c, LAST)];
// a place for a bout: the looks of an island, but as hard as your next chapter
export const ground = (id, c, more) => ({ ...STAGES.find(s => s.id === id), i: lv(c).i, base: lv(c).base, waves: 99, mate: null, train: false, unlock: 0, flee: false, lose: false, guest: null, mid: null, alone: false, ...more });
export const colosseum = c => ({ ...ground('cove', c), id: 'colos', solo: true, name: 'Golden Colosseum', half: disc, masts: PILLARS });

// ---- the tournament
export const CUP_FROM = 6, cupFee = c => 40 + 10 * c, cupCoins = c => 300 + 60 * c;
const PART = [.34, .38, .44, .54, .56, .66, 1];
export function cupList(c) {                                 // four old enemies, both rivals and the champion
  const l = STAGES.filter(s => s.i < Math.min(c, LAST) && HANDS[s.id]).flatMap(s => ['r', 'l'].map(k => ({ model: s.id + '_' + k, name: HANDS[s.id][k][0], sub: s.name, moves: HANDS[s.id][k][1], color: HANDS[s.id][k][2], scale: 1.45, r: .85 }))).sort(() => Math.random() - .5).slice(0, 4);
  return [l[0], l[1], l[2], WHO.vane, l[3], WHO.rusta, WHO.champ].map((f, i) => ({ ...f, hp: PART[i], dmg: .72 + i * .05, coins: 6, w: null }));
}
export const ROUNDS = ['First round', 'Second round', 'Third round', 'Quarter final', 'Half final', 'Final four', 'THE FINAL'];

// ---- the endless battle: waves are made one by one, with no last one. game.js makes the enemies of a later wave stronger by itself
export const ENDLESS_FROM = 2;
export function endlessRun(c, id) {                          // id = the place, if it is already chosen (a friend chose it)
  const open = STAGES.filter(s => s.land && !s.solo && !s.alone && !s.train && s.i < Math.max(2, c)), at = STAGES.find(s => s.id === id && s.land) || open[Math.floor(rnd(0, open.length))] || STAGES[0], old = STAGES.filter(s => s.i < Math.min(c, LAST) && HANDS[s.id]).flatMap(s => ['r', 'l'].map(k => ({ model: s.id + '_' + k, name: HANDS[s.id][k][0], sub: s.name, moves: HANDS[s.id][k][1], color: HANDS[s.id][k][2], scale: 1.5, r: .88 })));
  const big = [...(c > 7 ? [WHO.vane] : []), ...(c > 10 ? [WHO.rusta] : []), WHO.champ, ...(c > 16 ? [WHO.admiral_a, WHO.admiral_b, ...Object.values(COMMANDERS.deck)] : [])], bag = []; const next = l => { if (!bag.length) bag.push(...[...old, ...l].sort(() => Math.random() - .5)); return bag.pop(); };
  return { id: at.id, stage: ground(at.id, c), make(n) {                  // n = 0 for the first wave
    const w = n + 1, boss = w % 3 === 0, foes = [], many = Math.min(18, 5 + Math.floor(n * .9)) * (boss ? .55 : 1);
    for (let i = 0; i < many; i++) { const r = Math.random(); foes.push(r < Math.min(.22, .02 + n * .02) ? 'brute' : r < .3 + Math.min(.15, n * .015) ? 'gunner' : 'grunt'); } if (w > 4 && !boss) foes.push('elite');
    if (boss) { const f = next(big), k = w / 3; foes.unshift({ ...f, hp: .5 + .22 * k, dmg: .62 + .1 * k, coins: 14, w: c > 15 ? { iron: Math.min(3, Math.ceil(k / 2)), sense: k > 3 ? 1 : 0, crown: k > 2 ? k > 5 ? 2 : 1 : 0 } : null }); return { title: f.name.toUpperCase(), sub: f.sub || 'Wave ' + w, foes, boss }; }
    return { title: 'WAVE ' + w, sub: ['Here they come!', 'They bring more friends', 'Do not stop now', 'Stronger ones are coming', 'The ground is shaking'][Math.min(4, n >> 1)], foes };
  } };
}

// ---- together with a friend: the chapters of the story, and all captains one after the other
export function journeyRun(i, many = 1.1) {                   // the waves of an island, as in the story, but as one battle in one place
  const s = STAGES[i], H = HANDS[s.id], N = s.train ? 1 : s.waves, rounds = [], pair = PAIR[s.id];
  for (let n = 1; n <= N; n++) {
    const L = n + s.base, boss = n === N, lead = COMMANDERS[s.id]?.[n], foes = []; let left = Math.min(34, (5 + (n + s.base * .45) * 2.4) * many), title = `WAVE ${n}`, sub = n === 1 ? s.title : 'More enemies are coming';
    if (boss) { title = s.bossName.toUpperCase(); sub = s.land ? 'The ruler of this island' : 'The terror of the deep'; foes.push(s.boss, ...(pair ? [pair[0]] : []), ...(s.i > 2 ? ['brute'] : [])); left *= .4; } else if (lead) { title = lead.name.toUpperCase(); sub = lead.sub; foes.push(lead); left *= .5; }
    else if (H && n === N - 1) { sub = `${H.r[0]}, the captain's right hand!`; foes.push('right'); left *= .7; } else if (H && n === N - 2) { sub = `${H.l[0]}, the captain's left hand!`; foes.push('left'); left *= .75; } else if (n === 3 && N > 5) { sub = 'A champion leads them!'; foes.push('elite'); left *= .8; }
    while (left > 0) { const r = Math.random(), k = L >= 3 && r < .16 + L * .01 ? 'brute' : L >= 2 && r < .42 ? 'gunner' : 'grunt'; foes.push(k); left -= k === 'brute' ? 3 : k === 'gunner' ? 1.3 : 1; } rounds.push({ title, sub, foes, boss });
  }
  return { id: s.id, rounds, half: s.flee || s.lose, stage: { ...s, waves: N, mate: null, train: false, unlock: 0, flee: false, lose: false, guest: null, mid: null, alone: false } };      // half = nobody can beat this one yet: the fight ends at half of their life, as in the story
}
export const RUSH = 10;
export function rushRun(c, kinds) {                          // up to ten captains, from the first to the strongest you know; kinds = the list of game.js
  const l = STAGES.filter(s => s.i < Math.max(3, Math.min(c, LAST + 1)) && kinds[s.boss]), n = Math.min(RUSH, l.length), pick = Array.from({ length: n }, (_, k) => l[Math.round(k * (l.length - 1) / Math.max(1, n - 1))]);
  return { id: 'colos', stage: colosseum(c), rounds: pick.map((s, k) => { const q = kinds[s.boss]; return { title: s.bossName.toUpperCase(), sub: `Captain ${k + 1} of ${n}, from ${s.name}`, boss: true, foes: [{ model: q.model || s.boss, name: s.bossName, sub: s.name, color: q.color, moves: q.moves || ['charge', 'leap', 'rain'], speed: q.speed, scale: q.scale, r: q.r, q: q.q, hp: .7 + .13 * k, dmg: .72 + .065 * k, coins: 10, w: c > 15 && k > 4 ? { iron: 1, sense: k > 7 ? 1 : 0 } : null }] }; }) };
}

// ---- what can happen at sea. The first time at a fixed chapter, later by chance
const PLAN = { 6: 'hunter', 8: 'vane', 11: 'rusta', 17: 'admiral_a', 18: 'hunter', 19: 'rusta', 21: 'admiral_b', 22: 'vane', 23: 'hunter' };
export function seaEvent(c, seen) {
  if (STAGES[c]?.id === 'blossom' && !seen.masks) return 'masks';                 // after the council of the kings: secret agents and an Admiral
  if (c < 6 || lv(c).alone && c <= LAST) return null; if (PLAN[c] && !seen[c]) { seen[c] = 1; return PLAN[c]; }
  if (Math.random() > (c > LAST ? .4 : .22)) return null; const l = ['hunter', ...(c > 8 ? ['vane'] : []), ...(c > 11 ? ['rusta'] : []), ...(c > 17 ? ['admiral_a'] : []), ...(c > 20 ? ['masks'] : []), ...(c > 21 ? ['admiral_b', 'admiral_a'] : [])]; return l[Math.floor(rnd(0, l.length))];
}
export const WARN = { masks: 'White masks climb over the railing, without a sound!', paper: 'A gull drops the newspaper on deck. Captain! Everybody! Come and look at this!', hunter: 'Hooks on the railing! Bounty hunters are boarding us!', vane: 'A grey ship comes alongside, without a sound...', rusta: 'Something loud is coming. It smells of smoke and oil.', admiral_a: 'Navy sails out of nowhere! AN ADMIRAL IS ON BOARD!', admiral_b: 'The sea is shaking. A Navy ship! AN ADMIRAL IS ON BOARD!' };
const TALKS = {
  vane: [['So you are the one with the hat. I have read your posters. They are badly written.', 'I collect strong names in a small black book. Yours is still in pencil. Show me if it deserves ink.'], ['Woven Hat. My book says we are not finished.', 'One round. Nobody interferes. Your crew may watch, if they are quiet.']],
  rusta: [['HA HA! THERE HE IS! I built a hammer out of six anchors, and I need somebody to try it on!', 'Come on! If you win, you get my coins. If I win, I get your FIGUREHEAD!'], ['WOVEN HAT! The hammer is bigger now!', 'Do not look at me like that. You were bored too, admit it!']],
};
export function seaBout(id, c, fame, hero) {
  const F = WHO[id], rich = 60 + 12 * c, more = Math.min(1.35, 1 + fame / 2000), rival = TALKS[id];
  if (rival) { const l = rival[hero.rival[id] ? 1 : 0]; return { stage: ground('deck', c), place: 'Rival captain', label: () => 'Duel', guest: id, solo: true, ask: [{ who: id, text: l[0] }, { who: id, text: l[1], options: ['Let us fight!', 'Not today.'] }], rounds: [{ title: F.name.toUpperCase(), sub: F.sub, foes: [{ ...F, w: c > 15 ? { iron: 1 } : null, coins: 10 }], boss: true }], coins: rich, win: id === 'vane' ? 'Vane closes his black book. "Ink, then."' : 'Rust laughs so hard that he falls into his own boat. "AGAIN! NEXT TIME!"', lose: id === 'vane' ? 'Vane: "Pencil. For now." The grey ship disappears in the fog.' : 'Rust: "Keep your fox! It looks better on YOUR ship!"', rival: id }; }
  if (id === 'masks') {
    const first = !hero.seen.council, A = WHO.admiral_a, nine = { model: 'mask_a', name: 'Number Nine', sub: 'The best of the White Masks', color: '#e8364a', moves: ['charge', 'whirl', 'leap'], hp: 1.25 * more, speed: 5.4, scale: 1.4, r: .8, q: .9, w: { iron: 1, sense: 1 }, coins: 16 };
    return { stage: ground('deck', c, { squad: 'mask' }), film: 'council', place: 'The White Masks', label: n => `Wave ${n + 1}`, next: n => first && n === 1 ? 'A white coat steps on board...' : 'One of them does not even breathe hard', rounds: [{ title: 'THE WHITE MASKS', sub: 'Secret agents. They have no names, only numbers', foes: ['grunt', 'grunt', 'gunner', 'grunt', 'grunt', 'gunner', 'grunt'] }, { title: 'NUMBER NINE', sub: nine.sub, foes: [nine, 'grunt', 'gunner', 'grunt'], boss: true }, ...(first ? [{ title: A.name.toUpperCase(), sub: 'The elders have sent him', foes: [{ ...A, hp: A.hp * .8 * more, coins: 30 }, 'grunt', 'grunt'], boss: true }] : [])],
      coins: rich * (first ? 3 : 1.7), win: first ? 'Morrow looks at the broken masks. "Tell your brother to run far." On to Blossom Isle!' : 'Number Nine folds his mask and steps backwards into the sea.', lose: first ? 'Morrow stops his men. "Not today. I also read the newspaper, and I do not believe it." You escape, and some coins are lost.' : 'Number Nine writes something down and leaves. Some coins are gone.', cost: true, fame: first ? 10 : 4, roll: first };
  }
  if (id === 'hunter') { const name = hunterOf(c); return { stage: ground('deck', c), place: 'Bounty hunters', label: n => `Wave ${n + 1}`, rounds: [{ title: 'WE ARE BOARDED!', sub: `${name} and a crew that wants your bounty`, foes: ['grunt', 'grunt', 'gunner', 'grunt', 'gunner', ...(c > 10 ? ['brute'] : []), ...(c > 16 ? ['grunt', 'gunner', 'brute'] : [])] }, { title: name.toUpperCase(), sub: 'Alive is nice. The paper does not insist on it', foes: [{ ...F, name, hp: F.hp * more }, 'grunt', 'grunt'], boss: true }], coins: rich * 1.3, win: `${name} jumps into the sea and swims away.`, lose: `${name} takes part of your coins. "The rest next time."`, cost: true, fame: 2 }; }
  return { stage: ground('deck', c, { squad: 'navy' }), place: 'Navy attack', label: () => 'Admiral!', admiral: true, rounds: [{ title: F.name.toUpperCase(), sub: F.sub, foes: [{ ...F, hp: F.hp * more, coins: 30 }, 'grunt', 'gunner', 'grunt', 'gunner', 'grunt'], boss: true }], coins: rich * 2.5, win: `${F.name} puts the white coat straight and leaves. "Double the number on the poster."`, lose: `${F.name}: "Not even worth a cell." You barely escape, and some coins are lost.`, cost: true, fame: 8, roll: true };
}
// for the Wanted screen
export const chasers = c => c < 5 ? 'The higher the bounty, the more people look for you.' : c < 17 ? 'Bounty hunters have seen these too. They follow your ship, and some climb on board.' : c < 21 ? 'Your bounty is so high now that an ADMIRAL is looking for you.' : 'Two Admirals are out at sea, and both know your name.';