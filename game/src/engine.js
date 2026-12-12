// Ashen Atlas — run state, branching map generation and the combat rules.
// Pure logic: no drawing, no DOM. render.js reads this state, main.js feeds
// it clicks and keys, and every random choice flows from one seeded stream
// so a run can be replayed from its seed.

import { CARDS, STARTER_DECK, RELICS, ENEMIES, ENCOUNTERS, EVENTS } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    chance: (p) => next() < p,
  };
}

const ROWS = 9; // eight charted rows, then the Keeper

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    if (r === ROWS - 1) { rows.push([{ kind: 'boss', row: r, col: 1, next: [] }]); continue; }
    const count = r === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let c = 0; c < count; c++) {
      let kind = 'combat';
      if (r > 0) {
        const roll = rng.next();
        if (r === ROWS - 2) kind = roll < 0.55 ? 'rest' : 'shop';
        else if (roll < 0.16) kind = 'elite';
        else if (roll < 0.30) kind = 'event';
        else if (roll < 0.42) kind = 'rest';
        else if (roll < 0.52) kind = 'shop';
      }
      row.push({ kind, row: r, col: c, next: [], done: false });
    }
    rows.push(row);
  }
  // Stitch each node to one or two nodes in the row above, favouring
  // neighbours so the chart reads like a coastline, not a spiderweb.
  for (let r = 0; r < ROWS - 1; r++) {
    const here = rows[r], above = rows[r + 1];
    for (const node of here) {
      const centre = here.length === 1 ? 0.5 : node.col / (here.length - 1);
      const sorted = above.slice().sort((a, b) => {
        const pa = above.length === 1 ? 0.5 : a.col / (above.length - 1);
        const pb = above.length === 1 ? 0.5 : b.col / (above.length - 1);
        return Math.abs(pa - centre) - Math.abs(pb - centre);
      });
      node.next.push(sorted[0]);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1]);
    }
    // No orphan above: every node must be reachable from below.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up))) {
        rng.pick(here).next.push(up);
      }
    }
  }
  return rows;
}

let uidCounter = 1;
export function makeCard(id) {
  return { uid: uidCounter++, id, upgraded: false };
}

export function cardDef(card) {
  return CARDS[card.id];
}

export function upgradedText(def) {
  return def.text.replace(/\d+/g, (n) => String(Number(n) + 3));
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'title',
    hp: 78, maxHp: 78, gold: 60,
    deck: STARTER_DECK.map(makeCard),
    relics: [],
    map: generateMap(rng),
    at: null,            // current node
    floor: 0,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    message: '',
    log: [],
    stats: { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    over: false, won: false,
  };
}

export function reachableNodes(run) {
  if (!run.at) return run.map[0];
  return run.at.next;
}

function scaledHp(run, def) {
  const [lo, hi] = def.hp;
  const base = run.rng.int(lo, hi);
  return base + Math.floor(run.floor * (def.boss ? 0 : 1.0));
}

export function startCombat(run, kind) {
  const table = ENCOUNTERS[kind] || ENCOUNTERS.normal;
  const group = run.rng.pick(table);
  const enemies = group.map((id) => {
    const def = ENEMIES[id];
    const hp = scaledHp(run, def);
    return {
      id, def, name: def.name, hp, maxHp: hp, block: 0,
      poison: 0, weak: 0, vuln: 0, strength: 0,
      moveIndex: run.rng.int(0, def.moves.length - 1),
      intent: null, flash: 0, dead: false, bob: run.rng.next() * 6.28,
    };
  });
  run.combat = {
    kind, enemies, turn: 0,
    drawPile: run.rng.shuffle(run.deck.slice()),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3,
    block: 0, strength: 0, weak: 0, vuln: 0, thorns: 0, blockPerTurn: 0,
    selected: null, busy: false, floaters: [], shake: 0,
  };
  if (run.relics.includes('tide_amulet')) run.combat.block += 4;
  if (run.relics.includes('thorn_chart')) run.combat.thorns += 2;
  run.screen = 'combat';
  run.stats.combats++;
  if (kind === 'elite') run.stats.elites++;
  beginPlayerTurn(run, true);
  pushLog(run, `${enemies.map((e) => e.name).join(' and ')} rise${enemies.length > 1 ? '' : 's'} from the ink.`);
}

export function pushLog(run, text) {
  run.log.push(text);
  if (run.log.length > 6) run.log.shift();
}

function rollIntent(run, enemy) {
  const move = enemy.def.moves[enemy.moveIndex % enemy.def.moves.length];
  enemy.moveIndex++;
  enemy.intent = move;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const str = enemy.strength;
  if (m[0] === 'attack') return `⚔ ${Math.max(0, m[1] + str)}`;
  if (m[0] === 'multi') return `⚔ ${Math.max(0, m[2] + str)}×${m[1]}`;
  if (m[0] === 'block') return `⛨ ${m[1]}`;
  if (m[0] === 'buff') return `▲ +${m[2]} Str`;
  if (m[0] === 'debuff') return m[1] === 'weak' ? `▼ Weak ${m[2]}` : `▼ Vuln ${m[2]}`;
  return '?';
}

export function intentDetail(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m[0] === 'attack') return `Intends to attack for ${Math.max(0, m[1] + enemy.strength)}`;
  if (m[0] === 'multi') return `Intends to attack ${m[1]} times for ${Math.max(0, m[2] + enemy.strength)} each`;
  if (m[0] === 'block') return `Intends to gain ${m[1]} Block`;
  if (m[0] === 'buff') return `Intends to gain ${m[2]} Strength`;
  if (m[0] === 'debuff') return `Intends to apply ${m[2]} ${m[1] === 'weak' ? 'Weak' : 'Vulnerable'} to you`;
  return '';
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
      pushLog(run, 'The discard is reshuffled into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discardPile.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.block = first ? c.block : 0;
  if (c.blockPerTurn) c.block += c.blockPerTurn;
  c.energy = c.maxEnergy + (first && run.relics.includes('storm_lantern') ? 1 : 0);
  const draw = 5 + (first && run.relics.includes('inkwell') ? 1 : 0);
  drawCards(run, draw);
  for (const e of c.enemies) if (!e.dead) rollIntent(run, e);
  c.selected = null;
}

function floater(run, x, y, text, color) {
  run.combat.floaters.push({ x, y, text, color, life: 1 });
}

// Damage to an enemy, honouring Vulnerable, Weak (on the player) and Block.
export function damageEnemy(run, enemy, amount, at) {
  const c = run.combat;
  let dmg = amount + c.strength;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const through = dmg - blocked;
  enemy.hp -= through;
  enemy.flash = 1;
  run.stats.damageDealt += through;
  floater(run, at.x, at.y, blocked && !through ? `Blocked ${blocked}` : `-${through}`, '#ffd166');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    floater(run, at.x, at.y - 34, 'SUNK!', '#ff6b6b');
    pushLog(run, `${enemy.name} dissolves into the chart.`);
  }
  return through;
}

export function damagePlayer(run, amount, source) {
  const c = run.combat;
  let dmg = amount;
  if (source && source.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const through = dmg - blocked;
  run.hp -= through;
  c.shake = Math.min(1, 0.35 + through * 0.05);
  floater(run, 250, 300, through ? `-${through}` : 'Blocked!', through ? '#ff6b6b' : '#9fd8ff');
  if (source && c.thorns > 0 && through >= 0 && !source.dead) {
    source.hp -= c.thorns;
    source.flash = 1;
    if (source.hp <= 0) { source.dead = true; source.hp = 0; }
  }
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = true;
    run.won = false;
    run.screen = 'over';
  }
  return through;
}

export function needsTarget(card) {
  const def = cardDef(card);
  return def.fx.some(([op]) => ['dmg', 'hits', 'poison', 'weak', 'vuln'].includes(op));
}

export function canPlay(run, card) {
  const def = cardDef(card);
  return !def.unplayable && run.combat.energy >= def.cost && !run.combat.busy;
}

// Play a card. `target` is an enemy (or null); `at` is where floaters rise.
export function playCard(run, card, target, at, enemyPos) {
  const c = run.combat;
  const def = cardDef(card);
  if (!canPlay(run, card)) return false;
  c.energy -= def.cost;
  c.hand = c.hand.filter((h) => h.uid !== card.uid);
  run.stats.cardsPlayed++;
  const up = card.upgraded ? 3 : 0;
  let exhaust = def.type === 'power';
  const alive = () => c.enemies.filter((e) => !e.dead);
  const pickTarget = () => (target && !target.dead ? target : alive()[0]);

  for (const [op, a, b] of def.fx) {
    const t = pickTarget();
    const pos = t ? enemyPos(t) : at;
    switch (op) {
      case 'dmg': if (t) damageEnemy(run, t, a + up, pos); break;
      case 'hits': for (let i = 0; i < a; i++) if (t && !t.dead) damageEnemy(run, t, b + up, pos); break;
      case 'dmgAll': for (const e of alive()) damageEnemy(run, e, a + up, enemyPos(e)); break;
      case 'randomHits':
        for (let i = 0; i < a; i++) {
          const pool = alive();
          if (!pool.length) break;
          const victim = run.rng.pick(pool);
          damageEnemy(run, victim, b + up, enemyPos(victim));
        }
        break;
      case 'block': c.block += a + up; floater(run, 250, 340, `+${a + up} Block`, '#9fd8ff'); break;
      case 'draw': drawCards(run, a); break;
      case 'energy': c.energy += a; break;
      case 'poison': if (t) { t.poison += a + up; floater(run, pos.x, pos.y - 20, `☠ ${a + up}`, '#8be06a'); } break;
      case 'weak': if (t) t.weak += a; break;
      case 'weakAll': for (const e of alive()) e.weak += a; break;
      case 'vuln': if (t) t.vuln += a; break;
      case 'vulnAll': for (const e of alive()) e.vuln += a; break;
      case 'strength': c.strength += a; floater(run, 250, 340, `+${a} Strength`, '#ffb35c'); break;
      case 'thorns': c.thorns += a; break;
      case 'blockPerTurn': c.blockPerTurn += a; break;
      case 'heal': run.hp = Math.min(run.maxHp, run.hp + a + up); floater(run, 250, 340, `+${a + up} HP`, '#8be06a'); break;
      case 'exhaustSelf': exhaust = true; break;
      default: break;
    }
  }
  if (exhaust) c.exhaustPile.push(card);
  else c.discardPile.push(card);
  c.selected = null;
  pushLog(run, `You play ${def.name}.`);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run, enemyPos) {
  const c = run.combat;
  if (c.busy || run.over) return;
  c.discardPile.push(...c.hand);
  c.hand = [];
  c.selected = null;
  // Enemies act on the intents they showed you.
  for (const e of c.enemies) {
    if (e.dead || run.over) continue;
    e.block = 0;
    const m = e.intent;
    if (!m) continue;
    if (m[0] === 'attack') damagePlayer(run, m[1] + e.strength, e);
    else if (m[0] === 'multi') for (let i = 0; i < m[1] && !run.over; i++) damagePlayer(run, m[2] + e.strength, e);
    else if (m[0] === 'block') e.block += m[1];
    else if (m[0] === 'buff') e.strength += m[2];
    else if (m[0] === 'debuff') {
      if (m[1] === 'weak') c.weak += m[2]; else c.vuln += m[2];
      floater(run, 250, 300, m[1] === 'weak' ? 'Weakened!' : 'Vulnerable!', '#c9a6ff');
    }
    if (e.poison > 0 && !e.dead) {
      e.hp -= e.poison;
      e.flash = 1;
      const p = enemyPos(e);
      floater(run, p.x, p.y - 18, `☠ -${e.poison}`, '#8be06a');
      e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) { e.dead = true; e.hp = 0; pushLog(run, `Poison sinks ${e.name}.`); }
    }
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  if (run.over) return;
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
}

function rewardCards(run, count, rareBoost = 0) {
  const pool = Object.keys(CARDS).filter((id) => ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));
  const out = [];
  while (out.length < count) {
    const roll = run.rng.next();
    const rarity = roll < 0.10 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
    if (ofRarity.length) out.push(run.rng.pick(ofRarity));
  }
  return out;
}

export function randomRelic(run) {
  const owned = new Set(run.relics);
  const pool = Object.keys(RELICS).filter((id) => !owned.has(id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'brass_key') { run.gold += 30; run.stats.goldEarned += 30; }
  if (id === 'coral_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  pushLog(run, `Relic claimed: ${RELICS[id].name}.`);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || run.over) return false;
  if (!c.enemies.every((e) => e.dead)) return false;
  const kind = c.kind;
  let gold = kind === 'boss' ? 0 : run.rng.int(14, 26) + (kind === 'elite' ? 22 : 0);
  if (run.relics.includes('lucky_doubloon')) gold = Math.floor(gold * 1.5);
  run.gold += gold;
  run.stats.goldEarned += gold;
  if (run.relics.includes('gull_feather')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (kind === 'boss') {
    run.over = true;
    run.won = true;
    run.screen = 'over';
    return true;
  }
  run.reward = {
    gold,
    cards: rewardCards(run, 3, kind === 'elite' ? 0.15 : 0),
    relic: kind === 'elite' ? randomRelic(run) : null,
    picked: false,
  };
  run.screen = 'reward';
  pushLog(run, `Victory. ${gold} gold salvaged from the wreckage.`);
  return true;
}

export function enterNode(run, node) {
  run.at = node;
  node.done = true;
  run.floor = node.row + 1;
  if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind);
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'shop') {
    const cards = rewardCards(run, 5, 0.08).map((id) => ({
      id, price: { common: 45, uncommon: 70, rare: 130 }[CARDS[id].rarity] + run.rng.int(-6, 10), sold: false,
    }));
    run.shop = { cards, relic: randomRelic(run), relicPrice: 150, relicSold: false, removePrice: 75, removed: false };
    run.screen = 'shop';
  } else if (node.kind === 'event') {
    run.event = { ...run.rng.pick(EVENTS), resolved: '' };
    run.screen = 'event';
  }
}

export function resolveEvent(run, choice) {
  const ev = run.event;
  let text = '';
  switch (choice.fx) {
    case 'fountain_drink':
      run.hp = Math.min(run.maxHp, run.hp + 14);
      run.deck.push(makeCard('sodden_page'));
      text = 'The ink mends you, but a Sodden Page now clings to your deck.';
      break;
    case 'fountain_vial': run.gold += 45; run.stats.goldEarned += 45; text = 'The vial sells for 45 gold at the next port.'; break;
    case 'shrine_offer':
      if (run.gold >= 40) { run.gold -= 40; const r = randomRelic(run); gainRelic(run, r); text = r ? `The ninth wave answers: ${RELICS[r].name}.` : 'The altar stays silent.'; }
      else text = 'Your purse is too light for the ninth wave.';
      break;
    case 'shrine_pray': run.hp = Math.min(run.maxHp, run.hp + 8); text = 'Salt air fills your lungs. Heal 8 HP.'; break;
    case 'wreck_pry': {
      run.hp = Math.max(1, run.hp - 6);
      const rare = run.rng.pick(Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare'));
      run.deck.push(makeCard(rare));
      text = `Splinters bite, but you pry free ${CARDS[rare].name}.`;
      break;
    }
    case 'wreck_search': run.gold += 35; run.stats.goldEarned += 35; text = 'You salvage 35 gold from the rigging.'; break;
    default: text = 'You chart the spot and move on.';
  }
  ev.resolved = text;
  pushLog(run, text);
}
