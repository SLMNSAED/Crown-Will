// What makes every island its own place: the two hands of its captain, the second form of some captains,
// and the people of the village with their small wishes. All names and lines are our own.

// [name, attacks, colour] of the right hand (Renzo's fight) and of the left hand (Basil's fight). Models: <island>_r and <island>_l
export const HANDS = {
  cove: { r: ['One-Eye Mako', ['whirl', 'cleave'], '#ffd23c'], l: ['Big Bettina', ['leap', 'cleave'], '#8fc4ff'] },
  circus: { r: ['Lolo Nine-Knives', ['flurry', 'volley'], '#19b8a6'], l: ['Grizzo the Tamer', ['leap', 'charge'], '#ffb52e'] },
  meadow: { r: ['Butler Sims', ['charge', 'flurry'], '#dfe6ee'], l: ['Scarecrow Hob', ['whirl', 'cleave'], '#e8c04a'] },
  quay: { r: ['Gristle the Hammer', ['leap', 'cleave'], '#ff6a4a'], l: ['Fishbone Nan', ['charge', 'whirl'], '#5fd0d8'] },
  reef: { r: ['Sawtooth Rill', ['flurry', 'whirl'], '#8fd0e0'], l: ['Inky Odo', ['whirl', 'leap'], '#c88aff'] },
  storm: { r: ['Lieutenant Frey', ['charge', 'flurry'], '#8fc4ff'], l: ['Sergeant Boulder', ['leap', 'rain'], '#f2b53a'] },
  frost: { r: ['Rime the Quiet', ['flurry', 'nova'], '#7fe3ff'], l: ['Old Avalanche', ['leap', 'cleave'], '#e8f8ff'] },
  dune: { r: ['Scarab Nefra', ['whirl', 'charge'], '#ffd23c'], l: ['Hassim Sandstorm', ['whirl', 'leap'], '#e8a24a'] },
  sky: { r: ['Ama Thunderwing', ['charge', 'hunt'], '#ffe14a'], l: ['Gongo Cloudfist', ['leap', 'cleave'], '#8fa6ff'] },
  harbor: { r: ['Rivet the Saw', ['whirl', 'charge'], '#ff8a2b'], l: ['Olga Steamhammer', ['leap', 'cleave'], '#c9d2dc'] },
  court: { r: ['Inspector Varn', ['flurry', 'charge', 'whirl'], '#ff5a6a'], l: ['Clerk Quill', ['flurry', 'volley'], '#ffd23c'] },
  grave: { r: ['Doctor Stitch', ['whirl', 'pool'], '#7dffb0'], l: ['Widow Wail', ['hunt', 'volley'], '#d88aff'] },
  bubble: { r: ['Captain Prism', ['beam', 'charge'], '#ffe98a'], l: ['Captain Beacon', ['volley', 'leap'], '#ffe98a'] },
  prison: { r: ['Jailer Hook', ['cleave', 'leap'], '#ff8a3a'], l: ['Matron Ember', ['charge', 'hunt'], '#ff5a3a'] },
  fort: { r: ['Colonel Falk', ['charge', 'whirl'], '#ffd23c'], l: ['Colonel Brass', ['leap', 'cleave'], '#e8b23c'] },
  coral: { r: ['Zann the Viper', ['flurry', 'pool'], '#b08aff'], l: ['Crusher Clamm', ['leap', 'whirl'], '#ff9a7a'] },
  ember: { r: ['Cinder Rue', ['flurry', 'hunt'], '#ff8a2b'], l: ['Slagjaw', ['volley', 'pool'], '#b8ff5a'] },
  toys: { r: ['General Tinsel', ['charge', 'flurry', 'cleave'], '#ffd23c'], l: ['Lady Pinwheel', ['whirl', 'volley'], '#ff9ac4'] },
  sweet: { r: ['Baron Brittle', ['charge', 'flurry'], '#ff9ac4'], l: ['Madame Meringue', ['leap', 'nova'], '#7ad0c8'] },
  blossom: { r: ['Hagane the Gatekeeper', ['leap', 'whirl', 'cleave'], '#ffd23c'], l: ['Ito the Crane', ['flurry', 'charge'], '#ff9ac0'] },
  lab: { r: ['Unit One', ['beam', 'flurry'], '#3fe0f0'], l: ['Unit Two', ['volley', 'nova'], '#b08aff'] },
  giants: { r: ['Ulf Frostbeard', ['leap', 'cleave'], '#7fe3ff'], l: ['Sigrun Shieldmaid', ['charge', 'whirl'], '#ffd23c'] },
  deck: { r: ['First Mate Grave', ['cleave', 'leap', 'rain'], '#ff5a5a'], l: ['Black Nell', ['whirl', 'flurry'], '#ff8a4a'] },
};
// captains who change in the middle of the fight. Models: <captain>2
export const FORMS = {
  raiko: { name: 'Raiko, Living Thunder', cry: 'I AM THE STORM!', color: '#9fe0ff', scale: 1.22, moves: ['nova', 'hunt', 'beam', 'leap'] },
  talon: { name: 'Talon, the Great Owl', cry: 'NOW I HUNT.', color: '#ffb400', scale: 1.22, moves: ['flurry', 'leap', 'whirl', 'flurry'] },
  mortessa: { name: 'Mortessa of a Hundred Shadows', cry: 'EVERY SHADOW IS MINE!', color: '#a8ffd0', scale: 1.4, moves: ['pool', 'nova', 'volley', 'leap'] },
  warden: { name: 'Grimlock, the Poison Demon', cry: 'BREATHE IN DEEPLY!', color: '#d86aff', scale: 1.24, moves: ['hydra', 'claws', 'breath', 'pool', 'leap'] },
  aurel: { name: 'Aurel, the Golden Giant', cry: 'KNEEL BEFORE THE CROWN!', color: '#ffe070', scale: 1.5, moves: ['nova', 'beam', 'leap', 'nova'] },
  kragg: { name: 'Kragg, Deep Rage', cry: 'MORE! GIVE ME MORE!', color: '#ff6a5a', scale: 1.25, moves: ['flurry', 'whirl', 'charge', 'nova'] },
  volkar: { name: 'Volkar, the Fire Dragon', cry: 'I WILL MELT THIS ROCK!', color: '#ff8a2b', scale: 1.28, moves: ['breath', 'pool', 'hunt', 'leap'] },
  onigar: { name: 'Onigar, the Azure Dragon', cry: 'WAKE UP, OLD BLOOD!', color: '#8fe8ff', scale: 1.3, moves: ['breath', 'nova', 'leap', 'hunt', 'whirl'] },
  skoldir: { name: 'Skoldir, the Ice Dragon', cry: 'THE LAST WINTER COMES!', color: '#c9f7ff', scale: 1.25, moves: ['breath', 'hunt', 'leap', 'nova'] },
};
// places of an island: name of the middle part. The first is always the village, the last the captain's keep
export const WILDS = { cove: 'The palm grove', circus: 'The fairground', meadow: 'The windmill fields', quay: 'The night market', reef: 'The tyrant\'s hall', storm: 'The gate rocks', frost: 'The pine forest', dune: 'The pyramids', sky: 'The golden temple', harbor: 'The shipyard', court: 'The courthouse', grave: 'The old graveyard', bubble: 'The giant trees', prison: 'The cells', fort: 'The battlements', jungle: 'The deep jungle', coral: 'The coral palace', ember: 'The volcano', toys: 'The arena', sweet: 'The cake castle', blossom: 'The cherry garden', lab: 'The great dome', giants: 'The longhouse' };
// the people: a = what a villager says while the island is not free, b = the second one, ask = the wish, thing = what is lost (a bag) or 'crates' (smash the enemy's supplies), thanks
export const LIFE = {
  cove: { a: 'Barlo takes one fish of every two. The seagulls take the other one.', b: 'If you see coconuts fall, run. They have better aim than the pirates.', ask: 'My lunch bag! I dropped it in the palm grove when the pirates came.', kind: 'bag', thanks: 'Still warm! You are a hero, hat boy.' },
  circus: { a: 'Clap when you see a clown. If you do not clap, you go into the cage.', b: 'I came here as the baker. Now I am the one they throw pies at.', ask: 'They took all the bread in town for their show. Smash their crates, please!', kind: 'crates', thanks: 'Bread for everybody! No pies today.' },
  meadow: { a: 'The boy shouts "Pirates!" every single day. Today I believe him.', b: 'The Count always smiled so politely. I should have counted my spoons.', ask: 'My seeds for next spring are lost on the windmill fields. Can you look?', kind: 'bag', thanks: 'Next summer the first loaf is yours.' },
  quay: { a: 'Lantern Quay never sleeps. Tonight we would like to.', b: 'Pincer ate forty dumplings and paid with a cannon ball.', ask: 'They stacked our food on the market to steal it. Break those crates open!', kind: 'crates', thanks: 'Soup is on the house. The house is on fire, but the soup is good.' },
  reef: { a: 'Mira? Little Mira came BACK? With pirates?', b: 'We pay for the air we breathe here. Moray sends a bill every month.', ask: 'My grandfather\'s compass is somewhere near the hall. I cannot go there.', kind: 'bag', thanks: 'It still points home. Thank you.' },
  storm: { a: 'We only sweep the lighthouse. Please do not arrest us. Or are you the pirates?', b: 'Behind the gate the wind blows in five directions at the same time.', ask: 'Those crates hold the powder for their cannons. It would be a shame if somebody broke them.', kind: 'crates', thanks: 'Oh no. What a shame. Ha ha!' },
  frost: { a: 'My little sister has the fever. The medicine is behind that ice.', b: 'A red panda with a stethoscope? I laughed at him. I am sorry now.', ask: 'I collected herbs in the pine forest, but the soldiers chased me and I lost the bag.', kind: 'bag', thanks: 'These will save three people tonight!' },
  dune: { a: 'Three years without rain. My son has never seen a puddle.', b: 'Half of us want to fight the palace. The other half IS the palace.', ask: 'The soldiers keep our water in crates! Break them, let it run!', kind: 'crates', thanks: 'Water... Look, a puddle! Come, my son, jump!' },
  sky: { a: 'Do not step on the thin clouds. The last man who did is still falling.', b: 'When the drum sounds seven times, someone gets hit by lightning.', ask: 'I lost my songs. All of them! They were in one bag near the temple.', kind: 'bag', thanks: 'Now I can sing for the free sky.' },
  harbor: { a: 'Magda pays in screws. I have eaten nothing but screws since May.', b: 'That little white ship in the bay... She sounds tired.', ask: 'Her new cannons are packed in crates at the shipyard. Hit them hard!', kind: 'crates', thanks: 'Scrap metal! My favourite.' },
  court: { a: 'Nobody has ever been found innocent here. Not even the cat.', b: 'A woman with a book went up the stairs. She smiled at the guards. They were afraid.', ask: 'I am the lawyer. My papers are lost in front of the courthouse. All of them prove that people are innocent.', kind: 'bag', thanks: 'Now they will have to read it out loud!' },
  grave: { a: 'Do you see my shadow? No? Me neither. She took it.', b: 'The singing at night is quite pretty, once you stop screaming.', ask: 'My shadow is locked in one of those crates. Break them all, please!', kind: 'crates', thanks: 'Oh! It is a bit smaller than I remember. But it is mine!' },
  bubble: { a: 'The bubbles carry you up. Coming down is your own problem.', b: 'A man of light walks here. When you see him, he has already passed.', ask: 'My bag with the soap is gone. Without soap no bubbles, without bubbles no home!', kind: 'bag', thanks: 'Take a deep breath, captain. You will need it here.' },
  prison: { a: 'I have been here nine years. My crime? I sneezed during the anthem.', b: 'The Warden eats alone. Even his plate is afraid.', ask: 'The guards keep our letters in crates. Nobody has ever got one. Break them open!', kind: 'crates', thanks: 'A letter from my daughter. She is ten now...' },
  fort: { a: 'I only cook here. But today I hope that you win.', b: 'A thousand men, and every one of them is looking at your hat.', ask: 'My brother is a soldier. I packed him a bag, and he lost it on the battlements.', kind: 'bag', thanks: 'He says he will not shoot at you. He never could aim anyway.' },
  jungle: { a: 'Old Kestrel? He argues with the trees. The trees lose.', b: 'He says two years. I say bring a second pair of shoes.', ask: 'The monkeys stole my bag and ran into the deep jungle.', kind: 'bag', thanks: 'They even ate half of it for me. How kind.' },
  coral: { a: 'A human! Do not bite him, children. We bite only on holidays.', b: 'Kragg speaks of war all day. Nobody here can remember what it was about.', ask: 'They hide weapons in crates near the palace. We do not want a war. Break them!', kind: 'crates', thanks: 'Tell the people up there: we would rather come for tea.' },
  ember: { a: 'Do not drink from the green barrels. Do not touch them. Do not look at them.', b: 'The children went into the laboratory with candy in their hands.', ask: 'I have the medicine for the children! But the bag fell near the volcano.', kind: 'bag', thanks: 'Quick, to the children. Thank you, thank you!' },
  toys: { a: 'I have a feeling that I had a husband. There is a tin soldier who waves at me every day.', b: 'We are the happiest town in the world. It is the law.', ask: 'There are keys in those crates, keys for the toys. Please break them open!', kind: 'crates', thanks: 'The tin soldier... he moves! He says my name!' },
  sweet: { a: 'The road is made of nougat. Please do not lick it, that is my job.', b: 'A cook with a sad face passed by. He tasted my cream and shook his head.', ask: 'My recipe book is lost near the cake castle. The Duchess wants my head for it.', kind: 'bag', thanks: 'Page one: a slice for the captain.' },
  blossom: { a: 'I am twenty years old, and I have never seen a sunrise.', b: 'We hide our swords under the rice. Tell nobody. Or tell everybody. It is time.', ask: 'Their crates are full of our own rice. Give it back to the village!', kind: 'crates', thanks: 'Tonight every pot in the village is full.' },
  lab: { a: 'I invented a shoe that walks alone. I have not seen it since Tuesday.', b: 'The machine looked at me and copied my face. It wears it better.', ask: 'My tool bag! It has legs. It ran away towards the great dome.', kind: 'bag', thanks: 'Bad bag! Sit! Thank you, captain.' },
  giants: { a: 'Hoho! A speaking mushroom! No? A human? Even better!', b: 'Our king has not laughed since he was told that your hat ends the world.', ask: 'I lost my little lunch bag. Little for ME. It is by the longhouse.', kind: 'bag', thanks: 'Only one ox in it? Somebody took a bite. Hoho!' },
};
