// Ashen Atlas — card, enemy, relic and event tables.
// Every name here is invented for this game: a drowned cartographer charts
// a sunken atlas with ink, lantern-light and a deck of surveyed spells.

export const CARD_TYPES = {
  attack: { label: 'ATTACK', frame: '#b8452e', glow: '#ff9a5c' },
  skill: { label: 'SKILL', frame: '#2e6f8e', glow: '#7fd4ff' },
  power: { label: 'POWER', frame: '#6b4a9e', glow: '#c9a6ff' },
  curse: { label: 'CURSE', frame: '#3a3f4a', glow: '#9aa3b2' },
};

// fx vocabulary the engine understands:
//   dmg n | dmgAll n | hits [times, each] | block n | draw n | energy n
//   poison n | weak n | vuln n | strength n | heal n | gold n | exhaustSelf
//   randomDmg n | blockPerCard n | thorns n | regen n | vulnerableSelf n
export const CARDS = {
  ink_slash:    { name: 'Ink Slash', cost: 1, type: 'attack', rarity: 'starter', art: 'slash',
                  text: 'Deal 6 damage.', fx: [['dmg', 6]] },
  chart_guard:  { name: 'Chart Guard', cost: 1, type: 'skill', rarity: 'starter', art: 'shield',
                  text: 'Gain 5 Block.', fx: [['block', 5]] },
  compass_cut:  { name: 'Compass Cut', cost: 1, type: 'attack', rarity: 'common', art: 'compass',
                  text: 'Deal 4 damage. Draw 1 card.', fx: [['dmg', 4], ['draw', 1]] },
  lantern_flare:{ name: 'Lantern Flare', cost: 1, type: 'attack', rarity: 'common', art: 'lantern',
                  text: 'Deal 5 damage to ALL enemies.', fx: [['dmgAll', 5]] },
  salt_ward:    { name: 'Salt Ward', cost: 1, type: 'skill', rarity: 'common', art: 'salt',
                  text: 'Gain 8 Block. Exhaust.', fx: [['block', 8], ['exhaustSelf', 1]] },
  tide_poison:  { name: 'Brine Venom', cost: 1, type: 'skill', rarity: 'common', art: 'venom',
                  text: 'Apply 4 Poison.', fx: [['poison', 4]] },
  survey:       { name: 'Survey the Deep', cost: 0, type: 'skill', rarity: 'common', art: 'eye',
                  text: 'Draw 2 cards. Exhaust.', fx: [['draw', 2], ['exhaustSelf', 1]] },
  riptide:      { name: 'Riptide', cost: 2, type: 'attack', rarity: 'common', art: 'wave',
                  text: 'Deal 11 damage. Apply 1 Weak.', fx: [['dmg', 11], ['weak', 1]] },
  barnacle_wall:{ name: 'Barnacle Wall', cost: 2, type: 'skill', rarity: 'common', art: 'wall',
                  text: 'Gain 13 Block.', fx: [['block', 13]] },
  gull_strike:  { name: 'Gull Strike', cost: 0, type: 'attack', rarity: 'common', art: 'gull',
                  text: 'Deal 3 damage.', fx: [['dmg', 3]] },
  anchor_drop:  { name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'uncommon', art: 'anchor',
                  text: 'Deal 14 damage. Apply 2 Vulnerable.', fx: [['dmg', 14], ['vuln', 2]] },
  sextant:      { name: 'Brass Sextant', cost: 1, type: 'skill', rarity: 'uncommon', art: 'sextant',
                  text: 'Gain 2 Energy. Exhaust.', fx: [['energy', 2], ['exhaustSelf', 1]] },
  undertow:     { name: 'Undertow', cost: 1, type: 'attack', rarity: 'uncommon', art: 'spiral',
                  text: 'Deal 3 damage 3 times.', fx: [['hits', 3, 3]] },
  fog_bank:     { name: 'Fog Bank', cost: 1, type: 'skill', rarity: 'uncommon', art: 'fog',
                  text: 'Gain 6 Block. Apply 2 Weak to ALL.', fx: [['block', 6], ['weakAll', 2]] },
  coral_spikes: { name: 'Coral Spikes', cost: 1, type: 'power', rarity: 'uncommon', art: 'coral',
                  text: 'Gain 3 Thorns for this combat.', fx: [['thorns', 3]] },
  second_wind:  { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', art: 'wind',
                  text: 'Heal 6 HP. Exhaust.', fx: [['heal', 6], ['exhaustSelf', 1]] },
  mapmakers_fury:{ name: "Mapmaker's Fury", cost: 1, type: 'power', rarity: 'uncommon', art: 'fury',
                  text: 'Gain 2 Strength.', fx: [['strength', 2]] },
  drowned_bell: { name: 'Drowned Bell', cost: 2, type: 'attack', rarity: 'uncommon', art: 'bell',
                  text: 'Deal 8 damage to ALL. Apply 1 Vulnerable to ALL.',
                  fx: [['dmgAll', 8], ['vulnAll', 1]] },
  inkstorm:     { name: 'Inkstorm', cost: 2, type: 'attack', rarity: 'rare', art: 'storm',
                  text: 'Deal 5 damage to a random enemy 4 times.', fx: [['randomHits', 4, 5]] },
  atlas_unbound:{ name: 'Atlas Unbound', cost: 3, type: 'attack', rarity: 'rare', art: 'atlas',
                  text: 'Deal 24 damage. Draw 2 cards.', fx: [['dmg', 24], ['draw', 2]] },
  lighthouse:   { name: 'Lighthouse Heart', cost: 2, type: 'power', rarity: 'rare', art: 'lighthouse',
                  text: 'At the start of your turn, gain 4 Block.', fx: [['blockPerTurn', 4]] },
  phoenix_chart:{ name: 'Phoenix Chart', cost: 1, type: 'skill', rarity: 'rare', art: 'phoenix',
                  text: 'Heal 10 HP. Gain 6 Block. Exhaust.',
                  fx: [['heal', 10], ['block', 6], ['exhaustSelf', 1]] },
  kraken_ink:   { name: 'Kraken Ink', cost: 2, type: 'skill', rarity: 'rare', art: 'kraken',
                  text: 'Apply 8 Poison and 2 Weak.', fx: [['poison', 8], ['weak', 2]] },
  storm_sail:   { name: 'Storm Sail', cost: 0, type: 'skill', rarity: 'rare', art: 'sail',
                  text: 'Gain 1 Energy. Draw 1 card.', fx: [['energy', 1], ['draw', 1]] },
  sodden_page:  { name: 'Sodden Page', cost: 1, type: 'curse', rarity: 'curse', art: 'page',
                  text: 'Unplayable. It only weighs the deck down.', fx: [], unplayable: true },
};

export const STARTER_DECK = [
  'ink_slash', 'ink_slash', 'ink_slash', 'ink_slash', 'ink_slash',
  'chart_guard', 'chart_guard', 'chart_guard', 'chart_guard',
  'compass_cut', 'tide_poison',
];

export const RELICS = {
  brass_key:    { name: 'Brass Key', icon: 'key', text: 'Gain 30 gold right away.' },
  tide_amulet:  { name: 'Tide Amulet', icon: 'amulet', text: 'Start each combat with 4 Block.' },
  inkwell:      { name: 'Bottomless Inkwell', icon: 'inkwell', text: 'Draw 1 extra card on turn 1.' },
  gull_feather: { name: 'Gull Feather', icon: 'feather', text: 'Heal 3 HP after each combat.' },
  storm_lantern:{ name: 'Storm Lantern', icon: 'lantern', text: 'Gain 1 extra Energy on turn 1.' },
  coral_heart:  { name: 'Coral Heart', icon: 'heart', text: 'Raise max HP by 12 and heal 12.' },
  lucky_doubloon:{ name: 'Lucky Doubloon', icon: 'coin', text: 'Enemies drop 50% more gold.' },
  thorn_chart:  { name: 'Thorn Chart', icon: 'thorn', text: 'Start each combat with 2 Thorns.' },
};

// Enemy move lists: the engine walks them with a little seeded shuffle so
// intents stay readable but runs still differ.
export const ENEMIES = {
  tide_wraith: { name: 'Tide Wraith', hp: [24, 30], kind: 'wraith', hue: 190,
    moves: [['attack', 7], ['attack', 9], ['debuff', 'weak', 1], ['attack', 7]] },
  barnacle_brute:{ name: 'Barnacle Brute', hp: [34, 42], kind: 'brute', hue: 95,
    moves: [['attack', 8], ['block', 8], ['attack', 11]] },
  ink_squid:    { name: 'Ink Squid', hp: [20, 26], kind: 'squid', hue: 275,
    moves: [['multi', 3, 3], ['debuff', 'vuln', 1], ['attack', 8]] },
  drowned_scribe:{ name: 'Drowned Scribe', hp: [26, 32], kind: 'scribe', hue: 45,
    moves: [['attack', 6], ['buff', 'strength', 2], ['attack', 9], ['attack', 6]] },
  coral_knight: { name: 'Coral Knight', hp: [44, 54], kind: 'knight', hue: 350,
    moves: [['attack', 10], ['block', 10], ['multi', 2, 5], ['attack', 13]] },
  fog_serpent:  { name: 'Fog Serpent', hp: [38, 46], kind: 'serpent', hue: 160,
    moves: [['attack', 9], ['debuff', 'weak', 2], ['multi', 3, 3]] },
  bell_widow:   { name: 'Bell Widow', hp: [52, 62], kind: 'widow', hue: 320,
    moves: [['attack', 12], ['buff', 'strength', 2], ['multi', 3, 4], ['block', 10]] },
  atlas_keeper: { name: 'The Atlas Keeper', hp: [102, 102], kind: 'keeper', hue: 25, boss: true,
    moves: [['attack', 14], ['debuff', 'vuln', 2], ['multi', 3, 5], ['block', 14],
            ['buff', 'strength', 2], ['attack', 17]] },
};

export const ENCOUNTERS = {
  normal: [
    ['tide_wraith'], ['ink_squid', 'tide_wraith'], ['barnacle_brute'],
    ['drowned_scribe'], ['ink_squid', 'ink_squid'], ['fog_serpent'],
    ['tide_wraith', 'drowned_scribe'], ['barnacle_brute', 'ink_squid'],
  ],
  elite: [['coral_knight'], ['bell_widow'], ['fog_serpent', 'ink_squid']],
  boss: [['atlas_keeper']],
};

export const EVENTS = [
  {
    id: 'fountain', title: 'The Ink Fountain',
    body: 'A fountain bubbles with midnight ink. Drinking might mend you — or stain your deck.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 14 HP, add a Sodden Page', fx: 'fountain_drink' },
      { label: 'Fill a vial', detail: 'Gain 45 gold', fx: 'fountain_vial' },
      { label: 'Walk away', detail: 'Nothing happens', fx: 'nothing' },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of the Ninth Wave',
    body: 'Nine carved waves curl around a dry altar. An offering could sharpen your hand.',
    choices: [
      { label: 'Offer 40 gold', detail: 'Gain a random relic', fx: 'shrine_offer' },
      { label: 'Pray', detail: 'Heal 8 HP', fx: 'shrine_pray' },
      { label: 'Leave', detail: 'Nothing happens', fx: 'nothing' },
    ],
  },
  {
    id: 'wreck', title: 'The Wreck of the Meridian',
    body: 'A chart-ship rests on its side, hold still sealed. Something glitters inside.',
    choices: [
      { label: 'Pry it open', detail: 'Lose 6 HP, gain a rare card', fx: 'wreck_pry' },
      { label: 'Search the deck', detail: 'Gain 35 gold', fx: 'wreck_search' },
      { label: 'Sail on', detail: 'Nothing happens', fx: 'nothing' },
    ],
  },
];

export const NODE_KINDS = {
  combat: { label: 'Combat', icon: 'sword', color: '#e0643c' },
  elite:  { label: 'Elite', icon: 'skull', color: '#c9407a' },
  rest:   { label: 'Rest', icon: 'flame', color: '#5fc46a' },
  shop:   { label: 'Shop', icon: 'coin', color: '#e8b93c' },
  event:  { label: 'Mystery', icon: 'question', color: '#7fa8e0' },
  boss:   { label: 'THE KEEPER', icon: 'crown', color: '#ff4d4d' },
};
