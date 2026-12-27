// The Wanted posters. The bounty follows from the chapters you have finished, so older saves have the right one at once.
// Million crowns after 0, 1, 2 ... 24 finished chapters. No new poster where the number stays the same.
const HERO = [0, 2, 4, 7, 12, 18, 32, 41, 77, 95, 120, 280, 310, 340, 390, 610, 610, 740, 860, 1150, 1700, 2300, 2650, 3200, 6000];
// name on the poster, share of the hero's bounty, and what the Crown writes about them
const CREW_POSTER = { mira: ['Mira the Storm Chart', .11], renzo: ['Twin Fang Renzo', .56], pip: ['Pip of the Berries', .19], basil: ['Hot Heel Basil', .52], tuft: ['Tuft the Red Doctor', .08], vesna: ['Vesna, Reader of Stones', .31], gantry: ['Gantry the Hammer', .22], calavo: ['Midnight Calavo', .17], boro: ['Old Tide Boro', .4] };
const WORDS = [[0, ''], [1, 'Stole a boat. Beat up our guest.'], [4, 'Wears a hat. Do not laugh at it.'], [8, 'Ends wars without asking us first.'], [11, 'Came in through the front door.'], [15, 'Broke into the prison under the sea.'], [16, 'Thought to be dead. Pay only for proof.'], [17, 'NOT dead. Very much not dead.'], [20, 'Has the will of a king.'], [22, 'Do not fight this pirate alone.'], [24, 'Owns the sea now. Good luck.']];
const HUNTERS = ['Marn the Net', 'Lady Snare', 'Dogo Two-Hooks', 'The Grey Heron', 'Bella Bullseye', 'Captain Ransom', 'Old Tally', 'The Sleepless Mr. Coil'];

export const HUNT_FROM = 5;                               // chapters that must be finished before bounty hunters come
let fame = 0; export const setFame = v => { fame = v || 0; };      // million crowns more, for beaten hunters and Admirals
export const bounty = cleared => (HERO[Math.max(0, Math.min(cleared, HERO.length - 1))] + fame) * 1e6;
export const crewBounty = (id, cleared) => Math.max(1e6, Math.round(bounty(cleared) * CREW_POSTER[id][1] / 1e6) * 1e6);
export const poster = (id, cleared) => id === 'hero' ? { name: 'The Woven Hat', sum: bounty(cleared), text: WORDS.filter(w => w[0] <= cleared).at(-1)[1] } : { name: CREW_POSTER[id][0], sum: crewBounty(id, cleared) };
export const hunterOf = cleared => HUNTERS[cleared % HUNTERS.length];
export const crowns = n => n.toLocaleString('en');
