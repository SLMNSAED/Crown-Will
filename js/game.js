import * as THREE from './vendor/three.module.min.js';
import { loadModels, makeChar, makeStatic, rubberArm, rubberFist, makeBlade, IRON } from './models.js';
import { animate, animState } from './anim.js';
import { buildWorld, stage, STAGES, LAST, BIG, OFF } from './world.js';
import { HANDS, FORMS, WILDS } from './isles.js';
import { makeMates, rankOf, xpFor, MATE_MOVES, MAX_RANK, RANK_ULT, RANK_SKILL, RANK_BIG, CLOUD_AT } from './mates.js';
import { makePlaces } from './places.js';
import { Voyage } from './voyage.js';
import { CREW, GUESTS } from './crew.js';
import { SAGAS, PEOPLE, WILLS, WILL_AT, willBy, willNext, mateWill, BOSS_WILL, STANDS, MATE_WILL, MATE_OPEN } from './story.js';
import { guide, forget } from './guide.js';
import { makeTutor } from './tutor.js';
import { makeDash } from './dash.js';
import { makeStrike } from './strike.js';
import { makeImpact } from './impact.js';
import { FRUITS, RARITY, STYLES, DRIVES, GEARS, AWAKENING, LOGIA, TYPES, TYPE_HP, typeOf, driveOf, ROLL_COST, MAX_FRUIT, rollFruit } from './fruits.js';
import { BLADES, GRADES, CLASSES, BLACK_AT, PLAIN_STEEL, fixBlades, forged, isBlack, statsOf, tells, ARTS, familyOf } from './blades.js';
import { makeClash } from './clash.js';
import { makeFinish } from './finish.js';
import { makeWake } from './wake.js';
import { Fx } from './fx.js';
import { makePowers } from './powers.js';
import { Aboard } from './aboard.js';
import { bounty, poster, setFame } from './bounty.js';
import { makeScenes } from './scenes.js';
import { OUTFITS } from './outfits.js';
import { STONES, ROAD } from './stones.js';
import { WHO, HELP, PAIR, COMMANDERS, ARRIVE, CUP_FROM, ROUNDS, WARN, cupFee, cupCoins, cupList, colosseum, ground, seaEvent, seaBout, chasers, ENDLESS_FROM, endlessRun, journeyRun, rushRun, HALO, NIGHT_FROM, nightCoins, knightNight } from './bouts.js';
import { PAST } from './past.js';
import { FIGHTERS, DUELS, makeDuo } from './duo.js';
import { initSound, play as play0, music, note, setMuted, pauseSound } from './sound.js';
import { makeCoop } from './coop.js';
import { makeDrake } from './drake.js';
import { makeBird } from './bird.js';
import { makeChange } from './change.js';
import { makeRobot } from './robot.js';
import { makeGloom, DARK, PALE } from './gloom.js';
import { makeVenom, VENOM } from './venom.js';
import { makeGiants } from './forms.js';
import { makeStrings } from './strings.js';
import { makeArts } from './arts.js';
import { GIFT } from './gifts.js';
import { makeFires, BALL } from './bluefire.js';
import { addEffects, beamMaterial, beamTick } from './vfx.js';
import { domeGeo } from './newfruits.js';
import { UI, input } from './ui.js';
import { letters } from './letters.js';

// ------------------------------------------------------------------ numbers to tune the game
const KINDS = {
  grunt: { hp: 42, speed: 4.5, r: .45, scale: 1, dmg: 11, range: 1.75, wind: .42, rest: .6, coins: 3, score: 100 },
  gunner: { hp: 32, speed: 3.3, r: .45, scale: 1, dmg: 12, range: 9, wind: .7, rest: 1.1, coins: 4, score: 150 },
  brute: { hp: 150, speed: 2.9, r: .75, scale: 1.3, dmg: 24, range: 2.7, wind: .75, rest: .8, coins: 9, score: 350, heavy: true },
  elite: { hp: 330, speed: 4, r: .95, scale: 1.62, dmg: 15, range: 3.8, wind: .7, rest: 1, coins: 18, score: 900, heavy: true, color: '#ff4a6a', q: 1.2, moves: ['charge', 'leap', 'whirl', 'cleave'] },      // the captain's right hand, one wave before the captain
  right: { hp: 330, speed: 4.4, r: .8, scale: 1.45, dmg: 14, range: 3.8, wind: .7, rest: .85, coins: 16, score: 900, heavy: true, color: '#ff4a6a', q: 1.15, moves: ['charge', 'cleave'] },      // the two hands of the captain: name, looks and attacks come from isles.js
  left: { hp: 290, speed: 4, r: .85, scale: 1.4, dmg: 13, range: 3.8, wind: .7, rest: .95, coins: 14, score: 800, heavy: true, color: '#ffb52e', q: 1.2, moves: ['leap', 'cleave'] },
  // the captains: one at the end of every island
  fizz: { hp: 860, speed: 4, r: .85, scale: 1.55, dmg: 14, range: 3.8, wind: .7, rest: .9, coins: 40, score: 1600, heavy: true, boss: true, color: '#ff6a2b', q: 1.15, moves: ['whirl', 'volley', 'leap'] },
  moray: { hp: 1120, speed: 3.6, r: 1.1, scale: 1.65, dmg: 13, range: 3.8, wind: .7, rest: 1.05, coins: 46, score: 2000, heavy: true, boss: true, color: '#4fd0a8', q: 1.05, moves: ['charge', 'leap', 'whirl'] },
  brandt: { model: 'navy_c', hp: 1300, speed: 3.5, r: 1.15, scale: 1.75, dmg: 15, range: 3.8, wind: .7, rest: .85, coins: 47, score: 2100, heavy: true, boss: true, color: '#5aa8e0', q: 1.05, moves: ['rain', 'charge', 'leap'] },
  talon: { hp: 1700, speed: 5, r: .85, scale: 1.5, dmg: 16, range: 3.8, wind: .6, rest: .6, coins: 55, score: 2700, heavy: true, boss: true, color: '#ffd23c', q: .9, moves: ['charge', 'leap', 'whirl', 'charge'] },
  lumen: { hp: 2700, speed: 4.2, r: .9, scale: 1.6, dmg: 17, range: 3.8, wind: .7, rest: .7, coins: 58, score: 2900, heavy: true, boss: true, color: '#ffe98a', q: .95, moves: ['beam', 'volley', 'beam', 'leap'] },
  warden: { hp: 1900, speed: 3.4, r: 1.25, scale: 1.75, dmg: 17, range: 3.8, wind: .75, rest: .8, coins: 58, score: 2900, heavy: true, boss: true, color: '#a832e0', q: 1.05, moves: ['hydra', 'whirl', 'pool', 'leap', 'charge'] },
  aurel: { hp: 2100, speed: 4, r: 1.1, scale: 1.7, dmg: 18, range: 3.8, wind: .7, rest: .7, coins: 62, score: 3100, heavy: true, boss: true, color: '#ffd23c', q: 1, moves: ['charge', 'beam', 'leap', 'rain'] },
  kestrel: { hp: 1800, speed: 5, r: .8, scale: 1.45, dmg: 15, range: 3.8, wind: .6, rest: .65, coins: 60, score: 3000, heavy: true, boss: true, color: '#8fc4a8', q: .95, moves: ['charge', 'whirl', 'leap'] },
  kragg: { hp: 2050, speed: 3.9, r: 1.15, scale: 1.7, dmg: 18, range: 3.8, wind: .7, rest: .7, coins: 62, score: 3100, heavy: true, boss: true, color: '#7fc4ff', q: 1, moves: ['charge', 'whirl', 'rain'] },
  corvo: { hp: 2300, speed: 4.4, r: .95, scale: 1.65, dmg: 18, range: 3.8, wind: .7, rest: .65, coins: 66, score: 3300, heavy: true, boss: true, color: '#4fe0a8', q: .95, moves: ['fingers', 'puppet', 'spears', 'twin', 'leap', 'whip'] },
  treacle: { hp: 2400, speed: 3.6, r: 1.2, scale: 1.75, dmg: 18, range: 3.8, wind: .7, rest: .7, coins: 68, score: 3400, heavy: true, boss: true, color: '#ff8abf', q: 1, moves: ['whirl', 'rain', 'leap'] },
  onigar: { hp: 2800, speed: 3.9, r: 1.25, scale: 1.85, dmg: 19, range: 3.8, wind: .7, rest: .65, coins: 75, score: 3900, heavy: true, boss: true, color: '#a06bff', q: .95, moves: ['leap', 'charge', 'whirl', 'rain'] },
  unitzero: { hp: 2500, speed: 4, r: 1.1, scale: 1.7, dmg: 19, range: 3.8, wind: .7, rest: .65, coins: 72, score: 3700, heavy: true, boss: true, color: '#3fe0f0', q: .95, moves: ['beam', 'volley', 'charge', 'rain'] },
  skoldir: { hp: 2800, speed: 3.6, r: 1.3, scale: 1.95, dmg: 19, range: 3.8, wind: .75, rest: .7, coins: 78, score: 4000, heavy: true, boss: true, color: '#ffd9a0', q: 1, moves: ['leap', 'whirl', 'charge'] },
  barlo: { model: 'brute', hp: 740, speed: 3.2, r: 1.1, scale: 1.85, dmg: 15, range: 3.8, wind: .7, rest: .95, coins: 40, score: 1500, heavy: true, boss: true, color: '#ffb52e', q: 1.2 },
  gallow: { hp: 1000, speed: 4.2, r: .9, scale: 1.65, dmg: 14, range: 3.8, wind: .7, rest: .85, coins: 42, score: 1700, heavy: true, boss: true, color: '#d0506e', q: 1.1, moves: ['charge', 'leap', 'volley'] },
  pincer: { hp: 1250, speed: 3.3, r: 1.2, scale: 1.7, dmg: 16, range: 3.8, wind: .7, rest: .85, coins: 45, score: 1900, heavy: true, boss: true, color: '#ff6a4a', q: 1.1, moves: ['charge', 'whirl', 'leap'] },
  khepra: { hp: 1500, speed: 4, r: .95, scale: 1.6, dmg: 16, range: 3.8, wind: .7, rest: .75, coins: 52, score: 2400, heavy: true, boss: true, color: '#ffc04a', q: 1, moves: ['volley', 'rain', 'charge'] },
  magda: { hp: 1750, speed: 3.5, r: 1.15, scale: 1.65, dmg: 17, range: 3.8, wind: .7, rest: .75, coins: 55, score: 2600, heavy: true, boss: true, color: '#ff8a2b', q: 1.05, moves: ['whirl', 'rain', 'leap'] },
  mortessa: { hp: 1850, speed: 4.1, r: .95, scale: 1.65, dmg: 17, range: 3.8, wind: .7, rest: .7, coins: 57, score: 2800, heavy: true, boss: true, color: '#7dffb0', q: 1, moves: ['volley', 'whirl', 'leap'] },
  raiko: { hp: 2050, speed: 3.6, r: 1.15, scale: 1.65, dmg: 18, range: 3.8, wind: .7, rest: .7, coins: 60, score: 3000, heavy: true, boss: true, color: '#ffe14a', q: 1, moves: ['rain', 'volley', 'leap'] },
  glacia: { hp: 1400, speed: 4, r: .95, scale: 1.6, dmg: 16, range: 3.8, wind: .7, rest: .75, coins: 50, score: 2200, heavy: true, boss: true, color: '#7fe3ff', q: 1 },
  volkar: { hp: 2300, speed: 3.5, r: 1.2, scale: 1.7, dmg: 18, range: 3.8, wind: .7, rest: .7, coins: 60, score: 3000, heavy: true, boss: true, color: '#ff6a1f', q: 1.05 },
  boss: { hp: 3000, speed: 3.6, r: 1.1, scale: 1.65, dmg: 19, range: 3.8, wind: .7, rest: .65, coins: 90, score: 5000, heavy: true, boss: true, color: '#ff6a3d', q: .95, moves: ['charge', 'leap', 'rain', 'whirl', 'volley'] },
};
const COMBO = [
  { time: .29, hit: .07, dmg: 10, range: 2.5, arc: 1.75 }, { time: .29, hit: .07, dmg: 11, range: 2.5, arc: 1.75 }, { time: .31, hit: .08, dmg: 12, range: 2.6, arc: 3.2 }, { time: .31, hit: .08, dmg: 13, range: 2.7, arc: 1.75 }, { time: .5, hit: .16, dmg: 26, range: 3, arc: 2.2 },
], END = COMBO.length - 1;
// how the blows and the powers look is in clips.js
export const SHOP = {
  blade: { name: 'Strength', text: '+8% damage' }, body: { name: 'Body', text: '+12 max HP' },
  boots: { name: 'Boots', text: '+3% run speed' }, purse: { name: 'Purse', text: '+10% coins' },
};
export const shopCost = l => Math.round(40 * (l + 1) ** 1.35);

const SAVE = 'pirate-slash-arena';
export const save = { coins: 0, best: 0, bestScore: 0, wins: 0, muted: false, fruit: null, fruits: {}, tickets: 1, cleared: 0, v: 3, team: [], mates: {}, xp: null, tasks: {}, seen: {}, will: { sense: 0, iron: 0, crown: 0 }, tut: {}, tutor: 0, loot: {}, outfit: 'coat', outfits: { coat: 1 }, stones: {}, roads: {}, sea: {}, rival: {}, past: {}, party: 0, cups: 0, fame: 0, shop: { blade: 0, body: 0, boots: 0, purse: 0 } };
const FRESH = JSON.stringify(save); let fires, impact, dash, tutor, strike, clash, finish, coop, drake, bird, robot, gloom, gloom2, tox, tox2, giants, strings, arts, change, fire, hush = 0; const play = (n, ...a) => { if (n === 'special' && G.time < hush) return; coop?.sound(n); return play0(n, ...a); };
try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s) { const shop = { ...save.shop, ...s.shop }; Object.assign(save, s); save.shop = shop; save.hard ??= s.cleared > 5 ? 2 : 1; if (s.v !== 3) { save.v = 3; save.cleared = 0; save.team = []; delete save.perks; } } } catch {}      // the story is new: older saves start it from chapter 1 and keep fruits, coins and upgrades
// a fruit that is no longer in the game gives a free roll instead
function fixFruits(s) { for (const k in s.fruits) if (!FRUITS[k]) { delete s.fruits[k]; s.tickets = (s.tickets || 0) + 1; } if (s.fruit && !FRUITS[s.fruit]) s.fruit = Object.keys(s.fruits)[0] || null; }
fixFruits(save);
const TEAM = 3;                                            // how many of the crew fight at your side
const far = () => !!STAGES[save.cleared]?.alone;           // the chapters in which the crew is lost
const joined = () => STAGES.filter(s => s.mate && s.i < save.cleared).map(s => s.mate); save.team = save.team.filter(k => joined().includes(k)); for (const k of ['renzo', 'basil', 'pip', ...joined()]) if (save.team.length < TEAM && joined().includes(k) && !save.team.includes(k)) save.team.push(k);
if (!save.xp) { save.xp = {}; for (const s of STAGES) if (s.mate && s.i < save.cleared) save.xp[s.mate] = (save.cleared - s.i) * 45; }      // older saves: who sailed along for long has learned something
fixBlades(save); setFame(save.fame); const suit = () => OUTFITS[save.outfit]?.model || 'hero';
export const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch {} };

const me = () => G.as || save.fruit, myFruit = () => FIGHTERS[G.as] || FRUITS[save.fruit] || FRUITS.tide;      // G.as = the mate you play right now instead of the captain
// ------------------------------------------------------------------ setup
const mobile = matchMedia('(pointer: coarse)').matches, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// old graphics cards get the light mode at once (add ?low=1 or ?low=0 to the address to force it)
const low = (() => { const q = new URLSearchParams(location.search).get('low'); if (q) return q === '1'; try { const gl = document.createElement('canvas').getContext('webgl'), d = gl.getExtension('WEBGL_debug_renderer_info'), n = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; gl.getExtension('WEBGL_lose_context')?.loseContext(); return /HD Graphics( [2-6]\d{2,3}| Family|\W*\()|SwiftShader|Mali-[4T]|Adreno \(TM\) [345]/i.test(n); } catch { return false; } })();
let renderer, scene, cam, world, fx, ratio, W = 1, H = 1;
const G = { mode: 'load', area: 1, cx: 0, lo: -18, hi: 18, walk: null, pools: [], storm: null, time: 0, stop: 0, slow: 0, shake: 0, zoom: 1, wave: 0, queue: [], timers: [], care: {}, cine: null, ck: 0, spawnT: 0, coins: 0, score: 0, kos: 0, combo: 0, comboT: 0, fields: [], up: {}, taught: 0, teachT: 0, gift: 0, trial: null, foes: [], shots: [], drops: [], props: [], zones: [], vis: [], mates: [], crew: [], met: new Set(), hero: null, boss: null, clearT: 0 };
const DRAGON = AWAKENING.map(a => a && { ...a, reach: a.reach + .55, def: a.def - .08 });      // as a dragon you reach further and take less
const TITAN = AWAKENING.map(a => a && { ...a, dmg: a.dmg, rate: a.rate * .84, run: a.run * .95, reach: a.reach + .5, def: a.def - .13 });      // the robot of scrap: slow, hard and heavy
const el = k => !G.as && save.fruit === k ? (G.hero?.drive > 3 ? 3 : G.hero?.drive ? 2 : 1) : 0, pct = k => FRUITS[k].pct[el(k) - 1] / 100;      // el = level of a fruit's power, 0 if you do not have it
const PLAIN = { dmg: 1, rate: 1, run: 1, big: 1, reach: 1, def: 1 }, shaped = () => ['dragon', 'phoenix', 'magnet', 'thunder', 'venom', 'fox'].includes(save.fruit), D = () => (awake() && shaped() ? (save.fruit === 'magnet' ? TITAN : DRAGON)[awake()] : AWAKENING[awake()]) || DRIVES[G.hero?.drive] || PLAIN, armed = () => myFruit().style === 'sword';
// the type of the fruit (fruits.js, TYPES) and the sword in the hand (blades.js). In a duel every sword is the same
const kindNow = () => G.as ? null : typeOf(save.fruit, save.cleared), quick = () => (({ power: .9, special: .95 })[kindNow()] || 1) * (el('clock') ? 1 - pct('clock') : 1), baseHp = () => (100 + save.shop.body * 12 + 8 * save.cleared) * (TYPE_HP[kindNow()] || 1);
let steelKey = '', steelIs = PLAIN_STEEL; const steelNow = () => { if (G.as || !armed() || coop?.duel) return PLAIN_STEEL; const k = save.blade + (save.steel[save.blade] >= BLACK_AT); if (k !== steelKey) { steelKey = k; steelIs = statsOf(save, save.blade); } return steelIs; };
// only the Rubber Fruit has Drives; every other fruit has the Awakening (h.drive = 5) with a level from 1 to 4
const rub = () => !G.as && save.fruit === 'rubber', awake = () => G.hero?.drive === 5 && !rub() ? clamp(can.drive - 1, 1, 4) : 0;
const moveNow = w => { const n = G.as ? 0 : G.hero.drive; return n && rub() ? WAKE.GEAR[n][w - 1] : awake() >= w ? WAKE.WOKE[save.fruit][w - 1] : (w === 2 ? MOVES2 : MOVES)[me()]; };
const moveKey = w => { const n = G.as ? 0 : G.hero.drive, k = 'ER'[w - 1]; return n && rub() ? k + n : awake() >= w ? k.toLowerCase() : k; };      // which clip belongs to moveNow
const ultNow = () => { const n = G.as ? 0 : G.hero.drive; return n && rub() ? WAKE.GULT[n] : awake() > 3 ? WAKE.WULT[save.fruit] : ULTS[me()]; };
// the names of E, R, F and Q right now
export const names = () => { const F = myFruit(), n = G.as ? 0 : G.hero?.drive || 0, g = n && rub() ? GEARS[n] : null, a = awake(); return { e: g ? g.move[0] : a ? F.woke[0][0] : F.move, r: g ? g.move2[0] : a > 1 ? F.woke[1][0] : F.move2, q: g ? g.ult : F.ult, f: !can.drive ? '' : n === 5 ? (rub() || a > 2 ? F.awake : F.form || 'Awakened') : n ? F.drives[n - 2] : rub() ? 'Drive' : F.form || 'Awakening', next: rub() && n && n < can.drive ? 'Drive ' + (n + 1) : '', gears: rub() ? can.drive : 0, third: rub() || a > 2, x: G.mode !== 'play' || flowLv() < 4 ? '' : flowLv() > 4 ? 'Galaxy' : 'Flow Fist', z: (G.mode === 'play' && arts?.names()?.Z.name) || '', sx: (G.mode === 'play' && arts?.names()?.X.name) || '' }; };
// the voice of the fruit (js/sound.js): k = 1 and 2 for the powers, 3 for the great ones. The plain sound of a power is silent for that moment
const voice = k => { play(`f_${me()}${k}`); hush = G.time + .25; };
// the sound of a blow without and with an enemy: steel, fists or claws
const AIR = { sword: ['sw1', 'sw2', 'sw3', 'whirl', 'swL'], fist: ['fist1', 'fist2', 'fist1', 'fist2', 'fistL'], kick: ['fist2', 'fist1', 'fist2', 'fist1', 'fistL'], claw: ['claw', 'claw', 'claw', 'claw', 'clawL'] }, HITS = { sword: ['cut', 'cutL'], fist: ['thud', 'thudL'], kick: ['thud', 'thudL'], claw: ['rip', 'thudL'] };
// what the story has opened so far (G.gift = something that awakened in this very fight, G.up = levels of Will learned in this very fight)
const level = k => { const l = Math.max(willBy(k, save.cleared), G.up[k] || 0); return l && Math.max(l, save.will[k] || 0); };      // 0 = not known. Will grows in the fights of the story (WILL_AT); save.will = what older saves have trained
export const powers = () => G.as ? { move2: true, drive: 0, crown: 0, sense: G.as === 'basil' && save.mates.basil > 1 ? save.mates.basil - 1 : 0, iron: save.mates[G.as] || 0 } : ({ move2: save.cleared > 4, drive: Math.max(driveOf(save.cleared), +G.gift || 0, shaped() ? 2 : 0) /* whoever has the Dragon, the Phoenix or the Magnet Fruit can change from the first day */, crown: Math.max(level('crown'), G.gift === 'crown' ? 1 : 0), sense: level('sense'), iron: level('iron') });
// Iron Will 4 = Flow Fist, 5 = Galaxy Breaker
const flowLv = () => G.as ? 0 : can.iron, iron3 = () => Math.min(3, can.iron);
let can = powers(); const refresh = () => { for (const id in MATE_WILL) save.mates[id] = Math.max(save.mates[id] || 0, mateWill(id, save.cleared)); can = powers(); };      // the Will of the crew grows with the story too
let voyage, aboard, scenes;
const camAt = new THREE.Vector3(), camLook = new THREE.Vector3();

function resize() {
  W = innerWidth; H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H); cam.aspect = W / H; cam.fov = W < H ? 58 : 48; cam.updateProjectionMatrix();
}

const putHat = ch => { const hat = makeStatic('strawhat', { shadow: false }); hat.position.set(0, .27, 0); ch.bones.head.add(hat); ch.hat = hat; };
function body(id) {                                        // the captain, or the mate you play in a duel
  const ch = animState(makeChar(id || suit())), thick = id ? 1.18 : 1; scene.add(ch.root); if (!id) { putHat(ch); ch.armed = armed(); steel(ch, save.blade, isBlack(save, save.blade)); ch.bones.weapon.scale.setScalar(ch.armed ? 1 : .001); }
  ch.coat = ironCoat(ch, id || 'hero', thick); return ch;
}
// puts a sword of its own into the hand: the bone of the old one stays, but tiny, and ch.bones.weapon is the new one from now on
const EDGE = { moon: .68, judge: .19, cross: .19, saw: .15 }, NIGHT = new THREE.MeshPhongMaterial({ color: '#1d1826', specular: '#ff6a7a', shininess: 60 }), NIGHTLINE = new THREE.MeshBasicMaterial({ color: '#5a0f1e', side: THREE.BackSide }), RACK = Object.keys(BLADES);
const bladeOver = (ch, mat, line) => makeBlade(ch.blade ? 'blade_' + ch.blade : ch.name, 'weapon', EDGE[ch.blade] || .13, mat, line);
function steel(ch, k, black) {
  const real = ch.grip ||= ch.bones.weapon, was = ch.bones.weapon.scale.x; ch.night?.removeFromParent(); ch.night = null; if (ch.bones.weapon !== real) ch.bones.weapon.removeFromParent(); ch.bones.weapon = real; ch.blade = null;
  if (k !== 'cutlass' && BLADES[k]) { const w = new THREE.Group(); real.scale.setScalar(.001); w.position.copy(real.position); w.rotation.order = real.rotation.order; w.userData.y0 = real.userData.y0; w.add(makeStatic('blade_' + k, { shadow: !low })); real.parent.add(w); ch.bones.weapon = w; ch.blade = k; }
  ch.bones.weapon.scale.setScalar(was); if (black && BLADES[k].cls !== 'black') { ch.night = bladeOver(ch, NIGHT, NIGHTLINE); ch.bones.weapon.add(ch.night); }
  const i = ch.coat?.findIndex(o => o.userData.steel) ?? -1; if (i >= 0) { const o = ch.coat[i], n = bladeOver(ch, coatMat, coatLine); n.userData.steel = 1; n.visible = o.visible; o.removeFromParent(); ch.bones.weapon.add(n); ch.coat[i] = n; }
}
const steelNo = () => G.hero.ch.armed && !G.as ? RACK.indexOf(save.blade) + (isBlack(save, save.blade) ? 100 : 0) : 0;      // what a friend has to know about it
function arm(k) { if (!save.blades[k]) return; save.blade = k; wear(save.outfit); }
// who beats many enemies with Iron Will on the blade makes it black for ever
function temper(f) { if (G.as || !armed() || !can.iron || f.byMate || coop?.duel || isBlack(save, save.blade)) return; const k = save.blade; save.steel[k] = (save.steel[k] || 0) + 1; if (save.steel[k] < BLACK_AT) return; store(); later(.8, () => { steel(G.hero.ch, k, true); play('haki3'); play('ult'); fx.ring(G.hero.x, .15, G.hero.z, 5, '#c01828', .5); fires.get('haki').crash(G.hero.x, G.hero.z, 3); UI.banner('BLACK BLADE!', `${BLADES[k].name} has drunk so much Iron Will that it stays black for ever: +5% damage`); }); }
// ---- the duel with the right hand: you play Renzo or Basil, and the captain fights at their side
function playAs(id) {
  const h = G.hero, old = h.ch, was = G.as, i = G.mates.findIndex(m => m.id === (id || 'hero')); if (id === was) return; const at = i >= 0 ? G.mates[i] : { x: h.x + 1.6, z: h.z + 1 };
  if (id) G.asBack = { hp: h.hp, ult: h.ult, mate: i >= 0 }; if (i >= 0) { at.ch.dispose(); G.mates.splice(i, 1); } G.as = id; refresh(); h.ch = body(id); old.dispose(); strike.stop(h); h.horns = null; Object.assign(h, { state: 'free', big: 1, y: 0, act: null, drive: 0, special: 0, special2: 0, driveCd: 0, will: 0, impact: 0, gal: 0, imp: undefined, sense: 0, counter: 0, flash: 0, hide: 0, inv: 1.5 });
  if (id) { h.hp = h.maxHp; h.ult = 50; addMate('hero', at.x, at.z); } else { h.hp = Math.max(G.asBack.hp, h.maxHp * .5); h.ult = G.asBack.ult; if (G.asBack.mate) addMate(was, at.x, at.z); }
  fx.dust(h.x, h.z, 10, 4); h.ch.root.position.set(h.x, 0, h.z); h.ch.root.rotation.y = h.yaw; UI.hud(G, save);
}
const duelBar = () => { const f = G.duel?.f; UI.boss(f?.alive ? G.duel.D.name : null, f ? f.hp / f.maxHp : 1); };
function askDuel(begin) {
  const D = DUELS[stage.id], who = D.self ? [] : ['renzo', 'basil'].filter(k => joined().includes(k)); let pick = null; G.duel = { D, f: null }; G.queue = D.self ? ['right'] : ['right', 'grunt', 'gunner', 'grunt', 'grunt', 'gunner', 'grunt'];
  talk([...(D.self || []).map(([who, text]) => ({ who, text })), ...(D.self ? [] : [1])].map(t => t !== 1 ? t : { who: 'log', text: D.say, options: [...who.map(k => `${CREW[k].name} takes this one.`), 'I do it myself.'], pick: k => { pick = who[k] || null; } }), () => { G.mode = 'play'; if (pick && G.mates.every(m => m.id !== pick)) addMate(pick, G.hero.x + 2, G.hero.z); if (pick) playAs(pick); UI.show('hud'); input.clear(); begin(pick); }, false);
}
function newHero() {
  G.hero?.ch.dispose(); G.as = null;
  refresh(); const maxHp = Math.round(baseHp()), ch = body(null);
  G.hero = { ch, base: baseHp(), big: 1, revived: false, counter: 0, foresee: 0, x: 0, z: 2, y: 0, vx: 0, vz: 0, yaw: 0, r: .45, hp: maxHp, maxHp, inv: 0, state: 'free', t: 0, step: 0, chain: 0, dashCd: 0, special: 0, special2: 0, drive: 0, driveT: 0, driveCd: 0, will: 0, sense: 0, ult: 0, flash: 0, hitDone: false, dirX: 0, dirZ: 1, trail: 0 };
}
const coatShape = r => new THREE.LatheGeometry([[.001, -.325 - r], [.05 + r, -.31 - r], [.084 + r, -.25], [.075 + r, -.19], [.068 + r, -.17], [.079 + r, 0], [.05 + r, .035 + r], [.001, .04 + r]].map(p => new THREE.Vector2(...p)), 12), coatGeo = coatShape(0), coatGeo2 = coatShape(.016), coatMat = new THREE.MeshPhongMaterial({ color: '#221a30', specular: '#b9a0ff', shininess: 46 }), coatLine = new THREE.MeshBasicMaterial({ color: '#a01432', side: THREE.BackSide });
// the black of the Iron Will: arms (Basil: legs) and the blade; Renzo has a second sword in the left hand
function ironCoat(ch, id, thick = 1, on = false) {
  const l = id === 'basil' ? ['shinL', 'shinR'].map(b => { const g = makeBlade(ch.name, b, -9, coatMat, coatLine); ch.bones[b].add(g); return g; }) : ['foreL', 'foreR'].map(b => { const g = new THREE.Group(); for (const [geo, mat] of [[coatGeo, coatMat], [coatGeo2, coatLine]]) g.add(new THREE.Mesh(geo, mat)); g.scale.set(thick, 1, thick); ch.bones[b].add(g); return g; });
  if (id !== 'basil') for (const [b, from] of id === 'renzo' ? [['weapon', .13], ['foreL', .24]] : [['weapon', .13]]) if (ch.bones[b]) { const g = b === 'weapon' && ch.blade ? bladeOver(ch, coatMat, coatLine) : makeBlade(ch.name, b, from, coatMat, coatLine); if (b === 'weapon') g.userData.steel = 1; ch.bones[b].add(g); l.push(g); }
  for (const g of l) g.visible = on; return l;
}
IRON.on = () => can?.iron > 0 || G.hero?.drive === 4;
const heroDmg = () => (1 + .08 * save.shop.blade) * (1 + .055 * save.cleared) * (el('dragon') ? 1 + pct('dragon') : 1) * D().dmg * [1, 1.2, 1.27, 1.34][iron3()] * (can.crown > 3 ? 1.15 : 1) * (G.care.train ? 1.12 : 1) * steelNow().dmg * (kindNow() === 'man' ? 1.04 : 1);      // you grow with every chapter
const moveDmg = () => heroDmg() * (G.as ? 1.2 : 1 + .12 * ((save.fruits[save.fruit] || 1) - 1));
const heroSpeed = () => 7 * (1 + .03 * save.shop.boots + .006 * save.cleared) * D().run * (G.care.food ? 1.1 : 1) * (el('light') ? 1 + pct('light') : 1);
const attackRate = () => (1 + .012 * save.cleared) * D().rate * steelNow().rate;
export const specialTime = () => 5 * .985 ** save.cleared * quick() * (G.hero?.drive === 5 ? .55 : G.hero?.drive === 2 ? .6 : 1);
const TIME2 = 9, DRIVE_ON = [0, 0, 14, 11, 12, 17], DRIVE_CD = [0, 0, 7, 10, 13, 16], WAKE_CD = 5, willCd = () => [20, 20, 15, 12, 8][can.crown], senseCd = () => [7, 7, 5, 4][can.sense];      // seconds; WAKE = the Awakening and its own power
export const waits = () => { const h = G.hero; return { special: h.special / specialTime(), special2: h.special2 / TIME2, third: names().third, gear: h.drive ? 0 : h.driveCd / (h.driveMax || 1), form: h.drive === 5 ? names().third ? h.wake / WAKE_CD : 0 : h.drive ? 0 : h.driveCd / (h.driveMax || 1), will: h.will / willCd(), impact: Math.max(0, h.impact || 0) / (h.impactMax || 1), sz: arts.wait(h, 'Z'), sx: arts.wait(h, 'X'), ult: 1 - h.ult / 100 }; };

// ---- the three parts of an island: 0 = village, 1 = the wilds (the old arena), 2 = the captain's keep. A wave stays in one part; then the way to the next one opens
const lo = () => stage.land ? G.lo : stage.x0, hi = () => stage.land ? G.hi : stage.x1, cx = () => stage.land ? G.cx : 0, SPAN = 13.3 * BIG;
function setArea(k, from = k) { G.area = k; G.cx = (k - 1) * OFF; G.lo = (from - 1) * OFF - SPAN; G.hi = G.cx + SPAN; }
const areaOf = n => { if (!stage.land) return 1; const w = (n - 1) % stage.waves + 1; return w === stage.waves ? 2 : stage.train ? 1 : w <= Math.floor((stage.waves - 1) / 2) ? 0 : 1; };
const placeName = k => k === 1 ? WILDS[stage.id] || 'The wilds' : k ? `The keep of ${stage.bossName}` : 'The village';
function openWay(k) { G.walk = k; setArea(k, 0); G.siege = 0; const x = (k - 1) * OFF - OFF / 2; G.sign = makeStatic('sign'); G.sign.position.set(x - 3, 2.2, -2.6); scene.add(G.sign); UI.banner('THE WAY IS OPEN!', `Go right: ${placeName(k)}`); UI.goal(`${placeName(k)} >>`); play('win'); store(); }
function endWalk() { G.walk = null; G.sign?.removeFromParent(); G.sign = null; UI.goal(null); }
const rank = m => GUESTS[m.id] ? 5 : rankOf(save.xp[m.id]);
function gainXp(id, n) { if (!CREW[id]) return; const a = rankOf(save.xp[id]); save.xp[id] = Math.min(xpFor(MAX_RANK), (save.xp[id] || 0) + n); const b = rankOf(save.xp[id]); if (b <= a) return; const m = G.mates.find(o => o.id === id); if (m) { m.hp = mateHp(m); fx.ring(m.x, .15, m.z, 3.4, '#ffd23c', .5); fx.burst(m.x, 1, m.z, '#ffd23c', 16, 7); fx.num(m.x, 2.4, m.z, `LEVEL ${b}!`, 'crit'); } play('pick'); const M = MATE_MOVES[id]; UI.toast2(`${CREW[id].name} reached level ${b}${b === RANK_ULT ? `. New ultimate: ${M.ult}!` : b === RANK_SKILL ? `. New move: ${M.skill2}!` : b === RANK_BIG ? `. ${M.ult} is much stronger now!` : ''}`); }

const clearVis = () => { for (const v of G.vis) { v.obj.removeFromParent(); v.end?.(); } G.vis = []; G.timers = []; G.cine = null; strike?.clear(); impact?.clear(); drake?.clear(); bird?.clear(); robot?.clear(); gloom?.clear(); gloom2?.clear(); tox?.clear(); tox2?.clear(); giants?.clear(); strings?.clear(); change?.clear(); fires?.clear(); };
function clearField() {
  clearVis(); clash.clear(); finish.clear(); tutor.stop(); endTrial(); endWalk(); places.leave(); G.bout = null; G.storm = null; M2.hideCloud(); setArea(1); if (G.as) playAs(null); G.school = null; G.stand = null; G.duel = null; for (const f of [...G.foes, ...G.mates, ...G.crew]) f.ch.dispose(); G.mates = []; G.crew = []; for (const a of [G.shots, G.drops, G.props, G.vis]) for (const o of a) o.obj.removeFromParent();
  G.foes = []; G.pools = []; G.shots = []; G.drops = []; G.props = []; G.zones = []; G.vis = []; G.queue = []; G.fields = []; G.boss = null; if (G.hero) { const h = G.hero; h.big = 1; h.ch.root.scale.setScalar(1); if (h.horns) h.horns.visible = false; } fx.clear(); UI.boss(null);
}

export function startRun() {                              // a new voyage from the last port
  if (!save.fruit) return UI.fruits(); if (!save.tutor && !save.cleared && !save.wins) return offerTutor();
  newHero(); Object.assign(G, { coins: 0, score: 0, kos: 0, best: 0 }); setSail(Math.min(save.cleared, LAST + 1) - 1);
}
// ---- the tutorial (tutor.js): offered before the first voyage, and always there on the title screen
function offerTutor() { UI.card({ title: 'First time at sea?', text: 'Learn the controls on a quiet beach. Eight short lessons, about two minutes. You can also start it later with the button "Tutorial".', pics: [['hero', 'You']], opts: [['Show me how to play', startTutor], ['I know it, set sail', () => { save.tutor = 1; store(); startRun(); }]] }); }
export function startTutor() {
  if (!save.fruit) return UI.fruits(); UI.fade(() => {
    newHero(); UI.sail(false); clearField(); world.fight(STAGES.find(x => x.train)); refresh(); rested(G.hero); Object.assign(G, { coins: 0, score: 0, kos: 0, best: 0, school: { tutor: true }, mode: 'play', wave: 1, combo: 0, stop: 0, slow: 0, won: false, zoom: 1, siege: 0, spawnT: 1 }); camAt.set(0, 6, 12); camLook.set(0, 1, 1); music('fight'); UI.show('hud'); input.clear(); tutor.begin(); UI.hud(G, save);
  });
}
function tutorDone() {
  const first = !save.tutor; save.tutor = 1; for (const k of ['move', 'hit', 'dash', 'power', 'ult']) save.tut[k] = 1; if (first) save.coins += 50; store(); G.mode = 'over'; music('title'); play('ult');
  UI.card({ title: 'You are ready!', text: 'Remember: red means danger, so dash. Hit out of a dash for the strong blow. Fill the gold bar for your ultimate.' + (first ? ' Here are 50 coins for the shop.' : ''), pics: [['hero', 'You']], opts: [['Set sail', startRun], ['Once more', startTutor], ['Back to port', toTitle]] });
}
function setSail(from, back) {                             // back = where the ship was before a fight on deck
  clearField(); G.mode = 'sail'; G.at = from; G.stop = G.slow = 0; const h = G.hero; h.hp = clamp(h.hp, 1, h.maxHp); G.care = {}; h.state = 'free'; h.y = 0; h.drive = 0; h.ch.mat.emissive.setScalar(0); input.clear(); G.crew = (far() ? [] : joined()).map(id => ({ id, C: CREW[id], ch: animState(makeChar(id)) })); refresh(); const next = STAGES[save.cleared]; world.ship(shipNow()); voyage.enter(from, save.cleared, h, G.crew, shipNow()); G.meet = back ? null : { id: seaEvent(save.cleared, save.sea), t: rnd(10, 15) }; if (G.meet?.id === 'masks' && !save.seen.council) G.meet.t = 5; UI.hud(G, save); UI.sail(true); music('sail');
  if (back) { G.care = back.care; voyage.back(back); if (back.mode === 'deck') { goAboard(); G.care = back.care; for (const m of G.crew) m.done = !!back.care[m.J?.key]; UI.care(back.care); } return; }
  const saga = next && (!save.cleared || STAGES[save.cleared - 1].saga !== next.saga); UI.banner(!next ? 'OPEN SEA' : saga ? SAGAS[next.saga].toUpperCase() : next.name.toUpperCase(), !next ? 'Visit any island again' : `Chapter ${next.i + 1}: ${next.title}`);
  const party = G.crew.length && save.cleared > (save.party || 0) && STAGES[save.cleared - 1];
  if ((next || party) && G.crew.length) goAboard();        // the crew is on board: the voyage begins on the big deck
  if (party) { save.party = save.cleared; store(); intoHall(party); if (next) hallNews = () => UI.banner(saga ? SAGAS[next.saga].toUpperCase() : next.name.toUpperCase(), `Chapter ${next.i + 1}: ${next.title}`); }      // after every chapter the crew celebrates first
}
// ---- the captain's hall behind the cabin door
let hallNews = null, doorBusy = false;
function intoHall(party) { hallNews = null; aboard.hall.enter(party || null); G.zoom = H < 460 ? .68 : .92; camLook.set(clamp(G.hero.x, -4.6, 4.4), 1.1, clamp(G.hero.z - .6, -1.8, .6)); input.clear(); music('party'); }
function cabin(on) {
  if (doorBusy || G.mode !== 'deck' || !!G.room === on) return; doorBusy = true; play('click'); UI.fade(() => { doorBusy = false; if (G.mode !== 'deck' || !!G.room === on) return; if (on) return intoHall(); aboard.hall.leave(); camLook.set(G.hero.x, 1.1, G.hero.z); input.clear(); music(aboard.tune); hallNews?.(); hallNews = null; });
}
// ---- from the ship on the map to life on the big deck and back
function goAboard() { voyage.below(); UI.pilot(false, false); G.mode = 'deck'; aboard.enter(G.crew, STAGES[save.cleared] || STAGES[LAST]); camLook.set(0, 1.1, 1.4); G.zoom = 1; input.clear(); UI.deck(true); music(aboard.tune); UI.hud(G, save); }
export function deckOrHelm() {
  if (G.mode === 'deck' && G.room) return cabin(false);
  if (G.mode === 'deck') UI.fade(() => { if (G.mode !== 'deck') return; aboard.leave(); calm(); G.mode = 'sail'; if (G.care.ship && !voyage.plus) { voyage.plus = true; voyage.hp += 3; } voyage.fast = !!G.care.guns; voyage.quick = G.care.helm ? 1.2 : 1; voyage.board(); input.clear(); UI.hud(G, save); UI.deck(false); UI.sail(true); music('sail'); });
  else if (G.mode === 'sail' && G.crew.length && !voyage.done) { if (voyage.foes.some(f => f.hp > 0 && f.d < 62)) return UI.toast('Not now! There is an enemy ship close to us.'); const care = G.care; UI.fade(() => { if (G.mode !== 'sail') return; goAboard(); G.care = care; for (const m of G.crew) m.done = !!care[m.J.key]; UI.care(care); }); }
}
function calm() {                                          // nothing of a fight on deck comes along to the helm
  const h = G.hero; clearVis(); for (const s of G.shots) s.obj.removeFromParent(); G.shots = []; G.fields = []; G.zones = []; G.stop = G.slow = 0; if (h.drive) { h.driveCd = h.driveMax = Math.min(28, h.debt || 10); h.debt = 0; } Object.assign(h, { drive: 0, hide: 0, big: 1, state: 'free', y: 0, long: 0 }); if (h.horns) h.horns.visible = false; h.ch.mat.emissive.setScalar(0); for (const b of ['foreL', 'foreR']) h.ch.bones[b].scale.setScalar(1);
}
const shipNow = () => save.cleared < 3 || far() ? 0 : save.cleared < 10 ? 1 : save.cleared < 19 ? 2 : 3;      // the small boat, the White Gull, the Golden Fox, Nine-Tail
export function visit(i) { if (!save.fruit) return UI.fruits(); newHero(); Object.assign(G, { coins: 0, score: 0, kos: 0, best: 0 }); dockAt(i); }
function dockAt(i) { UI.fade(() => enterStage(i)); }
function dock(i) { play('wave'); UI.fade(() => { if (G.mode === 'sail') { voyage.leave(); enterStage(i); } }); }
function enterStage(i) {
  clearField(); world.ship(shipNow()); world.fight(STAGES[i]); G.gift = 0; G.up = {}; G.taught = G.teachT = 0; G.fled = false; refresh(); const s = STAGES[i], h = G.hero; setArea(s.land && !s.train ? 0 : 1); places.enter(s); h.base = baseHp(); h.maxHp = Math.round(h.base * (G.care.tuft ? 1.2 : 1)); rested(h); h.ult = Math.max(h.ult, G.care.song ? 60 : 0); if (STANDS.includes(s.id)) putStand();
  save.at = i; store(); Object.assign(G, { mode: 'play', at: i, wave: 0, combo: 0, stop: 0, slow: 0, won: false, zoom: 1 }); camAt.set(cx(), 6, 12); camLook.set(cx(), 1, 1); UI.sail(false); UI.show('hud'); input.clear();
  const help = s.mate && save.cleared === i, ids = s.alone || far() ? [] : [...save.team]; if (s.guest) ids.push(s.guest); if (!s.land) for (const k of joined().reverse()) if (ids.length < (low ? 3 : 4) && !ids.includes(k)) ids.push(k); if (help) ids.unshift(s.mate);       // the islander you help fights at your side; more of the crew comes to the last battle
  ids.forEach((id, n) => addMate(id, cx() + [0, -1.8, 1.8, -3.2, 3.2][n], n || !help ? 3.6 : -.7)); UI.hud(G, save);
  const go = () => { UI.show('hud'); input.clear(); nextWave(); }; if (save.cleared !== i || G.met.has(i)) return go(); G.met.add(i);
  if (s.id === 'blossom' && save.cleared === i && !save.seen.council) { save.seen.council = 1; store(); G.met.delete(i); return movie('council', () => { G.mode = 'play'; enterStage(i); }); }      // no attack on the way: the council is shown here
  const list = s.lead.map(([who, text]) => ({ who, text })); if (help) { const C = CREW[s.mate]; G.mates[0].yaw = 0; list.push(...C.meet.map(text => ({ who: s.mate, text })), { who: 'hero', text: '...', options: C.yes }); } const first = () => talk(list, go); s.open && !save.seen[s.id] && save.cleared <= i ? movie(s.open, () => { save.seen[s.id] = 1; store(); G.mode = 'talk'; first(); }) : first();
}
function rested(h) { Object.assign(h, { x: cx(), z: 2, y: 0, vx: 0, vz: 0, yaw: Math.PI, state: 'free', hp: h.maxHp, act: null, hide: 0, long: 0, inv: 1, special: 0, special2: 0, drive: 0, driveCd: 0, debt: 0, wake: 0, will: 0, impact: 0, sense: 0, counter: 0, foresee: 0, revived: false }); h.ch.pose = null; strike?.stop(h); h.ch.body.rotation.set(0, 0, 0); }
// ---- the fruit stand that some islands have: roll a fruit without going back to port
function putStand() { const x = 4.6, z = -(stage.half(x) - 2.3), obj = makeStatic('gacha', { world: true }); obj.position.set(x, 0, z); obj.scale.setScalar(1.15); obj.rotation.y = -.18; scene.add(obj); G.stand = { obj, x, z, r: 1.15, type: 'fix', stand: true }; G.props.push(G.stand); }
const atStand = () => G.mode === 'play' && G.stand && !G.as && G.hero.hp > 0 && Math.hypot(G.hero.x - G.stand.x, G.hero.z - G.stand.z) < 3.3;
const purse = () => { const n = Math.round(G.coins); save.coins += n; G.banked = (G.banked || 0) + n; G.coins = 0; store(); };      // the coins of this fight can be spent at once
export function useStand() {
  if (!atStand()) return; purse(); G.mode = 'pick'; input.clear(); play('coin'); save.tut.stand = 1;
  UI.fruits(null, { label: 'Back to the fight', go() { const h = G.hero; if (h.horns) h.horns.visible = false; Object.assign(h, { state: 'free', drive: 0, special: 0, special2: 0, inv: 1.2, act: null }); h.ch.pose = null; h.ch.mat.emissive.setScalar(0); refresh(); UI.dress(); G.mode = 'play'; UI.show('hud'); input.clear(); UI.hud(G, save); } });
}
export function resultRoll() { UI.fruits(null, { label: 'Back', go() { UI.dress(); UI.show('result'); } }); }
// ---- the world map can be opened at any time; the game waits
export function openMap() { if (['play', 'sail', 'deck'].includes(G.mode)) { G.prev = G.mode; G.mode = 'pause'; input.clear(); UI.map(() => { G.mode = G.prev; UI.show(G.prev === 'play' ? 'hud' : G.prev); input.clear(); }); } }
export function retry() { const i = Math.max(0, G.at); newHero(); Object.assign(G, { coins: 0, score: 0, kos: 0, best: 0 }); enterStage(i); }
// ---- talking: a list of { who, text, options, right, no }; a wrong answer gets the line "no" and the question comes again
const person = k => CREW[k] ? [CREW[k].name, CREW[k].role] : PEOPLE[k] || [stage.bossName, 'Captain'];
// the button G: the fruit stand, a villager, a cage, a treasure
const nearThing = () => G.hero?.hp > 0 && G.mode === 'play' && !G.as ? atStand() ? { label: 'Roll a fruit', go: useStand } : places.hint() : null;
export const act = () => { const t = G.mode === 'deck' ? aboard.hint() : nearThing(); if (t) { input.clear(); t.go(); } };
function talk(list, done, close = true) {
  G.mode = 'talk'; G.close = close; input.clear(); let i = 0, over = false; const end = () => { if (!over) { over = true; G.speaker = null; done(); } };
  const next = () => { if (over) return; const t = list[i++]; if (!t) return end(); G.speaker = t.who; play('pick'); UI.talk({ ...t, name: t.name || person(t.who)[0], role: t.role || person(t.who)[1] }, k => { t.pick?.(k); if (t.right != null && k !== t.right) list.splice(i, 0, { who: t.who, text: t.no }, t); next(); }, () => { if (t.stop) return; const n = list.findIndex((t, k) => k >= i && t.stop); if (n < 0) return end(); i = n; next(); }); }; next();      // Skip never jumps over a question marked with stop
}
export function roll() {                                   // pays with a free roll or with coins earned in the game
  const free = save.tickets > 0; if (!free && save.coins < ROLL_COST) return null; if (free) save.tickets--; else save.coins -= ROLL_COST;
  const k = rollFruit(), had = save.fruits[k] || 0, back = had >= MAX_FRUIT ? 40 : 0; save.fruits[k] = Math.min(MAX_FRUIT, had + 1); save.coins += back; save.fruit = k; store(); return { k, level: save.fruits[k], fresh: !had, back };
}
function nextWave() {
  G.duel = null; if (G.as) playAs(null); endWalk(); setArea(areaOf(G.wave + 1));
  const n = ++G.wave, L = n + stage.base, q = []; let left = (5 + (n + stage.base * .45) * 2.4) * tier().n; if (stage.train && n < 4) return startTrial(['sense', 'iron', 'crown'][n - 1], 1);
  const w = n % stage.waves, isBoss = w === 0, H = HANDS[stage.id], there = k => G.mates.some(m => m.id === k), dual = DUELS[stage.id] && !far() && joined().includes('renzo'), rivalR = !dual && (there('renzo') || there('sable') || there('rowan')), rivalL = there('basil'), right = !isBoss && H && w === stage.waves - 1 && !rivalR, left_ = !isBoss && H && w === stage.waves - 2 && !rivalL, siege = w === 2 && stage.i > 1 && !stage.train, lead = COMMANDERS[stage.id]?.[w], join = ARRIVE[stage.id]?.[w], strong = w === 3 && stage.waves > 5 && !lead;
  const help = isBoss && HELP[stage.id]; if (help) help.forEach(([id], k) => { if (!there(id)) { addMate(id, cx() + (k ? -5 : 5), 4.5); fx.dust(cx() + (k ? -5 : 5), 4.5, 10, 6); } });      // the rival captains come and help
  if (join && !there(join[0])) { addMate(join[0], 5, 3); fx.dust(5, 3, 12, 7); play('wave'); } if (lead) { q.push(lead); left *= .5; } if (strong) { q.push('elite'); left *= .8; }
  const pair = isBoss && PAIR[stage.id]; if (isBoss) { q.push(stage.boss); if (pair) q.push(pair[0]); left *= .4; } if (isBoss && H) { if (rivalR) q.push('right'); if (rivalL) q.push('left'); if (stage.i > 2) q.push('brute'); } if (right) { q.push('right'); left *= .7; } if (left_) { q.push('left'); left *= .75; } G.siege = siege ? 3 : 0;
  while (left > 0) { const r = Math.random(), k = L >= 3 && r < .16 + L * .01 ? 'brute' : L >= 2 && r < .42 ? 'gunner' : 'grunt'; q.push(k); left -= k === 'brute' ? 3 : k === 'gunner' ? 1.3 : 1; }
  G.queue = q; G.spawnT = 1.2; G.clearT = 0; G.mode = 'play';
  G.props = G.props.filter(p => !p.dead);
  for (let [x, z, t] of [[-12, -5.6, 'barrel'], [-11, -6.3, 'crate'], [-12.3, 5.2, 'barrel'], [4, -6.7, 'barrel'], [-4.4, -6.6, 'crate'], [10.8, -4.4, 'barrel'], [11, 4, 'crate'], [2.6, 6.8, 'barrel'], [-7.2, 6.6, 'crate'], [7.4, 6.2, 'barrel']])
    if (stage.land ? (x = x * BIG + cx(), z *= stage.half(x) / 8.4) : Math.abs(x) < 13) { if (G.props.some(p => p.x === x || (p.type === 'fix' && !p.dead && Math.hypot(p.x - x, p.z - z) < 3.4))) continue; const obj = makeStatic(t); obj.position.set(x, 0, z); obj.rotation.y = x * 7; scene.add(obj); G.props.push({ obj, x, z, r: .5, type: t }); }
  const begin = () => { if (isBoss) { UI.banner(stage.bossName.toUpperCase(), stage.train ? 'Your master' : stage.land ? 'The ruler of this island' : 'The terror of the deep'); play('roar'); } else { UI.banner(n === 1 ? `CHAPTER ${stage.i + 1}` : lead ? lead.name.toUpperCase() : `WAVE ${n}`, n === 1 ? stage.title : lead ? lead.sub : strong ? 'A champion leads them!' : siege ? 'Their ship opens fire! Watch the red circles' : right ? `${H.r[0]}, the captain's right hand!` : left_ ? `${H.l[0]}, the captain's left hand!` : stage.land ? placeName(G.area) : 'More enemies are coming'); play('wave'); } };
  const duel = dual && w === stage.waves - 1, ask = () => duel ? askDuel(id => { if (id) { UI.banner(CREW[id].name.toUpperCase() + '!', `You play ${CREW[id].name} now. ${UI.touch ? 'Same buttons, other moves' : 'E, R and Q are other moves'}`); play('wave'); } else begin(); }) : begin();
  const mid = stage.mid && w === stage.waves - 1 && n < stage.waves && save.cleared === stage.i && !G.met.has('m' + stage.i); if (mid) G.met.add('m' + stage.i);
  if (mid || join || (isBoss && n === stage.waves)) { G.mates.forEach(m => { m.state = 'move'; }); G.hero.ch.pose = null; G.hero.state = 'free'; G.hero.y = 0; G.hero.act = null; talk(join || mid ? (join ? join[1] : stage.mid).map(([who, text]) => ({ who, text })) : [{ who: stage.boss, text: stage.line }, ...(pair ? [{ who: pair[0], text: pair[1] }] : []), ...(help || []).map(([who, text]) => ({ who, text }))], () => { G.mode = 'play'; UI.show('hud'); input.clear(); ask(); }, false); } else ask();
  music(isBoss || lead ? 'boss' : 'fight'); UI.hud(G, save);
}
// ---- the three lessons of the old master in chapter 16. Everything after that is learned in the fights of the story, see teach()
const LESSONS = { sense: ['SENSE', 'Dodge! Get hit 3 times or less in 16 seconds'], iron: ['IRON', 'Hit each rock four times, only while it glows'], crown: ['CROWN', 'Press C and make them all kneel'] };
function startTrial(k) {
  const [name, text] = LESSONS[k]; endTrial(); G.queue = []; G.spawnT = 1; G.clearT = 0; G.mode = 'play'; G.trial = { k, t: 16, hits: 0, next: 1.6, say: '' }; UI.banner(`LESSON ${G.wave}: ${name}`, text); play('wave'); music('fight'); G.hero.will = 0;
  if (k === 'iron') for (const [x, z] of [[-4.5, -1.5], [0, -3.6], [4.5, -1.5]]) { const obj = makeStatic('boulder'), crack = makeStatic('crack', { shadow: false, outline: false }); obj.add(crack); obj.position.set(x, 0, z); scene.add(obj); G.props.push({ obj, crack, x, z, r: 1.15, type: 'boulder', hp: 4, cool: 0, at: x * .15 }); fx.dust(x, z, 10, 5); }
  if (k === 'crown') { G.queue = Array(20).fill('grunt'); G.trial = null; } UI.hud(G, save);
}
function endTrial() { const T = G.trial; G.trial = null; if (!T) return; for (const p of G.props) if (p.type === 'boulder') { p.dead = true; p.obj.removeFromParent(); } G.zones = []; }
function again(T, why) { G.zones = []; fx.clear(); heal(999); startTrial(T.k); UI.banner('AGAIN!', why); }
function updateTrial(dt) {
  const T = G.trial, h = G.hero;
  if (T.k === 'sense') {
    T.t -= dt; T.next -= dt; T.say = `${Math.max(0, Math.ceil(T.t))} s, hit ${T.hits} of 3`;
    if (T.next < 0 && T.t > 1) { T.next = .5; for (const [x, z] of [[h.x + h.vx * .45, h.z + h.vz * .45], [h.x + rnd(-6, 6), h.z + rnd(-5, 5)]]) zone(...inside(x, z), 1.7, .85, 3, o => { play('hit'); fx.ring(o.x, .12, o.z, 2, '#8fc4a8', .3); fx.dust(o.x, o.z, 6, 3); }); }
    if (T.hits > 3) again(T, 'Do not look with your eyes. Feel it.'); else if (T.t <= 0) learn('sense');
  } else if (T.k === 'iron') {
    let left = 0; T.t -= dt; for (const p of G.props) if (p.type === 'boulder' && !p.dead) { left++; p.cool -= dt; p.at += dt; p.glow = p.at % 2.1 < 1; p.crack.visible = p.glow; p.obj.scale.setScalar(p.glow ? 1.04 : 1); } T.say = `${left} rocks left`; if (!left) learn('iron');
  }
}
function learn(k) {                                        // a lesson of the old master is done
  const h = G.hero, W = WILLS[k]; endTrial(); G.up[k] = 1; refresh(); heal(999); play('ult'); fx.ring(h.x, .15, h.z, 7, '#ffd23c', .7); fx.burst(h.x, 1, h.z, '#ffd23c', 24, 9); UI.banner(W.name.toUpperCase() + '!', W.levels[0][1]); G.clearT = .01; G.spawnT = .1;
}
const redBolts = (x, z, n, r) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(0, .6); fx.bolt(x, 1.5, z, x + Math.sin(a) * r, rnd(.2, 3), z + Math.cos(a) * r, i % 2 ? '#ff3b5e' : '#2a0a1c'); } };

function spawn(kind) {
  const from = kind;
  const F = typeof kind === 'object' && kind; if (F) kind = 'fighter';      // a fighter of bouts.js
  const hand = !F && (kind === 'right' || kind === 'left') && (HANDS[stage.id] || HANDS.deck)[kind[0]], K = hand ? { ...KINDS[kind], name: hand[0], moves: hand[1], color: hand[2], model: (HANDS[stage.id] ? stage.id : 'deck') + '_' + kind[0], hp: KINDS[kind].hp * (stage.i < 2 ? .6 : 1) } : F ? { speed: 4.2, r: .85, scale: 1.5, range: 3.8, wind: .7, rest: .75, coins: 14, score: 1200, heavy: true, boss: true, q: 1, ...F, name: '', hp: (700 + 95 * (G.bout?.B.level ?? save.cleared)) * F.hp, dmg: (14 + .22 * (G.bout?.B.level ?? save.cleared)) * (F.dmg || 1) } : KINDS[kind], ch = animState(makeChar(K.model || (K.boss ? kind : stage.squad === 'pirate' ? (kind === 'elite' ? 'brute' : kind) : stage.squad === 'mask' ? 'mask_a' : stage.squad + { grunt: '_a', gunner: '_b', brute: '_c', elite: '_c' }[kind])), !!K.heavy), n = G.wave - 1 + stage.base, late = K.boss ? 1 + .4 * (Math.ceil(G.wave / stage.waves) - 1) + .05 * stage.base : 1 + .15 * n + .1 * stage.base;
  let side = Math.random() < .7 ? -1 : 1, x = clamp(G.hero.x + rnd(-11, 11), lo() + 2.3, hi() - 4); if (K.boss) { side = -1; x = cx() + (G.boss?.alive ? 5 : 0); } if (hand) { side = -1; x = cx() + (kind === 'right' ? 5 : -5); } if (stage.masts.some(m => Math.abs(x - m.x) < 1.3)) x += 2.6;
  const wild = 1 + .55 * clamp((stage.i - 10) / 8, 0, 1), tough = stage.train || G.school || G.trial ? 1 : 1 + TOUGH.all * clamp((stage.i - 2) / 6, 0, 1) + TOUGH.late * clamp((stage.i - 9) / 8, 0, 1), V = tier(), hpV = V.hp * wild * tough, dmgV = V.dmg * wild * Math.sqrt(tough);      // from chapter 11 on the enemies grow with your Awakening
  const h = stage.half(x), low = stage.land ? -.6 : -3, f = { kind, K: { ...K, rest: K.rest * V.rest, wind: K.wind * V.wind, q: (K.q || 1) * V.wind, speed: K.speed * V.run }, ch, low, frozen: 0, x, z: side * (h + 3.5), y: low, vx: 0, vz: 0, yaw: side < 0 ? 0 : Math.PI, r: K.r, hp: K.hp * late * hpV, maxHp: K.hp * late * hpV, dmg: K.dmg * dmgV * (1 + (K.boss ? .03 : .06) * n + .1 * stage.base), state: 'jump', t: 0, wait: rnd(.2, .9), z0: side * (h + 3.5), z1: side * (h - (K.boss ? 3 : 1.9)), flash: 0, burn: 0, burnT: 0, orbit: Math.random() < .5 ? -1 : 1, alive: true, combo: 0 };
  if (G.bout?.B.make) { const k = Math.min(1, .5 + .055 * (G.wave - 1)); f.hp = f.maxHp *= k * (G.bout.B.duo ? coop.tough(K) : 1); f.dmg *= k; } /* one place for the alone and the duo battle */      // the endless battle begins gently
  if (G.bout?.B.duo && !G.bout.B.make && !G.bout.B.duel) f.hp = f.maxHp *= coop.tough(K);      // several heroes together
  f.from = from; if (F) f.title = F.name; else if (K.boss && G.mates.some(m => HELP[stage.id]?.some(h => h[0] === m.id))) f.hp = f.maxHp *= 1.5;
  f.w = F?.w || BOSS_WILL[kind] || {}; f.coatMax = f.coat = f.w.iron ? f.maxHp * (.04 + .04 * f.w.iron) : 0; f.coatT = 0; f.senseT = 4; f.crownT = 6; f.dodge = 0;      // the captains of the Far Sea have a will of their own
  ch.role = kind; ch.root.scale.setScalar(K.scale); ch.root.position.set(x, low, f.z); scene.add(ch.root); G.foes.push(f); if (stage.land) fx.dust(x, f.z, 5, 3); else fx.splash(x, f.z);
  if (K.boss) { if (G.boss?.alive) { f.second = true; f.title = person(kind)[0]; f.hp = f.maxHp *= .6; play('roar'); } else G.boss = f; bossBar(); film(f, 2); }      // second = two captains at the same time (PAIR)
  if (hand) { f.rival = kind === 'right' ? G.mates.find(m => m.id === 'renzo') || G.mates.find(m => m.id === 'sable' || m.id === 'rowan') : G.mates.find(m => m.id === 'basil'); if (!G.duel) { if (!G.boss) { film(f, 1.5); play('roar'); handBar(f); } later(.9, () => { if (f.alive) fx.num(f.x, 1.25 * K.scale + 1.6, f.z, K.name.toUpperCase(), 'skill'); }); } }
  if (kind === 'right' && G.duel && !G.duel.f) { G.duel.f = f; f.hp = f.maxHp *= G.duel.D.hp; duelBar(); film(f, 1.6); play('roar'); }
}

// ------------------------------------------------------------------ how hard the game is: chosen on the title screen. The first five islands are milder; the lessons of the old master never change
export const LEVELS = [
  { name: 'Easy', hp: 1, dmg: 1, rest: 1, wind: 1, run: 1, n: 1, busy: 0, chain: 0, meat: 1, coins: 1 }, { name: 'Normal', hp: 1.2, dmg: 1.2, rest: .9, wind: .95, run: 1.04, n: 1.1, busy: 1, chain: .1, meat: .85, coins: 1.1 },
  { name: 'Hard', hp: 1.4, dmg: 1.5, rest: .78, wind: .9, run: 1.08, n: 1.2, busy: 1, chain: .2, meat: .7, coins: 1.3 }, { name: 'Emperor', hp: 1.75, dmg: 2, rest: .62, wind: .84, run: 1.14, n: 1.35, busy: 2, chain: .35, meat: .5, coins: 1.7 },
];
// how much stronger the enemies get on top of that: all = chapter 3 to 9, late = from chapter 10 to 18, when your own powers explode
const TOUGH = { all: .04, late: .65 };
function tier() { const V = LEVELS[stage.train || G.school ? 0 : save.hard ?? 1], k = Math.min(1, .3 + .175 * stage.i), o = { ...V }; for (const q of ['hp', 'dmg', 'rest', 'wind', 'run', 'n']) o[q] = 1 + (V[q] - 1) * k; return o; }
// where the hero is right now, for the map: on an island, or a part t of the way from island i - 1 to island i (i = 0: from the home port)
function whereAmI() {
  const m = G.mode === 'pause' ? G.prev : G.mode; if (m !== 'sail' && m !== 'deck') { const i = m === 'title' ? Math.min(save.at ?? save.cleared - 1, LAST) : G.at; return { i, t: 1 }; }
  let r = { i: 0, t: 0 }, bd = 1e9; for (let i = 0; i <= Math.min(save.cleared, LAST); i++) { const a = i ? STAGES[i - 1].at : [0, 18], b = STAGES[i].at, x = b[0] - a[0], z = b[1] - a[1], t = clamp(((voyage.x - a[0]) * x + (voyage.z - a[1]) * z) / (x * x + z * z), 0, 1), d = Math.hypot(a[0] + x * t - voyage.x, a[1] + z * t - voyage.z); if (d < bd - .01) { bd = d; r = { i, t, sea: true }; } } return r;
}
// ------------------------------------------------------------------ shared rules
const handBar = f => { if (!G.boss && !G.duel) UI.boss(f.alive ? f.K.name : null, f.hp / f.maxHp); };
const bossBar = () => { const b = G.boss, o = b && G.foes.find(o => o.second && o.alive), n = b?.title || stage.bossName; if (b) UI.boss(o ? `${n.split(',')[0]} + ${o.title} ${Math.ceil(o.hp / o.maxHp * 100)}%` : n, b.hp / b.maxHp, b.coatMax ? Math.max(0, b.coat) / b.coatMax : 0, b.w); };
const inside = (x, z) => { x = clamp(x, lo() + 1.3, hi() - 1.3); const m = Math.max(.5, stage.half(x) - 1.6); return [x, clamp(z, -m, m)]; };
const film = (f, sec) => { G.cine = { f, t: sec }; G.hero.inv = Math.max(G.hero.inv, sec + .3); };      // the camera looks at somebody for a moment
const later = (t, fn) => G.timers.push({ t, fn });
function keepOnDeck(o) {
  o.x = clamp(o.x, lo(), hi()); const h = Math.max(.3, stage.half(o.x) - .35 - o.r); o.z = clamp(o.z, -h, h);
  for (const b of [...stage.masts, ...G.props]) { if (b.dead) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz), m = b.r + o.r * .8; if (d < m && d > .001) { o.x = b.x + dx / d * m; o.z = b.z + dz / d * m; } }
}
function hitFoe(f, dmg, { dx = 0, dz = 0, knock = 5, melee = false, color = '#ffffff', plain = false, ally = false } = {}) {
  if (!f.alive || f.state === 'jump') return false; if (f.puppet) return coop.hit(f, dmg * rnd(.92, 1.08), { dx, dz, knock, melee, color, plain }, !plain && Math.random() < .06 + .006 * save.cleared + (el('shadow') ? pct('shadow') : 0)); if (ally?.me) ally = false;
  if (f.w.sense && !plain && !ally && can.crown < 3 && !(f.frozen > 0) && (f.dodge > 0 || (f.senseT <= 0 && f.state === 'move'))) {      // a captain with Sense Will steps out of the way
    if (!(f.dodge > 0)) { f.dodge = .3; f.senseT = f.w.sense > 1 ? 5 : 7; const s = Math.random() < .5 ? 1 : -1; f.vx += dz * 13 * s; f.vz -= dx * 13 * s; play('dash'); fx.num(f.x, 1.25 * f.K.scale + 1.2, f.z, 'SENSED!', 'skill'); fx.ring(f.x, .15, f.z, 2.4, '#8fd8ff', .3); } return false;
  }
  const crit = !plain && !ally && Math.random() < .06 + .006 * save.cleared + (melee ? steelNow().crit : 0) + (el('shadow') ? pct('shadow') : 0), d = Math.max(1, Math.round(dmg * (crit ? 2 : 1) * rnd(.92, 1.08))), top = 1.25 * f.K.scale;
  let real = d; if (f.coat > 0) { real = Math.max(1, Math.round(d * [.45, .5, .6, .9][iron3()])); f.coat -= d * [.8, 1, 1.6, 2.5][iron3()] * (melee && !ally ? steelNow().armour : 1); if (f.coat <= 0) crack(f); }
  f.hp -= real; f.flash = .1; G.score += real; fx.num(f.x, top + .9, f.z, real, crit ? 'crit' : plain ? 'burn' : '');
  if (melee && can.iron > 2 && !f.inner) { f.inner = true; later(.4, () => { f.inner = false; if (f.alive) { fx.burst(f.x, top, f.z, '#8a4ad0', 7, 7); fx.star(f.x, top, f.z, 1, '#8a4ad0'); hitFoe(f, dmg * .35, { plain: true }); } }); }      // Inner Break: the blow goes on inside
  if (ally) { fx.star(f.x - dx * .3, top, f.z - dz * .3, .75, color); fx.burst(f.x, top, f.z, color, 4, 6); }
  else if (!plain) {
    fx.star(f.x - dx * .3, top, f.z - dz * .3, crit ? 1.7 : 1.05, color === '#ffffff' ? '#ffd23c' : color); fx.burst(f.x, top, f.z, color === '#ffffff' ? '#ffb52e' : color, crit ? 14 : 7, 8);
    G.combo++; G.comboT = 2.2; G.best = Math.max(G.best || 0, G.combo); const h = G.hero; if (h.state !== 'ult') h.ult = Math.min(100, h.ult + (melee ? 1.4 : .5) * (1 + .015 * save.cleared));
  }
  const m = f.K.boss ? .12 : f.K.heavy ? .35 : 1; f.vx += dx * knock * m; f.vz += dz * knock * m; if (!plain) strike.hit(f, dx, dz, knock, melee, ally);
  if (f === G.boss && stage.flee && f.hp < f.maxHp * .5) { f.hp = f.maxHp * .5; if (!G.fled) { G.fled = true; G.hero.inv = 99; play('boom'); play('ult'); G.shake = 1; G.queue = []; G.zones = []; for (let i = 0; i < 4; i++) fx.ring(f.x, .2 + i * .5, f.z, 14 - i * 2, '#fff6c0', .7); UI.flash(() => winStage()); } return true; }
  if (f === G.boss && G.bout?.B.half && f.hp < f.maxHp * .5) {      // on the journey with a friend: a captain nobody can beat yet
    f.hp = f.maxHp * .5; if (!G.fled) { G.fled = true; G.hero.inv = 99; G.queue = []; G.zones = []; for (const o of [...G.foes]) if (o !== f && o.alive) { o.hp = 0; ko(o, o.x - f.x, o.z - f.z); } play('win'); play('roar'); UI.banner('YOU HELD OUT!', 'Nobody can beat this captain yet. RUN!'); film(f, 1.8); later(2, () => endBout(true)); } return true;
  }
  if (f === G.boss && stage.lose && f.hp < f.maxHp * .5) { f.hp = f.maxHp * .5; fallen(); return true; } if (f.second) bossBar();
  if (!plain) { f.byMate = ally; if (ally?.x !== undefined && !f.K.boss && !(f.madT > 0) && Math.random() < .45) { f.mad = ally; f.madT = 3.5; } if (ally?.ult !== undefined) ally.ult = Math.min(100, ally.ult + 1.6); }
  if (f === G.boss && FORMS[f.kind] && !f.form && f.hp < f.maxHp * .5) return transform(f), true;
  if (f.hp <= 0) { if (f.byMate && G.trial?.k === 'mate') G.trial.won++; return ko(f, dx, dz), true; }
  if (!f.K.heavy && !plain && f.state !== 'hurt' && (f.state !== 'wind' || knock > 5 || crit)) { /* light cuts do not stop an attack that has begun */ f.state = 'hurt'; f.t = 0; f.ch.pose = 'hurt'; } else if (f.state === 'hurt' && !plain && !f.K.heavy) f.t = 0;
  if (f === G.duel?.f) duelBar(); else if (f.K.name) handBar(f); if (f === G.boss) { bossBar(); if (!f.rage && f.hp < f.maxHp * .5) { f.rage = true; f.state = 'roar'; f.t = 0; f.y = 0; f.frozen = 0; play('roar'); G.shake = .7; fx.ring(f.x, .15, f.z, 7, f.K.color, .6); UI.banner('FULL POWER!', (f.title || stage.bossName) + ' is furious'); film(f, 1.1); if (stage.unlock && !G.gift && save.cleared === stage.i) later(.9, awaken); } }
  return true;
}
// ---- the levels of Will after the first are learned in the middle of the great fights (WILL_AT in story.js): how far the enemy is beaten decides when
function teach(raw) {
  const L = WILL_AT[stage.id]?.[G.taught]; G.teachT -= raw; if (!L || G.bout || G.as || G.fled || finish.on) return; const h = G.hero, f = L.duel ? G.duel?.D.self && G.duel.f : G.boss; if (!f || f.state === 'jump' || h.hp <= 0 || ['ult', 'impact', 'clash'].includes(h.state)) return;
  if ((f.alive ? 1 - f.hp / f.maxHp : 1) + (f.form || f.lone || !f.alive ? 1 : 0) < L.at || (f.alive && G.teachT > 0)) return; G.taught++; G.teachT = 5;
  const { k, l, say } = L, W = WILLS[k], c = k === 'iron' ? '#c01828' : W.color; G.up[k] = Math.max(G.up[k] || 0, l); refresh(); heal(h.maxHp * .4); h.inv = Math.max(h.inv, 2.4); if (k === 'sense') h.sense = 0; if (k === 'iron') h.impact = 0; if (k === 'crown') h.will = 0; G.slow = Math.max(G.slow, 1.1); G.shake = Math.max(G.shake, .8); play(k === 'sense' ? 'sense' : 'haki3'); play('ult'); UI.dark(1.6, { sense: '#06243a', iron: '#0a0410', crown: '#3a0510' }[k], .6); UI.cutin(W.levels[l - 1][0].toUpperCase() + '!'); UI.toast2(say); later(.5, () => UI.banner(`${W.name}, level ${l}`, L.how)); fx.num(h.x, 2.8, h.z, W.levels[l - 1][0].toUpperCase() + '!', 'crit');
  for (let i = 0; i < 5; i++) fx.ring(h.x, .15 + i * .45, h.z, 8 - i, i % 2 ? k === 'sense' ? '#ffffff' : '#1a0508' : c, .5 + i * .1); fx.burst(h.x, 1.1, h.z, c, 30, 11); if (k === 'crown') { redBolts(h.x, h.z, 14, 9); for (const o of [...G.foes]) if (o.alive && !o.K.heavy && o.state !== 'jump') hitFoe(o, o.hp + 1, { plain: true }); } else if (k === 'iron') for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; fx.bolt(h.x, 1.2, h.z, h.x + Math.sin(a) * 4, rnd(.1, 2.6), h.z + Math.cos(a) * 4, i % 2 ? '#1a0508' : '#c01828'); } else for (const o of G.foes) if (o.alive && o.state !== 'jump' && o.state !== 'leap') freeze(o, 1.2);
}
// ---- a captain nobody can beat yet: the hero loses, and the story goes on (stage.lose)
function fallen() {
  if (G.fled) return; const f = G.boss, h = G.hero; G.fled = true; h.inv = 99; G.queue = []; G.zones = []; if (h.hp <= 0) return UI.flash(() => winStage());
  f.hp = f.maxHp; f.coat = f.coatMax; Object.assign(f, { state: 'roar', t: -2.4, y: 0, frozen: 0, held: false, burn: 0, vx: 0, vz: 0 }); f.ch.pose = 'win'; bossBar(); film(f, 2.3); play('heal'); play('roar'); UI.banner('SHE EATS A WHOLE CAKE', 'and every wound is gone'); for (let i = 0; i < 5; i++) fx.ring(f.x, .2 + i * .6, f.z, 7 - i, i % 2 ? '#ffffff' : '#ff8abf', .5 + i * .1); fx.burst(f.x, 1.8, f.z, '#ffd9ea', 34, 11, .13);
  later(2.3, () => { const dx = h.x - f.x, dz = h.z - f.z, d = Math.hypot(dx, dz) || 1; for (const c of ['boom', 'heavy', 'hurt']) play(c); G.shake = 1.5; G.stop = .25; UI.ouch(); strike.stop(h); h.drive = 0; h.hp = 1; h.state = 'hurt'; h.t = -2; h.ch.pose = 'hurt'; h.vx = dx / d * 26; h.vz = dz / d * 26; f.ch.pose = 'slash3b'; fx.star(h.x, 1.2, h.z, 4, '#ff8abf'); for (let i = 0; i < 4; i++) fx.ring(h.x, .2 + i * .4, h.z, 11 - i * 2, i % 2 ? '#ffffff' : '#ff8abf', .5); fx.num(h.x, 2.6, h.z, 9999, 'me'); fx.dust(h.x, h.z, 18, 11); });
  later(3.1, () => UI.flash(() => winStage()));
}
// some captains have a second form: at half health they change, stand up again and fight with new attacks
function transform(f) {
  if (coop.on && !f.puppet && f.nid) coop.tell('form', f.nid); G.teachT = 6; const F = FORMS[f.kind], old = f.ch, ch = animState(makeChar(f.kind + '2'), true), h = G.hero; f.form = f.rage = true; f.K = { ...f.K, scale: f.K.scale * F.scale, r: f.K.r * 1.12, speed: f.K.speed * 1.1, moves: F.moves, color: F.color }; f.r = f.K.r; f.title = F.name; f.maxHp *= .72; f.hp = f.maxHp; f.dmg *= 1.08; Object.assign(f, { state: 'roar', t: -1.5, y: 0, frozen: 0, held: false, burn: 0, pop: 0, vx: 0, vz: 0, wait: .4, tell: null }); f.coat = f.coatMax = f.w.iron ? f.maxHp * (.04 + .04 * f.w.iron) : 0;
  ch.role = f.kind; ch.pose = 'roar'; ch.root.scale.setScalar(f.K.scale * .7); f.grow = .6; ch.root.position.copy(old.root.position); ch.root.rotation.y = f.yaw; scene.add(ch.root); old.dispose(); f.ch = ch; G.zones = []; h.inv = Math.max(h.inv, 2.8); const d = Math.hypot(h.x - f.x, h.z - f.z) || 1; h.vx += (h.x - f.x) / d * 14; h.vz += (h.z - f.z) / d * 14;
  film(f, 2.5); play('roar'); play('ult'); play('boom'); G.shake = 1; UI.dark(2.2, '#120818', .6); UI.cutin(F.cry); later(1.1, () => UI.banner(F.name.toUpperCase(), 'The second form!')); for (let i = 0; i < 6; i++) fx.ring(f.x, .2 + i * .6, f.z, 10 - i, i % 2 ? '#ffffff' : F.color, .5 + i * .1); fx.burst(f.x, 1.6, f.z, F.color, 34, 13, .13); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; fx.bolt(f.x, 9, f.z, f.x + Math.sin(a) * 5, .2, f.z + Math.cos(a) * 5, F.color); } bossBar(); if (stage.unlock && !G.gift && save.cleared === stage.i) later(2.6, awaken);
}
// something new wakes up in the hero in the middle of a captain's fight
function awaken() {
  if (G.mode !== 'play' || G.hero.hp <= 0 || G.gift || !stage.unlock) return; G.teachT = 4.5; const h = G.hero, F = myFruit(); G.gift = stage.unlock; refresh(); heal(h.maxHp * .6); h.inv = 1.6; G.slow = 1; play('ult');
  if (G.gift === 'crown') { h.will = 0; UI.banner('CROWN WILL!', 'Press C: your will alone makes them kneel'); crownWill(); }
  else if (rub()) startDrive(G.gift, () => UI.banner(DRIVES[G.gift].name.toUpperCase() + '!', `${F.drives[G.gift - 2]}: E ${GEARS[G.gift].move[0]}, R ${GEARS[G.gift].move2[0]}`));
  else startDrive(5, () => { const n = can.drive - 1; UI.banner(n === 1 ? 'AWAKENING!' : 'NEW POWER!', ['', `E: ${F.woke[0][0]}`, `R: ${F.woke[1][0]}`, `F again: ${F.awake}`, `Q ends with: ${F.woke[0][0]}`][n]); });
}
function startDrive(n = rub() ? can.drive : 5, then) {     // every Drive can be chosen; going up a step while in one is allowed, but the rest afterwards gets longer
  if (!rub()) n = 5; else if (n === 5 && G.mode === 'play' && !WAKE.sun.on && !coop.on) {      // Drive 5: first the dance before the sun, the whole one only once
    const full = !save.sun; save.sun = 1; store(); giveScarf(G.hero); G.mode = 'sun'; return WAKE.sun.start(G.hero, full, () => { G.mode = 'play'; UI.show('hud'); input.clear(); beginDrive(5); then?.(); });
  } beginDrive(n); then?.();
}
const giveScarf = h => { if (!h.scarf || h.scarf.parent !== h.ch.bones.torso) { h.scarf = makeStatic('cloudscarf', { shadow: false }); h.scarf.position.y = h.ch.bones.head.position.y - .1; h.ch.bones.torso.add(h.scarf); h.scarf.visible = false; } };
function beginDrive(n) {
  const h = G.hero, c = myFruit().color, lv = clamp(can.drive - 1, 1, 4); h.debt = rub() ? (h.drive ? h.debt || 0 : 0) + DRIVE_CD[n] : 13 + lv; h.drive = n; h.driveT = rub() ? DRIVE_ON[n] : (shaped() ? 17 : 12) + lv * 1.5; h.wake = .7; h.pulse = .8; h.special = Math.min(h.special, .4); h.special2 = Math.min(h.special2, .8); h.inv = Math.max(h.inv, .6); play('ult'); voice(3); UI.cutin(rub() ? myFruit().drives[n - 2].toUpperCase() + '!' : (myFruit().form || 'Awakening').toUpperCase() + '!'); G.shake = Math.max(G.shake, .6);
  if (rub() && n === 5) giveScarf(h); if (n === 5) { WAKE.carpet(h, save.fruit, h.driveT + .6); WAKE.ground(h, save.fruit); }
  for (let i = 0; i < 3; i++) fx.ring(h.x, .2 + i * .6, h.z, 4 + h.drive - i, i % 2 ? '#ffffff' : c, .4 + i * .1); fx.burst(h.x, 1, h.z, c, 26, 10); area(h.x, h.z, 3.5, 12 * moveDmg(), 10);
  if (!G.as && save.fruit === 'thunder') { h.state = 'titan'; h.t = 0; h.act = null; const s = gloom.begin(h); h.driveT += s; if (G.mode === 'play') film({ get x() { return h.x; }, get y() { return h.y; }, get z() { return h.z; }, K: { get scale() { return 1.75 + 1.1 * clamp((h.t / s - .62) / .09, 0, 1); } } }, s - .25); }      // the storm swallows the hero and the black dragon breaks out: js/gloom.js
  if (!G.as && save.fruit === 'venom') { h.state = 'titan'; h.t = 0; h.act = null; const s = tox.begin(h); h.driveT += s; if (G.mode === 'play') film({ get x() { return h.x; }, y: 0, get z() { return h.z; }, K: { get scale() { return 1.3 + .75 * clamp((h.t / s - .3) / .4, 0, 1); } } }, s - .2); }      // serpents, a cocoon, a demon: js/venom.js
  if (!G.as && ['phoenix', 'dragon'].includes(save.fruit)) { h.state = 'titan'; h.t = 0; h.act = null; const s = change.begin(h, save.fruit); h.driveT += s; if (G.mode === 'play') film(change.view(h), s - .25); }      // js/change.js
  if (!G.as && giants.get(save.fruit)) { h.state = 'titan'; h.t = 0; h.act = null; const s = giants.get(save.fruit).begin(h); h.driveT += s; if (G.mode === 'play') film({ get x() { return h.x; }, y: 0, get z() { return h.z; }, K: { get scale() { return 1.35 + .5 * clamp((h.t / s - .55) / .12, 0, 1); } } }, s - .2); }      // the fox: js/forms.js
  if (!G.as && save.fruit === 'magnet') { h.state = 'titan'; h.t = 0; h.act = null; h.driveT += 2.6; h.inv = Math.max(h.inv, 1); const f = { get x() { return h.x; }, y: 0, get z() { return h.z; }, K: { scale: 1.62 } }; if (G.mode === 'play') film(f, 7); }      // the robot comes together: js/robot.js
}
function crack(f) {                                        // the black armour of a captain breaks: a good moment to hit hard
  if (f.puppet) return coop.has(f, 'crack');
  f.coat = 0; f.coatT = 14; play('crack'); play('haki2'); play('boom'); play('heavy'); G.shake = Math.max(G.shake, .7); G.stop = Math.max(G.stop, .1); fx.shatter(f.x, 1.2 * f.K.scale, f.z + .5, 1.5 * f.K.scale, '#6a4a78', 1); fires.get('haki').burst(f.x, 1.3, f.z, 16, 9, .7); fx.shock(f.x, 0, f.z, 3.4, '#c01828', .4); fx.num(f.x, 1.25 * f.K.scale + 1.4, f.z, 'ARMOUR BROKEN!', 'crit'); fx.ring(f.x, .9, f.z, 4, '#8a4ad0', .4); fx.burst(f.x, 1.4, f.z, '#1a1026', 22, 10, .12); if (f.state !== 'leap') { f.state = 'hurt'; f.t = -.8; f.y = 0; f.ch.pose = 'hurt'; }
}

function crownWill() {
  if (coop.duel && coop.answer()) return;
  const h = G.hero, r = G.foes.find(f => f.alive && f.state === 'crown' && !f.puppet && !f.done && Math.hypot(f.x - h.x, f.z - h.z) < 14); if (r && h.state !== 'clash') { h.will = willCd() * .6; redBolts((h.x + r.x) / 2, (h.z + r.z) / 2, 10, 9); return clash.start(r, true); } h.will = willCd(); h.inv = Math.max(h.inv, .5); G.shake = 1; G.stop = .12; play(can.crown > 2 ? 'haki3' : can.crown > 1 ? 'haki2' : 'haki1'); play('crown'); if (can.crown < 3) play('roar'); play('boom'); UI.cutin('CROWN WILL!'); { const E = fires.get('haki'), c = can.crown, x = h.x, z = h.z; UI.dark(.9, '#1c0614', .45); E.crash(x, z, 3 + c * .6); E.ring(x, z, 9 + c, 1.6 + c * .3, .8); fx.shock(x, 0, z, 13, '#e01e38', .7); fx.shatter(x, 2.2, z + .3, 2.6 + c * .7, '#e0404a', 1); fx.crater(x, z, 3 + c, '#e01e38', 2.2); for (let i = 1; i < 2 + c; i++) fx.slabs(x, z, i * 2.4, 6 + i * 2, undefined, 24); for (let i = 0; i < 3 + c * 2; i++) later(i * .04, () => { const a = i * 2.4, r = 2.5 + i * .8; fx.bolt(x + Math.sin(a) * r + rnd(-1, 1), 13, z + Math.cos(a) * r, x + Math.sin(a) * r, .1, z + Math.cos(a) * r, i % 2 ? '#e01e38' : '#1a0508', 1.8 + c * .3); }); for (const f of G.foes) if (f.alive && Math.hypot(f.x - x, f.z - z) < 13) E.pull(f.x, 1.6 * f.K.scale, f.z, f.x, .1, f.z, 3, .4, .5); }      // it presses them down
  for (let i = 0; i < 4; i++) fx.ring(h.x, .15 + i * .4, h.z, 13 - i * 2, i % 2 ? '#241c33' : '#ff3b5e', .6 + i * .08);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; fx.bolt(h.x, 1.5, h.z, h.x + Math.sin(a) * 6, rnd(.2, 3), h.z + Math.cos(a) * 6, '#ff3b5e'); }
  for (const f of [...G.foes]) { if (!f.alive || f.state === 'jump' || Math.hypot(f.x - h.x, f.z - h.z) > (can.crown > 3 ? 19 : 12)) continue; if (coop.duel && f.puppet) { coop.crown(f); continue; } if (f.K.heavy) { hitFoe(f, 20 * heroDmg(), { knock: 0, color: '#ff3b5e' }); if (f.alive && f.state !== 'leap') { freeze(f, f.K.boss ? 6 : 4); f.held = true; } } else hitFoe(f, f.hp + 1, { dx: 0, dz: 0, plain: true }); }
}
function touch(f, dmg) {                                   // what your fruit does to an enemy when the land obeys you
  const k = save.fruit; if (['flame', 'dragon', 'magma', 'phoenix', 'life', 'fox'].includes(k)) burn(f, dmg * .3); if (['sand', 'gravity', 'magnet', 'scalpel', 'thread', 'dough', 'barrier', 'smoke', 'clock'].includes(k) && f.state !== 'leap') { freeze(f, .6); f.held = true; } if (k === 'ice') freeze(f, .9); if (k === 'vine') heal(2); if (k === 'bloom') { hand(f.x, f.z - .5, .9 * f.K.scale, .6); if (f.state !== 'leap') { freeze(f, .8); f.held = true; } }
  if (k === 'venom') P.TOX.poison(f, dmg * .3); if (k === 'thunder') fx.bolt(f.x + rnd(-1, 1), 9, f.z, f.x, .2, f.z, DARK, 1.2); if (k === 'storm') fx.bolt(f.x + rnd(-1, 1), 9, f.z, f.x, .3, f.z, '#c9a8ff'); if (k === 'rubber' && !f.K.heavy && f.alive) { f.state = 'hurt'; f.t = -.3; f.ch.pose = 'hurt'; }
}
// a puppet has fallen (the friend who hosts has counted it): coins for you, and the last blow in slow motion
function puppetDown(f) {
  const two = f === G.boss && G.foes.find(o => o.second && o.alive), boss = f === G.boss && !two; if (two) { G.boss = two; two.second = false; bossBar(); } G.kos++; play0('heavy'); fx.ring(f.x, .8, f.z, boss ? 6 : 2, '#fff2b0', .3); for (let i = 0; i < Math.min(12, f.K.coins); i++) drop('coin', f.x, f.z, f.K.coins * tier().coins / Math.min(12, f.K.coins)); if (Math.random() < (f.K.heavy ? .6 : .07) * tier().meat) drop('meat', f.x, f.z, 25);
  if (boss) { UI.boss(null); G.boss = null; f.vy = 0; play0('win'); finish.start(f, G.bout.n + (f.K.name || stage.bossName).length + (f.title || '').length, f.title || stage.bossName); }
}
function ko(f, dx, dz) {
  const pal = f === G.boss && G.foes.find(o => o.second && o.alive); if (pal) { G.boss = pal; pal.second = false; pal.lone = true; } if (pal || f.second) { f.alive = f.second = false; const n = (f.title || stage.bossName).split(',')[0]; G.slow = 1.1; film(f, 1.2); play('win'); play('boom'); UI.banner(n.toUpperCase() + ' FALLS!', `Now ${(G.boss.title || stage.bossName).split(',')[0]}. All together!`); bossBar(); }      // one of two captains
  if (f.ship) return aboard.siege.broken(); if (f.byMate?.id) gainXp(f.byMate.id, f.K.boss ? 60 : f.K.name ? 40 : f.K.heavy ? 16 : 6); if (f.K.name) { f.alive = false; handBar(f); if (!G.duel) { fx.num(f.x, 1.25 * f.K.scale + 1.8, f.z, `${f.K.name.toUpperCase()} FALLS!`, 'crit'); play('win'); if (f.byMate?.C) UI.toast2(`${f.byMate.C.name} has beaten ${f.K.name}!`); } } if (f === G.duel?.f) { duelBar(); G.slow = 1.2; film(f, 1.2); play('win'); UI.banner(G.duel.D.name.toUpperCase() + ' FALLS!', G.as ? `Well done, ${CREW[G.as].name}!` : 'The way to the captain is open'); G.coins += 25 + save.cleared * 2; }
  f.alive = false; f.frozen = 0; f.state = 'dead'; f.t = 0; f.ch.pose = 'dead'; f.ch.rate = 14; const l = Math.hypot(dx, dz) || 1, boss = f === G.boss; f.vx = dx / l * (f.K.heavy ? 4 : 11); f.vz = dz / l * (f.K.heavy ? 4 : 11); f.vy = f.K.heavy ? 4 : 7;
  temper(f); G.kos++; G.score += f.K.score; G.stop = Math.max(G.stop, boss ? .25 : .07); G.shake = Math.max(G.shake, boss ? 1 : .22); play('heavy'); fx.ring(f.x, .8, f.z, boss ? 6 : 2, '#fff2b0', .3);
  if (el('vine')) heal(pct('vine') * 100); if (el('venom') && f.venom > 0) P.TOX.spread(f); if (el('fox') && G.hero.hp > 0) { const h = G.hero, n = P.GIFT.tail(h, 45 * pct('fox') * heroDmg()); fx.num(h.x, 2.4, h.z, n > 8 ? 'NINE TAILS!' : n + (n > 1 ? ' TAILS' : ' TAIL'), 'skill'); }
  for (let i = 0; i < Math.min(12, f.K.coins); i++) drop('coin', f.x, f.z, f.K.coins * tier().coins / Math.min(12, f.K.coins));
  if (Math.random() < (f.K.heavy ? .6 : .07) * tier().meat) drop('meat', f.x, f.z, 25);
  if (f.K.smoke) for (let i = 0; i < 9; i++) later(.5 + i * .12, () => { fires.get('haki').burst(f.x, .8 + i * .2, f.z, 9, 6, .8); for (let j = 0; j < 5; j++) fx.puff(f.x + rnd(-1, 1), rnd(.3, 3), f.z + rnd(-1, 1), 0, 2.5, 0, j % 2 ? '#1a0508' : '#8c1c3c', rnd(.5, 1), .8); if (i > 5) f.ch.root.visible = false; });      // it was only a shadow
  if (boss) { UI.boss(null); for (const o of G.foes) if (o.alive) { o.hp = 0; ko(o, o.x - f.x, o.z - f.z); } G.queue = []; G.boss = null; G.zones = []; G.pools = []; play('win'); finish.start(f, G.bout ? (G.bout.n + (f.K.name || stage.bossName).length + (f.title || '').length) : Object.keys(KINDS).indexOf(f.kind), f.title || stage.bossName); }
}
function drop(type, x, z, value) { const obj = makeStatic(type, { outline: true }); scene.add(obj); const a = rnd(0, 6.28), s = rnd(1.5, 4.5); G.drops.push({ type, obj, x, z, y: .8, vx: Math.sin(a) * s, vz: Math.cos(a) * s, vy: rnd(4, 7), value, t: 0 }); }
function heal(n) { const h = G.hero; if (h.hp <= 0) return; const v = coop.healing(Math.min(n, h.maxHp - h.hp), h.maxHp); h.hp += v; if (v > .5) fx.num(h.x, 2.2, h.z, '+' + Math.round(v), 'heal'); }
function hurtHero(dmg, dx, dz, duel) {                      // duel = 'hard' or 'soft': a blow of a friend, see coop.js
  const h = G.hero; if (G.tutor && !(h.inv > 0)) { G.tutor.hits++; dmg = Math.min(dmg, Math.max(0, h.hp - 15)); } if (h.inv > 0 || h.hp <= 0 || (G.mode !== 'play' && !(G.mode === 'deck' && (aboard.siege.on || voyage.gale)))) return false;             // cannot be hurt now
  const sure = duel === 'sure'; if (sure) duel = 'hard';      // a lost clash of Wills: nothing helps against it
  if (!sure && el('sand') && Math.random() < pct('sand')) { h.inv = .35; fx.dust(h.x, h.z, 8, 4, '#e8c878'); fx.num(h.x, 2.2, h.z, 'SAND!', 'skill'); return false; }
  if (!duel && !awake() && ['element', 'special'].includes(kindNow()) && Math.random() < (kindNow() === 'element' ? .08 : .05)) { h.inv = .35; fx.burst(h.x, 1, h.z, myFruit().color, 12, 6); fx.num(h.x, 2.2, h.z, 'WENT THROUGH!', 'skill'); return false; }      // the type of the fruit
  if (!sure && awake() && LOGIA.includes(save.fruit) && Math.random() < .33) { h.inv = .35; fx.burst(h.x, 1, h.z, myFruit().color, 14, 6); fx.num(h.x, 2.2, h.z, myFruit().name.split(' ')[0].toUpperCase() + '!', 'skill'); return false; }      // the body turns into the element
  if (!sure && el(save.fruit)) { const w = P.GIFT.guard(save.fruit, h, dmg, pct(save.fruit), heroDmg()); if (w) { h.inv = .5; fx.num(h.x, 2.2, h.z, w, 'skill'); return false; } }      // dough, mirror, barrier and blade
  if (G.as) dmg *= .75; if (el('rubber')) dmg *= 1 - pct('rubber'); dmg *= D().def * [1, .9, .86, .82][iron3()];
  if (G.trial?.k === 'sense') G.trial.hits++; else if (!sure && can.sense && h.sense <= 0) { h.sense = senseCd(); h.inv = .55; { const A = fires.get('cyan'), a = h.yaw + 1.57, sx = Math.sin(a), sz = Math.cos(a); fx.shock(h.x, 0, h.z, 2.6 + can.sense * .5, '#8fd8ff', .45); A.ring(h.x, h.z, 2.2, .7, .4); for (const s of [-1, 1]) fx.slice(h.x + sx * s * .5, .2 + (s > 0) * .8, h.z + sz * s * .5, h.x + sx * s * 2.4, 1.6, h.z + sz * s * 2.4, '#8fd8ff', .16, .3); A.pull(h.x - sx * 1.6, 1, h.z - sz * 1.6, h.x + sx, 1, h.z + sz, 8, .22, .6); } if (can.sense > 2) h.counter = 2.5; G.slow = Math.max(G.slow, .3); play('dash'); fx.num(h.x, 2.2, h.z, 'SENSED!', 'skill'); fx.ring(h.x, .15, h.z, 2.2, '#8fd8ff', .35); play('sense'); return false; }
  h.hp -= dmg; h.inv = .65; h.flash = .16; G.combo = 0; G.shake = Math.max(G.shake, .4); G.stop = Math.max(G.stop, .05); play('hurt'); UI.ouch(); fx.num(h.x, 2.1, h.z, Math.round(dmg), 'me'); fx.burst(h.x, 1.1, h.z, '#ff4a5a', 8, 6);
  const l = Math.hypot(dx, dz) || 1; const push = duel === 'soft' ? 3 : 9; h.vx = dx / l * push; h.vz = dz / l * push; h.ult = Math.min(100, h.ult + (duel ? 0 : 5));
  if ((duel ? duel === 'hard' : dmg >= 14) && h.state !== 'ult' && h.state !== 'impact') { h.state = 'hurt'; h.t = 0; h.ch.pose = 'hurt'; }
  if (h.hp <= 0 && el('soul') && !h.revived) { h.revived = true; h.hp = 1; h.inv = 2.5; heal(h.maxHp * pct('soul')); G.slow = .5; play('ult'); UI.banner('NOT DEAD YET!', 'The Soul Fruit brings you back'); fx.ring(h.x, .15, h.z, 6, '#7ff0c8', .6); fx.burst(h.x, 1, h.z, '#7ff0c8', 24, 9); area(h.x, h.z, 5, 15 * heroDmg(), 14); return true; }
  if (h.hp <= 0 && G.mode === 'deck') { aboard.siege.lost(); return true; }
  if (h.hp <= 0) { h.hp = 0; h.state = 'dead'; h.t = 0; h.ch.pose = 'dead'; h.ch.rate = 10; G.slow = 1.2; music(null); play('lose'); }
  return true;
}
function breakProp(p) {
  if (p.dead || p.type === 'fix') return; if (p.type === 'dummy') { if (!(p.shake > .55)) aboard.hit(p); return; } if (p.type === 'boulder') { if (p.cool > 0) return; p.cool = .25; if (!p.glow) { play('click'); fx.burst(p.x, 1.2, p.z, '#c9ced8', 5, 4); return; } p.at += 1 - p.at % 2.1; play('heavy'); G.shake = Math.max(G.shake, .4); fx.burst(p.x, 1, p.z, '#ff8a2b', 16, 9); if (--p.hp > 0) return; }
  p.dead = true; p.obj.removeFromParent(); play('hit'); p.gone?.(); fx.burst(p.x, .6, p.z, '#c4844a', 14, 6, .1); fx.dust(p.x, p.z, 6, 3);
  if (Math.random() < .38) drop('meat', p.x, p.z, 25); else for (let i = 0; i < 3; i++) drop('coin', p.x, p.z, 1);
}
function zone(x, z, r, t, dmg, done) { fx.disc(x, z, r, t); G.zones.push({ x, z, r, t, dmg, done }); }

// ------------------------------------------------------------------ hero
function aim(range) {                                    // towards the stick if used, but pulled to an enemy near that direction
  const h = G.hero, mx = input.x, mz = input.y, moving = Math.hypot(mx, mz) > .2; let best = null, score = 1e9;
  for (const f of G.foes) { if (!f.alive || f.state === 'jump') continue; const dx = f.x - h.x, dz = f.z - h.z, d = Math.hypot(dx, dz) - f.r; if (d > range) continue; const off = moving ? Math.abs(wrap(Math.atan2(dx, dz) - Math.atan2(mx, mz))) : Math.abs(wrap(Math.atan2(dx, dz) - h.yaw)) * .3; if (moving && off > 1.3) continue; const s = d + off * 2.5; if (s < score) { score = s; best = f; } }
  if (best) { const dx = best.x - h.x, dz = best.z - h.z, d = Math.hypot(dx, dz) || 1; h.dirX = dx / d; h.dirZ = dz / d; h.gap = d - best.r - h.r; }
  else { if (moving) { const l = Math.hypot(mx, mz); h.dirX = mx / l; h.dirZ = mz / l; } else { h.dirX = Math.sin(h.yaw); h.dirZ = Math.cos(h.yaw); } h.gap = 2; }
  h.yaw = Math.atan2(h.dirX, h.dirZ);
}
function meleeColor() { return myFruit().color; }
function freeze(f, t) { if (f.puppet) return coop.has(f, 'freeze', t); if (!f.alive || f.state === 'jump' || f.state === 'leap') return; f.frozen = Math.max(f.frozen, f.K.boss ? t * .25 : f.K.heavy ? t * .6 : t); f.held = false; fx.burst(f.x, 1, f.z, '#c9f7ff', 6, 4); }
function show(name, life, each, end) { const obj = typeof name === 'string' ? makeStatic(name, { shadow: false }) : name; scene.add(obj); G.vis.push({ obj, t: 0, life, each, end }); each(obj, 0, 0); return obj; }
function ray(x, z, yaw, len, wide, color, life, y = 1.2) { const g = new THREE.Group(); for (const [c, s] of [[color, 1], ['#ffffff', .55]]) { const o = new THREE.Mesh(rayGeo, beamMaterial(s === 1 ? c : color, s < 1)); o.scale.set((s === 1 ? 1.15 : .5) * wide, (s === 1 ? 1.15 : .5) * wide, len); g.add(o); } g.position.set(x, y, z); g.rotation.y = yaw; return show(g, life, (o, t) => { const k = Math.min(1, t * 9 + .25) * (1.001 - t * t) + .12 * Math.sin(t * 40) * (1 - t); o.scale.set(k, k, 1); }, () => g.children.forEach(o => o.material.dispose())); }
function pillar(x, z, wide, color, life, len = 15) { const o = ray(x, z, 0, len, wide, color, life, 0); o.rotation.set(-Math.PI / 2, 0, 0); if (wide > .25 && y0(x, z)) { elOf(color).whirl(x, z, wide * 1.2, Math.min(7, len * .5), life + .15); fx.shock(x, 0, z, wide * 2.4, color, .3); } return o; }
const y0 = (() => { let t = -1, n = 0; return () => { if (t !== G.time) { t = G.time; n = 0; } return n++ < 5; }; })();      // not more than five whirls in one moment      // a model that lives for a moment; each(obj, 0..1) moves it
function hand(x, z, size, life = .5) {                    // an arm that grows out of the ground like a flower
  const yaw = rnd(-.6, .6), lean = rnd(-.25, .25); show('bloomhand', life, (o, t) => { const k = Math.min(1, t * 6) * Math.min(1, (1 - t) * 6); o.position.set(x, 0, z); o.scale.set(size * (.6 + .4 * k), Math.max(.01, size * k), size * (.6 + .4 * k)); o.rotation.set(.35 * Math.sin(t * 22) * (1 - t), yaw, lean); });
  for (let i = 0; i < 4; i++) fx.spark(x, .3, z, rnd(-3, 3), rnd(3, 6), rnd(-3, 3), i % 2 ? '#ff8fc8' : '#ffd9ec', .1, .6, 2, 7);
}
function stretch(h, a, len, size, side, y, life) {         // shows an arm that shoots out and snaps back
  const g = new THREE.Group(), arm = rubberArm(), fist = makeStatic(rubberFist(), { shadow: false }); g.add(arm, fist); fist.scale.setScalar(size); arm.position.x = fist.position.x = side;
  show(g, life, (o, t) => { const e = Math.max(.02, Math.sin(Math.min(1, t * 1.08) * Math.PI) ** .6 * len); o.position.set(h.x, y, h.z); o.rotation.y = a; arm.scale.set(.8 + size * .3, .8 + size * .3, e); fist.position.z = e; });
}
function punch(h, big) {                                  // one stretched arm: hits everyone in a line
  const a = h.yaw + (big ? 0 : rnd(-.2, .2)), len = big ? 9.5 : 7.5, size = big ? 3.6 : 1.25, side = big ? 0 : h.n % 2 ? .4 : -.4, sx = Math.sin(a), sz = Math.cos(a), g = new THREE.Group(), arm = rubberArm(), fist = makeStatic(rubberFist(), { shadow: false }), y = big ? 1.25 : rnd(.8, 1.4); g.add(arm, fist); fist.scale.setScalar(size); arm.position.x = fist.position.x = side;
  show(g, big ? .42 : .2, (o, t) => { const e = Math.max(.02, Math.sin(Math.min(1, t * 1.08) * Math.PI) ** .6 * len); o.position.set(h.x, y, h.z); o.rotation.y = a; arm.scale.set(big ? 1.9 : 1, big ? 1.9 : 1, e); fist.position.z = e; });
  let any = false; for (const f of [...G.foes]) { const dx = f.x - h.x, dz = f.z - h.z, u = dx * sx + dz * sz, w = Math.abs(dx * sz - dz * sx); if (u > -.4 && u < len + .4 + f.r && w < (big ? 2.3 : 1.1) + f.r && hitFoe(f, (big ? 46 : 5) * moveDmg(), { dx: sx, dz: sz, knock: big ? 18 : 1.5, color: '#ff8ad8' })) any = true; }
  for (const p of G.props) { const dx = p.x - h.x, dz = p.z - h.z, u = dx * sx + dz * sz; if (!p.dead && u > 0 && u < len && Math.abs(dx * sz - dz * sx) < 1.2) breakProp(p); }
  play(big ? 'boom' : 'swing'); if (any) { play(big ? 'heavy' : 'hit'); if (big) G.stop = Math.max(G.stop, .1); } G.shake = Math.max(G.shake, big ? .7 : .14); if (big) fx.ring(h.x + sx * 5, .15, h.z + sz * 5, 4, '#ff8ad8', .4);
}
function bounce(s, dx, dz) { s.foe = false; s.vx = dx * 17; s.vz = dz * 17; s.dmg = 22 * heroDmg(); s.life = 2; s.hit = new Set(); play('zap'); fx.star(s.x, 1.1, s.z, 1); }
const nearest = (x, z, r, skip) => { let n = null; for (const f of G.foes) { if (!f.alive || f.state === 'jump' || skip?.has(f)) continue; const d = Math.hypot(f.x - x, f.z - z); if (d < r) { r = d; n = f; } } return n; };
function burn(f, dps) { if (f.puppet) return coop.has(f, 'burn', dps); f.burn = 3; f.burnDps = Math.max(dps, f.burnDps || 0); }
function area(x, z, r, dmg, knock, each) {               // damage to everyone in a circle; returns how many were hit
  let n = 0; for (const f of [...G.foes]) { const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz) || 1; if (d < r + f.r && hitFoe(f, dmg, { dx: dx / d, dz: dz / d, knock, color: meleeColor() })) { n++; if (f.alive && each) each(f); } }
  for (const p of G.props) if (Math.hypot(p.x - x, p.z - z) < r) breakProp(p); if (n) { play('hit'); G.stop = Math.max(G.stop, .06); } return n;
}
function blast(x, z, r, dmg, color = '#ff6a2b') { play('boom'); G.shake = Math.max(G.shake, .55); const E = elOf(color); fx.ring(x, .15, z, r + .6, color, .4); fx.shock(x, 0, z, r + .4, color, .4); fx.crater(x, z, r * .7, color, 1.4); E.burst(x, .7, z, 20, r * 2.8, .85); E.ground(x, z, r * .6, 1.3); fx.burst(x, .8, z, color, 14, 11, .11); for (let i = 0; i < 4; i++) fx.puff(x + rnd(-1.4, 1.4), rnd(.6, 1.8), z + rnd(-1.4, 1.4), rnd(-3, 3), rnd(1.2, 1.9), rnd(-3, 3), i % 2 ? '#5a4a4e' : '#7a6a6a', rnd(.4, .7), rnd(.5, .75)); area(x, z, r, dmg, 9, f => burn(f, dmg * .12)); }
const elOf = c => fires.of(c, save.fruit === 'shadow' && !G.as);      // the fire, water, sand, frost ... of a colour (js/bluefire.js)
// what E does: every fruit has its own move
function field(x, z, r, t, dmg, color, end) { G.fields.push({ x, z, r, t, dmg, color, end, n: 0 }); play('special'); }      // a whirl that pulls enemies in
function line(h, len, wide, dmg, o, each) { const sx = Math.sin(h.yaw), sz = Math.cos(h.yaw); let n = 0; for (const f of [...G.foes]) { const dx = f.x - h.x, dz = f.z - h.z, u = dx * sx + dz * sz, w = Math.abs(dx * sz - dz * sx); if (u > -.6 && u < len + f.r && w < wide + f.r && hitFoe(f, dmg, { dx: sx, dz: sz, ...o })) { n++; if (f.alive && each) each(f); } } for (const p of G.props) { const dx = p.x - h.x, dz = p.z - h.z, u = dx * sx + dz * sz; if (!p.dead && u > 0 && u < len && Math.abs(dx * sz - dz * sx) < wide) breakProp(p); } if (n) { play('heavy'); G.stop = Math.max(G.stop, .08); } return n; }
function slam(h, r, dmg, color, each) { const n = nearest(h.x, h.z, 11), c = { x: n ? n.x : h.x + h.dirX * 4, z: n ? n.z : h.z + h.dirZ * 4, r: h.r }; keepOnDeck(c); h.state = 'slam'; h.t = 0; h.inv = Math.max(h.inv, .9); h.slam = { x0: h.x, z0: h.z, x1: c.x, z1: c.z, r, dmg, color, each }; h.yaw = Math.atan2(c.x - h.x, c.z - h.z) || h.yaw; play('dash'); fx.dust(h.x, h.z, 10, 5); }
// the second power of every fruit (R)
const MOVES2 = {
  tide(h, m) { field(h.x + h.dirX * 3.5, h.z + h.dirZ * 3.5, 6, 2.4, 9 * m, '#2aa8f0'); },
  shadow(h, m) { field(h.x + h.dirX * 3, h.z + h.dirZ * 3, 6.5, 1.8, 8 * m, '#3a2a6e', f => { play('boom'); G.shake = .7; fx.ring(f.x, .2, f.z, 6, '#8a5cff', .45); area(f.x, f.z, 4, 34 * m, 16); }); },
  vine(h, m) { play('special'); for (let i = 1; i < 12; i++) for (const s of [-1, 0, 1]) { const x = h.x + h.dirX * i * .75 + h.dirZ * s * i * .28, z = h.z + h.dirZ * i * .75 - h.dirX * s * i * .28; fx.spark(x, .4, z, .01, 2 + i * .1, .01, s ? '#2f8f46' : '#7ed07a', .17, .8, 9, 0); } heal(3 * line(h, 9, 2.6, 34 * m, { knock: 1, color: '#4fc25a' }, f => { if (f.state !== 'leap') { freeze(f, 2.6); f.held = true; } })); },
  bloom(h, m) { const n = nearest(h.x, h.z, 10), x = n ? n.x : h.x + h.dirX * 4, z = n ? n.z : h.z + h.dirZ * 4; play('special'); show('bloomhand', .75, (o, t) => { const k = Math.min(1, t * 4), d = t > .4 ? Math.min(1, (t - .4) * 6) : 0; o.position.set(x - h.dirX * 4 * (1 - d * .2), 0, z - h.dirZ * 4 * (1 - d * .2)); o.scale.setScalar(4.2 * k); o.rotation.set(d * 1.45, Math.atan2(h.dirX, h.dirZ), 0, 'YXZ'); }); G.zones.push({ x, z, r: 0, t: .4, dmg: 0, done: () => { play('boom'); G.shake = .8; fx.ring(x, .15, z, 5.4, '#ff8fc8', .45); fx.dust(x, z, 14, 8, '#ffd9ec'); area(x, z, 4.4, 52 * m, 5, f => { if (f.state !== 'leap') { freeze(f, 1.4); f.held = true; } }); } }); },
  flame(h, m) { play('special'); play('boom'); const obj = makeStatic('fist', { shadow: false }); obj.scale.setScalar(4.4); obj.rotation.y = h.yaw; scene.add(obj); G.shots.push({ obj, x: h.x + h.dirX * 1.5, z: h.z + h.dirZ * 1.5, y: 1.3, vx: h.dirX * 16, vz: h.dirZ * 16, r: 1.9, dmg: 50 * m, life: .8, pierce: true, hit: new Set(), color: '#ff6a2b', knock: 12, trail: true, fire: 3 }); },
  ice(h, m) { play('special'); play('zap'); for (const a of [-.45, 0, .45]) { const y = h.yaw + a, sx = Math.sin(y), sz = Math.cos(y), obj = fxCrescent('#9beaff'); obj.rotation.y = y; obj.scale.setScalar(1.7); scene.add(obj); G.shots.push({ obj, x: h.x + sx, z: h.z + sz, y: .7, vx: sx * 15, vz: sz * 15, r: 1.5, dmg: 24 * m, life: .75, pierce: true, hit: new Set(), color: '#9beaff', knock: 2, chill: 2.2 }); } },
  storm(h, m) { let b = null, bn = -1; for (const f of G.foes) if (f.alive && f.state !== 'jump' && Math.hypot(f.x - h.x, f.z - h.z) < 14) { const n = G.foes.filter(o => o.alive && Math.hypot(o.x - f.x, o.z - f.z) < 4.5).length + (f.K.boss ? 2 : 0); if (n > bn) { bn = n; b = f; } } const x = b ? b.x - h.dirX : h.x + h.dirX * 5, z = b ? b.z - h.dirZ : h.z + h.dirZ * 5; for (let i = 0; i < 3; i++) fx.bolt(h.x, 1.1, h.z, x, 1.1, z, '#c9a8ff'); h.x = x; h.z = z; h.inv = Math.max(h.inv, .6); play('zap'); play('boom'); G.shake = .7; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; fx.bolt(x, 8, z, x + Math.sin(a) * 3, .2, z + Math.cos(a) * 3, '#fff27a'); } fx.ring(x, .15, z, 5.6, '#8a5cff', .45); area(x, z, 4.8, 48 * m, 9); },
  rubber(h, m) { slam(h, 4.6, 56 * m, '#ff8ad8'); }, beast(h, m) { slam(h, 5, 56 * m, '#ffb066'); }, dragon(h, m) { slam(h, 4.8, 50 * m, '#ff4a2b', f => burn(f, 9 * m)); },
  soul(h, m) { const x = h.x, z = h.z; line(h, 9, 1.6, 46 * m, { knock: 0, color: '#7ff0c8' }, f => freeze(f, 1.6)); for (let i = 0; i < 9; i++) fx.puff(x + h.dirX * i, rnd(.5, 1.5), z + h.dirZ * i, 0, .5, 0, i % 2 ? '#bff5dd' : '#2fbf94', .35, .5); fx.arc(x + h.dirX * 4.5, 1, z + h.dirZ * 4.5, h.yaw, 4, '#7ff0c8', { life: .4 }); h.x += h.dirX * 9; h.z += h.dirZ * 9; h.inv = Math.max(h.inv, .5); play('swing'); play('special'); },
  quake(h, m) { play('boom'); play('heavy'); G.shake = 1; for (let i = 1; i < 5; i++) fx.ring(h.x + h.dirX * i * 2.1, .3 + i * .35, h.z + h.dirZ * i * 2.1, 1.6 + i * .9, i % 2 ? '#ffffff' : '#e8c04a', .3 + i * .1); for (let i = 0; i < 5; i++) { const a = h.yaw + rnd(-.5, .5); fx.bolt(h.x + h.dirX, 1.4, h.z + h.dirZ, h.x + Math.sin(a) * 8, rnd(.3, 3), h.z + Math.cos(a) * 8, '#ffffff'); } line(h, 9, 3.2, 58 * m, { knock: 18, color: '#e8c04a' }, f => { if (!f.K.heavy) { f.state = 'hurt'; f.t = -.6; f.ch.pose = 'hurt'; } }); },
};
const MOVES = {
  tide(h, m) { play('special'); play('boom'); crescent('tide', 34 * m, 2.1); fx.arc(h.x, .9, h.z, h.yaw, 4, '#2aa8f0', { life: .35 }); for (let i = 0; i < 14; i++) { const a = h.yaw + rnd(-1, 1); fx.puff(h.x + Math.sin(a) * 1.5, .3, h.z + Math.cos(a) * 1.5, Math.sin(a) * 9, rnd(3, 6), Math.cos(a) * 9, i % 3 ? '#9be4ff' : '#ffffff', rnd(.25, .5), .6); } },
  vine(h, m) { play('special'); fx.ring(h.x, .15, h.z, 4.8, '#4fc25a', .45); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 1.6 + i % 3 * 1.3; fx.spark(h.x + Math.sin(a) * r, .7, h.z + Math.cos(a) * r, .01, 1.4, .01, i % 2 ? '#4fc25a' : '#2f8f46', .13, .5, 8, 0); } const n = area(h.x, h.z, 4.4, 28 * m, 7); if (n) { heal(Math.min(24, n * 5)); play('heal'); } },
  flame(h, m) { play('special'); const obj = new THREE.Group(); for (const [c, s] of [['#ff6a2b', .62], ['#ffd23c', .42]]) { const o = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: c, transparent: s > .5, opacity: s > .5 ? .8 : 1 })); o.scale.setScalar(s); obj.add(o); } scene.add(obj); G.shots.push({ obj, x: h.x + h.dirX, z: h.z + h.dirZ, y: 1, vx: h.dirX * 17, vz: h.dirZ * 17, r: .75, dmg: 12 * m, life: .75, hit: new Set(), color: '#ff6a2b', blast: 36 * m, trail: true }); },
  ice(h, m) { play('special'); play('zap'); fx.ring(h.x, .15, h.z, 5.6, '#9beaff', .5); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, r = rnd(1.5, 5); fx.spark(h.x + Math.sin(a) * r, .5, h.z + Math.cos(a) * r, Math.sin(a) * .3, 1, Math.cos(a) * .3, i % 2 ? '#9beaff' : '#ffffff', .16, .7, 5, 0); } area(h.x, h.z, 5.2, 24 * m, 0, f => freeze(f, 2.4)); },
  storm(h, m) { play('boom'); const l = G.foes.filter(f => f.alive && f.state !== 'jump' && Math.hypot(f.x - h.x, f.z - h.z) < 11).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z)).slice(0, 6); for (const f of l) { play('zap'); for (let i = 0; i < 2; i++) fx.bolt(f.x + rnd(-.8, .8), 10, f.z + rnd(-.8, .8), f.x, .3, f.z, '#c9a8ff'); fx.ring(f.x, .12, f.z, 1.9, '#8a5cff', .3); hitFoe(f, 36 * m, { knock: 3, color: '#8a5cff' }); } if (l.length < 6) for (const p of G.props) if (Math.hypot(p.x - h.x, p.z - h.z) < 4) breakProp(p); G.stop = Math.max(G.stop, .06); },
  rubber(h) { h.state = 'rubber'; h.t = 0; h.n = 0; play('special'); },
  bloom(h, m) {
    play('special'); const l = G.foes.filter(f => f.alive && f.state !== 'jump' && Math.hypot(f.x - h.x, f.z - h.z) < 9).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z)).slice(0, 8);
    for (const f of l) { const s = f.K.scale; for (const [x, z] of [[-.75, .1], [.75, .1], [0, -.7]]) hand(f.x + x * s, f.z + z * s, .85 * s, f.K.boss ? .7 : 1.9); fx.ring(f.x, .12, f.z, 1.8 * s, '#ff8fc8', .35); if (hitFoe(f, 27 * m, { knock: 0, color: '#ff8fc8' }) && f.alive && f.state !== 'leap') { freeze(f, 2); f.held = true; } }
    if (l.length) { play('hit'); G.stop = Math.max(G.stop, .06); } for (let i = l.length; i < 6; i++) { const a = i / 6 * 6.283 + .4; hand(h.x + Math.sin(a) * 2.6, h.z + Math.cos(a) * 2.6, .9, .9); } for (const p of G.props) if (Math.hypot(p.x - h.x, p.z - h.z) < 4) breakProp(p);
  },
  soul(h, m) {
    play('special'); play('heal'); fx.ring(h.x, .15, h.z, 4, '#7ff0c8', .5);
    for (let i = 0; i < 5; i++) { const a = h.yaw + (i - 2) * .6, obj = makeStatic('ghost', { shadow: false }); scene.add(obj); G.shots.push({ obj, x: h.x + Math.sin(a), z: h.z + Math.cos(a), y: 1.1, vx: Math.sin(a) * 11, vz: Math.cos(a) * 11, r: .75, dmg: 20 * m, life: 2.3, pierce: true, home: true, hit: new Set(), color: '#7ff0c8', knock: 4 }); }
  },
  beast(h) { h.state = 'beast'; h.t = 0; h.seen = new Map(); h.long = 0; play('roar'); G.shake = Math.max(G.shake, .5); fx.dust(h.x, h.z, 12, 6); fx.ring(h.x, .15, h.z, 3.5, '#d79a5e', .4); giveHorns(h); },
  shadow(h) { h.state = 'shadow'; h.t = 0; h.n = 0; h.seen = new Set(); h.inv = 1; play('dash'); },
  quake(h, m) { play('boom'); play('heavy'); G.shake = 1; for (let i = 0; i < 3; i++) fx.ring(h.x, .15 + i * .5, h.z, 8 - i * 1.6, i % 2 ? '#ffffff' : '#e8c04a', .4 + i * .12); fx.dust(h.x, h.z, 18, 11, '#f3e2b0', .5); area(h.x, h.z, 7.2, 46 * m, 17, f => { if (!f.K.heavy) { f.state = 'hurt'; f.t = -.5; f.ch.pose = 'hurt'; } }); },
  dragon(h) { h.state = 'breath'; h.t = 0; h.n = 0; h.inv = Math.max(h.inv, .3); play('special'); },
};
const giveHorns = h => { if (!h.horns) { h.horns = makeStatic('horns'); h.horns.position.y = .2; h.ch.bones.head.add(h.horns); } };
const healCrew = () => { for (const m of G.mates) { m.down = 0; m.hp = m.maxHp; } };
const KIT = { get SKILLS() { return SKILLS; }, get M2() { return M2; }, reads: () => joined().includes('vesna') || G.mates.some(m => m.id === 'vesna'), G, healCrew, crack: f => crack(f), play, rnd, hitFoe, area, line, show, hand, stretch, blast, field, later, burn, freeze, heal, nearest, slam, ray, pillar, breakProp, UI, moves: MOVES, get moves2() { return MOVES2; }, el: n => fires.get(n), elOf: c => elOf(c), get low() { return low; }, horns: giveHorns, crescentMesh: c => fxCrescent(c), get fx() { return fx; }, get scene() { return scene; }, get orbGeo() { return orbGeo; }, get drake() { return drake; }, get bird() { return bird; }, get gloom() { return gloom; }, get gloom2() { return gloom2; }, get tox() { return tox; }, get giants() { return giants; }, get fire() { return fire; }, save, store, mateArea: (...a) => mateArea(...a), mateDmg: m => mateDmg(m), rank, talk, movie: (id, f) => movie(id, f), back: () => { G.mode = 'play'; UI.show('hud'); input.clear(); }, wilds: () => placeName(1), place: () => stage.name }, places = makePlaces(KIT), M2 = makeMates(KIT), P = makePowers(KIT), WAKE = makeWake(KIT, P), DUO = makeDuo(KIT), { ULTS, AWAKE } = P;
Object.assign(MOVES, P.MOVES); Object.assign(MOVES2, P.MOVES2); Object.assign(MOVES, DUO.MOVES); Object.assign(MOVES2, DUO.MOVES2); Object.assign(ULTS, DUO.ULTS);
// ---- the crew fights on its own; enemies do not attack them
function addMate(id, x, z) { const C = CREW[id] || GUESTS[id], ch = animState(makeChar(id === 'hero' ? suit() : id)); ch.root.scale.setScalar(C.scale); scene.add(ch.root); if (id === 'hero') { putHat(ch); ch.bones.weapon.scale.setScalar(.001); ch.armed = false; } if (mateLv({ id }) && ['renzo', 'boro', 'basil'].includes(id)) ironCoat(ch, id, 1.18, true); G.mates.push({ id, C, ch, x, z, yaw: Math.PI, r: .45, state: 'move', t: 0, wait: rnd(.3, 1), cd: C.cd * rnd(.3, .7), n: 0, cx: rnd(-1, 1), vx: 0, vz: 0, inv: 0, ult: 25, down: 0, beast: 0, flash: 0 }); const m = G.mates.at(-1); m.hp = m.maxHp = mateHp(m); }
const mateHp = m => m.maxHp = 95 + 9 * save.cleared + 10 * rank(m);
// a blow hits the hero or somebody of the crew
function smite(w, dmg, dx, dz) { return w.C ? hurtMate(w, dmg, dx, dz) : hurtHero(dmg, dx, dz); }
function hurtMate(m, dmg, dx, dz) {
  if (m.net) return coop.hurt(m, dmg, dx, dz);
  if (m.inv > 0 || m.down > 0 || m.state === 'ult' || m.beast > 0 || G.mode !== 'play') return false; m.hp -= dmg * .7; m.inv = .7; m.flash = .12; const l = Math.hypot(dx, dz) || 1; m.vx = dx / l * 6; m.vz = dz / l * 6; fx.burst(m.x, 1, m.z, '#ffffff', 5, 5); play('hit');
  if (m.hp <= 0) { m.down = 6.5; m.state = 'move'; m.fly = null; fx.num(m.x, 2, m.z, `${m.C.name.toUpperCase()} IS DOWN`, 'me'); fx.dust(m.x, m.z, 8, 4); } return true;
}
const everyone = () => [G.hero, ...G.mates.filter(m => !(m.down > 0))];
function burstAt(f, x, z, r, dmg) { let any = false; for (const w of everyone()) if (Math.hypot(w.x - x, w.z - z) < r + w.r * .4 && smite(w, dmg, w.x - f.x, w.z - f.z)) any = true; return any; }
function ray2(f, len, wide, dmg) { const sx = Math.sin(f.yaw), sz = Math.cos(f.yaw); for (const w of everyone()) { const a = w.x - f.x, b = w.z - f.z, u = a * sx + b * sz; if (u > 0 && u < len && Math.abs(a * sz - b * sx) < wide + w.r * .5) smite(w, dmg, sx, sz); } }
const mateLv = m => save.mates[m?.id] || 0, mateDmg = m => m.me ? moveDmg() * 1.1 : (1 + .075 * save.cleared) * (m.C && G.mates.includes(m) ? 1 + .05 * (rank(m) - 1) : 1) * [1, 1.25, 1.5, 1.8][mateLv(m)] * (G.mates.length > 2 ? .85 : 1);
function mateArea(m, r, dmg, knock, each, x = m.x, z = m.z) { let n = 0; for (const f of [...G.foes]) { const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz) || 1; if (d < r + f.r && hitFoe(f, dmg * mateDmg(m), { dx: dx / d, dz: dz / d, knock, ally: m, color: m.C.color })) { n++; if (f.alive && each) each(f); } } if (n) play('hit'); return n; }
function mateShot(m, o) { const sx = Math.sin(m.yaw), sz = Math.cos(m.yaw), obj = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: o.color || m.C.color })); obj.scale.setScalar(o.size || .2); scene.add(obj); G.shots.push({ obj, mate: m, x: m.x + sx * .8, z: m.z + sz * .8, y: 1.1 * m.C.scale, vx: sx * 17, vz: sz * 17, r: .45, dmg: m.C.dmg * mateDmg(m), life: .8, hit: new Set(), color: m.C.color, knock: 2, ...o }); }
const byRange = (m, r, n) => G.foes.filter(f => f.alive && f.state !== 'jump' && Math.hypot(f.x - m.x, f.z - m.z) < r).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z)).slice(0, n);
const SKILLS = {
  hero(m) { const x = m.x + Math.sin(m.yaw) * 2, z = m.z + Math.cos(m.yaw) * 2; play('boom'); G.shake = Math.max(G.shake, .4); fx.star(x, 1.2, z, 2.4, '#ffd23c'); fx.ring(x, .15, z, 4, '#ffd23c', .4); fx.dust(x, z, 9, 6); mateArea(m, 3.2, 30, 13, null, x, z); },
  vane(m) { play('swing'); fx.ring(m.x, .15, m.z, 7, '#8fd8d0', .5); byRange(m, 7, 5).forEach((f, i) => later(i * .09, () => { if (!f.alive || G.mode !== 'play') return; play('hit'); fx.arc(f.x, 1.1, f.z, i * 1.3, 3, i % 2 ? '#ffffff' : '#8fd8d0', { tilt: .5, life: .28 }); hitFoe(f, 24 * mateDmg(m), { knock: 3, ally: m, color: '#8fd8d0' }); })); },
  rusta(m) { const x = m.x + Math.sin(m.yaw) * 1.8, z = m.z + Math.cos(m.yaw) * 1.8; play('boom'); play('heavy'); G.shake = Math.max(G.shake, .5); fx.ring(x, .15, z, 5, '#ff8a2b', .45); fx.burst(x, .8, z, '#ffb52e', 22, 11, .1); fx.dust(x, z, 12, 7); mateArea(m, 4, 40, 14, null, x, z); },
  brann(m) { play('swing'); play('heavy'); G.shake = Math.max(G.shake, .4); for (let i = 0; i < 4; i++) fx.arc(m.x, .6 + i * .5, m.z, m.yaw + i * 1.6, 6.2, i % 2 ? '#ffd23c' : '#ff8a3a', { life: .36 }); fx.ring(m.x, .15, m.z, 6.4, '#ff8a3a', .45); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; fx.spark(m.x + Math.sin(a) * 4, 1, m.z + Math.cos(a) * 4, Math.sin(a) * 5, 3, Math.cos(a) * 5, i % 2 ? '#ff6a2b' : '#c9ced8', .12, .5, 9, 0); } mateArea(m, 5.6, 40, 14, f => burn(f, 7 * mateDmg(m))); },
  rowan(m) { play('swing'); play('wave'); for (let i = 0; i < 3; i++) fx.arc(m.x, .5 + i * .35, m.z, m.yaw + i * 2.1, 5.2, i % 2 ? '#ffffff' : '#3fc49a', { life: .34 }); fx.ring(m.x, .15, m.z, 5.4, '#3fc49a', .45); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; fx.spark(m.x + Math.sin(a) * 3, .4, m.z + Math.cos(a) * 3, Math.sin(a) * 4, 3, Math.cos(a) * 4, i % 2 ? '#bfefff' : '#ffffff', .1, .5, 9, 0); } mateArea(m, 4.8, 34, 13); },
  sable(m) { play('boom'); fx.ring(m.x, .15, m.z, 5, '#ff8a2b', .45); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; fx.puff(m.x + Math.sin(a) * 1.5, .5, m.z + Math.cos(a) * 1.5, Math.sin(a) * 8, 1.5, Math.cos(a) * 8, i % 2 ? '#ff6a2b' : '#ffd23c', .4, .5); } mateArea(m, 4.4, 26, 9, f => burn(f, 8 * mateDmg(m))); },
  renzo(m) { if (mateLv(m) > 2) { redBolts(m.x, m.z, 7, 4.5); fx.ring(m.x, .15, m.z, 6, '#ff3b5e', .4); play('zap'); for (const f of [...G.foes]) if (f.alive && !f.K.heavy && f.state !== 'jump' && f.hp < f.maxHp * .5 && Math.hypot(f.x - m.x, f.z - m.z) < 6) hitFoe(f, f.hp + 1, { ally: m, color: '#ff3b5e' }); } for (let i = 0; i < 3; i++) fx.arc(m.x, .7 + i * .4, m.z, m.yaw + i * 2.1, 3, i % 2 ? '#ffffff' : m.C.color, { tilt: (i - 1) * .2, life: .32 }); play('swing'); mateArea(m, 3, 26, 9); },
  pip(m) { play('shot'); const y = m.yaw; for (const a of mateLv(m) > 2 ? [-.35, 0, .35] : [0]) { m.yaw = y + a; mateShot(m, { size: .34, color: '#ff6a2b', boom: 30, trail: true }); } m.yaw = y; },
  basil(m) { for (let i = 0; i < 6; i++) later(i * .12, () => { if (!G.mates.includes(m) || G.mode !== 'play') return; const end = i === 5, x = m.x + Math.sin(m.yaw) * 1.3, z = m.z + Math.cos(m.yaw) * 1.3, c = legFire(m); m.ch.pose = end ? 'heel' : i % 2 ? 'kick2' : 'kick'; m.ch.rate = 70; play(end ? 'boom' : 'swing'); fx.arc(m.x, .7 + (i % 3) * .35, m.z, m.yaw + rnd(-.3, .3), 3, c, { flip: i % 2 > 0, tilt: rnd(-.5, .5), life: .2 }); for (let k = 0; k < 4; k++) fx.puff(x + rnd(-.6, .6), rnd(.3, 1.4), z + rnd(-.6, .6), 0, 2, 0, legFire(m), .3, .4); if (end) { fx.ring(x, .15, z, 4, c, .4); fx.dust(x, z, 9, 5, '#ff8a2b'); G.shake = Math.max(G.shake, .4); } mateArea(m, end ? 3.2 : 2.2, end ? 22 : 7, end ? 10 : 1, f => burn(f, 8 * mateDmg(m)), x, z); }); },
  tuft() { const h = G.hero; heal(12 + save.cleared); for (const m of G.mates) { m.hp = Math.min(mateHp(m), m.hp + 40); if (m.down > 0) m.down = Math.min(m.down, .3); } play('heal'); fx.ring(h.x, .15, h.z, 2.2, '#7ef08a', .5); fx.burst(h.x, 1, h.z, '#7ef08a', 14, 5); },
  vesna(m) { play('special'); for (const f of byRange(m, 9, 4)) { const s = f.K.scale; for (const x of [-.7, .7]) hand(f.x + x * s, f.z + .1, .8 * s, f.K.boss ? .6 : 1.6); if (hitFoe(f, 10 * mateDmg(m), { knock: 0, ally: m, color: '#5fe0d8' }) && f.alive && f.state !== 'leap') { freeze(f, 1.8); f.held = true; } } },
  gantry(m) { const x = m.x + Math.sin(m.yaw) * 1.5, z = m.z + Math.cos(m.yaw) * 1.5; play('boom'); G.shake = Math.max(G.shake, .4); fx.ring(x, .15, z, 4.2, '#ffd23c', .45); fx.dust(x, z, 12, 7); mateArea(m, 3.6, 34, 13, null, x, z); },
  calavo(m) { play('heal'); for (let i = 0; i < 3; i++) fx.ring(m.x, .2 + i * .6, m.z, 5.4 - i, '#e0a0f0', .5 + i * .12); for (let i = 0; i < 10; i++) fx.spark(m.x + rnd(-3, 3), rnd(.5, 1.5), m.z + rnd(-3, 3), 0, 2, 0, '#f7d0fa', .1, .8, 2, 0); mateArea(m, 5, 8, 0, f => { if (f.state !== 'leap') { freeze(f, 2); f.held = true; } }); },
  mira(m) { play('zap'); for (const f of byRange(m, 10, 4)) { fx.bolt(f.x + rnd(-.8, .8), 10, f.z, f.x, .3, f.z, '#ffe14a'); fx.ring(f.x, .12, f.z, 1.7, '#ffe14a', .3); hitFoe(f, 26 * mateDmg(m), { knock: 3, ally: m, color: '#ffe14a' }); } },
  boro(m) { play('special'); const sx = Math.sin(m.yaw), sz = Math.cos(m.yaw), obj = fxCrescent('#2aa8f0'); obj.rotation.y = m.yaw; obj.scale.setScalar(2.7); scene.add(obj); G.shots.push({ obj, mate: m, x: m.x + sx, z: m.z + sz, y: .6, vx: sx * 13, vz: sz * 13, r: 2.6, dmg: 28 * mateDmg(m), life: .7, pierce: true, hit: new Set(), color: '#2aa8f0', knock: 13 }); },
};
// Basil fights with his legs only: left, right, and the third kick comes from above and burns
const legFire = m => mateLv(m) > 2 ? (Math.random() < .5 ? '#3f9cff' : '#9be4ff') : Math.random() < .5 ? '#ff6a2b' : '#ffd23c';
function kick(m, f, bd) {
  const C = m.C, last = m.n % 3 === 0, hot = last || mateLv(m) > 2, x = m.x + Math.sin(m.yaw) * 1.3, z = m.z + Math.cos(m.yaw) * 1.3; m.ch.pose = last ? 'heel' : m.n % 3 === 1 ? 'kick' : 'kick2'; m.ch.rate = 55; play(last ? 'heavy' : 'swing');
  fx.arc(m.x, last ? 1.3 : .9, m.z, m.yaw, C.range + .5, hot ? legFire(m) : '#ffffff', { flip: m.n % 3 === 2, vertical: last, life: .2 }); if (hot) for (let i = 0; i < 6; i++) fx.puff(x + rnd(-.4, .4), rnd(.4, 1.3), z + rnd(-.4, .4), rnd(-1, 1), rnd(1, 2.5), rnd(-1, 1), legFire(m), rnd(.18, .32), .4);
  if (f && bd - f.r < C.range + .5 && hitFoe(f, C.dmg * (last ? 1.7 : 1) * mateDmg(m), { dx: Math.sin(m.yaw), dz: Math.cos(m.yaw), knock: last ? 9 : 2, ally: m, color: hot ? legFire(m) : C.color })) { play('hit'); if (hot && f.alive) burn(f, 6 * mateDmg(m)); }
}
// who fights whom: Renzo the right hand, Basil the left hand, Mira, Gantry and Boro the strong ones, the others the common soldiers. The captain is yours
const ROLE = { renzo: 'right', sable: 'right', rowan: 'big', basil: 'left', mira: 'big', gantry: 'big', boro: 'big', brann: 'big', vane: 'pair', rusta: 'pair' }, BEAST = { ...CREW.tuft, kind: 'near', dmg: 26, range: 3.6, rest: .35 };
function foeFor(m) {
  const h = G.hero, role = ROLE[m.id]; let best = null, score = 1e9;
  for (const o of G.foes) { if (!o.alive || o.state === 'jump' || (o === G.duel?.f && G.duel.D.self)) continue; const own = o.kind === role || (role === 'pair' && (o.second || o.lone)), d = Math.hypot(o.x - m.x, o.z - m.z); if (d > (own ? 22 : 12) || (!own && Math.hypot(o.x - h.x, o.z - h.z) > 11)) continue; const big = o.K.boss ? 9 : o.K.name ? 7 : 0, s = d + (own ? -30 : big + (o.K.heavy && !big ? role === 'big' ? -6 : 3 : role === 'big' ? 1 : 0)); if (s < score) { score = s; best = o; } }
  return best;
}
function updateMate(m, dt, i) {
  if (m.net) return coop.mate(m, dt);
  const h = G.hero, C = m.beast > 0 ? BEAST : m.C, ch = m.ch; m.inv -= dt; m.flash -= dt; ch.mat.emissive.setScalar(m.flash > 0 ? .8 : 0);
  if (m.clip && (m.down > 0 || m.daze > 0)) strike.stop(m); strike.before(m); m.form = Math.max(0, (m.form || 0) - dt); if (m.id === 'tuft') { const on = m.form > 0 || m.beast > 0; if (on) giveHorns(m); if (m.horns) m.horns.visible = on; }
  if (m.down > 0) { m.down -= dt; ch.pose = 'dead'; ch.run = 0; ch.body.rotation.x += (-1.5 - ch.body.rotation.x) * Math.min(1, dt * 9); ch.root.position.set(m.x, .12, m.z); if (m.down <= 0) { m.hp = mateHp(m) * .65; m.inv = 1.5; ch.body.rotation.x = 0; ch.pose = null; fx.num(m.x, 2, m.z, 'BACK UP!', 'heal'); } return animate(ch, dt); }
  if (m.vx || m.vz) { m.x += m.vx * dt; m.z += m.vz * dt; const q = Math.exp(-dt * 8); m.vx *= q; m.vz *= q; } if (m.beast > 0) m.beast -= dt; if (m.fly) { m.fly.t += dt; if (m.fly.t > m.fly.sec) m.fly = null; }
  if (m.daze > 0) { m.daze -= dt; m.state = 'move'; ch.pose = 'hurt'; ch.run = 0; return animate(ch, dt); } m.t += dt; m.wait -= dt; m.cd -= dt; let run = 0; const f = foeFor(m), bd = f ? Math.hypot(f.x - m.x, f.z - m.z) || .01 : 10; if (f && m.ult < 100) m.ult = Math.min(100, m.ult + dt * 1.2);
  const go = (s, p) => { m.state = s; m.t = 0; m.done = false; ch.pose = p; }, turn = (x, z, k = 10) => { m.yaw += wrap(Math.atan2(x, z) - m.yaw) * (1 - Math.exp(-dt * k)); };
  if (m.state === 'move') {
    ch.pose = null; let mx = 0, mz = 0; const gap = f ? bd - f.r : 0, U = M2.ULT[m.id];
    if (f && U && m.ult >= 100 && !(m.beast > 0) && rank(m) >= RANK_ULT && !(G.multi > G.time) && gap < 9 && (f.K.heavy || byRange(m, 9, 3).length > 2)) { m.ult = 0; G.multi = G.time + 5; turn(f.x - m.x, f.z - m.z, 99); go('ult', 'charge'); strike.mate(m, 'u'); play('ult'); UI.mateCut(m.id, m.C.name, MATE_MOVES[m.id]?.ult || 'Sea of Fire', m.C.color); fx.ring(m.x, .15, m.z, 4, m.C.color, .5); fx.burst(m.x, 1, m.z, m.C.color, 16, 8); G.slow = Math.max(G.slow, .35); }
    else if (f && m.cd < 0 && (gap < (m.id === 'basil' ? 6.5 : m.id === 'tuft' ? 7 : 3) || (C.kind === 'far' && gap < 8))) { turn(f.x - m.x, f.z - m.z, 99); go('skill', C.kind === 'far' ? 'win' : m.id === 'basil' ? 'jump' : 'charge'); m.charge = m.id === 'tuft' && (m.beast > 0 || h.hp >= h.maxHp * .8) ? new Set() : null; m.alt = !m.charge && m.id !== 'hero' && rank(m) >= RANK_SKILL && M2.SKILL2[m.id] && (m.turn = !m.turn); if (m.charge) m.form = 2.5; strike.mate(m, m.charge ? 's' : m.alt ? 't' : m.id === 'tuft' ? 'h' : 's'); }
    else if (f) {
      turn(f.x - m.x, f.z - m.z); const ux = (f.x - m.x) / bd, uz = (f.z - m.z) / bd; if (gap > C.range * .8) { mx = ux; mz = uz; } else if (C.kind === 'far' && gap < 3.5) { mx = -ux; mz = -uz; }
      if (m.wait < 0 && gap < C.range) { const at = C.dmg > 15 ? .28 : .15; go('hit', null); if (m.id === 'tuft') m.form = 2.5; strike.mate(m, m.beast > 0 ? 'beast' : 'hit', m.n + 1, [at, at + .28]); }
    } else { const a = h.yaw + Math.PI + [0, .9, -.9, 1.6, -1.6][i % 5], tx = h.x + Math.sin(a) * 2.2 - m.x, tz = h.z + Math.cos(a) * 2.2 - m.z, d = Math.hypot(tx, tz); if (d > .7) { mx = tx / d; mz = tz / d; turn(mx, mz); } else turn(Math.sin(h.yaw), Math.cos(h.yaw), 5); }
    for (const o of [h, ...G.mates]) if (o !== m) { const dx = m.x - o.x, dz = m.z - o.z, d = Math.hypot(dx, dz); if (d < 1.15 && d > .001) { mx += dx / d * .7; mz += dz / d * .7; } }
    const l = Math.hypot(mx, mz); if (l > .1) { const k = Math.min(1, l) / l * 6; m.x += mx * k * dt; m.z += mz * k * dt; run = Math.min(1, l); }
  } else if (m.state === 'hit') {
    if (f) turn(f.x - m.x, f.z - m.z); const at = C.dmg > 15 ? .28 : .15;
    if (!m.done && m.t > at) {
      m.done = true; m.n++; ch.rate = 50; if (m.id === 'basil') return kick(m, f, bd), mateEnd(m, 0, dt); if (m.id === 'renzo' && mateLv(m) > 1 && m.n % 2) { const obj = fxCrescent('#9be8c0'), sx = Math.sin(m.yaw), sz = Math.cos(m.yaw); obj.rotation.y = m.yaw; obj.scale.setScalar(1.6); scene.add(obj); G.shots.push({ obj, mate: m, x: m.x + sx, z: m.z + sz, y: 1, vx: sx * 17, vz: sz * 17, r: 1.4, dmg: C.dmg * .7 * mateDmg(m), life: .5, pierce: true, hit: new Set(), color: '#9be8c0', knock: 3 }); } if (m.id === 'boro' && mateLv(m) > 2) { fx.ring(m.x + Math.sin(m.yaw) * 1.5, .15, m.z + Math.cos(m.yaw) * 1.5, 3, '#2aa8f0', .3); mateArea(m, 2.6, 8, 6, null, m.x + Math.sin(m.yaw) * 1.5, m.z + Math.cos(m.yaw) * 1.5); } if (C.kind === 'far') { ch.pose = 'recoil'; play(m.id === 'pip' ? 'shot' : 'swing'); { const y = m.yaw, o = m.id === 'pip' && mateLv(m) > 1 ? { pierce: true, life: 1.1 } : {}; for (const a of m.id === 'pip' && mateLv(m) > 2 ? [-.16, 0, .16] : [0]) { m.yaw = y + a; mateShot(m, o); } m.yaw = y; } }
      else if (m.id === 'brann') { const x = m.x + Math.sin(m.yaw) * 2.4, z = m.z + Math.cos(m.yaw) * 2.4; play('heavy'); G.shake = Math.max(G.shake, .25); fx.arc(m.x, 1.4, m.z, m.yaw, 5, C.color, { flip: m.n % 2 > 0, life: .24 }); fx.ring(x, .15, z, 3, C.color, .3); fx.dust(x, z, 7, 5); mateArea(m, 3, C.dmg, 9, null, x, z); }      // the iron ball on his chain hits everybody in front of him
      else { ch.pose = m.id === 'boro' ? 'palm' : m.n % 2 ? 'slash1b' : 'slash2b'; play(['renzo', 'vane', 'rowan'].includes(m.id) ? m.n % 2 ? 'sw1' : 'sw2' : 'swing'); fx.arc(m.x, 1, m.z, m.yaw, C.range + .3, C.color, { flip: m.n % 2 > 0, life: .2 }); if (f && bd - f.r < C.range + .5 && hitFoe(f, C.dmg * mateDmg(m), { dx: (f.x - m.x) / bd, dz: (f.z - m.z) / bd, knock: C.dmg > 15 ? 7 : 3, ally: m, color: C.color })) play('hit'); }
    }
    if (m.t > at + .28) { go('move', null); m.wait = C.rest * rnd(.8, 1.2) * (m.id === 'basil' && mateLv(m) > 1 ? .35 : 1); }
  } else if (m.state === 'ult') { const U = M2.ULT[m.id]; if (!m.done && m.t > .4) { m.done = true; U[1](m); } if (m.t > .4 + U[0]) { go('move', null); m.fly = null; } }
  else if (m.state === 'skill') { if (m.id === 'basil' && !m.done && f) { turn(f.x - m.x, f.z - m.z, 20); if (bd - f.r > 1.1) { m.x += (f.x - m.x) / bd * 17 * dt; m.z += (f.z - m.z) / bd * 17 * dt; if (Math.random() < dt * 50) fx.puff(m.x, .5, m.z, 0, 1, 0, legFire(m), .3, .35); } } if (!m.done && m.t > .35) { m.done = true; ch.rate = 50; ch.pose = C.kind === 'far' ? 'recoil' : m.id === 'basil' ? 'kick' : m.id === 'boro' ? 'palm' : 'spin'; const alt = m.alt; if (m.charge) { play('roar'); fx.ring(m.x, .15, m.z, 3.4, '#d79a5e', .4); } else alt ? M2.SKILL2[m.id](m) : SKILLS[m.id](m); fx.num(m.x, 2.1 * C.scale + .3, m.z, (alt ? MATE_MOVES[m.id].skill2 : m.id === 'tuft' && !m.charge ? 'First Aid' : C.skill) + '!', 'skill'); }
    if (m.charge && m.done && m.t < .95) {                  // the doctor runs them down, horns first
      const sx = Math.sin(m.yaw), sz = Math.cos(m.yaw); m.x += sx * 12 * dt; m.z += sz * 12 * dt; run = 1.2; if (Math.random() < dt * 40) fx.puff(m.x, .2, m.z, 0, 1, 0, '#fff3dc', .35, .4);
      for (const o of [...G.foes]) if (o.alive && !m.charge.has(o) && Math.hypot(o.x - m.x, o.z - m.z) < 1.3 + o.r) { m.charge.add(o); if (hitFoe(o, 24 * mateDmg(m), { dx: sx, dz: sz, knock: 11, ally: m, color: '#ffb066' })) { play('heavy'); G.shake = Math.max(G.shake, .25); } }
    } if (m.t > (m.id === 'basil' || m.charge ? 1.25 : .8)) { go('move', null); m.cd = (m.charge ? 8 : C.cd) * rnd(.9, 1.1) * (m.id === 'boro' && mateLv(m) > 1 ? .65 : 1); } }
  mateEnd(m, run, dt);
}
function mateEnd(m, run, dt) { const ch = m.ch; keepOnDeck(m); ch.run = run; strike.size(m, m.C.scale * (m.beast > 0 ? 2.7 : m.form > 0 ? 1.6 : 1), dt); ch.root.position.set(m.x, m.fly ? Math.sin(m.fly.t / m.fly.sec * Math.PI) * m.fly.h : 0, m.z); ch.root.rotation.y = m.yaw; strike.after(m, dt, run); }
const orbGeo = new THREE.IcosahedronGeometry(1, 2), rayGeo = new THREE.CylinderGeometry(.8, .8, 1, 10).rotateX(Math.PI / 2).translate(0, 0, .5);
function elements(f, dmg) {
  if (el('scalpel') && Math.random() < pct('scalpel')) later(.09, () => { if (!f.alive) return; play('swing'); { const s = f.K.scale, q = rnd(-.9, .9); fx.slice(f.x - 1.8 * s, (1.1 - q) * s, f.z + .3, f.x + 1.8 * s, (1.1 + q) * s, f.z + .3, '#38d6d0', .14 * s, .3); } hitFoe(f, dmg * .75, { knock: 1, color: '#38d6d0' }); });
  if (el('flame')) burn(f, dmg * pct('flame') / 3); if (el('magma')) burn(f, dmg * pct('magma') / 3);
  if (el('venom')) P.TOX.poison(f, dmg * pct('venom') / 3); if (el('thread')) P.GIFT.hit('thread', f, dmg, pct('thread'));
  if (el('ice') && Math.random() < pct('ice')) freeze(f, 1.1);
  if (el('bloom') && Math.random() < pct('bloom')) { hand(f.x + rnd(-.5, .5), f.z - .6 * f.K.scale, .8 * f.K.scale, .4); hitFoe(f, dmg * .8, { knock: 2, color: '#ff8fc8' }); }
  if (el('storm') && Math.random() < pct('storm')) {
    let from = f; const seen = new Set([f]); play('zap');
    for (let i = 0; i <= el('storm'); i++) { let n = null, bd = 6; for (const o of G.foes) { if (!o.alive || o.state === 'jump' || seen.has(o)) continue; const d = Math.hypot(o.x - from.x, o.z - from.z); if (d < bd) { bd = d; n = o; } } if (!n) break; seen.add(n); fx.bolt(from.x, 1.2, from.z, n.x, 1.2, n.z); hitFoe(n, dmg * .6, { knock: 2, color: '#9a6bff' }); from = n; }
  }
}
// the dragon does not cut, it breathes: every blow is a gust of fire, the fifth one a ball of fire that bursts
const wyrm = () => G.hero.wyrm && !!G.hero.drive;
function fireBreath(c) {
  const h = G.hero, last = h.step === END; play(last ? 'boom' : 'shot'); drake.flame(last ? 16 : 7, last ? .3 : .2, last ? 34 : 28); swordHit({ dmg: c.dmg * .9, range: (last ? 8.5 : 7.5) / D().reach, arc: last ? .55 : .46 });
  if (last) { const d = clamp(h.gap + 1.1, 2.2, 7.5), x = h.x + h.dirX * d, z = h.z + h.dirZ * d; fx.star(x, 1, z, 2, '#ffd23c'); fx.ring(x, .15, z, 4, '#ff4a2b', .4); fx.ring(x, .2, z, 2.6, '#ffd23c', .3); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; fx.puff(x, .6, z, Math.sin(a) * 6, rnd(1, 6), Math.cos(a) * 6, ['#ff4a2b', '#ff8a2b', '#ffd23c'][i % 3], rnd(.5, .9), rnd(.35, .55)); } G.shake = Math.max(G.shake, .5); area(x, z, 2.9, 10 * heroDmg(), 8, f => burn(f, 5 * heroDmg())); }
}
// the phoenix does not cut, it burns: a fan of blue fire from the left wing, one from the right, a stream out of the beak, a turning wall of fire, and a dive
function birdBlow(c) {
  const h = G.hero, s = h.step, last = s === END, r = D().reach;
  play(last ? 'boom' : 'shot'); if (s !== 2) play('swing'); swordHit({ dmg: c.dmg * (last ? .9 : 1.2), range: [5.2, 5.2, 7.6, 4.8, 4.2][s] / r, arc: [1.1, 1.1, .42, 3.2, 1.6][s] });
  if (s < 2) fire.fan(h.x + h.dirX * .7, 1.4, h.z + h.dirZ * .7, h.yaw, s ? 1 : -1, 6, .16);
  else if (s === 2) { const M = bird.mouth(), d = clamp(h.gap + 1.2, 2.5, 7); fire.jet(M.x, M.y, M.z, h.yaw, 30, .13, .24, 1.25, clamp((M.y - .7) / d, .1, .8)); P.NEW.scorch(h.x + h.dirX * d, h.z + h.dirZ * d, 1.1, 1.1, 1.5 * heroDmg()); }
  else if (s === 3) { fire.ring(h.x, h.z, 4.8, 1.8, .42); fire.burst(h.x, 1.3, h.z, 16, 9, .8); }
  else { const X = h.x + h.dirX * 1.9, Z = h.z + h.dirZ * 1.9; play('heavy'); G.shake = Math.max(G.shake, .6); fire.crash(X, Z, 3.8); fx.dust(X, Z, 8, 7, '#d6ecff'); P.NEW.scorch(X, Z, 1.9, 1.4, 2 * heroDmg()); area(X, Z, 3.4, 14 * heroDmg(), 9, f => { burn(f, 5 * heroDmg()); if (!f.K.heavy) f.pop = .5; }); heal(3); }
  if (s && !last) heal(1);
}
// the black dragon: lightning out of its mouth from the left and from the right, a long beam, a storm from both wings, and a ball of thunder
function gloomBlow(c) {
  const h = G.hero, s = h.step, last = s === END, r = D().reach, sx = h.dirX, sz = h.dirZ; play(last ? 'boom' : 'zap');
  swordHit({ dmg: c.dmg * [1.05, 1, .5, 1.05, .4][s], range: [6.6, 6.6, 3.4, 5.6, 3][s] / r, arc: [.8, .8, 1.2, 3.2, 1][s] });
  if (s < 2) { const w = s ? -1 : 1; for (let i = 0; i < 3; i++) later(i * .045, () => h.hp > 0 && gloom.breath(h.yaw + w * (.42 - i * .42), 6.6, .62 + i * .12, i)); later(.1, () => P.DARK.chain(h, 4 * heroDmg(), 2, 7)); gloom.kick(.25); }      // the head sweeps over them, and the lightning jumps on to two more
  else if (s === 2) { play('shot'); play('boom'); gloom.kick(1); gloom.breath(h.yaw, 11, 1.5); later(.08, () => h.hp > 0 && gloom.breath(h.yaw, 11.5, 1.1)); line(h, 11, 1.25, 10 * heroDmg(), { knock: 8, color: DARK }); G.shake = Math.max(G.shake, .5); }
  else if (s === 3) { play('swing'); play('dash'); const A = fires.get('bolt'); A.fan(h.x + sx, 1.5, h.z + sz, h.yaw, 1, 6, .14, 1.5); A.ring(h.x, h.z, 5.4, 1.5, .4); fx.maelstrom(h.x, h.z, 6, 1.1, DARK); fx.shock(h.x, 0, h.z, 5.6, PALE, .35); fx.dust(h.x, h.z, 14, 11, '#6a6f9f'); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + rnd(-.3, .3); fx.surge(h.x + Math.sin(a) * 1.3, 1.6, h.z + Math.cos(a) * 1.3, h.x + Math.sin(a + .5) * 5.4, .2, h.z + Math.cos(a + .5) * 5, .34, DARK, .3); } }
  else { gloom.kick(.8); const d = clamp(h.gap + 1, 2.8, 8.5), X = h.x + sx * d, Z = h.z + sz * d, M = gloom.mouth(), x = M.x, y = M.y, z = M.z, o = P.kit.orb(DARK, '#eaf4ff'); show(o, .13, (e, t) => { e.position.set(x + (X - x) * t, y + (.6 - y) * t, z + (Z - z) * t); e.scale.setScalar(.55 + t * .3); }); later(.12, () => { P.DARK.strike(X, Z, 3.6, 17 * heroDmg(), 10, f => { if (!f.K.heavy) f.pop = .6; }); fx.slabs(X, Z, 1.8, 7, '#6a6f8f', 14); play('heavy'); G.shake = Math.max(G.shake, .6); }); }
}
// the demon of venom: a long arm sweeps from the right, one from the left, a serpent leaps out of its heart, both arms whirl around, and two fists come down in a lake of slime
function toxBlow(c) {
  const h = G.hero, s = h.step, last = s === END, r = D().reach, sx = h.dirX, sz = h.dirZ, F = fires.get(tox.red ? 'plague' : 'venom'); play(last ? 'boom' : 'swing'); play(s === 2 ? 'special' : 'heavy');
  swordHit({ dmg: c.dmg * [1.05, 1.05, .4, 1.1, .5][s], range: [5.8, 5.8, 3, 5.6, 3.6][s] / r, arc: [1.15, 1.15, 1.2, 3.2, 1.5][s] });
  if (s < 2) { const w = s ? 1 : -1; { const p = tox.mouth(s + 1); F.burst(p.x, p.y, p.z, 9, 7, .7); play('hit'); }      /* a head bites after the claw */ F.fan(h.x + sx * 1.4, 1.5, h.z + sz * 1.4, h.yaw, s ? 1 : -1, 5.4, .13, 1.25); for (let i = 0; i < 4; i++) { const a = h.yaw + w * (.9 - i * .6), q = rnd(3.4, 4.8); later(.02 + i * .025, () => tox.pool(h.x + Math.sin(a) * q, h.z + Math.cos(a) * q, rnd(.5, .8), 1.1)); } G.shake = Math.max(G.shake, .25); }
  else if (s === 2) { const d = clamp(h.gap + .8, 3, 8.5), X = h.x + sx * d, Z = h.z + sz * d, p = tox.mouth(); tox.say(.45); tox.kick(1.4); P.TOX.breath(h, .38); P.TOX.lunge(p.x, p.y, p.z, X, Z, { size: 1.15, sec: .7, high: 1.5, hit: () => { G.shake = Math.max(G.shake, .45); area(X, Z, 2.4, 15 * heroDmg(), 7, f => P.TOX.poison(f, 5 * heroDmg())); P.TOX.puddle(X, Z, 1.4, 1.6, 2 * heroDmg()); } }); }
  else if (s === 3) { F.ring(h.x, h.z, 5.4, 1.5, .4); F.burst(h.x, 1.5, h.z, 22, 12, 1); fx.maelstrom(h.x, h.z, 5.6, .8, VENOM); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .4; tox.pool(h.x + Math.sin(a) * 4.6, h.z + Math.cos(a) * 4.2, rnd(.4, .8), 1.1); } G.shake = Math.max(G.shake, .35); }
  else { const X = h.x + sx * 3.1, Z = h.z + sz * 3.1; tox.say(.6); for (let i = 0; i < 3; i++) { const p = tox.mouth(i); F.burst(p.x, p.y, p.z, 8, 7, .7); } play('stomp'); G.shake = Math.max(G.shake, .85); F.crash(X, Z, 4.2); fx.shock(X, 0, Z, 4.6, '#d9a0ff', .4); fx.slabs(X, Z, 1.9, 7, '#6a4a80', 14); P.TOX.puddle(X, Z, 2.5, 2.2, 3 * heroDmg()); area(X, Z, 3.9, 13 * heroDmg(), 11, f => { P.TOX.poison(f, 6 * heroDmg()); if (!f.K.heavy) f.pop = .6; }); }
}
// the fox: a bite, a claw, fox fire, all tails around, and a jump with nine burning tails
function giantBlow(c) {
  const h = G.hero, s = h.step, last = s === END, r = D().reach, sx = h.dirX, sz = h.dirZ, col = GIFT.fox, F = fires.get('foxfire'), X = d => h.x + sx * d, Z = d => h.z + sz * d; play(last ? 'boom' : 'swing'); play('heavy');
  swordHit({ dmg: c.dmg * [1.05, 1.05, .4, 1.1, .5][s], range: [5.4, 5.2, 3, 5.2, 3.6][s] / r, arc: [.9, 1.2, 1.2, 3.2, 1.5][s] });
  {
    if (s === 0) { F.burst(X(3.2), 1.2, Z(3.2), 10, 7, .8); fx.star(X(3.2), 1.3, Z(3.2), 1.7, '#ffffff'); fx.arc(X(1.4), 1.7, Z(1.4), h.yaw, 2.2, '#c9c4ff', { tilt: 1.3 }); fx.arc(X(1.4), .7, Z(1.4), h.yaw, 2.2, '#c9c4ff', { tilt: -1.3 }); G.shake = Math.max(G.shake, .25); }
    else if (s === 1) { F.fan(X(.8), 1.2, Z(.8), h.yaw, 1, 4.8, .13, 1.2); for (let i = -1; i < 2; i++) fx.arc(X(.6), 1.2 + i * .38, Z(.6), h.yaw, 4.2, i ? col : '#ffffff', { tilt: .35 }); G.shake = Math.max(G.shake, .28); }
    else if (s === 2) { play('shot'); const p = giants.fox.at('head', 0, -.05, .7); F.jet(p.x, p.y, p.z, h.yaw, 24, .42, .34, .9, .06); for (let i = 0; i < 3; i++) later(i * .09, () => line(h, 9, 1.3, 5 * heroDmg(), { knock: 4, color: col }, f => burn(f, 3 * heroDmg()))); for (const a of [-.6, .6]) P.GIFT.wisp(h, h.yaw + a, 5 * heroDmg()); }
    else if (s === 3) { play('dash'); F.fan(h.x, .9, h.z, h.yaw, 1, 5.2, .22, 3.1); F.ring(h.x, h.z, 5.2, 1.3, .4); fx.maelstrom(h.x, h.z, 5.4, .6, col); G.shake = Math.max(G.shake, .32); }
  }
  if (last) { const x = X(2.9), z = Z(2.9); play('stomp'); G.shake = Math.max(G.shake, .85); F.crash(x, z, 4.2); fx.shock(x, 0, z, 4.8, '#a8e6ff', .42); fx.slabs(x, z, 1.9, 7, undefined, 14); fx.crater(x, z, 2.4, col, 1.6); for (let i = 0; i < 9; i++) { const a = (i - 4) * .36 + h.yaw; later(i * .012, () => F.burst(h.x + Math.sin(a) * 4, .3, h.z + Math.cos(a) * 4, 4, 5, .7)); } area(x, z, 3.9, 13 * heroDmg(), 11, f => { burn(f, 5 * heroDmg()); if (!f.K.heavy) f.pop = .6; }); }
}
// the robot of scrap: a fist on a rod, the magnet that pulls them in, a ray out of its heart, the upper body whirls around, and both arms come down like a house
function robotBlow(c) {
  const h = G.hero, s = h.step, last = s === END, r = D().reach, sx = h.dirX, sz = h.dirZ; play(last || s === 2 ? 'boom' : 'heavy'); if (s !== 2) play('clang');
  swordHit({ dmg: c.dmg * [.72, .66, .4, .72, .55][s], range: [4.6, 4.8, 3, 4.1, 3.8][s] / r, arc: [.8, 1.15, 1.2, 3.2, 1.5][s] });
  if (s === 0) { const x = h.x + sx * 3.7, z = h.z + sz * 3.7; fx.star(x, 1.5, z, 1.9, '#ffd98a'); fx.ring(x, 1.5, z, 2.2, '#ffffff', .22); fx.burst(x, 1.5, z, '#ffd98a', 9, 9); for (let i = 0; i < 7; i++) fx.puff(h.x + sx * 1.6, 1.6, h.z + sz * 1.6, sx * rnd(9, 18) + rnd(-3, 3), rnd(-.5, 1.5), sz * rnd(9, 18) + rnd(-3, 3), i % 2 ? '#ffffff' : '#c9b8dc', rnd(.2, .42), .3); }
  else if (s === 1) { play('zap'); const m = robot.hand(true); for (const f of G.foes) { const dx = h.x + sx * 2.2 - f.x, dz = h.z + sz * 2.2 - f.z, d = Math.hypot(dx, dz) || 1; if (!f.alive || f.state === 'jump' || d > 6.5 || (f.x - h.x) * sx + (f.z - h.z) * sz < 0) continue; fx.bolt(m.x, m.y, m.z, f.x, 1.2 * f.K.scale, f.z, '#d9a0ff'); if (!f.K.heavy && !f.puppet) { let t = 0; const v = Math.min(d, 4); show(new THREE.Group(), .22, (o, k) => { if (f.alive) { f.x += dx / d * v * (k - t); f.z += dz / d * v * (k - t); } t = k; }); } } fx.ring(m.x, m.y, m.z, 2.4, '#d9a0ff', .3); }
  else if (s === 2) { const p = robot.core(); play('zap'); robot.load(1.3); robot.kick(1.8); ray(p.x + sx * .2, p.z + sz * .2, h.yaw, 9.5, .62, '#b06ae0', .3, Math.min(p.y, 1.55)); fx.star(p.x + sx * .4, p.y, p.z + sz * .4, 1.8, '#f0c8ff'); for (let i = 1; i < 5; i++) fx.ring(p.x + sx * i * 2, 1.5, p.z + sz * i * 2, 1.1 + i * .16, i % 2 ? '#ffffff' : '#b06ae0', .26); G.shake = Math.max(G.shake, .4); line(h, 10.5, 1.05, 7 * heroDmg(), { knock: 9, color: '#b06ae0' }); }
  else if (s === 3) { fx.ring(h.x, 1.5, h.z, 4.8, '#e0d4ea', .3); fx.ring(h.x, .15, h.z, 4.2, '#b06ae0', .35); fx.dust(h.x, h.z, 12, 9, '#e0d4ea'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; fx.spark(h.x + Math.sin(a) * 3, 1.5, h.z + Math.cos(a) * 3, Math.cos(a) * 9, rnd(0, 3), -Math.sin(a) * 9, '#ffd98a', .09, .35, 6, 5); } }
  else {
    const X = h.x + sx * 2.5, Z = h.z + sz * 2.5; play('stomp'); G.shake = Math.max(G.shake, .85); fx.star(X, .8, Z, 2.6, '#ffffff'); fx.ring(X, .15, Z, 5.4, '#b06ae0', .45); fx.ring(X, .2, Z, 3.6, '#ffffff', .32); fx.dust(X, Z, 14, 9); for (let i = 0; i < 4; i++) fx.bolt(X, .3, Z, X + rnd(-3, 3), rnd(.2, 2), Z + rnd(-3, 3), '#d9a0ff');
    for (let i = 0; i < (low ? 5 : 9); i++) { const a = i / 9 * 6.283 + rnd(-.3, .3), v = rnd(2.5, 6), up = rnd(5, 9), q = rnd(-9, 9), g = rnd(.5, .95); show(i % 3 ? 'scrapbit' : 'boulder', .85, (o, k) => { const t = k * .85; o.position.set(X + Math.sin(a) * v * t, Math.max(.1, .2 + up * t - 11 * t * t), Z + Math.cos(a) * v * t); o.rotation.set(q * t, q * .7 * t, 0); o.scale.setScalar((i % 3 ? g : g * .4) * Math.min(1, (1 - k) * 4) + .01); }); }
    area(X, Z, 3.9, 9 * heroDmg(), 11, f => { if (!f.K.heavy) f.pop = .6; });
  }
}
function swordHit(c) {
  const h = G.hero, last = h.step === END, back = h.counter > 0, dmg = c.dmg * heroDmg() * (last && can.crown > 1 ? 1.35 : 1) * (back ? 2 : 1), range = c.range * D().reach * (el('rubber') ? 1.5 : 1) * steelNow().reach, struck = new Set(); let any = false;
  for (const f of [...G.foes]) { const dx = f.x - h.x, dz = f.z - h.z, d = Math.hypot(dx, dz); if (d - f.r > range || (d > .9 && Math.abs(wrap(Math.atan2(dx, dz) - h.yaw)) > c.arc)) continue; struck.add(f); if (hitFoe(f, dmg, { dx: dx / (d || 1), dz: dz / (d || 1), knock: h.step === END ? 11 : h.titan ? h.step === 1 ? 1 : 8 : h.bird || h.dark || h.tox || h.huge ? 6 : 4, melee: true, color: h.huge ? GIFT[save.fruit] : h.titan ? '#d9a0ff' : h.tox ? VENOM : h.dark ? DARK : h.bird ? '#7fe0ff' : undefined })) { any = true; if (f.alive) { elements(f, dmg); if (wyrm() && !h.titan && !h.dark && !h.tox) burn(f, dmg * .35); if (h.step === END && !f.K.heavy) f.pop = .5; } } }
  for (const p of G.props) { const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz); if (!p.dead && d < range + p.r - .4 && Math.abs(wrap(Math.atan2(dx, dz) - h.yaw)) < c.arc) breakProp(p); }
  if (el('scalpel') && P.inRoom(h) && P.roomCut(h, dmg, struck)) any = true;
  if (back && any) { h.counter = 0; fx.num(h.x, 2.4, h.z, 'COUNTER!', 'skill'); fx.ring(h.x, .9, h.z, 3, '#8fd8ff', .3); }
  if (last && can.iron && any) play(can.crown > 3 || can.iron > 2 ? 'iron2' : 'iron1');
  if (last && can.iron && any) { const x = h.x + h.dirX * 1.7, z = h.z + h.dirZ * 1.7, n = can.iron; fires.get('haki').burst(x, 1.1, z, 5 + n * 3, 6 + n, .4 + n * .07); fx.shock(x, .2, z, 1.3 + n * .3, '#c01828', .28); if (n > 2) { fx.crater(x, z, 1 + n * .25, '#c01828', 1); fx.shatter(x, 1.2, z + .3, .5 + n * .22, '#e0404a', .45, h.dirX * .5); } if (n > 3) fx.slabs(x, z, 1.4, 6, undefined, 14, null, .7); }      // black Will bursts out of the last blow
  if (last && can.iron > 1 && !wyrm()) { const x = h.x + h.dirX * 2, z = h.z + h.dirZ * 2; ray(x, z, h.yaw, 6, .55, '#7a0f1e', .22, 1); fires.get('haki').sweep(x, z, h.yaw, .7, 26, .24); fx.arc(h.x + h.dirX * 3.5, 1, h.z + h.dirZ * 3.5, h.yaw, 2.4, '#8a0f1c', { life: .28 }); if (line(h, 8, 1.2, 13 * heroDmg(), { knock: 9, color: '#c01828' })) any = true; }      // Emission: the will flies on ahead of the blow
  if (last && el('thunder') && struck.size) { const l = [...struck], f = l.find(o => o.alive) || l[0]; P.DARK.strike(f.x, f.z, 2.4, 20 * pct('thunder') * heroDmg(), 3); }      // the black dragon answers
  if (last && steelNow().wave && can.iron) { const o = fxCrescent('#c01828'); o.rotation.y = h.yaw; o.scale.setScalar(1.8); scene.add(o); G.shots.push({ obj: o, x: h.x + h.dirX, z: h.z + h.dirZ, y: 1, vx: h.dirX * 20, vz: h.dirZ * 20, r: 1.6, dmg: 13 * heroDmg(), life: .6, pierce: true, hit: new Set(), color: '#c01828', knock: 5 }); }      // the Will Drinker lets it fly
  if (last && any && steelNow().cls === 'cursed' && !can.crown && h.hp > h.maxHp * .12) { const v = Math.max(1, Math.round(h.maxHp * .012)); h.hp -= v; fx.num(h.x, 2.2, h.z, v, 'me'); fires.get('haki').burst(h.x, 1, h.z, 5, 3, .4); }      // the price of a cursed blade
  for (const s of G.shots) if (s.foe && Math.hypot(s.x - h.x, s.z - h.z) < range) bounce(s, h.dirX, h.dirZ);   // a well timed cut sends bullets back
  if (any) { play((wyrm() ? HITS.claw : HITS[myFruit().style] || HITS.fist)[+last]); if (last) play('heavy'); G.stop = Math.max(G.stop, h.step === END ? .09 : .045); G.shake = Math.max(G.shake, h.step === END ? .35 : .14); }
}
function strikeFx(h, col) {                                 // how the three blows look: sword, fists or claws
  const S = myFruit().style, last = h.step === END, back = h.step % 2 === 1, k = D().reach, fx1 = h.x + h.dirX * 1.4, fz1 = h.z + h.dirZ * 1.4;
  if (S === 'fist') {
    if (el('rubber')) stretch(h, h.yaw, 3.4 * k, last || h.drive === 3 || h.drive === 4 ? h.drive === 3 ? 3.6 : 1.9 + (h.drive > 3) * .8 : 1.2, last ? 0 : back ? .3 : -.3, last ? .9 : 1.15, last ? .26 : .17);
    fx.star(h.x + h.dirX * 1.5 * k, last ? .9 : 1.15, h.z + h.dirZ * 1.5 * k, last ? 1.3 : .8, col); fx.ring(fx1, last ? .15 : .9, fz1, last ? 2.6 * k : 1, last ? col : '#ffffff', last ? .32 : .18); for (let i = 0; i < 4; i++) fx.puff(h.x + h.dirX, 1.1, h.z + h.dirZ, h.dirX * rnd(6, 13) + rnd(-2, 2), rnd(0, 1), h.dirZ * rnd(6, 13) + rnd(-2, 2), i % 2 ? '#ffffff' : col, rnd(.14, .28), .28);
  } else if (S === 'kick') { fx.arc(h.x, last ? 1.3 : .9, h.z, h.yaw, last ? 3 : 2.6, last ? '#ffd23c' : '#ffffff', { flip: back, vertical: last, tilt: back ? -.25 : .25, life: .22 }); for (let i = 0; i < (last ? 9 : 4); i++) fx.puff(fx1 + rnd(-.5, .5), rnd(.3, 1.5), fz1 + rnd(-.5, .5), rnd(-1, 1), rnd(1, 3), rnd(-1, 1), i % 2 ? col : '#ffd23c', rnd(.2, .36), .4); }
  else if (S === 'claw' && el('phoenix')) fire.fan(h.x + h.dirX * .5, last ? .9 : 1.1, h.z + h.dirZ * .5, h.yaw, back ? 1 : -1, last ? 5 : 3.4, last ? .14 : .09, last ? 1.1 : .8);      // burning hands
  else if (S === 'claw') for (const j of [-1, 0, 1]) fx.arc(h.x + h.dirX * .2, 1.05 + j * .3, h.z + h.dirZ * .2, h.yaw + j * .12, (last ? 2.8 : 2.4) * k, j ? col : '#ffffff', { flip: back, tilt: (back ? -.35 : .35) + j * .08, vertical: last && !j, life: .22 });
  else if (last) { fx.arc(h.x + h.dirX * .3, 1.1, h.z + h.dirZ * .3, h.yaw, 2.5 * k, col, { vertical: true, flip: true }); fx.arc(h.x, .5, h.z, h.yaw, 2.9 * k, col, {}); }
  else if (h.step === 2) fx.arc(h.x + h.dirX * .3, 1.1, h.z + h.dirZ * .3, h.yaw, 2.5 * k, col, { vertical: true });      // the cut from below
  else { fx.arc(h.x, 1.05, h.z, h.yaw, 2.55 * k, col, { flip: back, tilt: back ? -.22 : .22 }); if (h.step === 3) fx.arc(h.x, .8, h.z, h.yaw + Math.PI, 2.55 * k, '#ffffff', { flip: true, tilt: .15 }); }
  if (last) { fx.ring(h.x + h.dirX * 1.6, .12, h.z + h.dirZ * 1.6, 2 * k, '#ffffff', .3); fx.dust(h.x + h.dirX * 1.6, h.z + h.dirZ * 1.6, 7, 4); if (h.drive > 2) { G.shake = Math.max(G.shake, .4); area(h.x + h.dirX * 2, h.z + h.dirZ * 2, 2.6, 8 * heroDmg(), 7); } }
  if (can.iron) for (let i = 0; i < 2; i++) fx.bolt(fx1, 1.1, fz1, fx1 + rnd(-1.2, 1.2), rnd(.3, 2), fz1 + rnd(-1.2, 1.2), '#4a2040'); if (can.crown > 3 || (last && can.crown > 1)) redBolts(fx1, fz1, last ? 5 : 2, 2.6); if (last && can.crown > 3) { fx.ring(fx1, .2, fz1, 4.4, '#ff3b5e', .35); area(fx1, fz1, 3.6, 12 * heroDmg(), 10); }
}
function crescent(kind, dmg, big = 1) {
  const h = G.hero, wide = kind === 'tide', obj = new THREE.Group(), m = fxCrescent(wide ? '#2aa8f0' : meleeColor()); obj.add(m); scene.add(obj);
  G.shots.push({ obj, x: h.x + h.dirX, z: h.z + h.dirZ, y: wide ? .5 : 1, vx: h.dirX * (wide ? 13 : 19), vz: h.dirZ * (wide ? 13 : 19), r: (wide ? 1.7 : 1.6) * big, dmg, life: (wide ? .6 : .85) * (big > 1 ? 1.2 : 1), pierce: true, hit: new Set(), color: wide ? '#2aa8f0' : meleeColor(), knock: wide ? 12 : 6 }); obj.rotation.y = h.yaw; obj.scale.setScalar((wide ? 1.7 : 1.6) * big);
}
const crGeo = (() => { const s = new THREE.Shape(); s.absarc(0, -.55, 1.1, .35, Math.PI - .35, false); s.absarc(0, -1.1, 1.36, Math.PI - .82, .82, true); return new THREE.ShapeGeometry(s, 20).rotateX(Math.PI / 2); })();
function fxCrescent(color) { const g = new THREE.Group(); for (const [c, s, y] of [[color, 1.12, 0], ['#ffffff', .92, .03]]) { const m = new THREE.Mesh(crGeo, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.scale.setScalar(s); m.position.y = y; g.add(m); } return g; }

function updateHero(dt, raw) {
  const h = G.hero, ch = h.ch; strike.before(h); h.t += dt; h.inv -= dt; h.dashCd -= dt; arts.tick(h, dt); h.special = Math.max(0, h.special - dt); h.special2 = Math.max(0, h.special2 - dt); h.will = Math.max(0, h.will - dt); h.impact = Math.max(0, (h.impact || 0) - dt); h.sense -= dt; h.counter -= dt; h.foresee -= dt; for (const c of ch.coat) c.visible = (can.iron > 0 || h.drive === 4) && (G.mode === 'play' || (G.mode === 'deck' && aboard.siege.on)); { const k = 1 - Math.exp(-dt * 12), a = h.drive === 3 ? 2.3 : h.drive === 4 ? 1.65 : 1, b = h.drive === 3 ? 1.25 : h.drive === 4 ? 1.65 : 1, B = ch.bones; B.foreR.scale.setScalar(B.foreR.scale.x + (a - B.foreR.scale.x) * k); B.foreL.scale.setScalar(B.foreL.scale.x + (b - B.foreL.scale.x) * k); }      // Drive 3: one giant arm, Drive 4: two big black ones
  if (can.crown > 3 && h.hp > 0 && (h.aura = (h.aura || 0) - dt) < 0) { h.aura = .55; redBolts(h.x, h.z, 2, 2.2); for (const f of [...G.foes]) if (f.alive && !f.K.heavy && f.state !== 'jump' && f.hp < f.maxHp * .4 && Math.hypot(f.x - h.x, f.z - h.z) < 5) hitFoe(f, f.hp + 1, { plain: true }); }      // the Supreme King: weak ones faint when you only stand there
  h.driveCd = Math.max(0, h.driveCd - dt); h.wake = Math.max(0, (h.wake || 0) - dt); h.hide = Math.max(0, (h.hide || 0) - dt); h.chain -= dt; ch.body.rotation.y = 0;
  if (h.drive && h.hp > 0) {
    h.driveT -= dt; const c = myFruit().color; if (!h.titan && !h.tox && !h.huge && h.state !== 'titan' && Math.random() < dt * (10 + h.drive * 5)) fx.puff(h.x + rnd(-.5, .5), rnd(.2, 1.7) * h.big, h.z + rnd(-.5, .5), 0, rnd(1, 2.4), 0, h.drive === 5 && rub() ? (Math.random() < .5 ? '#ffffff' : '#fff0b0') : Math.random() < .6 ? c : '#ffffff', rnd(.12, .3), .45);
    if (h.drive === 5) { h.hp = Math.min(h.maxHp, h.hp + coop.healing(3 * dt, h.maxHp)); h.pulse -= dt; if (h.pulse < 0) { h.pulse = 1.5; const pd = 5 + (awake() || 4); fx.ring(h.x, .14, h.z, 7, c, .6); fx.ring(h.x, .16, h.z, 5, '#ffffff', .45); WAKE.ground(h, save.fruit); area(h.x, h.z, 6, pd * moveDmg(), 4, f => touch(f, pd * moveDmg())); } }
    if (h.drive === 2 && Math.random() < dt * 26) fx.puff(h.x + rnd(-.3, .3), rnd(.9, 1.7), h.z + rnd(-.3, .3), rnd(-.5, .5), rnd(2, 3.4), rnd(-.5, .5), '#ffffff', rnd(.14, .32), .5);
    if (h.driveT < 0) { h.drive = 0; h.driveCd = h.driveMax = Math.min(28, h.debt || 10); h.debt = 0; fx.dust(h.x, h.z, 8, 4, '#ffffff'); }
  } h.y = 0; if (kindNow() === 'mythic' && h.hp > 0) h.hp = Math.min(h.maxHp, h.hp + coop.healing(h.maxHp * .1 / 60 * dt, h.maxHp)); if (el('beast') && h.hp > 0) h.hp = Math.min(h.maxHp, h.hp + coop.healing(pct('beast') * 100 / 60 * dt, h.maxHp)); if (el('phoenix') && h.hp > 0 && h.hp < h.maxHp / 2) h.hp += coop.healing(pct('phoenix') * 100 / 60 * dt, h.maxHp);
  h.wallT = Math.max(0, (h.wallT || 0) - dt); giants.tick(dt); strings.tick(dt);
  if (el('life') && h.hp > 0 && (h.sunT = (h.sunT ?? 2) - dt) < 0) { const n = nearest(h.x, h.z, 10); h.sunT = n ? 3 : .4; if (n) { show('livesun', .7, (o, t) => { o.position.set(h.x + .9, 2.2 + Math.sin(t * 9) * .12, h.z); o.scale.setScalar(.75 * Math.min(1, t * 6, (1 - t) * 6) + .01); }); later(.3, () => { const o = P.kit.orb('#ff8a1f', '#ffe08a'); o.scale.setScalar(.34); P.kit.shot(h, Math.atan2(n.x - h.x, n.z - h.z), o, { v: 13, r: .55, dmg: 12 * pct('life') * heroDmg(), life: 1.1, pierce: false, trail: true, fire: 2, color: '#ff8a1f', knock: 3 }); play('shot'); }); } }      // the little sun of the Life Fruit
  const mag = Math.min(1, Math.hypot(input.x, input.y)), ready = h.state === 'free' || (h.state === 'attack' && h.hitDone && h.t * attackRate() > COMBO[h.step].hit + .07);
  if (h.state !== 'titan') change.tidy(h); if (!['dead', 'ult', 'shadow', 'slam', 'clash', 'titan'].includes(h.state) && !(h.state === 'impact' && h.imp)) {      // a change of the body is never cut off in the middle by a key
    // Rubber: F starts Drive 2 and goes up one step each time; the keys 2 to 5 (or the small round buttons) choose a Drive directly. All other fruits: F starts the Awakening
    let up = 0; if (!rub()) { if (can.drive && !h.drive && h.driveCd <= 0 && input.take('form')) up = 5; } else for (let n = 2; n <= can.drive; n++) if (input.take('g' + n)) up = n; if (rub() && !up && h.drive < can.drive && (!h.drive || h.wake <= 0) && (h.drive || h.driveCd <= 0) && input.take('form')) up = h.drive ? h.drive + 1 : 2; if (up && up !== h.drive && (h.drive || h.driveCd <= 0) && h.state !== 'beast') startDrive(up); else if (h.drive === 5 && names().third && h.wake <= 0 && h.state !== 'beast' && input.take('form')) { h.wake = WAKE_CD; aim(14); h.state = 'free'; h.inv = Math.max(h.inv, .5); UI.cutin(myFruit().awake.toUpperCase() + '!'); play('ult'); voice(3); G.shake = Math.max(G.shake, .6); fx.ring(h.x, .15, h.z, 5, '#ffffff', .4); strike.power(h, myFruit().style, 'f'); AWAKE[me()](h, moveDmg()); } if (can.crown && h.will <= 0 && G.trial?.k !== 'crown' && input.take('will')) crownWill();
    if (input.take('dash') && h.dashCd <= 0 && h.state !== 'dash') {
      if (mag > .2) { h.dirX = input.x / Math.hypot(input.x, input.y); h.dirZ = input.y / Math.hypot(input.x, input.y); } else { h.dirX = Math.sin(h.yaw); h.dirZ = Math.cos(h.yaw); }
      h.yaw = Math.atan2(h.dirX, h.dirZ); h.state = 'dash'; h.t = 0; h.inv = Math.max(h.inv, .4); h.dashCd = h.drive === 2 ? .4 : .7; if (h.drive === 4) { fx.ring(h.x, .15, h.z, 3.6, meleeColor(), .3); area(h.x, h.z, 3, 10 * moveDmg(), 10); } if (el('smoke')) P.GIFT.dash(h, 22 * pct('smoke') * heroDmg()); dash.start(h);
    } else if (ready && impact.ready(h, flowLv()) && (input.take('impact') || input.held.impact)) impact.start(h);
    else if (ready && arts.ready(h, 'Z') && input.take('sz')) arts.start(h, 'Z'); else if (ready && arts.ready(h, 'X') && input.take('sx')) arts.start(h, 'X');
    else if (ready && h.ult >= 100 && input.take('ult')) { h.state = 'ult'; h.t = 0; h.n = 0; h.ult = 0; h.inv = 3; strike.power(h, myFruit().style, rub() && h.drive ? 'Q' + h.drive : 'Q'); G.slow = .5; play('ult'); voice(3); h.U = ultNow(); UI.cutin(names().q.toUpperCase() + '!'); }
    else if (ready && h.special <= 0 && input.take('special')) { aim(12); h.state = 'special'; h.which = 1; h.t = 0; h.hitDone = false; h.special = specialTime(); strike.power(h, myFruit().style, moveKey(1)); }
    else if (ready && can.move2 && h.special2 <= 0 && input.take('special2')) { aim(12); h.state = 'special'; h.which = 2; h.t = 0; h.hitDone = false; h.special2 = TIME2 * quick() * (h.drive === 5 ? .55 : 1) * (el('scalpel') && awake() < 2 && P.inRoom(h) ? .28 : 1); strike.power(h, myFruit().style, moveKey(2)); }
    else if ((input.held.attack || input.peek('attack')) && (h.state === 'free' || (h.state === 'attack' && h.t * attackRate() >= COMBO[h.step].time))) {
      input.take('attack'); h.rush = h.slide > .04; if (h.rush) { h.step = END - 1; h.chain = .4; } h.step = h.chain > 0 ? (h.step + 1) % COMBO.length : 0; aim(wyrm() ? 9 : el('rubber') ? 6 : 5); h.state = 'attack'; h.t = 0; h.hitDone = false; h.chain = .75; if (!wyrm()) strike.blow(h, myFruit().style, h.step, END, COMBO[h.step], attackRate()); const v = wyrm() ? h.titan ? clamp(h.gap - 1.9, 0, 3.4) * 9 : h.bird ? clamp(h.gap - 1.5, 0, 5) * 10 : h.dark ? clamp(h.gap - 3.2, 0, 3.5) * 8 : h.tox || h.huge ? clamp(h.gap - 2.8, 0, 3.5) * 8 : 0 : Math.max(clamp(h.gap - .7, 0, 2.6) * 7.5, h.rush ? 9 : 0); h.slide = 0;      /* a blow out of a dash is the strong last one and keeps the speed */ h.vx = h.dirX * v; h.vz = h.dirZ * v;
    }
  }
  let run = 0;
  if (h.state === 'free' || (ready && mag > .3 && !input.held.attack)) {
    if (h.state === 'attack' && mag > .3) { h.state = 'free'; }
    const sp = heroSpeed(), a = 1 - Math.exp(-dt * 16 * dash.grip(h, dt, mag)); ch.pose = h.act || dash.pose(h, mag); h.vx += (input.x * sp - h.vx) * a; h.vz += (input.y * sp - h.vz) * a; run = mag;
    if (mag > .15) { h.yaw += wrap(Math.atan2(input.x, input.y) - h.yaw) * (1 - Math.exp(-dt * 18)); h.trail -= dt; if (h.trail < 0) { h.trail = .16; fx.puff(h.x, .1, h.z, 0, .6, 0, '#fff3dc', .16, .35); } }
  } else if (h.state === 'clash') coop.duel ? coop.quiet(() => clash.run(h, dt)) : clash.run(h, dt);
  else if (h.state === 'attack') {
    const rival = G.foes.find(clash.ready); if (rival) clash.start(rival); else { const c = COMBO[h.step], t = h.t * attackRate(), d = Math.exp(-dt * 11); h.vx *= d; h.vz *= d; if (wyrm() && (!(h.bird || h.titan || h.dark || h.tox || h.huge) || h.hitDone)) { const k = 1 - Math.exp(-dt * (h.bird || h.titan || h.dark || h.tox || h.huge ? 4 : 10)); h.vx += (input.x * heroSpeed() * .6 - h.vx) * k; h.vz += (input.y * heroSpeed() * .6 - h.vz) * k; if (dt > 0 && !h.bird && !h.titan && !h.dark && !h.tox && !h.huge) drake.flame(low ? 3 : 5, .15, 30); }      /* the dragon glides on while it breathes */
    if (!h.hitDone && t >= c.hit && wyrm()) { h.hitDone = true; h.huge ? giantBlow(c) : h.titan ? robotBlow(c) : h.tox ? toxBlow(c) : h.dark ? gloomBlow(c) : h.bird ? birdBlow(c) : fireBreath(c); }
    else if (!h.hitDone && t >= c.hit) {
      h.hitDone = true; play((AIR[myFruit().style] || AIR.fist)[h.step]); strikeFx(h, meleeColor());
      if (h.step === END) { if (el('paw')) P.GIFT.last('paw', h, 22 * pct('paw') * heroDmg()); if (el('bomb')) { blast(h.x + h.dirX * 1.8, h.z + h.dirZ * 1.8, 3, 26 * pct('bomb') * heroDmg()); } if (el('tide')) crescent('tide', 20 * pct('tide') * heroDmg()); if (el('quake')) { fx.ring(h.x, .15, h.z, 4, '#e8c04a', .35); area(h.x, h.z, 3.6, 20 * pct('quake') * heroDmg(), 8); } }
      swordHit(c);
    }
    if (t >= c.time) { h.state = 'free'; h.chain = .35; } }
  } else if (h.state === 'dash') {
    dash.run(h, dt, mag);
  } else if (h.state === 'special') {
    h.vx *= .8; h.vz *= .8;
    if (!h.hitDone && h.t > .14) { h.hitDone = true; G.shake = Math.max(G.shake, .3); if (armed()) fx.arc(h.x, 1.05, h.z, h.yaw, 2.9, meleeColor(), { flip: true }); if (armed()) play('sw2'); voice(h.which); moveNow(h.which)(h, moveDmg()); }
    if (h.t > .38 && h.state === 'special') h.state = 'free';
  } else if (h.state === 'slam') {                        // flies up and comes down on them
    const S = h.slam, t = Math.min(1, h.t / .6); h.vx = h.vz = 0; if (t < 1) { h.x = S.x0 + (S.x1 - S.x0) * t; h.z = S.z0 + (S.z1 - S.z0) * t; h.y = Math.sin(t ** .8 * Math.PI) * 5; ch.pose = t < .6 ? 'jump' : 'slash3a'; ch.rate = 30; if (t > .55) fx.spark(h.x + rnd(-.4, .4), h.y + 1.5, h.z + rnd(-.4, .4), 0, 6, 0, S.color, .08, .3, 12, 0); }
    else if (!S.done) { S.done = true; ch.pose = 'slash3b'; ch.rate = 70; play('boom'); play('heavy'); G.shake = 1; G.stop = Math.max(G.stop, .08); fx.ring(h.x, .15, h.z, S.r + 1.4, S.color, .5); fx.ring(h.x, .2, h.z, S.r * .7, '#ffffff', .35); fx.dust(h.x, h.z, 16, 9); fx.shock(h.x, 0, h.z, S.r + 1, S.color, .5); fx.crater(h.x, h.z, S.r * .85, S.color, 2); fx.slabs(h.x, h.z, S.r * .4, 8, undefined, 15); fx.slabs(h.x, h.z, S.r * .75, 11, undefined, 15); if (me() !== 'phoenix') elOf(S.color).crash(h.x, h.z, S.r * .75); area(h.x, h.z, S.r, S.dmg, 14, S.each); } if (h.t > .85) h.state = 'free';
  } else if (h.state === 'titan') giants.get(save.fruit) ? giants.get(save.fruit).change(h, dt) : save.fruit === 'thunder' ? gloom.change(h, dt) : save.fruit === 'magnet' ? robot.change(h, dt) : save.fruit === 'venom' ? tox.change(h, dt) : change.run(h, dt);
  else if (h.state === 'impact') impact.run(h, dt, flowLv(), mag);
  else if (h.state === 'art') arts.run(h, dt, mag);
  else if (h.state === 'shadow') {                      // jumps from enemy to enemy
    h.vx = h.vz = 0; h.inv = .4; if (h.t >= h.n * .1) {
      let n = null, bd = 10; for (const f of G.foes) { if (!f.alive || f.state === 'jump' || (h.seen.has(f) && !f.K.boss)) continue; const d = Math.hypot(f.x - h.x, f.z - h.z); if (d < bd) { bd = d; n = f; } }
      if (h.n++ >= 6 || !n) h.state = 'free'; else { h.seen.add(n); const dx = n.x - h.x, dz = n.z - h.z, d = Math.hypot(dx, dz) || 1, s = d + n.r + .9; for (let i = 0; i < 6; i++) fx.puff(h.x + dx * i / 6, rnd(.4, 1.5), h.z + dz * i / 6, 0, .4, 0, i % 2 ? '#5b3fa8' : '#241a44', .4, .4); h.x += dx / d * s; h.z += dz / d * s; h.yaw = Math.atan2(dx, dz); ch.pose = h.n % 2 ? 'slash2b' : 'slash1b'; ch.rate = 70; fx.arc(n.x, 1.05, n.z, rnd(0, 6.28), 2.2, '#8a5cff', { tilt: rnd(-.4, .4) }); play('swing'); hitFoe(n, 30 * moveDmg(), { dx: dx / d, dz: dz / d, knock: 3, color: '#8a5cff' }); play('hit'); }
    }
  } else if (h.state === 'rubber') {
    h.vx *= .8; h.vz *= .8; h.inv = Math.max(h.inv, .1); const n = nearest(h.x, h.z, 9), to = mag > .2 ? Math.atan2(input.x, input.y) : n ? Math.atan2(n.x - h.x, n.z - h.z) : h.yaw; h.yaw += wrap(to - h.yaw) * (1 - Math.exp(-dt * 8));
    if (h.n < 14 && h.t > h.n * .05) { h.n++; ch.pose = h.n % 2 ? 'slash1b' : 'slash2b'; ch.rate = 60; punch(h, false); }
    else if (h.n === 14 && h.t > .72) { ch.pose = 'charge'; ch.rate = 30; if (h.t > .9) { h.n++; ch.pose = 'slash1b'; ch.rate = 70; punch(h, true); } }
    if (h.t > 1.2) h.state = 'free';
  } else if (h.state === 'beast') {
    h.inv = Math.max(h.inv, .15); ch.pose = null; run = 1.25; const n = nearest(h.x, h.z, 14), to = mag > .2 ? Math.atan2(input.x, input.y) : n ? Math.atan2(n.x - h.x, n.z - h.z) : h.yaw; h.yaw += wrap(to - h.yaw) * (1 - Math.exp(-dt * 7)); h.vx = Math.sin(h.yaw) * 11; h.vz = Math.cos(h.yaw) * 11;
    if (Math.random() < dt * 30) fx.puff(h.x + rnd(-.6, .6), .2, h.z + rnd(-.6, .6), 0, 1, 0, '#fff3dc', .4, .45);
    let any = false; for (const f of [...G.foes]) { const dx = f.x - h.x, dz = f.z - h.z, d = Math.hypot(dx, dz) || 1; if (d > 1.5 + f.r || h.t < (h.seen.get(f) || 0)) continue; h.seen.set(f, h.t + .3); if (hitFoe(f, 17 * moveDmg(), { dx: dx / d, dz: dz / d, knock: 13, color: '#ffb066' })) any = true; } if (any) { play('heavy'); G.shake = Math.max(G.shake, .4); G.stop = Math.max(G.stop, .04); }
    for (const p of G.props) if (Math.hypot(p.x - h.x, p.z - h.z) < 1.6) breakProp(p);
    if (h.t > 1.6 + (h.long || 0)) { h.state = 'free'; h.long = 0; play('boom'); G.shake = Math.max(G.shake, .8); fx.ring(h.x, .15, h.z, 5.2, '#ffb066', .45); fx.dust(h.x, h.z, 14, 8); area(h.x, h.z, 4.6, 32 * moveDmg(), 14); }
  } else if (h.state === 'breath') {
    h.vx *= .8; h.vz *= .8; ch.pose = 'roar'; if (h.wyrm) drake.flame(2, .3); if (mag > .2) { h.yaw += wrap(Math.atan2(input.x, input.y) - h.yaw) * (1 - Math.exp(-dt * 7)); } const sx = Math.sin(h.yaw), sz = Math.cos(h.yaw);
    if (h.t > h.n * .11) { h.n++; if (!h.wyrm) fires.get('red').jet(h.x + sx * .8, 1.5, h.z + sz * .8, h.yaw, 25, .3, .13, .85, .06); G.shake = Math.max(G.shake, .18); let any = false; for (const f of [...G.foes]) { const dx = f.x - h.x, dz = f.z - h.z, d = Math.hypot(dx, dz) || 1; if (d < 8 + f.r && (d < 1.3 || Math.abs(wrap(Math.atan2(dx, dz) - h.yaw)) < .5) && hitFoe(f, 8 * moveDmg(), { dx: dx / d, dz: dz / d, knock: 2, color: '#ff4a2b' })) { any = true; if (f.alive) burn(f, 5 * moveDmg()); } } if (any) play('hit'); for (const p of G.props) if (Math.hypot(p.x - h.x - sx * 3, p.z - h.z - sz * 3) < 3) breakProp(p); }
    if (h.t > .95) h.state = 'free';
  } else if (h.state === 'ult') {
    const U = h.U || ULTS[me()], end = .4 + U.time; h.vx = h.vz = 0; h.inv = .5; const col = meleeColor();
    if (h.t < .4) { if (Math.random() < .7) { const a = rnd(0, 6.28); fx.spark(h.x + Math.sin(a) * 2, rnd(.2, 2), h.z + Math.cos(a) * 2, -Math.sin(a) * 7, 1, -Math.cos(a) * 7, col, .05, .25, 8, 0); } }
    else { if (!h.n) { h.n = 1; aim(14); if (can.crown > 1) { redBolts(h.x, h.z, 8, 5); fx.ring(h.x, .2, h.z, 7, '#ff3b5e', .5); } U.go(h, moveDmg() * (can.crown > 1 ? 1.15 : 1)); } h.y = U.up ? U.up * clamp(Math.min((h.t - .4) * 3.4, (end - h.t) * 5), 0, 1) : 0; if (h.t > end) h.state = 'free'; }
  } else if (h.state === 'hurt') { const d = Math.exp(-dt * 7); h.vx *= d; h.vz *= d; if (h.t > .28) h.state = 'free'; }
  else if (h.state === 'dead') { const d = Math.exp(-dt * 5); h.vx *= d; h.vz *= d; ch.body.rotation.x = -Math.min(1.5, h.t * 5); h.y = .12 + Math.max(0, Math.sin(Math.min(1, h.t * 2.4) * Math.PI)) * .5; if (h.t > 1.5 && !coop.fallen(h, dt)) gameOver(); }
  const ox = h.x, oz = h.z; h.x += h.vx * dt; h.z += h.vz * dt; keepOnDeck(h); dash.after(h, ox, oz, dt); ch.run = run; h.flash -= raw; h.giant = Math.max(0, (h.giant || 0) - dt); if (h.scarf) h.scarf.visible = h.drive === 5 && rub();
  h.big += ((h.state === 'beast' ? 1.75 : (h.state === 'ult' && h.t > .3 && h.U?.size) || (h.giant > 0 ? save.fruit === 'rubber' ? 3 : 1.9 : 0) || D().big) - h.big) * (1 - Math.exp(-dt * 14)); dash.body(h, dt); if (h.horns) h.horns.visible = h.big > 1.4 || (h.drive > 2 && !!el('beast'));
  ch.mat.emissive.setScalar(h.flash > 0 ? .8 : 0); if (h.state === 'beast' && h.flash <= 0) ch.mat.emissive.setRGB(.2, .07, .01); else if (h.drive && h.flash <= 0) h.drive === 5 ? rub() ? ch.mat.emissive.setRGB(.46, .44, .38) : ch.mat.emissive.set(myFruit().color).multiplyScalar(.30 + .08 * Math.sin(G.time * 9)) : ch.mat.emissive.set(h.drive === 2 ? '#ff6a7a' : h.drive === 4 ? '#8a1030' : myFruit().color).multiplyScalar(.10 + .05 * h.drive + .04 * Math.sin(G.time * 12)); drake.update(h, dt, !G.as && save.fruit === 'dragon', h.state === 'attack' ? [h.t * attackRate() / COMBO[h.step].hit, h.step, h.step === END, wyrm()] : null); bird.update(h, dt, !G.as && save.fruit === 'phoenix', h.state === 'attack' && h.bird ? [h.t, h.step, h.step === END, COMBO[h.step].hit / attackRate(), COMBO[h.step].time / attackRate()] : null); gloom.update(h, dt, !G.as && save.fruit === 'thunder', h.state === 'attack' && h.dark ? [h.t, h.step, h.step === END, COMBO[h.step].hit / attackRate(), COMBO[h.step].time / attackRate()] : null); ch.root.visible = !(h.hide > 0) && !h.wyrm && !(h.inv > 0 && h.state === 'free' && h.dashCd < .3 && Math.sin(G.time * 45) > .55);
  ch.root.position.set(h.x, h.y, h.z); ch.root.rotation.y = h.yaw; strike.after(h, dt, mag); giants.fox.update(h, dt, !G.as && save.fruit === 'fox', h.state === 'attack' && h.huge ? [h.t, h.step, h.step === END, COMBO[h.step].hit / attackRate(), COMBO[h.step].time / attackRate()] : null); robot.update(h, dt, !G.as && save.fruit === 'magnet', h.state === 'attack' && h.titan ? [h.t, h.step, h.step === END, COMBO[h.step].hit / attackRate(), COMBO[h.step].time / attackRate()] : null); tox.update(h, dt, !G.as && save.fruit === 'venom', h.state === 'attack' && h.tox ? [h.t, h.step, h.step === END, COMBO[h.step].hit / attackRate(), COMBO[h.step].time / attackRate()] : null);
}

// ------------------------------------------------------------------ enemies
// the Warden of the deep prison in his second form: he wears the demon of venom (js/venom.js), and stands in its heart
let warden = null;
function wardenDemon(dt) {
  const f = G.foes.find(o => o.kind === 'warden' && o.form && !o.gone); if (warden && warden !== f && !f) { tox2.clear(); warden = null; } if (!f) return; const fresh = warden !== f; warden = f; f.toxT = fresh ? 0 : f.toxT + dt; if (fresh) tox2.clear();
  tox2.update(f, f.frozen > 0 ? dt * .25 : dt, f.alive, null, { k: f.toxT / 2.5, fresh, s: 1.3, in: .92, far: f.state === 'cleave' && f.done ? .5 : f.state === 'hydra' && f.done ? .35 : 0 });
}
// a foe goes for the hero, but a hand of the captain fights his rival, and soldiers turn to whoever hits them
function target(f) { if (coop.on) return coop.target(f); const ok = m => m && !(m.down > 0) && G.mates.includes(m); return ok(f.rival) && Math.hypot(f.rival.x - f.x, f.rival.z - f.z) < 20 ? f.rival : f.madT > 0 && ok(f.mad) && !f.K.boss ? f.mad : G.hero; }
function updateFoe(f, dt, raw) {
  if (f.puppet) return coop.foe(f, dt, raw); if (clash.holds(f, dt)) return; if (f.alive && f.x === G.hero.x && f.z === G.hero.z) { f.x += f.x > cx() ? -.4 : .4; }      // pressed into the same corner
  if (f.madT > 0) f.madT -= dt; const h = target(f), ch = f.ch, K = f.K, dx = h.x - f.x, dz = h.z - f.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; f.t += dt; if (f.grow > 0) { f.grow -= dt; ch.root.scale.setScalar(K.scale * (1 - .3 * Math.max(0, f.grow) / .6)); } f.wait -= dt; f.senseT -= dt; f.crownT -= dt; f.dodge -= dt; let run = 0;
  if (f.w.iron && f.alive && !(f.coat > 0) && (f.coatT -= dt) < 0 && f.state === 'move') { f.coat = f.coatMax * .7; play('zap'); fx.num(f.x, 1.25 * K.scale + 1.2, f.z, 'IRON WILL!', 'skill'); fx.ring(f.x, .8, f.z, 3.4, '#5a2a8a', .4); bossBar(); }
  if (f.w.iron) f.coat > 0 ? ch.mat.color.setRGB(.24, .2, .32) : ch.mat.color.setRGB(1, 1, 1);
  if (can.sense > 1 && K.heavy && f.wind && f.t < f.wind && f.wind - f.t < .25 && h.foresee <= 0 && d < 6 && h === G.hero && ['cleave', 'charge', 'whirl', 'crown', 'beam', 'hydra', 'fingers', 'whip'].includes(f.state)) { h.foresee = can.sense > 2 ? 3.5 : 6; G.slow = Math.max(G.slow, .45); play('dash'); fx.num(h.x, 2.3, h.z, 'FUTURE SIGHT', 'skill'); fx.shock(h.x, 0, h.z, 5, '#8fd8ff', .7); fires.get('cyan').ring(h.x, h.z, 4.5, .6, .7); fx.slice(f.x, 1.4 * K.scale, f.z, h.x, 1.1, h.z, '#8fd8ff', .1, .5); fx.ring(h.x, .15, h.z, 3, '#8fd8ff', .5); }      // the world slows down just before the blow
  const face = (k = 9) => { f.yaw += wrap(Math.atan2(dx, dz) - f.yaw) * (1 - Math.exp(-dt * k)); };
  const go = (s, p) => { f.state = s; f.t = 0; f.done = false; f.demon = null; ch.pose = p; };
  if (f.venom > 0) f.venom -= dt; if (f.kind === 'corvo') strings.idle(f, dt);
  if (f.burn > 0 && f.alive) { f.burn -= dt; f.burnT -= dt; if (f.burnT < 0) { f.burnT = .5; hitFoe(f, f.burnDps * .5, { plain: true }); } if (f.venom > 0) { if (Math.random() < dt * (low ? 8 : 15)) fires.get(tox.red ? 'plague' : 'venom').flame(f.x + rnd(-.4, .4), rnd(.6, 1.5) * K.scale + (f.y || 0), f.z + rnd(-.3, .4), rnd(-.6, .6), rnd(0, 1.5), rnd(-.6, .6), rnd(.16, .32) * K.scale, rnd(.35, .6)); } else if (el('phoenix')) { if (Math.random() < dt * (low ? 9 : 16)) fire.flame(f.x + rnd(-.3, .3), rnd(.2, 1.3) * K.scale + (f.y || 0), f.z + rnd(-.3, .3), f.vx * .3, rnd(.6, 1.6), f.vz * .3, rnd(.35, .65) * K.scale, rnd(.3, .5), 4, 2); } else if (Math.random() < dt * 22) fx.puff(f.x + rnd(-.3, .3), rnd(.4, 1.5) * K.scale, f.z + rnd(-.3, .3), 0, 1.9, 0, Math.random() < .5 ? '#ff6a2b' : '#ffd23c', .16, .3); }
  if (strike.fly(f, dt, raw)) return;
  if (f.frozen > 0 && f.alive) { f.frozen -= dt; f.flash -= raw; f.t -= dt; f.vx = f.vz = 0; if (f.pop > 0) { f.pop -= dt; f.y = f.pop > 0 ? Math.sin(Math.min(1, f.pop / .5) * Math.PI) * 1.7 : 0; ch.root.position.y = f.y; } if (f.flash > 0) ch.mat.emissive.setScalar(.9); else if (f.held) ch.mat.emissive.setRGB(.3, .04, .16); else ch.mat.emissive.setRGB(.05, .35, .6); if (!f.held && Math.random() < dt * 5) fx.spark(f.x + rnd(-.5, .5), rnd(.3, 1.6) * K.scale, f.z + rnd(-.5, .5), 0, .5, 0, '#ffffff', .06, .4, 2, 0); return; }
  const drag = Math.exp(-dt * (f.state === 'dead' ? 1.6 : 7)); f.vx *= drag; f.vz *= drag;
  if (f.state === 'jump') {
    const t = Math.min(1, f.t / .85); f.z = f.z0 + (f.z1 - f.z0) * t; f.y = f.low * (1 - t) + Math.sin(t * Math.PI) * 4.2; ch.pose = 'jump';
    if (t >= 1) { f.y = 0; go(K.boss ? 'roar' : 'move', null); fx.dust(f.x, f.z, 8, f.K.heavy ? 6 : 3); if (f.K.heavy) { G.shake = Math.max(G.shake, .35); play('boom'); } if (K.boss) play('roar'); }
  } else if (f.state === 'dead') {
    f.vy -= 20 * dt; f.y += f.vy * dt; if (f.y < .15 && (stage.land || Math.abs(f.z) < stage.half(f.x) + .3)) { f.y = .15; if (f.vy < -3) fx.dust(f.x, f.z, 4, 2); f.vy = 0; f.vx *= .85; f.vz *= .85; }
    ch.body.rotation.x = -Math.min(1.5, f.t * 6); if (f.t > 1.1) ch.root.scale.setScalar(K.scale * Math.max(.01, 1 - (f.t - 1.1) * 4)); if (f.t > 1.33) { fx.dust(f.x, f.z, 5, 2, '#ffffff'); f.gone = true; }
    f.x += f.vx * dt; f.z += f.vz * dt; strike.fall(f, dt);
  } else if (f.state === 'roar') { ch.pose = 'roar'; face(); if (f.t > 1.1) go('move', null); }
  else if (f.state === 'hurt') { if (f.t > .34) { go('move', null); f.wait = Math.max(f.wait, .25); } }
  else if (G.hero.state === 'dead' && h === G.hero) ch.pose = K.heavy ? 'roar' : 'win';
  else if (f.state === 'move') {
    face(); ch.pose = null; let mx = 0, mz = 0; const busy = G.foes.filter(o => o.alive && !o.K.heavy && o.kind === 'grunt' && (o.state === 'wind' || o.state === 'strike')).length;
    if (f.kind === 'gunner') { const w = d < 5 ? -1 : d > 8.5 ? 1 : 0; mx = ux * w - uz * f.orbit * (w ? .3 : .55); mz = uz * w + ux * f.orbit * (w ? .3 : .55); if (f.wait < 0 && d < 11 && Math.abs(wrap(Math.atan2(dx, dz) - f.yaw)) < .3) { go('wind', 'aim'); f.tell = fx.lane(f.x, f.z, f.yaw, .4, 12, K.wind); } }
    else if (K.moves || K.boss) { if (f.wait < 0) return bossMove(f, d, go); if (d > 2.6) { mx = ux; mz = uz; } }
    else {
      const ready = f.wait < 0 && (K.heavy || busy < (G.wave > 2 ? 4 : 3) + tier().busy), want = ready ? K.range * .82 : 3.6; if (d > want) { mx = ux; mz = uz; } else if (!ready) { mx = -uz * f.orbit * .45 - ux * (d < 2.6 ? .6 : 0); mz = ux * f.orbit * .45 - uz * (d < 2.6 ? .6 : 0); }
      if (ready && d < K.range) { go('wind', 'slash3a'); f.ch.rate = 13; if (f.kind === 'brute') { f.ax = f.x + ux * 1.9; f.az = f.z + uz * 1.9; f.yaw = Math.atan2(ux, uz); fx.disc(f.ax, f.az, 2.2, K.wind); } else fx.star(f.x, 2.1, f.z, .5, '#ff3b4e'); }
    }
    for (const o of G.foes) if (o !== f && o.alive) { const sx = f.x - o.x, sz = f.z - o.z, s = Math.hypot(sx, sz), m = f.r + o.r + .45; if (s < m && s > .001) { mx += sx / s * (m - s) * 1.6; mz += sz / s * (m - s) * 1.6; } }
    const l = Math.hypot(mx, mz), sp = K.speed * (f.rage ? 1.3 : 1) * (el('gravity') && d < 7.5 ? 1 - pct('gravity') : 1); if (l > .05) { const k = Math.min(1, l) / l; f.x += mx * k * sp * dt; f.z += mz * k * sp * dt; run = Math.min(1, l) * .9; }
  } else if (f.state === 'wind') {
    if (f.kind === 'grunt') face(5);
    if (f.t > K.wind) {
      if (f.kind === 'gunner') { go('strike', 'recoil'); ch.rate = 50; play('shot'); const sx = Math.sin(f.yaw), sz = Math.cos(f.yaw), obj = makeStatic('bullet'); obj.scale.setScalar(1.35); scene.add(obj); G.shots.push({ obj, foe: true, x: f.x + sx * 1.3, z: f.z + sz * 1.3, y: 1.15, vx: sx * 12, vz: sz * 12, r: .25, dmg: f.dmg, life: 2 }); fx.star(f.x + sx * 1.5, 1.2, f.z + sz * 1.5, .9, '#ff9a2b'); for (let i = 0; i < 3; i++) fx.puff(f.x + sx * 1.6, 1.2, f.z + sz * 1.6, sx * 2 + rnd(-1, 1), .8, sz * 2 + rnd(-1, 1), '#ffffff', .22, .4); }
      else {
        go('strike', 'slash3b'); ch.rate = 45; play('swing');
        if (f.kind === 'brute') { play('boom'); G.shake = Math.max(G.shake, .4); fx.ring(f.ax, .12, f.az, 2.6, '#ffb52e', .35); fx.dust(f.ax, f.az, 9, 5); burstAt(f, f.ax, f.az, 2.2, f.dmg); }
        else { f.vx += ux * 6; f.vz += uz * 6; fx.arc(f.x, 1, f.z, f.yaw, 1.8, '#ff5a6a', { vertical: true, flip: true, life: .2 }); if (d < K.range + .5) smite(h, f.dmg, dx, dz); }
      }
    }
  } else if (f.state === 'strike') { if (f.t > (K.heavy ? .55 : .35)) { go('move', null); f.wait = K.rest * rnd(.8, 1.4); f.orbit = Math.random() < .5 ? -1 : 1; } }
  else if (K.moves || K.boss) run = bossAct(f, dt, d, ux, uz, go, face);
  if (f.alive && f.state !== 'jump') { f.x += f.vx * dt; f.z += f.vz * dt; keepOnDeck(f); f.pop = Math.max(0, (f.pop || 0) - dt); if (f.state !== 'leap') f.y = f.pop ? Math.sin(Math.min(1, f.pop / .5) * Math.PI) * 1.7 : 0; }
  if (f.state !== 'move' && f.state !== 'wind') ch.rate = Math.max(ch.rate, 14); f.flash -= raw;
  ch.mat.emissive.setScalar(f.flash > 0 ? .9 : 0); if (f.flash <= 0 && f.rage) ch.mat.emissive.setRGB(.16 + .1 * Math.sin(G.time * 9), .01, 0); else if (f.flash <= 0 && (f.kind === 'elite' || K.name)) ch.mat.emissive.setRGB(.13 + .06 * Math.sin(G.time * 6), .02, .05);
  strike.lean(f, dt); ch.run = run; ch.root.position.set(f.x, f.y, f.z); ch.root.rotation.y = f.yaw; animate(ch, dt);
}
function bossMove(f, d, go) {                              // picks the next attack: cleave, charge, leap or cannon rain
  const h = target(f), L = f.K.moves || ['charge', 'leap', 'rain'];
  if (f.w.crown && f.crownT < 0) { f.crownT = f.w.crown > 1 ? 13 : 17; f.last = 'crown'; go('crown', 'roar'); f.wind = 1.5; fx.disc(f.x, f.z, CROWN_R, f.wind); play('roar'); fx.num(f.x, 1.25 * f.K.scale + 1.4, f.z, 'CROWN WILL!', 'crit'); UI.dark(1.5, '#1c0614', .4); return; }
  let m = d < 4.2 && Math.random() < .55 ? 'cleave' : L[Math.floor(Math.random() * L.length)]; if (m === f.last && Math.random() < .7) m = L[(L.indexOf(m) + 1) % L.length]; f.last = m; const q = (f.rage ? .78 : 1) * f.K.q; f.yaw = Math.atan2(h.x - f.x, h.z - f.z); f.ch.rate = 12;
  if (f.kind === 'corvo') { m = strings.next(f) || m; f.last = m; strings.begin(m, f, h, q, go); }
  if (m === 'cleave') { go('cleave', 'slash1a'); f.wind = .7 * q; f.n = 0; fx.disc(f.x + Math.sin(f.yaw) * 1.9, f.z + Math.cos(f.yaw) * 1.9, 3.1, f.wind); }
  if (m === 'charge') { go('charge', 'charge'); f.wind = .75 * q; fx.lane(f.x, f.z, f.yaw, 2.4, 12, f.wind); }
  if (m === 'leap') { go('leap', 'charge'); f.wind = .35; }
  if (m === 'whirl') { go('whirl', 'charge'); f.wind = .8 * q; f.n = 0; fx.disc(f.x, f.z, 2.9, f.wind); }
  if (m === 'volley') { go('volley', 'aim'); f.wind = .75 * q; f.n = 0; for (const a of [-.5, 0, .5]) fx.lane(f.x, f.z, f.yaw + a, .6, 13, f.wind); }
  if (m === 'beam') { go('beam', 'aim'); f.wind = .85 * q; f.n = 0; fx.lane(f.x, f.z, f.yaw, 2, 17, f.wind); }
  if (m === 'flurry') { go('flurry', 'charge'); f.wind = .55 * q; f.n = 0; fx.lane(f.x, f.z, f.yaw, 1.5, 7, f.wind); }
  if (m === 'nova') { go('nova', 'roar'); f.wind = .5; f.n = 0; play('roar'); }
  if (m === 'hunt') { go('hunt', 'roar'); f.n = 0; f.wind = f.rage ? 9 : 6; play('roar'); }
  if (m === 'hydra') { go('hydra', 'charge'); f.wind = .85 * q; f.n = 0; heads(f); }
  if (m === 'claws') { go('claws', 'roar'); f.wind = f.rage ? 6 : 4; f.n = 0; play('roar'); f.demon = { chest: [.30, 0, 0], head: [-.35, 0, 0], jaw: [.8, 0, 0], armR: [-.75, .1, -.45], armL: [-.75, -.1, .45], foreR: [-.35, 0, 0], foreL: [-.35, 0, 0], handR: [.5, 0, 0], handL: [.5, 0, 0] }; }
  if (m === 'pool') { go('pool', 'roar'); f.n = 0; f.wind = .4; play('roar'); }
  if (m === 'breath') { go('breath', 'charge'); f.wind = .95 * q; f.n = 0; for (const a of [-.35, 0, .35]) fx.lane(f.x, f.z, f.yaw + a, 1.3, 9.5, f.wind); play('roar'); }
  if (m === 'rain') { go('rain', 'roar'); f.n = 0; f.wind = f.rage ? 7 : 5; play('roar'); }
}
// the Warden's three serpents: where they will go is drawn on the ground first
const HYDRA = 11, heads = f => { f.yaws = [-.40, 0, .40].map(a => f.yaw + a); for (const a of f.yaws) fx.lane(f.x, f.z, a, 1.5, HYDRA, f.wind); play('hakiUp'); if (f.form) f.demon = { chest: [-.42, 0, 0], head: [-.3, 0, 0], jaw: [.35, 0, 0], armR: [.3, 0, -1.1], armL: [.3, 0, 1.1], foreR: [-1.1, 0, 0], foreL: [-1.1, 0, 0] }; };
const CROWN_R = 8;
function pressed(f) {                                      // the pressure of a captain's Crown Will reaches you
  const h = G.hero; for (const m of G.mates) if (Math.hypot(m.x - f.x, m.z - f.z) < CROWN_R) { if (m.net) coop.press(m, f.dmg * .6, f.x, f.z); else if (mateLv(m) < 2) m.daze = 2.2; } if (Math.hypot(h.x - f.x, h.z - f.z) > CROWN_R || h.hp <= 0) return;
  weight(f.dmg * .6, f.x, f.z);
}
function weight(dmg, x, z) {
  const h = G.hero; if (h.hp <= 0) return; if (can.crown > 1) { fx.num(h.x, 2.3, h.z, 'YOU STAND FIRM!', 'skill'); fx.ring(h.x, .15, h.z, 3, '#ff3b5e', .4); return; } h.sense = Math.max(h.sense, .1); if (hurtHero(dmg, h.x - x, h.z - z) && h.hp > 0) { h.state = 'hurt'; h.t = -.5; h.ch.pose = 'hurt'; }
}
function bossAct(f, dt, d, ux, uz, go, face) {
  const h = target(f), end = r => { go('move', null); f.wait = Math.random() < tier().chain ? .12 : f.K.rest * (f.rage ? .55 : 1) * r; }, away = r => Math.hypot(h.x - f.x, h.z - f.z) < r;
  if (f.kind === 'corvo' && strings.act(f, dt, h, { face, end, ux, uz })) return 0;
  if (f.state === 'crown') {
    f.ch.pose = 'roar'; if (!f.done && Math.random() < dt * 16) redBolts(f.x, f.z, 1, rnd(2, 5)); if (!f.done && f.t > f.wind) { f.done = true; G.pressed = true; play('boom'); play(f.w.crown > 1 ? 'haki3' : 'haki2'); G.shake = 1; for (let i = 0; i < 4; i++) fx.ring(f.x, .15 + i * .4, f.z, CROWN_R + 1 - i, i % 2 ? '#241c33' : '#ff3b5e', .5 + i * .08); redBolts(f.x, f.z, 9, 7); pressed(f); } if (f.t > f.wind + .8) end(1);
  } else if (f.state === 'cleave') {
    if (!f.done && f.t > f.wind) { f.done = true; f.n++; f.ch.pose = f.n % 2 ? 'slash1b' : 'slash2b'; f.ch.rate = 45; play('heavy'); G.shake = Math.max(G.shake, .35); fx.arc(f.x, 1.5, f.z, f.yaw, 4.7, f.K.color, { flip: f.n % 2 === 0, life: .3 }); const px = f.x + Math.sin(f.yaw) * 1.9, pz = f.z + Math.cos(f.yaw) * 1.9; burstAt(f, px, pz, 3.1, f.dmg); }
    if (f.done && f.t > f.wind + .35) { if (f.n < (f.rage ? 3 : 2)) { f.done = false; f.t = 0; f.wind = .42; f.yaw = Math.atan2(ux, uz); f.vx += ux * 9; f.vz += uz * 9; fx.disc(f.x + ux * 2.9, f.z + uz * 2.9, 3.1, .42); } else end(1.2); }
  } else if (f.state === 'charge') {
    if (f.t > f.wind && f.t < f.wind + .5) { if (!f.done) { f.done = true; f.hit = false; if (f.w.crown > 1) redBolts(f.x, f.z, 5, 3); f.ch.pose = 'spin'; f.ch.rate = 40; play('dash'); } f.x += Math.sin(f.yaw) * 22 * dt; f.z += Math.cos(f.yaw) * 22 * dt; fx.puff(f.x, .3, f.z, rnd(-2, 2), 1, rnd(-2, 2), '#fff3dc', .4, .4); if (!f.hit && burstAt(f, f.x, f.z, 1.75, f.dmg)) f.hit = true; for (const p of G.props) if (!p.dead && Math.hypot(p.x - f.x, p.z - f.z) < 2) breakProp(p); }
    if (f.t > f.wind + .9) end(1);
  } else if (f.state === 'whirl') {                        // spins after you like a top
    if (f.t > f.wind) { f.ch.pose = 'spin'; f.yaw += 17 * dt; const sp = f.rage ? 6.3 : 5.2; f.x += ux * sp * dt; f.z += uz * sp * dt; f.n -= dt; if (f.n < 0) { f.n = .16; fx.arc(f.x, rnd(.6, 1.6), f.z, rnd(0, 6.28), 2.9, f.K.color, { tilt: rnd(-.2, .2), life: .25 }); play('swing'); } burstAt(f, f.x, f.z, 2.3, f.dmg * .8); if (f.t > f.wind + 2.2) { f.yaw = Math.atan2(ux, uz); end(1.5); } }
  } else if (f.state === 'beam') {                         // a straight ray of light, two or three times
    if (!f.done && f.t > f.wind) { f.done = true; f.n++; f.ch.pose = 'recoil'; f.ch.rate = 45; play('zap'); play('boom'); G.shake = Math.max(G.shake, .45); ray(f.x + Math.sin(f.yaw), f.z + Math.cos(f.yaw), f.yaw, 17, 1, f.K.color, .3); ray2(f, 18, 1, f.dmg); }
    if (f.done && f.t > f.wind + .4) { if (f.n < (f.rage ? 3 : 2)) { f.done = false; f.t = 0; f.wind = .55; f.yaw = Math.atan2(ux, uz); f.ch.pose = 'aim'; fx.lane(f.x, f.z, f.yaw, 2, 17, .55); } else end(1.1); }
  } else if (f.state === 'volley') {                       // fans of bullets: dash through them or cut them back
    if (f.t < f.wind) face(3); else if (f.n < (f.rage ? 4 : 3) && f.t > f.wind + f.n * .42) { const odd = f.n++ % 2; if (f.n > 1) f.yaw = Math.atan2(ux, uz); f.ch.pose = 'recoil'; f.ch.rate = 40; play('shot'); for (const a of odd ? [-.75, -.25, .25, .75] : [-1, -.5, 0, .5, 1]) { const sx = Math.sin(f.yaw + a), sz = Math.cos(f.yaw + a), obj = makeStatic('bullet'); obj.scale.setScalar(1.8); scene.add(obj); G.shots.push({ obj, foe: true, x: f.x + sx * 1.6, z: f.z + sz * 1.6, y: 1.15, vx: sx * 9.5, vz: sz * 9.5, r: .3, dmg: f.dmg * .7, life: 2.2 }); } fx.burst(f.x + Math.sin(f.yaw) * 1.6, 1.4, f.z + Math.cos(f.yaw) * 1.6, f.K.color, 8, 6); }
    if (f.t > f.wind + 2) end(1);
  } else if (f.state === 'leap') {
    if (f.t < f.wind) face(12);
    else if (!f.done) { f.done = true; f.ch.pose = 'slash3a'; f.x0 = f.x; f.z0 = f.z; f.x1 = h.x + h.vx * .25; f.z1 = h.z + h.vz * .25; const c = { x: f.x1, z: f.z1, r: f.r }; keepOnDeck(c); f.x1 = c.x; f.z1 = c.z; fx.disc(c.x, c.z, 3.6, .85); play('dash'); f.land = false; }
    else { const t = Math.min(1, (f.t - f.wind) / .85); f.x = f.x0 + (f.x1 - f.x0) * t; f.z = f.z0 + (f.z1 - f.z0) * t; f.y = Math.sin(t * Math.PI) * 4.5; if (t >= 1 && !f.land) { f.land = true; f.y = 0; f.ch.pose = 'slash3b'; f.ch.rate = 60; play('boom'); G.shake = .9; fx.ring(f.x, .15, f.z, 4.5, f.K.color, .45); fx.dust(f.x, f.z, 14, 8, '#fff3dc', .45); burstAt(f, f.x, f.z, 3.6, f.dmg * 1.2); } if (f.t > f.wind + 1.5) end(1.1); }
  } else if (f.state === 'flurry') {                       // short dashes, one after the other
    if (f.t > f.wind && f.t < f.wind + .2) { if (!f.done) { f.done = true; f.hit = false; f.n++; f.ch.pose = f.n % 2 ? 'slash1b' : 'slash2b'; f.ch.rate = 60; play('dash'); play('swing'); fx.arc(f.x, 1.2, f.z, f.yaw, 3.4, f.K.color, { flip: f.n % 2 === 0, life: .25 }); } f.x += Math.sin(f.yaw) * 27 * dt; f.z += Math.cos(f.yaw) * 27 * dt; fx.spark(f.x, 1, f.z, 0, 0, 0, f.K.color, .1, .25, 9, 0); if (!f.hit && burstAt(f, f.x, f.z, 1.6, f.dmg * .75)) f.hit = true; }
    if (f.t > f.wind + .32) { if (f.n < (f.rage ? 5 : 3)) { f.done = false; f.t = 0; f.wind = .34; f.yaw = Math.atan2(ux, uz); f.ch.pose = 'charge'; fx.lane(f.x, f.z, f.yaw, 1.5, 6, .34); } else end(1.2); }
  } else if (f.state === 'nova') {                         // rings of blasts that run outwards: stand still between them, or dash through
    if (f.n < 3 && f.t > f.wind + f.n * .62) { const n = ++f.n, r = 1.5 + n * 2.7, c = n * 5 + 1; play('special'); for (let i = 0; i < c; i++) { const a = i / c * 6.283 + n * .5, x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r; if (x < lo() || x > hi() || Math.abs(z) > stage.half(x)) continue; zone(x, z, 1.25, .8, f.dmg * .7, o => { if (i % 2 < 1) play('boom'); fx.ring(o.x, .12, o.z, 1.7, f.K.color, .3); fx.burst(o.x, .5, o.z, f.K.color, 6, 7); for (const m of G.mates) if (Math.hypot(m.x - o.x, m.z - o.z) < 1.4) hurtMate(m, f.dmg * .6, m.x - f.x, m.z - f.z); }); } }
    if (f.t > f.wind + 2.4) end(1);
  } else if (f.state === 'hunt') {                         // bolts that follow you
    face(4); if (f.n < f.wind && f.t > .45 + f.n * .24) { f.n++; zone(...inside(h.x + h.vx * .35 + rnd(-.8, .8), h.z + h.vz * .35 + rnd(-.8, .8)), 1.6, .72, f.dmg * .7, o => { play('zap'); for (let i = 0; i < 2; i++) fx.bolt(o.x + rnd(-1, 1), 10, o.z, o.x, .2, o.z, i ? '#ffffff' : f.K.color); fx.ring(o.x, .12, o.z, 2, f.K.color, .3); fx.burst(o.x, .4, o.z, f.K.color, 8, 7); for (const m of G.mates) if (Math.hypot(m.x - o.x, m.z - o.z) < 1.7) hurtMate(m, f.dmg * .6, m.x - f.x, m.z - f.z); }); }
    if (f.t > 1.2 + f.wind * .24) end(1);
  } else if (f.state === 'hydra') {                        // the Warden: three serpents of venom, and three more when he is angry
    if (!f.done && f.t > f.wind) { f.done = true; f.n++; f.ch.pose = 'roar'; f.ch.rate = 40; play('roar'); play('heavy'); G.shake = Math.max(G.shake, .5); if (f.form) { f.demon = { chest: [.32, 0, 0], head: [0, 0, 0], jaw: [1, 0, 0], armR: [-1.1, -.2, -.5], armL: [-1.1, .2, .5], foreR: [-.2, 0, 0], foreL: [-.2, 0, 0], handR: [.5, 0, 0], handL: [.5, 0, 0] }; tox2.say(.7); for (let i = 0; i < 3; i++) tox2.snap(i, .45); }
      f.yaws.forEach((a, i) => { const sx = Math.sin(a), sz = Math.cos(a), x = f.x, z = f.z, q0 = f.form && tox2.on && i < 3 ? tox2.mouth([1, 0, 2][i]) : null, y = q0 ? q0.y : 1.5; P.TOX.lunge(q0 ? q0.x : x + sx * .8, y, q0 ? q0.z : z + sz * .8, x + sx * HYDRA, z + sz * HYDRA, { set: 1, size: f.form ? 1.35 : 1, sec: .9, high: 1.5, n: low ? 5 : 8 }); later(.13, () => { if (!f.alive) return; for (const w of everyone()) { const p = w.x - x, q = w.z - z, u = p * sx + q * sz; if (u > 0 && u < HYDRA + .8 && Math.abs(p * sz - q * sx) < .95 + w.r * .5) smite(w, f.dmg * .85, sx, sz); } }); if (f.form && i !== 1) later(.24, () => sludge(f, x + sx * (HYDRA - 3), z + sz * (HYDRA - 3), 1.6)); }); }
    if (f.done && f.t > f.wind + .62) { if (f.n < (f.rage ? 2 : 1)) { f.done = false; f.t = 0; f.wind = .6; f.yaw = Math.atan2(ux, uz); f.ch.pose = 'charge'; heads(f); } else end(1.3); }
  } else if (f.state === 'claws') {                        // the Warden: his hands come out of the ground under you
    face(4); if (f.n < f.wind && f.t > .4 + f.n * .42) { const k = f.n++, [x, z] = inside(h.x + (k % 2 ? rnd(-3, 3) : h.vx * .35), h.z + (k % 2 ? rnd(-2.5, 2.5) : h.vz * .35)); later(.5, () => f.alive && P.TOX.claw(x, z, 1.7, 1.15, { set: 1, yaw: rnd(-.4, .4) })); zone(x, z, 1.8, .82, f.dmg * .8, o => { play('boom'); G.shake = Math.max(G.shake, .4); fires.get('venom').burst(o.x, .6, o.z, 14, 8, .8); for (const m of G.mates) if (Math.hypot(m.x - o.x, m.z - o.z) < 1.9) hurtMate(m, f.dmg * .6, m.x - f.x, m.z - f.z); }); }
    if (f.t > 1.5 + f.wind * .42) end(1.1);
  } else if (f.state === 'pool') {                         // puddles that stay on the ground for some seconds
    if (f.n < (f.rage ? 5 : 3) && f.t > f.wind + f.n * .22) { const k = f.n++; play('shot'); zone(...inside(k ? h.x + rnd(-6, 6) : h.x, k ? h.z + rnd(-5, 5) : h.z), 2, .9, f.dmg * .6, o => { play('hit'); if (f.kind === 'warden') return fires.get('venom').burst(o.x, .5, o.z, 16, 8, .9), sludge(f, o.x, o.z, 2); fx.burst(o.x, .5, o.z, f.K.color, 14, 7, .1); G.pools.push({ x: o.x, z: o.z, r: 2, t: 5.5, n: 0, dmg: f.dmg * .35, color: f.K.color }); }); }
    if (f.t > f.wind + 1.7) end(1.1);
  } else if (f.state === 'breath') {                       // a cone that turns slowly after you
    if (f.t > f.wind) { f.ch.pose = 'roar'; f.yaw += clamp(wrap(Math.atan2(ux, uz) - f.yaw), -1, 1) * dt * 1.15; if (f.kind === 'warden') { const E = fires.get('venom'), M = f.form && tox2.on ? (tox2.say(.2), tox2.mouth(Math.floor(rnd(0, 3)))) : { x: f.x + Math.sin(f.yaw) * 1.2, y: 1.4 * f.K.scale, z: f.z + Math.cos(f.yaw) * 1.2 }; for (let i = 0; i < (low ? 2 : 4); i++) { const a = f.yaw + rnd(-.36, .36), v = rnd(13, 20); E.flame(M.x, M.y, M.z, Math.sin(a) * v, rnd(-3, 1.5), Math.cos(a) * v, rnd(.5, 1.05), rnd(.45, .7)); } if (Math.random() < dt * 7) { const a = f.yaw + rnd(-.35, .35), q = rnd(3, 8.5); tox2.pool(f.x + Math.sin(a) * q, f.z + Math.cos(a) * q, rnd(.5, 1), 1.3); } }
      for (let i = 0; i < (f.kind === 'warden' ? 0 : 3); i++) { const a = f.yaw + rnd(-.38, .38), v = rnd(12, 19); fx.puff(f.x + Math.sin(f.yaw) * 1.4, 1.4 * f.K.scale, f.z + Math.cos(f.yaw) * 1.4, Math.sin(a) * v * 1.5, -2.5, Math.cos(a) * v * 1.5, i ? f.K.color : '#ffffff', rnd(.5, 1), rnd(.35, .6)); } f.n -= dt; if (f.n < 0) { f.n = .14; G.shake = Math.max(G.shake, .16); for (const w of everyone()) { const a = w.x - f.x, b = w.z - f.z, q = Math.hypot(a, b); if (q < 9.5 && (q < 1.6 || Math.abs(wrap(Math.atan2(a, b) - f.yaw)) < .42)) smite(w, f.dmg * .7, a, b); } } if (f.t > f.wind + (f.rage ? 2.3 : 1.7)) end(1.3); } else face(5);
  } else if (f.state === 'rain') {
    face(4); if (f.n < f.wind && f.t > .4 + f.n * .32) { f.n++; const near = f.n % 2; zone(...inside(h.x + (near ? h.vx * .3 : rnd(-5, 5)), h.z + (near ? h.vz * .3 : rnd(-4, 4))), 1.9, 1, f.dmg * .8, z => { play('boom'); G.shake = Math.max(G.shake, .35); fx.ring(z.x, .12, z.z, 2.3, f.K.color, .35); fx.burst(z.x, .4, z.z, f.K.color, 14, 8, .09); fx.dust(z.x, z.z, 8, 4, '#5a5566', .4); }); play('shot'); }
    if (f.t > 1.1 + f.wind * .32) end(.9);
  }
  return 0;
}

// slime of the Warden that stays on the ground and hurts
function sludge(f, x, z, r) { [x, z] = inside(x, z); tox2.pool(x, z, r * 1.05, 5.5); G.pools.push({ x, z, r, t: 5.3, n: 0, dmg: f.dmg * .35, color: VENOM, slime: true }); }

// ------------------------------------------------------------------ bullets, coins, danger circles
function updateThings(dt) {
  const h = G.hero;
  for (const s of G.shots) {
    if (s.home) { const n = nearest(s.x, s.z, 14, s.hit); if (n) { const l = Math.hypot(n.x - s.x, n.z - s.z) || 1, k = 1 - Math.exp(-dt * 7); s.vx += ((n.x - s.x) / l * 13 - s.vx) * k; s.vz += ((n.z - s.z) / l * 13 - s.vz) * k; } s.y = 1.1 + Math.sin(s.life * 9) * .2; s.obj.rotation.y = Math.atan2(s.vx, s.vz); s.obj.scale.setScalar(Math.min(1, s.life * 4)); }
    s.life -= dt; s.x += s.vx * dt; s.z += s.vz * dt; s.obj.position.set(s.x, s.y, s.z);
    if (s.foe && (el('rubber') || (el('magnet') && (s.luck ??= Math.random()) < pct('magnet'))) && h.hp > 0 && Math.hypot(s.x - h.x, s.z - h.z) < s.r + h.r + .15) { const l = Math.hypot(s.vx, s.vz) || 1; bounce(s, -s.vx / l, -s.vz / l); }
    else if (s.foe) { if (Math.hypot(s.x - h.x, s.z - h.z) < s.r + h.r && hurtHero(s.dmg, s.vx, s.vz)) s.life = 0; else for (const m of G.mates) if (Math.hypot(s.x - m.x, s.z - m.z) < s.r + m.r && hurtMate(m, s.dmg, s.vx, s.vz)) { s.life = 0; break; } }
    else {
      if (s.trail) elOf(s.color).trail(s.x, s.y + .1, s.z, s.vx, s.vz, .62 * (s.big || 1), 95, dt, .32 * (s.big || 1) * Math.max(1, s.r * .8));
      const l = Math.hypot(s.vx, s.vz); if (s.pierce && Math.random() < .6) fx.spark(s.x + rnd(-1, 1), s.y, s.z + rnd(-1, 1), -s.vx * .1, .5, -s.vz * .1, s.color, .05, .3, 9, 0);
      for (const f of [...G.foes]) if (f.alive && !s.hit.has(f) && Math.hypot(s.x - f.x, s.z - f.z) < s.r + f.r && hitFoe(f, s.dmg, { dx: s.vx / l, dz: s.vz / l, knock: s.knock || 6, color: s.color, ally: s.mate })) { s.hit.add(f); play('hit'); if (s.heals) heal(s.heals); if (s.fire && f.alive) burn(f, s.dmg * .15); if (s.chill && f.alive) freeze(f, s.chill); if (!s.mate) { G.stop = Math.max(G.stop, .03); if (f.alive) elements(f, s.dmg * .5); } if (!s.pierce) s.life = 0; }
      for (const p of G.props) if (!p.dead && Math.hypot(s.x - p.x, s.z - p.z) < s.r) breakProp(p);
    }
    if (s.life <= 0) { s.obj.removeFromParent(); s.done?.(s); if (s.blast) blast(s.x, s.z, 3.1, s.blast, s.color === '#ff8a1f' ? '#ff6a2b' : s.color); if (s.boom) { play('boom'); fx.ring(s.x, .15, s.z, 3, '#ff6a2b', .4); fx.dust(s.x, s.z, 9, 5, '#ffb52e', .5); mateArea({ C: CREW.pip, id: 'pip' }, 2.8, s.boom, 8, null, s.x, s.z); } }
  }
  G.shots = G.shots.filter(s => s.life > 0);
  if (G.timers.length) { const due = []; G.timers = G.timers.filter(o => (o.t -= dt) > 0 || !due.push(o)); for (const o of due) o.fn(); }
  if (G.siege > 0 && G.mode === 'play' && (G.siege -= dt) <= 0 && (G.queue.length || G.foes.some(f => f.alive))) { G.siege = 2.7; play('shot'); for (let i = 0; i < 3; i++) zone(...inside(h.x + (i ? rnd(-6, 6) : h.vx * .4), h.z + (i ? rnd(-5, 5) : h.vz * .4)), 2, 1.25, 7 + stage.i * .8, z => { play('boom'); G.shake = Math.max(G.shake, .4); fx.ring(z.x, .12, z.z, 2.4, '#ff8a2b', .35); fx.burst(z.x, .5, z.z, '#ffb52e', 14, 8, .1); fx.dust(z.x, z.z, 8, 4, '#5a5566', .45); mateArea({ C: CREW.pip }, 2, 18, 6, null, z.x, z.z); }); }      // cannon balls hit friend and foe
  for (const v of G.vis) { v.t += dt / v.life; if (v.t < 1) v.each(v.obj, v.t, dt); else { v.obj.removeFromParent(); v.end?.(); } } G.vis = G.vis.filter(v => v.t < 1);
  for (const c of G.drops) {
    c.t += dt; const dx = h.x - c.x, dz = h.z - c.z, d = Math.hypot(dx, dz) || 1, full = c.type === 'meat' && h.hp >= h.maxHp;
    if (c.t > .55 && h.hp > 0 && !full && (d < 3.6 || (G.clearT > 0 && c.type === 'coin'))) { const v = 11 + c.t * 6; c.vx = dx / d * v; c.vz = dz / d * v; c.vy = (.7 - c.y) * 8; } else { c.vy -= 18 * dt; if (c.y < .32 && c.vy < 0) { c.y = .32; c.vy *= -.4; c.vx *= .6; c.vz *= .6; } }
    c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; if (d > 1) { const q = { x: c.x, z: c.z, r: .2 }; keepOnDeck(q); c.x = q.x; c.z = q.z; }
    c.obj.position.set(c.x, c.y, c.z); c.obj.rotation.y = c.t * 5;
    if (d < .8 && c.t > .4 && !full && h.hp > 0) { c.done = true; c.obj.removeFromParent(); if (c.type === 'coin') { G.coins += c.value * (1 + .1 * save.shop.purse) * (G.care.flowers ? 1.2 : 1); play('coin'); } else { heal(c.value); play('heal'); fx.burst(h.x, 1, h.z, '#7ef08a', 10, 5); } }
  }
  G.drops = G.drops.filter(c => !c.done);
  for (const z of G.zones) { z.t -= dt; if (z.t <= 0) { z.done(z); coop.inside(z.x, z.z, z.r, z.dmg); if (Math.hypot(h.x - z.x, h.z - z.z) < z.r + h.r * .4) hurtHero(z.dmg, h.x - z.x, h.z - z.z); } }
  G.zones = G.zones.filter(z => z.t > 0);
  for (const p of G.pools) { p.t -= dt; p.n -= dt; if (Math.random() < dt * 26) { const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * p.r; if (p.slime) fires.get('venom').flame(p.x + Math.sin(a) * r, .1, p.z + Math.cos(a) * r, 0, rnd(1, 4), 0, rnd(.2, .5), rnd(.35, .6)); else fx.puff(p.x + Math.sin(a) * r, .15, p.z + Math.cos(a) * r, 0, rnd(.6, 1.6), 0, Math.random() < .7 ? p.color : '#ffffff', rnd(.2, .5), .6); } if (p.n < 0) { p.n = .6; fx.ring(p.x, .11, p.z, p.r, p.color, .65); coop.inside(p.x, p.z, p.r, p.dmg); if (Math.hypot(h.x - p.x, h.z - p.z) < p.r) hurtHero(p.dmg, h.x - p.x, h.z - p.z); } } G.pools = G.pools.filter(p => p.t > 0);
  for (const f of G.fields) {
    f.t -= dt; f.spin = (f.spin || 0) + dt * 9; const E = f.E ||= elOf(f.color); for (let i = 0; i < (low ? 1 : 3); i++) { const a = f.spin + i * 2.09 + rnd(-.3, .3), r = rnd(1, f.r); E.flame(f.x + Math.sin(a) * r, rnd(.1, .8), f.z + Math.cos(a) * r, Math.cos(a) * 11 - Math.sin(a) * 4, rnd(.3, 1.4), -Math.sin(a) * 11 - Math.cos(a) * 4, rnd(.45, .85), rnd(.35, .55), 1, 1.4); }
    for (const o of G.foes) { if (!o.alive || o.state === 'jump' || o.state === 'leap') continue; const dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz); if (d < f.r && d > .7) { const p = (o.K.boss ? 1.6 : o.K.heavy ? 4 : 8) * dt / d; o.x += dx * p; o.z += dz * p; } }
    if (f.t < 2.4 - f.n * .3 || f.n === 0) { f.n++; fx.ring(f.x, .13, f.z, f.r, f.color, .5); area(f.x, f.z, f.r * .8, f.dmg, 0); } if (f.t <= 0 && f.end) f.end(f);
  }
  G.fields = G.fields.filter(f => f.t > 0);
}

// ------------------------------------------------------------------ flow
function bank() { save.coins += Math.round(G.coins); save.best = Math.max(save.best, G.wave || 0); save.bestScore = Math.max(save.bestScore, G.score); G.coins = G.banked = 0; store(); }
function gameOver() { if (G.mode !== 'play') return; if (G.bout) return endBout(false); if (stage.lose && G.boss && !G.as) return fallen(); if (G.as) { const n = CREW[G.as].name; playAs(null); G.hero.inv = 3; music('fight'); play('wave'); return UI.banner('YOUR TURN, CAPTAIN!', n + ' is down. You finish this'); } const got = Math.round(G.coins) + (G.banked || 0); G.mode = 'over'; const record = G.score > save.bestScore; bank(); UI.result(G, save, { got, record, win: false }); }
export function toTitle() { if (['play', 'sail', 'deck', 'pause', 'pick', 'talk'].includes(G.mode)) bank(); if (G.mode === 'deck') { aboard.leave(); UI.deck(false); } if (G.mode === 'sail' || G.mode === 'deck') voyage.leave(); G.care = {}; clearField(); world.fight(STAGES[LAST]); newHero(); (far() ? [] : save.team).forEach((id, n) => { addMate(id, [-1.5, 1.9, 3.3][n], [-.2, .2, -.5][n]); G.mates[n].yaw = n ? .1 : .6; }); music('title'); UI.sail(false); G.mode = 'title'; G.hero.x = 0; G.hero.z = 1.5; G.hero.yaw = .45; UI.title(save); }
// ---- fights outside the chapters: the tournament, the past of the crew, and everybody who climbs on board. B: see bouts.js
function bout(B) {
  const sea = G.mode === 'sail' || G.mode === 'deck' ? { mode: G.mode, at: G.at, x: voyage.x, z: voyage.z, yaw: voyage.yaw, hp: voyage.hp, plus: voyage.plus, got: !!voyage.isle?.got, care: G.care } : null; if (sea && B.warned) G.mode = 'over';
  UI.fade(() => {
    if (B.gone?.()) return; if (sea) { if (sea.mode === 'deck') { aboard.leave(); UI.deck(false); } voyage.leave(); } else { newHero(); Object.assign(G, { coins: 0, score: 0, kos: 0, best: 0, care: {} }); }
    const news = B.film && !save.seen[B.film]; if (news) { save.seen[B.film] = 1; store(); UI.sail(false); } const start = () => {      // big news first, then the fight
    const h = G.hero, hp = h.hp; UI.sail(false); clearField(); world.ship(shipNow()); world.fight(B.stage); refresh(); rested(h); if (sea) h.hp = clamp(hp, h.maxHp * .75, h.maxHp);
    const S = G.bout = { B, sea, n: 0, wait: true }; Object.assign(G, { gift: 0, up: {}, taught: 0, teachT: 0, fled: false, wave: 1, combo: 0, stop: 0, slow: 0, won: false, zoom: 1, siege: 0, queue: [], mode: 'play' }); camAt.set(0, 6, 12); camLook.set(0, 1, 1); if (!B.solo && !B.as) save.team.forEach((id, n) => addMate(id, [0, -1.8, 1.8][n], 3.6)); (B.ally || []).forEach((id, n) => addMate(id, n ? -4.6 : 4.6, 1));
    if (B.as) { playAs(B.as); for (const m of G.mates) m.ch.dispose(); G.mates = []; h.inv = 1; } UI.show('hud'); UI.hud(G, save); input.clear(); const go = () => { for (const m of G.mates) if (m.id === B.guest) m.ch.dispose(); G.mates = G.mates.filter(m => m.id !== B.guest); G.mode = 'play'; UI.show('hud'); input.clear(); boutRound(); };
    if (!B.ask) return go(); addMate(B.guest, 0, -1.2); G.mates.at(-1).yaw = 0; let no = false; talk(B.ask.map(t => ({ ...t, stop: !!t.options, pick: k => { if (k === 1) no = true; } })), () => { if (!no) return go(); S.over = true; G.mode = 'over'; UI.fade(() => { if (G.bout === S) setSail(sea.at, sea); }); });
    }; news ? movie(B.film, start) : start();
  });
}
function boutRound() { const S = G.bout; if (S.B.puppet) { G.wave = 1; G.spawnT = 9; return; } const R = S.B.rounds[S.n] ||= S.B.make(S.n); if (R.say && !R.said && !S.B.duo) { R.said = true; Object.assign(G.hero, { state: 'free', y: 0, act: null }); G.hero.ch.pose = null; for (const m of G.mates) m.state = 'move'; return talk(R.say.map(([who, text]) => ({ who, text })), () => { G.mode = 'play'; UI.show('hud'); input.clear(); boutRound(); }, false); } S.wait = false; G.wave = S.n + 1; G.queue = S.B.duo ? coop.more(R.foes) : [...R.foes]; G.spawnT = .9; UI.banner(R.title, R.sub); play(R.boss ? 'roar' : 'wave'); music(R.boss ? 'boss' : 'fight'); UI.hud(G, save); }
function boutClear() {                                     // everybody of this round is beaten
  const S = G.bout, B = S.B; S.wait = true; play('win'); B.passed?.(S.n + 1, G.score); if (!B.make && S.n + 1 >= B.rounds.length) { UI.banner(B.wonTitle || 'YOU WIN!', ''); return later(1.6, () => endBout(true)); }
  if (coop.on) { coop.tell('up'); coop.up(); } heal(G.hero.maxHp * (B.rest || .3)); for (const m of G.mates) { m.down = 0; m.hp = m.maxHp; } UI.banner('WELL FOUGHT!', B.next?.call ? B.next(S.n) : B.next || 'More of them are coming'); later(2.2, () => { if (G.bout === S && (G.hero.hp > 0 || coop.on)) { S.n++; boutRound(); } });
}
function endBout(win) {
  const S = G.bout; if (!S || S.over) return; S.over = true; const B = S.B, extra = [], score = G.score; if (B.duo) coop.ended(S.n, score, win); if (win) { G.coins += Math.round(B.coins || 0); if (B.roll) { save.tickets++; extra.push('a free fruit roll'); } if (B.fame) { save.fame += B.fame; setFame(save.fame); extra.push('a higher bounty'); } if (B.rival) save.rival[B.rival] = (save.rival[B.rival] || 0) + 1; } else { if (B.rival) save.rival[B.rival] ??= 0; if (B.cost) G.coins = Math.round(G.coins * .65); }
  store(); const out = () => { G.mode = 'over'; UI.fade(() => { if (G.bout !== S) return; if (S.sea) { const h = G.hero; h.hp = Math.max(h.hp, h.maxHp * .5); setSail(S.sea.at, S.sea); UI.toast((win ? B.win : B.lose) + (win ? ` +${Math.round(B.coins)} coins${extra.length ? ', ' + extra.join(' and ') : ''}` : ''), 6.5); } else { bank(); toTitle(); B.done(win, S.n, score); } }); };
  win && !B.as ? hatScene(out) : out();
}
// ---- the tournament of the Golden Colosseum: eight fighters, one winner
let cupL = null; const cupOpen = () => save.cleared >= CUP_FROM && save.fruit;
// ---- the story from chapter 1 again. The voyage so far is put aside and can be taken back (the two change places)
export const oldVoyage = () => { try { return JSON.parse(localStorage.getItem(SAVE + '-old')); } catch { return null; } };
function swapSave(next, park = true) {
  try { if (park) localStorage.setItem(SAVE + '-old', JSON.stringify(save)); } catch { return UI.toast('This browser can not keep your old voyage, so nothing was changed'); }
  const keep = { muted: save.muted, hard: save.hard, tutor: 1, name: save.name }; for (const k in save) delete save[k]; Object.assign(save, JSON.parse(FRESH), next, keep); fixFruits(save); fixBlades(save); save.xp ??= {}; setFame(save.fame); G.coins = G.banked = G.score = 0; G.wave = 0; G.at = null; store(); toTitle();
}
export function newGame() {
  const old = oldVoyage(), { fruit, fruits, outfit, outfits, blade, blades, steel } = save, put = save.cleared > 0, park = !old || old.cleared <= save.cleared;      // the longer voyage is never thrown away
  UI.card({ title: 'New game', text: put ? 'Sail again from chapter 1. ' + (park ? 'Your voyage so far is put aside, and you can come back to it with this same button.' + (old ? ` It replaces the one that is put aside now (${old.cleared} of ${STAGES.length} chapters).` : '') : `Your long voyage (${old.cleared} of ${STAGES.length} chapters) stays put aside; this short one is given up.`) : 'Go back to the voyage you put aside?', pics: [['hero', 'You']], opts: [
    ...(put ? [['Start from zero', () => swapSave({}, park)], ['Start, keep fruits, clothes and swords', () => swapSave({ fruit, fruits, outfit, outfits, blade, blades, steel }, park)]] : []), ...(old ? [[`Old voyage (${old.cleared} of ${STAGES.length})`, () => swapSave(old)]] : []), ['Back', () => UI.title(save)]] });
}
function cup() {
  if (!cupOpen()) return; const c = save.cleared, fee = cupFee(c); cupL ||= cupList(c);
  UI.card({ title: 'Golden Colosseum', text: `Eight fighters, one winner. You fight them one after the other, alone, and rest only a little in between. The winner chooses: a special fruit or ${cupCoins(c)} coins.${save.cups ? ` You have won ${save.cups} time${save.cups > 1 ? 's' : ''}.` : ''}`, pics: [['hero', 'You'], ...cupL.map(f => [f.model, f.name])], opts: [[`Enter: ${fee} coins`, () => { save.coins -= fee; store(); cupGo(); }, save.coins >= fee], ['Back', () => UI.title(save)]] });
}
function cupGo() {
  const c = save.cleared, list = cupL; bout({ stage: colosseum(c), solo: true, place: 'Golden Colosseum', label: n => `Fight ${n + 1} of 7`, rest: .45, next: 'The crowd wants to see more', wonTitle: 'CHAMPION!', rounds: list.map((f, i) => ({ title: ROUNDS[i].toUpperCase(), sub: `${f.name}, ${f.sub}`, foes: [f], boss: i > 5 })), done(win, n) {
    cupL = null; if (!win) return UI.card({ title: 'Out of the tournament', text: `${list[n].name} was stronger today. You won ${n} of 7 fights. Heal, train, and come back!`, pics: [[list[n].model, list[n].name]], opts: [['Try again', cup], ['Back to port', () => UI.title(save)]] });
    save.cups++; store(); play('win'); const l = Object.keys(FRUITS).filter(k => ['legendary', 'godly'].includes(FRUITS[k].rarity) && (save.fruits[k] || 0) < MAX_FRUIT), pay = () => { save.coins += cupCoins(c); store(); play('coin'); UI.title(save); };
    UI.card({ title: 'Champion!', text: 'The whole Colosseum shouts your name. On the table lie two prizes. Which one do you take?', pics: [['hero', 'Champion']], opts: [...(l.length ? [['A special fruit', () => { const g = l.filter(k => FRUITS[k].rarity === 'godly'), k = g.length && Math.random() < .2 ? g[Math.floor(rnd(0, g.length))] : (o => o[Math.floor(rnd(0, o.length))])(l.filter(k => !g.includes(k)).length ? l.filter(k => !g.includes(k)) : l), had = save.fruits[k] || 0; save.fruits[k] = had + 1; save.fruit = k; store(); play('ult'); UI.dress(); UI.fruits({ k, level: had + 1, fresh: !had, back: 0 }); }]] : []), [`${cupCoins(c)} coins`, pay]] });
  } });
}
// ---- the night under the old tree on the giants' island: Prince Brann, the Halo Knights and the one they serve. After chapter 23, and again from the title screen
const nightOpen = () => save.cleared >= NIGHT_FROM && save.fruit;
function night() {
  if (!nightOpen()) return; if (!save.night) return nightGo();
  UI.card({ title: 'Night of the Knights', text: `Fight side by side with Prince Brann once more: three waves of the Halo Knights, their Grand Knight, and the one they serve. The winner gets ${Math.round(nightCoins(save.cleared) * .4)} coins${save.fruits.thunder ? '' : ' and the Black Dragon Fruit'}.`, pics: [['hero', 'You'], ['brann', 'Prince Brann'], ['halo_l', HALO.l.name], ['halo_r', HALO.r.name], ['halo_k', HALO.k.name], ['shade', '???']], opts: [['Fight', nightGo], ['Watch the scenes', () => UI.fade(() => movie('unchain', () => movie('dawn', () => { toTitle(); night(); })))], ['Back', () => UI.title(save)]] });
}
function nightGo() {
  const first = !save.night, B = knightNight(save.cleared, first); bout({ ...B, done(win, n) {
    if (!win) return UI.card({ title: 'The night is not over', text: `${n > 3 ? 'The shadow' : [,'Dame Virelle', 'Sir Cassimer', 'The Grand Knight'][n] || 'The knights'} pushed you back. Brann holds the door until you can stand again. "Take your time, Captain. I had a whole year of practice."`, pics: [['brann', 'Prince Brann']], opts: [['Try again', nightGo], ['Back to port', () => UI.title(save)]] });
    const gift = !save.fruits.thunder; if (gift) save.fruits.thunder = 1; save.night = 1; store(); const card = () => UI.card({ title: first ? 'The shadow is gone' : 'The knights ran again', text: (first ? `Prince Brann is free, and the king of the giants laughs again. You found ${Math.round(B.coins)} coins and a free fruit roll, and the Crown has a new reason to raise your bounty. The one on the empty chair is still out there.` : `Another golden ring for the collection. (+${Math.round(B.coins)} coins)`) + (gift ? ' Before you go, Brann opens his hand. "The old tree has grown a second fruit like mine. Its squirrel likes you, so take it." You got the Black Dragon Fruit!' : ''), pics: [['hero', 'You'], ['brann', 'Prince Brann']], opts: [...(gift ? [['Eat the black fruit', () => { save.fruit = 'thunder'; store(); play('ult'); UI.dress(); UI.fruits({ k: 'thunder', level: 1, fresh: true, back: 0 }); }]] : []), ['Sail on', startRun], ['Back to port', () => UI.title(save)]] });
    first ? movie('dawn', () => { toTitle(); card(); }) : card();
  } });
}
// ---- the endless battle: waves without an end, each harder than the last. The best wave and the best score are kept, also if you leave in the middle
const endlessOpen = () => save.cleared >= ENDLESS_FROM && save.fruit;
function endless() {
  if (!endlessOpen()) return; const E = save.endless;
  UI.card({ title: 'Endless battle', text: `The waves never stop, and every one is harder than the last. Every third wave brings a captain. How far can you get?${E ? ` Your record: wave ${E.wave}, ${E.score.toLocaleString('en')} points.` : ''}`, pics: [['hero', 'You'], ...save.team.slice(0, 3).map(id => [id, CREW[id].name])], opts: [['Start', endlessGo], ['Back', () => UI.title(save)]] });
}
function endlessGo() {
  const old = { wave: 0, score: 0, ...save.endless }, R = endlessRun(save.cleared), keep = (wave, score) => { const E = save.endless ||= { wave: 0, score: 0 }; E.wave = Math.max(E.wave, wave); E.score = Math.max(E.score, score); store(); };
  bout({ stage: R.stage, place: 'Endless battle', label: n => `Wave ${n + 1}`, rest: .22, rounds: [], make: R.make, next: n => n + 1 > old.wave && old.wave ? `Wave ${n + 1}: a new record!` : 'The next wave is harder', passed: keep, done(win, n, score) {
    keep(n, score); const best = n > old.wave || (n === old.wave && score > old.score); if (best) play('win');
    UI.card({ title: best ? 'New record!' : 'You fought well', text: `You cleared ${n} wave${n === 1 ? '' : 's'} and got ${score.toLocaleString('en')} points. ${best ? old.wave ? `Your old record was wave ${old.wave} with ${old.score.toLocaleString('en')} points.` : 'This is your first record.' : `Your record: wave ${save.endless.wave}, ${save.endless.score.toLocaleString('en')} points.`}`, pics: [['hero', 'You']], opts: [['Again', endlessGo], ['Back to port', () => UI.title(save)]] });
  } });
}
// ---- the story together with a friend (coop.js): what is told before and after the fight. Everybody sees what is new for them
function onIsle(i) { const s = STAGES[i], h = G.hero; G.mode = 'over'; clearField(); world.ship(shipNow()); world.fight(s); refresh(); rested(h); setArea(s.land && !s.train ? 0 : 1); h.x = cx(); camAt.set(cx(), 6, 12); camLook.set(cx(), 1, 1); return s; }
const lines = l => (l || []).map(([who, text]) => ({ who, text }));
function chapterStart(i, done) {
  if (save.cleared !== i) return done(); newHero();
  UI.fade(() => {
    const s = onIsle(i), C = CREW[s.mate], list = lines(s.lead); if (C) { addMate(s.mate, cx(), -.7); G.mates[0].yaw = 0; list.push(...C.meet.map(text => ({ who: s.mate, text })), { who: 'hero', text: '...', options: C.yes }); }
    const films = [...(s.id === 'blossom' && !save.seen.council ? [['council', 'council']] : []), ...(s.open && !save.seen[s.id] ? [[s.open, s.id]] : [])], next = () => { const f = films.shift(); if (!f) return talk(list, done); movie(f[0], () => { save.seen[f[1]] = 1; store(); next(); }); }; next();
  });
}
function chapterEnd(i, done) {
  const s = STAGES[i], first = save.cleared === i, coins = Math.round(s.reward * (first ? 1 : .4)), C = first && CREW[s.mate], how = s.flee ? 'Nobody could stop the light. The crew is scattered, but alive.' : s.lose ? 'The Duchess still stands, but Basil and his family are free.' : `${s.bossName} is beaten.`; save.coins += coins; save.wins++;
  if (first) { save.cleared++; save.tickets++; save.at = i; if (s.mate && save.team.length < TEAM) save.team.push(s.mate); } store(); refresh(); if (!first) return done(false, `${how} (+${coins} coins)`);
  const text = `${how} You got ${coins} coins and a free fruit roll.${C ? ` ${C.name} joined your crew!` : ''} ${newPowers(i).slice(0, 2).join('. ')}.`; newHero();
  UI.fade(() => {
    onIsle(i); G.hero.z = 2; if (C) { addMate(s.mate, cx(), -.7); G.mates[0].yaw = 0; } const list = lines(s.end); if (C) list.unshift({ who: s.mate, text: C.ask, options: C.options, right: C.right || 0, no: C.no }, { who: s.mate, text: C.join, joy: true });
    const films = [s.film].flat().filter(Boolean), last = () => films.length ? movie(films.shift(), last) : wanted(() => { toTitle(); done(true, text); }); if (!list.length) return last(); talk(list, () => { if (C) play('win'); last(); });
  });
}
// ---- the past of a mate: a film, then a fight in which you play them
export function past(id) {
  const P = PAST[id], C = CREW[id]; if (!P || !joined().includes(id) || !save.fruit) return; const c = save.cleared, B = P.boss;
  UI.fade(() => movie('past_' + id, () => bout({ stage: ground(P.isle, c, { squad: P.squad }), as: id, place: `${C.name}'s past`, label: n => `Wave ${n + 1} of 3`, rest: .5, rounds: [{ title: P.title.toUpperCase(), sub: `You are ${C.name}. "${P.go}"`, foes: ['grunt', 'grunt', 'gunner', 'grunt', 'grunt'] }, { title: 'MORE OF THEM!', sub: 'Do not give up', foes: ['grunt', 'gunner', 'grunt', 'brute', 'gunner', 'grunt'] }, { title: B[1].toUpperCase(), sub: 'The last one', foes: [{ model: B[0], name: B[1], sub: '', moves: B[2], color: B[3], hp: .42, dmg: .62, scale: 1.55 }, 'grunt', 'grunt'], boss: true }], done(win) {
    const first = win && !save.past[id], coins = 80 + c * 10; if (first) { save.past[id] = 1; save.coins += coins; save.xp[id] = Math.min(xpFor(MAX_RANK), (save.xp[id] || 0) + 120); store(); play('coin'); }
    UI.card({ title: win ? P.title : 'It was not like that', text: win ? P.end + (first ? ` (+${coins} coins, and ${C.name} grows stronger)` : '') : `${C.name}: "No, no. That day I stood up again. Let me tell it once more."`, pics: [[id, C.name]], opts: [...(win ? [] : [['Tell it again', () => past(id)]]), ['Back to the crew', () => UI.crew()]] });
  } })));
}
// ---- somebody comes on board: rival captains, bounty hunters, an Admiral
function meet(dt) {
  const M = G.meet; if (!M?.id || (G.mode === 'deck' && (G.room || aboard.siege.s || G.hero.hp <= 0))) return; if (M.go !== undefined) { if ((M.go -= dt) < 0) { G.meet = null; if (M.id === 'masks') save.sea.masks = 1; bout(seaBout(M.id, save.cleared, save.fame, save)); } return; }
  if (!voyage.quiet) return; if ((M.t -= dt * (G.mode === 'deck' ? .8 : 1.2)) > 0) return; M.go = 2.6; const navy = M.id.startsWith('admiral'); store(); play(navy ? 'boom' : 'wave'); play('roar'); G.shake = navy ? 1 : .4; if (navy) { music(null); UI.dark(2.6, '#3a0a14', .5); } UI.toast(WARN[M.id === 'masks' && !save.seen.council ? 'paper' : M.id], 3.2);
}
// ---- the clothes of the captain
export function wear(k) { save.outfit = k; store(); delete FACES.hero; const h = G.hero; if (h) { h.ch.dispose(); h.ch = body(null); h.horns = h.scarf = null; h.ch.root.position.set(h.x, 0, h.z); h.ch.root.rotation.y = h.yaw; } UI.dress(); }
// after every captain: a look into the distance, a hand on the hat
function hatScene(done) {
  G.mode = 'hat'; const h = G.hero; Object.assign(h, { drive: 0, y: 0, vx: 0, vz: 0, state: 'free', yaw: .25 }); h.ch.pose = 'hat'; h.ch.rate = 9; h.ch.run = 0; h.ch.body.rotation.set(0, 0, 0); h.ch.mat.emissive.setScalar(0); h.ch.root.visible = true; h.ch.root.scale.setScalar(1); if (h.horns) h.horns.visible = false; clearVis(); fx.clear();
  let over = false; const end = () => { if (!over) { over = true; h.ch.pose = null; done(); } }; music(null); play('win'); UI.dream(end); setTimeout(() => { if (!over) fx.burst(h.x, 2, h.z, '#ffd23c', 20, 7); }, 650); G.hatT = 2.4; G.hatEnd = end;
}
function winStage() {
  const s = stage, first = save.cleared === s.i, me = G.hero; G.won = true; me.drive = 0; me.big = 1; me.flash = 0; me.ch.mat.emissive.setScalar(0); me.ch.root.scale.setScalar(1); G.coins += s.reward * (first ? 1 : .4); if (first) { save.cleared++; save.tickets++; if (s.mate && save.team.length < TEAM) save.team.push(s.mate); }
  const got = Math.round(G.coins) + (G.banked || 0), record = G.score > save.bestScore; save.wins++; bank(); refresh(); G.mode = 'over'; music(null);
  const show = () => { G.mode = 'over'; UI.result(G, save, { got, record, win: true, first, stage: s, mate: first && s.mate && CREW[s.mate], next: first && STAGES[s.i + 1], news: first ? newPowers(s.i) : [], more: s.land ? () => s.i + 1 === NIGHT_FROM && !save.night ? nightGo() : setSail(s.i) : () => { UI.show('hud'); nextWave(); } }); };
  if (!first) { if (!s.lose) return show(); for (const f of G.foes) f.ch.dispose(); G.foes = []; G.boss = null; UI.boss(null); fx.clear(); me.state = 'free'; me.ch.pose = null; return movie('beaten', show); }
  UI.fade(() => {                                          // the islander you helped has to be convinced, then the chapter ends
    if (G.mode !== 'over') return; for (const f of G.foes) f.ch.dispose(); G.foes = []; G.boss = null; UI.boss(null); fx.clear(); Object.assign(G.hero, { x: cx(), z: 2, y: 0, vx: 0, vz: 0, yaw: Math.PI, state: 'free' }); G.hero.ch.pose = null; if (s.flee || s.alone) { for (const m of G.mates) m.ch.dispose(); G.mates = []; }
    G.mates.forEach((m, n) => { m.down = m.beast = 0; m.fly = null; m.ch.body.rotation.x = 0; m.ch.root.scale.setScalar(m.C.scale); m.ch.mat.emissive.setScalar(0); Object.assign(m, { x: cx() + [0, -1.8, 1.8, -3.2, 3.2][n], z: n || !s.mate ? 3.6 : -.7, yaw: n || !s.mate ? Math.PI : 0, state: 'move' }); m.ch.pose = null; });
    const C = CREW[s.mate], list = (s.end || []).map(([who, text]) => ({ who, text })); if (C) list.unshift({ who: s.mate, text: C.ask, options: C.options, right: C.right || 0, no: C.no }, { who: s.mate, text: C.join, joy: true });
    const films = [s.film].flat().filter(Boolean), last = () => films.length ? movie(films.shift(), last) : wanted(show); if (!list.length) return last(); talk(list, () => { if (C) play('win'); last(); });
  });
}
function movie(id, done) {                              // a scene of the story, see scenes.js
  const at = stage;
  G.mode = 'film'; places.hide(true);      /* first: it remembers what was visible */ for (const p of G.props) p.obj.visible = false; M2.hideCloud(); G.hero.ch.root.visible = false; for (const m of G.mates) m.ch.root.visible = false; clearVis(); fx.clear(); scenes.start(id, () => { G.mode = 'over'; G.hero.ch.root.visible = true; for (const m of G.mates) m.ch.root.visible = true; for (const p of G.props) p.obj.visible = true; places.hide(false); world.fight(at); camAt.set(cx(), 6, 12); camLook.set(cx(), 1, 1); UI.fade(done); });
}
function wanted(done) { const a = bounty(save.cleared - 1), b = bounty(save.cleared); if (b <= a) return done(); G.mode = 'over'; UI.wanted(a, done); }      // the Crown prints a new poster
function newPowers(i) { const F = myFruit(), d = driveOf(i + 1); return [...(i === 4 ? [`New power: ${F.move2} (R)`] : []), ...(d > driveOf(i) ? [F.drives ? `${DRIVES[d].name}, ${F.drives[d - 2]} (key ${d}): ${GEARS[d].move[0]} and ${GEARS[d].move2[0]}` : ['', `Awakening (F) with ${F.woke[0][0]} (E)`, `New in the Awakening: ${F.woke[1][0]} (R)`, `New in the Awakening: ${F.awake} (F again)`, 'Your Awakening is complete: the ultimate is much stronger'][d - 1]] : []), ...(i === 14 ? ['Crown Will (C)'] : []), ...(i === 15 ? ['Sense Will and Iron Will'] : []), ...(WILL_AT[STAGES[i].id] || []).map(({ k, l, how }) => `${WILLS[k].name} level ${l}, ${WILLS[k].levels[l - 1][0]}: ${how}`), ...(MATE_OPEN.includes(i + 1) ? [`The Will of ${Object.keys(MATE_WILL).filter(k => joined().includes(k)).map(k => CREW[k].name).join(', ')} has grown (button "Crew" at port)`] : []), ...(i === 2 ? ['New ship: the White Gull'] : []), ...(i === 9 ? ['New ship: the Golden Fox'] : []), ...(i === 18 ? ['New ship: Nine-Tail, with the Foxfire Cannon (C at the helm, or at the big cannon on deck)'] : []), ...(i + 1 === CUP_FROM ? ['The Golden Colosseum is open (button "Tournament" at port)'] : []), ...(STAGES[i].mate ? [`${CREW[STAGES[i].mate].name}'s past: a film and a fight (button "Crew" at port)`] : []), ...(Object.values(OUTFITS).some(o => o.at === i + 1) ? ['New clothes in the shop (button "Shop" at port)'] : []), 'You grew stronger: more damage and HP']; }
export function pause(p) { if (p && ['play', 'sail', 'deck'].includes(G.mode)) { G.prev = G.mode; G.mode = 'pause'; UI.pause(G); pauseSound(true); } else if (!p && G.mode === 'pause') { G.mode = G.prev; UI.show(G.prev === 'play' ? 'hud' : G.prev); input.clear(); pauseSound(false); } }

function step(raw) {
  G.time += raw; let dt = raw;
  if (G.mode === 'play') {
    if (finish.on) dt = raw * finish.rate(raw); else if (G.stop > 0) { G.stop -= raw; dt = raw * .04; } else if (G.slow > 0) { G.slow -= raw; dt = raw * .35; }
    updateHero(dt, raw); G.mates.forEach((m, i) => updateMate(m, dt, i)); for (const f of [...G.foes]) updateFoe(f, dt, raw); wardenDemon(dt);
    for (const f of G.foes) if (f.gone) f.ch.dispose(); G.foes = G.foes.filter(f => !f.gone);
    if (G.mode === 'play') {
      updateThings(dt); places.update(dt); M2.cloud(dt, G.mates.find(m => m.id === 'mira' && !(m.down > 0))); if (G.trial) updateTrial(dt); if (G.tutor) tutor.update(dt); G.comboT -= dt; if (G.comboT < 0) G.combo = 0; G.spawnT -= dt;
      const alive = G.foes.filter(f => f.alive).length;
      if (G.queue.length && G.spawnT < 0 && alive < Math.min(low ? 11 : 14, 6 + G.wave) && !(G.boss && alive > (low ? 5 : 7)) && !(G.cine && G.foes.length)) { spawn(G.queue.shift()); G.spawnT = rnd(.2, .6) + (G.boss ? ['right', 'left', 'brute'].includes(G.queue[0]) ? 1 : 3.4 : 0); }
      if (G.bout && !G.bout.wait && !G.queue.length && !G.foes.length && (G.hero.hp > 0 || coop.on) && G.spawnT < 0) boutClear();
      teach(raw); UI.stand(nearThing()?.label); if (G.walk !== null) { G.sign.position.y = 2.3 + Math.sin(G.time * 4) * .25; if (G.hero.x > (G.walk - 1) * OFF - SPAN * .62) { G.spawnT = 1; nextWave(); } }
      else if (G.mode === 'play' && !G.queue.length && !G.foes.length && !G.trial && !G.school && !G.bout && !G.fled && G.hero.hp > 0 && G.spawnT < 0) {
        const last = G.wave % stage.waves === 0;
        if (!G.clearT) { UI.banner(last ? stage.train ? 'WELL FOUGHT!' : 'CAPTAIN DEFEATED!' : 'WAVE CLEAR!', ''); play('win'); G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + G.hero.maxHp * (G.care.food ? .25 : .12)); }
        G.clearT += raw; if (G.clearT > 1.7) { if (last && !G.won) hatScene(winStage); else if (last) { hatScene(() => { UI.show('hud'); nextWave(); }); } else if (areaOf(G.wave + 1) !== G.area) { for (const m of G.mates) gainXp(m.id, 8); openWay(areaOf(G.wave + 1)); } else { for (const m of G.mates) gainXp(m.id, 8); nextWave(); } }
      }
      UI.hud(G, save);
    }
  } else if (G.mode === 'title') { const h = G.hero; h.ch.run = 0; h.ch.pose = null; h.ch.root.position.set(h.x, 0, h.z); h.ch.root.rotation.y = h.yaw; animate(h.ch, dt); for (const m of G.mates) { m.ch.root.position.set(m.x, 0, m.z); m.ch.root.rotation.y = m.yaw; animate(m.ch, dt); } places.update(dt); M2.cloud(dt, G.mates.find(m => m.id === 'mira')); }
  else if (G.mode === 'hat') { const h = G.hero; animate(h.ch, raw); h.ch.root.position.set(h.x, 0, h.z); h.ch.root.rotation.y = h.yaw; for (const m of G.mates) { m.ch.run = 0; m.ch.pose = 'win'; m.ch.root.position.y = Math.abs(Math.sin(G.time * 5 + m.x)) * .12; animate(m.ch, raw); } G.hatT -= raw; if (G.hatT < 0) G.hatEnd(); }
  else if (G.mode === 'talk') { for (const m of [G.hero, ...G.mates]) { const on = m === G.hero ? G.speaker === 'hero' : m.id === G.speaker; m.ch.run = 0; m.ch.root.visible = true; m.ch.root.position.set(m.x, on ? Math.abs(Math.sin(G.time * 6)) * .06 : 0, m.z); m.ch.root.rotation.y = m.yaw; animate(m.ch, dt); } }
  else if (G.mode === 'deck') { const S = aboard.siege; G.stop = G.slow = 0; if (S.on) S.gun(input); else { if (input.take('special') && S.s?.sink === undefined && !S.s?.away) deckOrHelm(); for (const a of ['special2', 'form', 'will', 'ult', 'impact', 'sz', 'sx']) input.buf[a] = -1e9; } updateHero(raw, raw); updateThings(raw); aboard.update(raw, cam, W, H); UI.hud(G, save); UI.stand(G.mode === 'deck' ? aboard.hint()?.label : null); if (G.mode === 'deck') meet(raw); }
  else if (G.mode === 'sail') { if (input.take('special')) deckOrHelm(); for (const m of G.crew) animate(m.ch, raw); voyage.update(raw); animate(G.hero.ch, raw); if (G.mode === 'sail') meet(raw); }
  else if (G.mode === 'film') scenes.update(raw); else if (G.mode === 'sun') WAKE.sun.update(raw);
  else dt = 0; dash.tick(raw); strike.tick(['play', 'deck'].includes(G.mode) ? dt : 0); impact.tick(G.mode === 'play' ? dt : 0); guide(raw, { G, UI, input, save, store, voyage, can, play, arts: !!names().z });
  coop.tick(raw); const sea = G.mode === 'sail' || (G.mode === 'pause' && G.prev === 'sail');
  if (sea) { G.shake = Math.max(0, G.shake - raw * 1.5); voyage.camera(cam, W, H, G.mode === 'sail' ? G.shake * .3 : 0); world.update(G.time, raw, voyage.x, voyage.z); } else { camera(raw); world.update(G.time, raw, G.mode === 'film' ? scenes.x : stage.land && G.hero ? camLook.x : 0); } const ft = G.mode === 'play' ? dt || raw : ['title', 'sail', 'deck', 'hat', 'talk', 'film', 'sun'].includes(G.mode) ? raw : 0; fx.update(ft, cam, W, H); fires.update(ft); beamTick(ft);
}
const V3 = new THREE.Vector3(), FACES = new Proxy({}, { get: (t, k) => t[k] || (t[k] = portrait(k)) });
function portrait(id) {                                    // draws a head when it is needed for the first time, for the talk box and the crew screen
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, .1, 20), l = new THREE.DirectionalLight('#fff0d0', 2.5), el = document.createElement('canvas'), px = Math.min(240, W, H) | 0, r = renderer.getPixelRatio(), g = el.getContext('2d'); el.width = el.height = px; l.position.set(-2, 4, 5); s.add(l, new THREE.HemisphereLight('#cfe9ff', '#c9a58c', 1.9)); renderer.setViewport(0, 0, px, px);
  const full = id.startsWith('full_'), boss = KINDS[id]?.boss; if (full) id = id.slice(5); if (id === 'log') { const o = makeStatic('strawhat', { shadow: false }); o.rotation.set(.35, .5, 0); s.add(o); s.background = new THREE.Color('#2f6f9e'); c.position.set(0, .45, 2.6); c.lookAt(0, .27, 0); } else if (id.startsWith('blade_')) { const o = id === 'blade_cutlass' ? makeBlade(suit(), 'weapon', -9, new THREE.MeshPhongMaterial({ color: '#c3cfdd', shininess: 60 }), NIGHTLINE) : makeStatic(id, { shadow: false }), g = new THREE.Group(), B = new THREE.Box3().setFromObject(o), m = B.getCenter(new THREE.Vector3()), l = B.getSize(new THREE.Vector3()).length(); o.position.sub(m); g.add(o); g.rotation.set(-.95, Math.PI / 2, 0, 'YXZ'); s.add(g); s.background = new THREE.Color('#3b5f86'); c.position.set(0, 0, l * 1.9 + .3); c.lookAt(0, 0, 0); } else { const ch = animState(makeChar(KINDS[id]?.model || (id === 'hero' && !full ? suit() : id))); ch.root.rotation.y = .3; s.add(ch.root); animate(ch, 1); if (id === 'hero' || full) { const o = makeStatic('strawhat', { shadow: false }); o.position.y = .27; ch.bones.head.add(o); } for (const b of ['weapon', 'foreL', 'foreR']) if (ch) ch.bones[b]?.scale.setScalar(.001); s.background = new THREE.Color(id === 'hero' ? '#3fa9e8' : boss ? '#4a2433' : (CREW[id] || GUESTS[id])?.color || '#6fa890'); c.position.set(0, 1.74, boss ? 3.5 : 3.05); c.lookAt(0, 1.66, 0); if (full) { c.position.set(0, 1.25, 5); c.lookAt(0, 1.02, 0); s.background = new THREE.Color('#3fa9e8'); } }
  renderer.render(s, c); g.drawImage(renderer.domElement, 0, renderer.domElement.height - px * r, px * r, px * r, 0, 0, px, px); renderer.setViewport(0, 0, W, H); renderer.render(scene, cam); return el.toDataURL();
}
function camera(dt) {
  if (G.mode === 'film') return scenes.camera(cam, W, H); if (G.mode === 'sun') return WAKE.sun.camera(cam, W < H); const h = G.hero, tall = W < H;
  if (G.mode === 'title') { const a = Math.sin(G.time * .12) * .12; if (tall) { camAt.set(1.2 + a * 4, 1.9, 9.2); camLook.set(h.x, 2.1, h.z); } else { camAt.set(1.6 + a * 6, 1.25, 7.0); camLook.set(-2.1, 2.05, h.z - 1); } cam.position.copy(camAt); cam.lookAt(camLook); return; }
  if (G.mode === 'hat') { const a = .75 + Math.sin(G.time * .5) * .06, d = tall ? 4.2 : 3.1, k = 1 - Math.exp(-dt * 6); V3.set(h.x + Math.sin(a) * d, 1.15, h.z + Math.cos(a) * d); camAt.lerp(V3, k); const o = tall ? 0 : .8; V3.set(h.x + Math.cos(a) * o, tall ? 1.35 : 1.62, h.z - Math.sin(a) * o); camLook.lerp(V3, k); cam.position.copy(camAt); cam.lookAt(camLook); return; }
  if (G.mode === 'talk' && G.close) { const a = Math.sin(G.time * .3) * .25, k = 1 - Math.exp(-dt * 4), d = tall ? 1.5 : 1; V3.set(cx() + (3.9 + a) * d, 2.5 * d, .65 + 4.1 * d); camAt.lerp(V3, k); V3.set(cx(), tall ? .5 : .55, .65); camLook.lerp(V3, k); cam.position.copy(camAt); cam.lookAt(camLook); return; }
  let near = null, nd = 9; for (const f of G.foes) if (f.alive) { const d = Math.hypot(f.x - h.x, f.z - h.z); if (d < nd) { nd = d; near = f; } }
  const U = h.state === 'ult' && h.U, want = G.room ? H < 460 ? .68 : .92 : h.giant > 0 && save.fruit === 'rubber' ? 1.5 : U ? h.t < .4 ? .7 : U.zoom : h.wyrm && h.drive && h.state !== 'impact' ? h.titan ? 1.2 : h.huge ? 1.55 : h.tox ? 1.62 : h.dark ? 1.5 : 1.42 : h.state === 'impact' && h.gal ? h.imp === 3 ? .74 : h.imp ? h.done ? 1.75 : 1.2 : .84 : G.boss?.form ? 1.36 : G.boss || (G.mode === 'deck' && aboard.siege.on) ? 1.2 : G.foes.length > 8 ? 1.14 : 1.04; G.zoom += (want - G.zoom) * (1 - Math.exp(-dt * 5)); const z = G.zoom * (tall ? 1.3 : 1), k = 1 - Math.exp(-dt * 7), tx = G.room ? clamp(h.x, -4.6, 4.4) : h.x + (near ? (near.x - h.x) * .18 : 0), tz = G.room ? clamp(h.z, -1.2, 1.2) : h.z + (near ? (near.z - h.z) * .12 : 0);
  camLook.x += (tx - camLook.x) * k; camLook.z += (tz - (G.mode === 'deck' && aboard.siege.s ? 2.6 : .6) - camLook.z) * k; camLook.y = 1.1; camAt.set(camLook.x, 5.7 * z, camLook.z + 9.3 * z);
  G.shake = Math.max(0, G.shake - dt * 2.4); const s = G.shake ** 1.5 * .45; cam.position.set(camAt.x + rnd(-s, s), camAt.y + rnd(-s, s), camAt.z);
  const film = G.mode === 'play' && G.cine; if (film && (G.cine.t -= dt) < 0) G.cine = null; G.ck += ((film ? 1 : 0) - G.ck) * (1 - Math.exp(-dt * (film ? 9 : 6))); if (film) G.cf = G.cine?.f || G.cf; UI.cine(!!film || !!finish.on);
  if (G.ck > .01 && G.cf) { const f = G.cf, s = f.K.scale; V3.set(f.x + 1.6 * s, 1.5 * s + .4, f.z + 4.1 * s * (tall ? 1.35 : 1)); cam.position.lerp(V3, G.ck); V3.set(f.x, 1.15 * s + f.y * .8, f.z).lerp(camLook, 1 - G.ck); cam.lookAt(V3); } else cam.lookAt(camLook); if (G.mode === 'deck' && world.wet > .02) cam.rotateZ(Math.sin(G.time * 1.3) * .045 * world.wet); if (G.roll && G.mode === 'play') cam.rotateZ(G.roll); if (G.mode === 'play') finish.camera(cam, tall);
}

let lastT = 0, slowFrames = 0, frames = 0, odd = false;
function loop(now) {
  requestAnimationFrame(loop); const raw = Math.min(.05, (now - lastT) / 1000 || .016); lastT = now; input.poll(); step(raw); if (low && (odd = !odd)) world.sun.shadow.needsUpdate = true; renderer.render(scene, cam);
  if ((G.mode === 'play' || G.mode === 'sail' || G.mode === 'deck') && !document.hidden) { frames++; if (raw > .021) slowFrames++; if (frames === 60) { if (slowFrames > 30 && ratio > .66) { ratio = Math.max(.65, ratio * .85); resize(); renderer.render(scene, cam); } frames = slowFrames = 0; } }   // slow device: lower the resolution
}

(async () => {
  letters(); UI.init({ night, nightOpen, startTutor, skipLesson: () => tutor.next(), newGame, oldVoyage, cup, cupOpen, coop: () => coop, endless, endlessOpen, past, PAST, OUTFITS, STONES, ROAD, wear, arm, BLADES, GRADES, CLASSES, BLACK_AT, forged, tells, ARTS, familyOf, TYPES, typeOf, chasers, LEVELS, whereAmI, rankOf, xpFor, MATE_MOVES, RANK_ULT, RANK_SKILL, MAX_RANK, CLOUD_AT, act, startRun, retry, visit, roll, useStand, resultRoll, openMap, MATE_WILL, MATE_OPEN, TEAM, willNext, BOSS_WILL, STANDS, forget: () => { forget(save); store(); }, replay: id => { UI.fade(() => movie(id, () => { toTitle(); UI.story(); })); }, fruit: () => save.fruit && myFruit(), poster, me, FRUITS, RARITY, STYLES, DRIVES, GEARS, names, SAGAS, WILLS, ROLL_COST, MAX_FRUIT, STAGES, CREW, FACES, joined, LAST, toTitle: () => { coop.leave(); toTitle(); }, pause, deckOrHelm, save, store, SHOP, shopCost, powers, waits, G, play, dress: () => { const h = G.hero; if (h) { if (!G.as) { const b = baseHp(), k = b / (h.base || b); h.base = b; if (k !== 1) { h.maxHp = Math.round(h.maxHp * k); if (h.hp > 0) h.hp = Math.min(h.maxHp, Math.max(1, Math.round(h.hp * k))); } } h.ch.armed = armed(); if (!G.as) h.ch.bones.weapon.scale.setScalar(h.ch.armed ? 1 : .001); } }, unlock: () => initSound(save.muted), mute: () => { save.muted = !save.muted; setMuted(save.muted); store(); return save.muted; } });
  try {
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('view'), antialias: !low, powerPreference: 'high-performance' });
    ratio = low ? Math.min(devicePixelRatio || 1, .8) : Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(48, 1, .1, 800);
    await loadModels(p => UI.loading(p), mobile || low, low); world = buildWorld(scene, mobile || low, low); if (low) world.sun.shadow.autoUpdate = false; fx = new Fx(scene, mobile || low); addEffects(fx, scene, mobile || low); drake = makeDrake({ G, scene, fx, play, low, fires: n => fires.get(n), tell: (...a) => coop?.tell('look', ...a) }); fires = makeFires({ G, scene, low, fx, tell: (...a) => coop?.tell('look', 'el', ...a) }); fire = fires.get('blue'); bird = makeBird({ G, scene, fx, fire, play, low }); robot = makeRobot({ G, scene, fx, play, low, onFull: h => (G.cine && (G.cine.t = Math.min(G.cine.t, .5))) + area(h.x, h.z, 5.2, 26 * moveDmg(), 13, f => { if (!f.K.heavy) f.pop = .6; }) }); gloom = makeGloom({ G, scene, fx, play, low, fires: n => fires.get(n) }); gloom2 = makeGloom({ G, scene, fx, play, low, fires: n => fires.get(n) }); tox = makeVenom({ G, scene, fx, play, low, show, fires: n => fires.get(n) }); tox2 = makeVenom({ G, scene, fx, play, low, show, fires: n => fires.get(n), set: 1 }); { const burst = h => area(h.x, h.z, 5, 24 * moveDmg(), 13, f => { if (!f.K.heavy) f.pop = .6; if (el('venom')) P.TOX.poison(f, 8 * moveDmg()); }); gloom.burst = burst; tox.burst = burst; giants = makeGiants({ G, scene, fx, play, low, show, fires: n => fires.get(n) }); giants.fox.burst = burst; strings = makeStrings({ G, scene, fx, play, low, show, later, zone, inside, smite, everyone, hurtHero, hurtMate, animState, animate, fires, UI }); change = makeChange({ G, scene, fx, play, low, fires: n => fires.get(n), bird, drake, burst }); } dash = makeDash({ G, fx, play, input, scene, cam, breakProp, color: meleeColor, low }); strike = makeStrike({ G, fx, play, scene, me, low, color: meleeColor, onDeck: keepOnDeck, ghost: h => h.wyrm || dash.ghost(h) }); arts = makeArts({ G, fx, play, low, later, strike, input, hitFoe, line, ray, freeze, nearest, breakProp, bounce, aim, keepOnDeck, scene, ghost: h => dash.ghost(h), crescent: c => fxCrescent(c), fires: n => fires.get(n), fire: () => elOf(meleeColor()), color: meleeColor, black: () => !G.as && isBlack(save, save.blade), cursed: () => !G.as && BLADES[save.blade].cls === 'cursed', blade: () => G.as ? null : save.blade, armed: () => armed() && (G.as || G.hero.ch.armed), iron: () => can.iron, quick: () => quick() * (G.hero.drive === 5 ? .7 : 1), dmg: () => moveDmg(), off: (x, z) => { const p = inside(x, z); return Math.hypot(p[0] - x, p[1] - z) > .5; } });
  impact = makeImpact({ el: n => fires.get(n), G, fx, play, scene, low, strike, hitFoe, crack, breakProp, later, input, UI, dmg: moveDmg, aim, inside, tell: (...a) => coop?.tell('look', ...a), sword: on => { const h = G.hero; if (!G.as) h.ch.bones.weapon.scale.setScalar(on && h.ch.armed ? 1 : .001); } }); clash = makeClash({ el: n => fires.get(n), G, fx, play, scene, low, strike, animate, hitFoe, hurtHero, crack, freeze, bossBar, UI, dmg: heroDmg, can: () => can, depth: () => Math.max(0, stage.i), save, onDeck: keepOnDeck, called: () => stage.bossName }); coop = makeCoop({ clash: () => clash, can: () => can, willCd, G, fx, UI, scene, save, store, play0, music, spawn, hitFoe, freeze, burn, crack, hurtHero, heal, bossBar, bout, endBout, suit, body: id => { const ch = animState(makeChar(id)); scene.add(ch.root); putHat(ch); ch.coat = ironCoat(ch, 'hero'); return ch; }, guest: GUESTS.hero, geos: { orb: orbGeo, ray: rayGeo, cr: crGeo, dome: domeGeo, ball: BALL }, run: endlessRun, journey: i => journeyRun(i, LEVELS[save.hard ?? 1].n), rush: c => rushRun(c, KINDS), arena: colosseum, STAGES, known: i => i < save.cleared, suits: Object.values(OUTFITS).map(o => o.model), color: k => FRUITS[k]?.color || '#ffd23c', base: () => moveDmg() / Math.min(1.35, D().dmg), rested, transform, unpause: () => pause(false), chapterStart, chapterEnd, title: () => G.mode === 'title' ? UI.title(save) : toTitle(), pressed: weight, fallen: puppetDown, how: o => strike.how(o), over: () => strike.over, steel(ch, n) { n = Math.max(0, +n || 0) | 0; if (ch.steelNo === n) return; ch.steelNo = n; steel(ch, RACK[n % 100] || 'cutlass', n > 99); }, steelNo, drake: () => drake.root || bird.root || robot.root || gloom.root || tox.root || giants.root, special: n => giants.special(n) || strings.special(n), look: (k, ...a) => k === 'el' ? fires.ghost(...a) : k === 'fire' ? drake.ghost(...a) : impact.ghost(k, ...a) }); finish = makeFinish({ G, fx, play, UI, bounds: x => [lo() + .5, hi() - .5, stage.half(x)] }); tutor = makeTutor({ G, UI, fx, play, scene, spawn, later, zone, inside, drop, input, rnd, names, done: tutorDone, barrel(x, z) { const obj = makeStatic('barrel'); obj.position.set(x, 0, z); scene.add(obj); G.props.push({ obj, x, z, r: .5, type: 'barrel', lesson: true }); } }); voyage = new Voyage(scene, world, fx, input, UI, play, { dock, shake: v => G.shake = Math.max(G.shake, v), cargo: n => { G.coins += n; UI.hud(G, save); }, fruit: () => ({ id: save.fruit, ...myFruit() }), looted: c => !!save.loot[c], loot: c => { const n = 40 + c * 8, free = Math.random() < .4; save.loot[c] = 1; G.coins += n; if (free) save.tickets++; store(); play('coin'); play('win'); UI.hud(G, save); UI.toast(free ? `Treasure! +${n} coins, and a free fruit roll!` : `Treasure! +${n} coins`, 4); }, lose: () => { G.coins = Math.round(G.coins * .65); UI.hud(G, save); } }); aboard = new Aboard({ tune: () => aboard.tune, input, STAGES, FACES, cabin, color: s => KINDS[s.boss]?.color || '#e8364a', shipNow, later, G, scene, world, fx, UI, play, music, save, heal, voyage, hitFoe, zone, inside, show, crescent: fxCrescent, half: x => stage.half(x) }); scenes = makeScenes({ scene, world, fx, UI, play, note, music, joined, actor: id => { const k = id.split('#')[0], ch = animState(makeChar(KINDS[k]?.model || (k === 'hero' ? suit() : k))); ch.root.scale.setScalar(id === 'hero' ? 1 : (CREW[k] || GUESTS[k] || KINDS[k])?.scale || (k.startsWith('folk_c') ? .72 : /_[rlc]$/.test(k) ? 1.4 : 1)); if (id === 'hero') { putHat(ch); ch.bones.weapon.scale.setScalar(.001); } return ch; } }); addEventListener('resize', resize); resize(); toTitle();
    document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(true); coop.tick(0); } pauseSound(document.hidden || G.mode === 'pause'); });
    const wake = () => { if (G.mode !== 'pause') initSound(save.muted); }; for (const e of ['pointerup', 'keydown']) addEventListener(e, wake); wake();      // the opening song: browsers let it start with the first tap or key
    window.__psa = { night, nightGo, startTutor, addMate, get impact() { return impact; }, get strike() { return strike; }, get tutor() { return tutor; }, get clash() { return clash; }, get finish() { return finish; }, get coop() { return coop; }, get drake() { return drake; }, get bird() { return bird; }, get gloom() { return gloom; }, get gloom2() { return gloom2; }, get change() { return change; }, get tox() { return tox; }, get tox2() { return tox2; }, get giants() { return giants; }, get strings() { return strings; }, get arts() { return arts; }, get P() { return P; }, arm, steelNow, kindNow, get fire() { return fire; }, endless, endlessGo, ko, get dash() { return dash; }, bout, endBout, cup, cupGo, past, wear, seaBout, world, places, M2, HANDS, FORMS, transform, gainXp, setArea, nextWave, G, step, save, input, render: () => renderer.render(scene, cam), info: () => renderer.info.render, spawn, scene, cam, voyage, STAGES, KINDS, FACES, enterStage, newHero, powers, useStand, openMap, startDrive, fallen, crownWill, hurt: hurtHero, get fires() { return fires; }, playAs, movie, get scenes() { return scenes; }, hatScene, winStage, hitFoe, setSail, toTitle, deckOrHelm, get aboard() { return aboard; }, get stage() { return stage; } };       // for testing
    { const q = new URLSearchParams(location.search), c = (q.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); if (c.length === 5) { q.delete('room'); try { const r = q.toString(); history.replaceState(null, '', location.pathname + (r ? '?' + r : '')); } catch {} UI.invite = c; UI.room({}); } }      // came by an invitation link
    requestAnimationFrame(loop);
  } catch (e) { console.error(e); UI.fail(e); }
})();
