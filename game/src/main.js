// Ashen Atlas — input, the frame loop, and screenshot poses.
// Mouse and keyboard both play the whole game: click cards and targets,
// or press 1-9 to select a card, Enter to confirm, Space/E to end turn,
// D for the deck, M to mute, Esc to cancel.

import {
  newRun, enterNode, playCard, endTurn, needsTarget, canPlay,
  makeCard, gainRelic, resolveEvent, pushLog,
} from './engine.js';
import { CARDS, ENEMIES } from './data.js';
import { render, enemyPositions, W, H } from './render.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000 + 100000);
let run = newRun(seed);
const ui = { mx: -99, my: -99, buttons: [], tooltip: '', deckOpen: false, deckMode: 'view', hoverCard: null, muted: false };

function announce(msg) { status.textContent = msg; }

function enemyPos(enemy) {
  const positions = enemyPositions(run);
  const i = run.combat.enemies.indexOf(enemy);
  return positions[i] || { x: 905, y: 284 };
}

function toMap() {
  run.screen = 'map';
  run.combat = null;
  sfx.map();
  announce('Choose your next landing on the chart.');
}

function tryPlay(card, target = null) {
  const c = run.combat;
  if (!c || !canPlay(run, card)) { sfx.select(); return; }
  if (needsTarget(card) && !target) {
    c.selected = card;
    sfx.select();
    announce(`${CARDS[card.id].name} selected. Choose a target.`);
    return;
  }
  const def = CARDS[card.id];
  const hpBefore = run.hp;
  playCard(run, card, target, { x: 205, y: 300 }, enemyPos);
  if (def.type === 'attack') sfx.attack();
  else if (def.fx.some(([op]) => op === 'block')) sfx.block();
  else if (def.fx.some(([op]) => op === 'poison')) sfx.poison();
  else if (def.fx.some(([op]) => op === 'heal')) sfx.heal();
  else sfx.card();
  if (run.screen === 'reward') { sfx.victory(); sfx.coin(); }
  if (run.screen === 'over') { if (run.won) sfx.victory(); else sfx.defeat(); }
  if (run.hp < hpBefore) sfx.hurt();
  announce(`Played ${def.name}. Energy ${run.combat ? run.combat.energy : 0}.`);
}

function handleAction(action, data) {
  ensureAudio();
  switch (action) {
    case 'start':
      run.screen = 'map';
      sfx.map();
      announce('Choose where the descent begins.');
      break;
    case 'restart':
      run = newRun(Math.floor(Math.random() * 900000 + 100000));
      run.screen = 'map';
      ui.deckOpen = false;
      sfx.map();
      break;
    case 'mute':
      ui.muted = toggleMute();
      break;
    case 'deck':
      ui.deckOpen = true; ui.deckMode = 'view'; sfx.select();
      break;
    case 'closeDeck':
      ui.deckOpen = false; ui.deckMode = 'view'; sfx.select();
      break;
    case 'node':
      sfx.map();
      enterNode(run, data);
      announce(run.screen === 'combat' ? 'Combat begins. Read the intents.' : `You land at ${data.kind}.`);
      break;
    case 'card': {
      const c = run.combat;
      if (!c) break;
      if (c.selected === data && !needsTarget(data)) tryPlay(data);
      else if (needsTarget(data)) tryPlay(data);
      else { c.selected = data; sfx.select(); }
      break;
    }
    case 'enemy': {
      const c = run.combat;
      if (c && c.selected) tryPlay(c.selected, data);
      break;
    }
    case 'endTurn': {
      const hpBefore = run.hp;
      endTurn(run, enemyPos);
      if (run.hp < hpBefore) sfx.hurt(); else sfx.turn();
      if (run.screen === 'reward') { sfx.victory(); sfx.coin(); }
      if (run.screen === 'over') sfx.defeat();
      announce(run.combat ? `Turn ${run.combat.turn}.` : '');
      break;
    }
    case 'rewardCard':
      run.deck.push(makeCard(data));
      if (run.reward.relic) { gainRelic(run, run.reward.relic); sfx.relic(); }
      pushLog(run, `${CARDS[data].name} joins your deck (${run.deck.length} cards).`);
      sfx.card();
      toMap();
      break;
    case 'rewardSkip':
      if (run.reward.relic) { gainRelic(run, run.reward.relic); sfx.relic(); }
      pushLog(run, 'You keep the deck lean and sail on.');
      toMap();
      break;
    case 'buyCard':
      if (run.gold >= data.price && !data.sold) {
        run.gold -= data.price;
        data.sold = true;
        run.deck.push(makeCard(data.id));
        sfx.coin();
        announce(`Bought ${CARDS[data.id].name}.`);
      }
      break;
    case 'buyRelic':
      if (run.shop.relic && run.gold >= run.shop.relicPrice) {
        run.gold -= run.shop.relicPrice;
        gainRelic(run, run.shop.relic);
        run.shop.relicSold = true;
        sfx.relic(); sfx.coin();
      }
      break;
    case 'removeCard':
      if (run.gold >= run.shop.removePrice && !run.shop.removed) {
        ui.deckOpen = true; ui.deckMode = 'remove';
      }
      break;
    case 'restHeal': {
      const heal = Math.floor(run.maxHp * 0.3);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      pushLog(run, `You rest by the lantern fire and heal ${heal} HP.`);
      sfx.heal();
      toMap();
      break;
    }
    case 'restUpgrade':
      ui.deckOpen = true; ui.deckMode = 'upgrade';
      break;
    case 'deckPick': {
      if (ui.deckMode === 'upgrade') {
        data.upgraded = true;
        pushLog(run, `${CARDS[data.id].name} is sharpened to ${CARDS[data.id].name}+.`);
        sfx.relic();
        ui.deckOpen = false; ui.deckMode = 'view';
        toMap();
      } else if (ui.deckMode === 'remove') {
        run.gold -= run.shop.removePrice;
        run.shop.removed = true;
        run.deck = run.deck.filter((c) => c.uid !== data.uid);
        pushLog(run, `${CARDS[data.id].name} burns in the merchant's brazier.`);
        sfx.coin();
        ui.deckOpen = false; ui.deckMode = 'view';
      }
      break;
    }
    case 'eventChoice':
      resolveEvent(run, data);
      sfx.select();
      break;
    case 'toMap':
      toMap();
      break;
    default:
      break;
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPos(event);
  ui.mx = p.x; ui.my = p.y;
  ui.hoverCard = null;
  for (const b of ui.buttons) {
    if (b.action === 'card' && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      ui.hoverCard = b.data;
    }
  }
  canvas.style.cursor = ui.buttons.some(
    (b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h,
  ) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = canvasPos(event);
  // Later buttons were drawn on top (hand cards over enemy zones, deck over all).
  for (let i = ui.buttons.length - 1; i >= 0; i--) {
    const b = ui.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      handleAction(b.action, b.data);
      return;
    }
  }
  if (run.combat) run.combat.selected = null;
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { ensureAudio(); ui.muted = toggleMute(); return; }
  if (key === 'd') {
    ui.deckOpen = !ui.deckOpen;
    ui.deckMode = 'view';
    return;
  }
  if (key === 'escape') {
    if (ui.deckOpen) { ui.deckOpen = false; ui.deckMode = 'view'; }
    else if (run.combat) run.combat.selected = null;
    return;
  }
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) { handleAction('start'); return; }
  if (run.screen !== 'combat' || ui.deckOpen) return;
  const c = run.combat;
  if (key === ' ' || key === 'e') { event.preventDefault(); handleAction('endTurn'); return; }
  const digit = Number(key);
  if (digit >= 1 && digit <= c.hand.length) {
    const card = c.hand[digit - 1];
    if (c.selected === card && !needsTarget(card)) tryPlay(card);
    else handleAction('card', card);
    return;
  }
  if (key === 'enter' && c.selected && !needsTarget(c.selected)) tryPlay(c.selected);
  if ((key === 'arrowleft' || key === 'arrowright') && c.selected && needsTarget(c.selected)) {
    const alive = c.enemies.filter((e) => !e.dead);
    if (alive.length) tryPlay(c.selected, key === 'arrowleft' ? alive[0] : alive[alive.length - 1]);
  }
});

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

// Screenshot poses: ?shot=combat|map|reward|boss poses a real mid-run state
// through the same engine the player uses, so screenshots are honest renders.
function pose(shot) {
  run.gold = 137;
  gainRelic(run, 'tide_amulet');
  gainRelic(run, 'moon_compass');
  run.deck.push(makeCard('anchor_drop'), makeCard('lantern_flare'), makeCard('mapmakers_fury'));
  if (shot === 'map') {
    run.hp = 54;
    run.map[0][1].done = true;
    run.map[1][0].done = true;
    run.at = run.map[2][1] || run.map[2][0];
    run.at.done = true;
    run.floor = 3;
    run.screen = 'map';
    pushLog(run, 'Anchor Drop joins your deck (14 cards).');
    return;
  }
  if (shot === 'reward') {
    run.hp = 49;
    run.floor = 4;
    run.reward = { gold: 38, cards: ['ninth_wave', 'moonpull', 'atlas_unbound'], relic: 'storm_lantern', picked: false };
    run.screen = 'reward';
    return;
  }
  // combat and boss share a posed hand
  run.floor = shot === 'boss' ? 9 : 3;
  run.hp = shot === 'boss' ? 58 : 61;
  enterNode(run, { kind: shot === 'boss' ? 'boss' : 'combat', row: run.floor - 1, col: 0, next: [], done: true });
  const c = run.combat;
  if (shot === 'combat' && c.enemies.length === 1) {
    // Add a second foe so intents, poison and area cards all read at a glance.
    const def = ENEMIES.drowned_scribe;
    c.enemies.push({
      id: 'drowned_scribe', def, name: def.name, hp: 35, maxHp: 35, block: 0,
      poison: 0, weak: 0, vuln: 0, strength: 0, moveIndex: 1,
      intent: ['attack', 9], flash: 0, dead: false, bob: 2.1,
    });
    c.enemies[0].intent = ['attack', 7];
  }
  const cc = run.combat;
  cc.hand = ['tidal_surge', 'moonpull', 'ink_slash', 'chart_guard', 'ninth_wave'].map(makeCard);
  cc.energy = 3;
  cc.block = 8;
  cc.strength = 2;
  cc.turn = 3;
  cc.tide = 2;          // FLOOD: attack cards show their +3 tag
  cc.chain = 2;         // next card completes the Chart Combo
  cc.lastType = 'skill'; // Crosswind ready for an attack
  ui.hoverCard = cc.hand[0]; // damage preview chips over the enemies
  if (shot === 'boss') {
    // Pose the enraged phase: below half health, +2 Strength, Phase 2.
    cc.enemies[0].hp = 54; // generic pose damage below leaves 41/100
    cc.enemies[0].strength = 2;
    cc.enemies[0].intent = ['attack', 13]; // +2 enrage Strength = ATK 15
    cc.bossPhase = 2;
  }
  cc.enemies[0].poison = 4;
  cc.enemies[0].vuln = 1;
  cc.enemies[0].hp = Math.max(9, cc.enemies[0].hp - 13);
  if (cc.enemies[1]) { cc.enemies[1].weak = 1; cc.enemies[1].block = 6; }
  run.log = shot === 'boss'
    ? ['The Keeper ENRAGES at half health: +2 Strength!', 'Flood Tide: your attacks deal +3. Finish the chart!']
    : ['The Tide FLOODS: your attacks deal +3.', 'One more card completes your Chart Combo ✦'];
  ui.mx = 640; ui.my = 640;
}

const shot = params.get('shot');
if (shot) pose(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const c = run.combat;
  if (c) {
    c.shake = Math.max(0, c.shake - dt * 2.2);
    for (const e of c.enemies) e.flash = Math.max(0, e.flash - dt * 3);
    for (const f of c.floaters) f.life -= dt * 0.85;
    c.floaters = c.floaters.filter((f) => f.life > 0);
  }
  render(ctx, run, ui, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce('Ashen Atlas. Press Enter or click Begin the Descent.');
