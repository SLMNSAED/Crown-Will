// The tutorial: one small task at a time, shown while you play. A task disappears when you have done it; save.tut remembers it.
// [id, screen, when does it come, text for keyboard, text for touch, when is it done]
const STEPS = [
  ['steer', 'sail', k => !k.voyage.auto, 'Turn the ship with <kbd>A</kbd> <kbd>D</kbd> until the gold island name is in front of you', 'Drag left or right on the left side of the screen until the gold island name is in front of you', k => ahead(k) && k.T > 2.5],
  ['boost', 'sail', k => !k.voyage.auto, 'Press <kbd>Space</kbd> to sail faster', 'Tap <b>Boost</b> to sail faster', k => k.voyage.boost > 0],
  ['land', 'sail', k => !k.voyage.auto, 'Sail straight to the island with the gold name. The ship drops anchor by itself', 'Sail straight to the island with the gold name. The ship drops anchor by itself', k => k.voyage.done, 9],
  ['raid', 'sail', k => k.voyage.auto && k.voyage.raid.mark, 'Boro steers. Press <kbd>J</kbd> to hit the ship with the red arrow, and hit cannon balls to send them back. <kbd>R</kbd> jumps on board, <kbd>Q</kbd> is one attack of all together', 'Boro steers. Tap <b>Fight</b> to hit the ship with the red arrow, and hit cannon balls to send them back. <b>Board</b> jumps over, <b>Together</b> is one attack of all', () => false, 13],
  ['mates', 'sail', k => !k.voyage.auto && k.voyage.raid.men.length && k.voyage.raid.mark, 'Stay close to the enemy ship: Renzo, Basil and Pip attack it by themselves when they are on board. <kbd>J</kbd> fires the cannons', 'Stay close to the enemy ship: Renzo, Basil and Pip attack it by themselves when they are on board. <b>Fire</b> uses the cannons', () => false, 9],
  ['move', 'play', () => true, 'Move with <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>', 'Drag on the left side of the screen to move', k => (k.sum += Math.hypot(k.input.x, k.input.y) * k.dt) > .8],
  ['hit', 'play', k => k.G.foes.length, 'Go to the enemy and press <kbd>J</kbd> or left click to land a five-blow combo', 'Go to the enemy and tap <b>the big red button</b> to land a five-blow combo', k => k.G.combo > 4],
  ['dash', 'play', k => k.G.foes.length, 'Red marks are danger! Press <kbd>Space</kbd> to dash away', 'Red marks are danger! Tap <b>Dash</b> to get away', k => k.G.hero.state === 'dash'],
  ['power', 'play', k => k.G.foes.length, 'Press <kbd>E</kbd> to use the power of your fruit', 'Tap the round button with the name of your fruit power', k => k.G.hero.special > 0],
  ['ult', 'play', k => k.G.hero.ult >= 100 && k.G.foes.length, 'The gold bar is full. Press <kbd>Q</kbd> for your ultimate!', 'The gold bar is full. Tap <b>Ultimate</b>!', k => k.G.hero.state === 'ult'],
  ['stand', 'play', k => k.G.stand && k.G.wave < 4, 'A fruit stand! Walk to the red machine and press <kbd>G</kbd>. Here you can roll a fruit without going back to port', 'A fruit stand! Walk to the red machine and tap <b>Roll a fruit</b>. No need to go back to port', () => false, 11],
  ['tasks', 'play', k => k.G.walk != null, 'The way is open: walk right to the next place. First look around: three small tasks on every island give a free fruit roll. <kbd>G</kbd> talks, digs and opens', 'The way is open: walk right to the next place. First look around: three small tasks on every island give a free fruit roll', () => false, 10],
  ['wyrm', 'play', k => k.can.drive && k.save.fruit === 'dragon' && !k.G.hero.drive && k.G.hero.driveCd <= 0 && k.G.foes.length > 1, 'Press <kbd>F</kbd> and turn into a dragon. Hold <kbd>J</kbd> to breathe fire, <kbd>E</kbd> is a long beam', 'Tap <b>Dragon Form</b> and turn into a dragon. Hold the fight button to breathe fire, your fruit power is a long beam', k => k.G.hero.drive > 0],
  ['awake', 'play', k => k.can.drive && k.save.fruit !== 'rubber' && k.save.fruit !== 'dragon' && !k.G.hero.drive && k.G.hero.driveCd <= 0 && k.G.foes.length > 2, 'Press <kbd>F</kbd> for the Awakening of your fruit. The land obeys you, and <kbd>E</kbd> becomes a new power', 'Tap <b>Awakening</b>. The land obeys you, and your fruit power becomes a new one', k => k.G.hero.drive > 0],
  ['form', 'play', k => k.can.drive && k.save.fruit === 'rubber' && !k.G.hero.drive && k.G.hero.driveCd <= 0 && k.G.foes.length > 2, 'Press <kbd>F</kbd> for Drive 2. Each <kbd>F</kbd> after that goes one step higher. <kbd>E</kbd> <kbd>R</kbd> <kbd>Q</kbd> are different in every Drive', 'Tap <b>Drive</b> for Drive 2. Tap it again to go one step higher. Your powers are different in every Drive', k => k.G.hero.drive > 0],
  ['gears', 'play', k => k.can.drive > 2 && k.save.fruit === 'rubber' && k.G.foes.length > 2, 'You can choose a Drive yourself: <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> <kbd>5</kbd>. Drive 2 is fast, 3 is heavy, 4 is tough, 5 is the Awakening', 'You can choose a Drive yourself: tap the small numbers. Drive 2 is fast, 3 is heavy, 4 is tough, 5 is the Awakening', () => false, 10],
  ['flow', 'play', k => k.can.iron > 3 && !k.G.as && k.G.foes.length && !(k.G.hero.impact > 0), 'Tap <kbd>X</kbd> for the Flow Fist: it hits everybody in front of you, even through armour', 'Tap <b>Flow Fist</b>: it hits everybody in front of you, even through armour', k => k.G.hero.impact > 0],
  ['galaxy', 'play', k => k.can.iron > 4 && !k.G.as && k.G.foes.length > 2 && !(k.G.hero.impact > 0), 'Hold <kbd>X</kbd> until you see NOW!, then let go: the Galaxy Breaker', 'Hold <b>Galaxy</b> until you see NOW!, then let go: the Galaxy Breaker', k => k.G.hero.impact > 10],
  ['armour', 'play', k => k.G.boss?.coat > 0 && k.G.boss.state !== 'jump', 'This captain is black: Iron Will. Keep hitting until the armour breaks!', 'This captain is black: Iron Will. Keep hitting until the armour breaks!', k => !(k.G.boss?.coat > 0)],
  ['clash', 'play', k => k.G.boss?.w.crown, 'This captain has Crown Will. When the huge red circle comes, leave it, or press <kbd>C</kbd> at that moment to clash', 'This captain has Crown Will. When the huge red circle comes, leave it, or tap <b>Will</b> at that moment to clash', k => k.G.clashed || k.G.pressed, 14],
  ['siege', 'deck', k => k.G.foes.length, 'Go to the rail: <kbd>E</kbd> <kbd>R</kbd> <kbd>F</kbd> <kbd>Q</kbd> all work on the enemy ship. Next to a cannon, <kbd>J</kbd> fires it. Stay out of the red circles', 'Go to the rail: all your powers work on the enemy ship. Next to a cannon, <b>Hit</b> fires it. Stay out of the red circles', () => false, 12],
  ['crew', 'deck', k => !k.G.foes.length, 'Your crew helps you! Stand still next to a friend and wait for the bonus', 'Your crew helps you! Stand still next to a friend and wait for the bonus', k => Object.keys(k.G.care).length > 0],
  ['helm', 'deck', k => !k.G.foes.length, 'Ready? Press <kbd>E</kbd> to take the helm and sail to the next island. <kbd>M</kbd> opens the world map', 'Ready? Tap <b>Take the helm</b> and sail to the next island', () => false, 10],
];
function ahead({ voyage: v }) { const a = Math.atan2(v.to.at[0] - v.x, v.to.at[1] - v.z) - v.yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .35; }
let cur = null, time = 0, wait = 0, sum = 0, shown = null;
export const forget = save => { save.tut = {}; cur = null; };
export function guide(dt, k) {
  const { G, UI, save, store, play } = k, off = save.tut.off || G.school || G.trial || G.cine; let show = null;
  if (wait > 0 && (wait -= dt) > 0) return;
  if (!off && ['play', 'sail', 'deck'].includes(G.mode)) {
    k.sum = sum; k.dt = dt; k.T = time;
    if (cur && (cur[1] !== G.mode || !cur[2](k))) { if (cur[1] !== G.mode && cur[0] === 'helm') { save.tut.helm = 1; store(); } cur = null; }
    if (!cur) { cur = STEPS.find(s => !save.tut[s[0]] && s[1] === G.mode && s[2](k)) || null; time = sum = k.sum = k.T = 0; }
    if (cur) { time += dt; const done = cur[5](k), over = cur[6] && time > cur[6]; sum = k.sum; if (done || over) { save.tut[cur[0]] = 1; store(); if (done) { play('pick'); UI.coach(null, true); wait = .9; } cur = null; shown = null; return; } show = cur; }
  }
  if (show !== shown || (show && UI.touch !== guide.touch)) { shown = show; guide.touch = UI.touch; UI.coach(show ? show[UI.touch ? 4 : 3] : null); }
}
