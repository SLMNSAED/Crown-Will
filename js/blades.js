// The swords: grades, classes and what every blade does. Only fruits with the style "sword" use them; the others keep their fists or claws.
// at = after which chapter the smith sells it. dmg, rate and reach multiply the blows. The models are in tools/blender/steel.py (blade_<id>).
export const GRADES = {
  plain: { name: 'Plain Blade', color: '#8fa3b8', text: 'A good tool, and nothing more.' },
  named: { name: 'Named Blade', color: '#4fb37a', text: 'Not on any list, but somebody gave it a name.' },
  fine: { name: 'Fine Blade', color: '#2aa8f0', text: 'One of the 50 Fine Blades.' },
  master: { name: 'Master Blade', color: '#a04dff', text: 'One of the 21 Master Blades.' },
  crown: { name: 'Crown Blade', color: '#ffb400', text: 'One of the 12 Crown Blades, the best ever made.' },
};
export const CLASSES = {
  black: { name: 'Black Blade', color: '#2b2438', text: 'So full of Iron Will that it stays black for ever. It breaks armour faster.' },
  cursed: { name: 'Cursed Blade', color: '#c0283c', text: 'It hits harder, but every last blow drinks a little of your life, until you have Crown Will.' },
};
export const BLADES = {
  cutlass: { name: "Captain's Cutlass", grade: 'plain', kind: 'Cutlass', at: 0, cost: 0, text: 'The blade you left home with.' },
  drizzle: { name: 'Drizzle', grade: 'named', kind: 'Katana', at: 2, cost: 150, dmg: 1.04, rate: 1.04, text: 'As light and quick as spring rain.' },
  grudge: { name: 'Old Grudge', grade: 'named', cls: 'cursed', kind: 'Katana', at: 4, cost: 280, dmg: 1.12, text: 'Three owners, three bad ends. It still wants more.' },
  snow: { name: 'Snowrunner', grade: 'fine', kind: 'Katana', at: 6, cost: 420, dmg: 1.03, rate: 1.10, text: 'So thin that snow does not notice it.' },
  saw: { name: 'Wave Saw', grade: 'fine', kind: 'Saw blade', at: 7, cost: 480, dmg: 1.12, rate: .95, armour: 1.5, text: 'Shark teeth on both sides. Eats armour.' },
  needle: { name: 'Morning Needle', grade: 'fine', kind: 'Rapier', at: 8, cost: 540, dmg: 1.03, rate: 1.05, reach: 1.08, crit: .05, text: 'Finds the small gap: more double damage hits.' },
  promise: { name: 'White Promise', grade: 'master', kind: 'Katana', at: 11, cost: 900, dmg: 1.12, rate: 1.05, text: 'A gift between two friends. It never bends.' },
  drinker: { name: 'Will Drinker', grade: 'master', kind: 'Katana', at: 13, cost: 1050, dmg: 1.12, wave: 1, text: 'It drinks your Will, and the last blow lets it fly.' },
  night: { name: 'Old Night', grade: 'master', cls: 'black', kind: 'Katana', at: 15, cost: 1250, dmg: 1.14, armour: 1.5, text: 'Its master won so often that the steel turned black.' },
  moon: { name: 'Moon Cleaver', grade: 'crown', kind: 'Glaive', at: 17, cost: 1900, dmg: 1.18, rate: .95, reach: 1.16, text: 'A long pole with half a moon on its end.' },
  judge: { name: 'Blind Judge', grade: 'crown', kind: 'Cane sword', at: 18, cost: 2000, dmg: 1.10, rate: 1.12, crit: .05, text: 'Looks like a walking stick, until it is too late.' },
  elder: { name: 'First Curse', grade: 'crown', cls: 'cursed', kind: 'Great katana', at: 19, cost: 2300, dmg: 1.25, reach: 1.12, rate: .97, text: 'The oldest of the cursed blades, and the proudest.' },
  cross: { name: 'Cross of Midnight', grade: 'crown', cls: 'black', kind: 'Greatsword', at: 21, cost: 2800, dmg: 1.24, reach: 1.12, rate: .94, armour: 1.6, text: 'As tall as a man, black as the hour it is named after.' },
  dawn: { name: 'Dawn Ace', grade: 'crown', kind: 'Royal sabre', at: 22, cost: 3000, dmg: 1.20, rate: 1.06, text: 'The sword of a king who laughed. Warm in the hand.' },
};
// the attacks on Z and X: every family of blades has its own two (js/arts.js). cd = seconds until it is ready again
export const ARTS = {
  cutlass: { Z: { name: 'Boarding Rush', cd: 6, text: 'three cuts in a wild run' }, X: { name: 'Crossed Tides', cd: 9, text: 'two crossed waves fly out of your blade' } },
  katana: { Z: { name: 'Silent Draw', cd: 7, text: 'one step through everybody, and the cut opens a moment later' }, X: { name: 'Nine Winds', cd: 10, text: 'a whirl that pulls enemies in and throws them up' } },
  needle: { Z: { name: 'Rain of Needles', cd: 6, text: 'nine quick thrusts and a strong last one' }, X: { name: 'Sky Needle', cd: 10, text: 'one long thrust through everything' } },
  heavy: { Z: { name: 'Falling Moon', cd: 8, text: 'a leap that splits the ground' }, X: { name: 'Great Wheel', cd: 10, text: 'three big turns and a heavy blow' } },
};
const FAMILY = { 'Cutlass': 'cutlass', 'Royal sabre': 'cutlass', 'Katana': 'katana', 'Great katana': 'katana', 'Rapier': 'needle', 'Cane sword': 'needle', 'Glaive': 'heavy', 'Greatsword': 'heavy', 'Saw blade': 'heavy' };
export const familyOf = k => FAMILY[BLADES[k]?.kind] || 'katana';
export const BLACK_AT = 150, FORGED = 1.05;                // so many enemies beaten with Iron Will on the blade, and it stays black for ever: 5% more damage
const START = { cutlass: 1 };
// save.blades = which ones are yours, save.blade = the one in your hand, save.steel = enemies beaten with each one
export function fixBlades(save) { save.blades = { ...START, ...(save.blades || {}) }; save.steel ||= {}; if (!BLADES[save.blade] || !save.blades[save.blade]) save.blade = 'cutlass'; }
export const forged = (save, k) => BLADES[k].cls !== 'black' && (save.steel[k] || 0) >= BLACK_AT;
export const isBlack = (save, k) => BLADES[k].cls === 'black' || forged(save, k);
const NONE = { dmg: 1, rate: 1, reach: 1, crit: 0, armour: 1 };
export const statsOf = (save, k) => { const b = BLADES[k], f = forged(save, k); return { ...NONE, ...b, dmg: (b.dmg || 1) * (f ? FORGED : 1), armour: Math.max(b.armour || 1, f ? 1.5 : 1) }; };
export const PLAIN_STEEL = { ...NONE };
export function tells(save, k) {                            // short words for the smith's list
  const s = statsOf(save, k), p = v => `${v > 1 ? '+' : ''}${Math.round((v - 1) * 100)}%`, l = []; if (s.dmg !== 1) l.push(`${p(s.dmg)} damage`); if (s.rate !== 1) l.push(`${p(s.rate)} speed`); if (s.reach !== 1) l.push(`${p(s.reach)} reach`); if (s.crit) l.push(`+${Math.round(s.crit * 100)}% double hits`); if (s.armour > 1) l.push('breaks armour'); if (s.wave) l.push('wave of Will'); return l.join(', ') || 'No bonus';
}
