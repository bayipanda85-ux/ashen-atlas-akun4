// Ashen Atlas — every screen drawn on one 1280x720 canvas.
// render() also rebuilds ui.buttons, the hitboxes main.js clicks against,
// so what you see is exactly what you can press.

import { CARDS, CARD_TYPES, RELICS, NODE_KINDS } from './data.js';
import { drawBackdrop, drawHero, drawEnemy, drawGlyph, roundRect } from './art.js';
import { cardDef, intentText, intentDetail, reachableNodes, canPlay, needsTarget, cardBonuses, previewDamage, tideName } from './engine.js';

export const W = 1280;
export const H = 720;

const INK = '#fff7dd';
const DIM = '#dff2fb';
const GOLD = '#e8b93c';

function text(ctx, str, x, y, size = 18, color = INK, align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxWidth, size, color, lineHeight = size * 1.25, align = 'center') {
  ctx.font = `600 ${size}px Georgia, serif`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, align));
  return lines.length;
}

function panel(ctx, x, y, w, h, fill = 'rgba(10,52,78,0.90)') {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,185,60,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function button(ctx, ui, x, y, w, h, label, action, data = null, opts = {}) {
  const hover = ui.mx >= x && ui.mx <= x + w && ui.my >= y && ui.my <= y + h;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = opts.disabled ? 'rgba(100,116,139,0.9)' : hover ? '#d96c2c' : 'rgba(16,94,140,0.97)';
  ctx.fill();
  ctx.strokeStyle = opts.disabled ? '#555c66' : GOLD;
  ctx.lineWidth = hover && !opts.disabled ? 3 : 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.disabled ? '#9aa3b2' : INK, 'center', '700');
  if (!opts.disabled) ui.buttons.push({ x, y, w, h, action, data });
  return hover;
}

function hpBar(ctx, x, y, w, hp, maxHp, block = 0) {
  roundRect(ctx, x, y, w, 18, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 14, 6);
    ctx.fillStyle = frac > 0.45 ? '#5fc46a' : frac > 0.22 ? '#e8b93c' : '#e05252';
    ctx.fill();
  }
  text(ctx, `${hp} / ${maxHp}`, x + w / 2, y + 10, 14, '#ffffff', 'center', '700');
  if (block > 0) {
    ctx.beginPath(); ctx.arc(x - 4, y + 9, 15, 0, 6.29);
    ctx.fillStyle = '#2e6f8e'; ctx.fill();
    ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, String(block), x - 4, y + 10, 15, '#ffffff', 'center', '700');
  }
}

function statusChips(ctx, x, y, entries) {
  let cx = x;
  for (const [label, value, color] of entries) {
    if (!value) continue;
    const str = `${label} ${value}`;
    ctx.font = '700 14px Georgia, serif';
    const w = ctx.measureText(str).width + 18;
    roundRect(ctx, cx, y, w, 24, 12);
    ctx.fillStyle = 'rgba(8,47,73,0.92)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, str, cx + w / 2, y + 13, 14, color, 'center', '700');
    cx += w + 6;
  }
}

// One card, drawn at (x, y) as its top-left, w wide. Returns its height.
export function drawCard(ctx, card, x, y, w, opts = {}) {
  const def = cardDef(card);
  const kind = CARD_TYPES[def.type];
  const h = w * 1.36;
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  if (opts.dim) ctx.globalAlpha = 0.55;
  // shadow + frame
  roundRect(ctx, x + 4, y + 6, w, h, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  const frameGrad = ctx.createLinearGradient(x, y, x, y + h);
  frameGrad.addColorStop(0, kind.frame);
  frameGrad.addColorStop(0.55, kind.frame);
  frameGrad.addColorStop(1, '#173a5e');
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = frameGrad;
  ctx.fill();
  ctx.strokeStyle = opts.selected ? '#ffffff' : opts.glow ? kind.glow : 'rgba(244,227,178,0.8)';
  ctx.lineWidth = opts.selected ? 4 : opts.glow ? 3 : 2;
  ctx.stroke();
  // name banner
  roundRect(ctx, x + 7, y + 7, w - 14, 30, 7);
  ctx.fillStyle = '#fff3cf';
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, def.name + (card.upgraded ? '+' : ''), x + w / 2, y + 23, w > 150 ? 16 : 13.5, '#26303c', 'center', '800');
  // art window
  const artY = y + 43, artH = h * 0.34;
  const artGrad = ctx.createRadialGradient(x + w / 2, artY + artH / 2, 6, x + w / 2, artY + artH / 2, w * 0.62);
  artGrad.addColorStop(0, '#fff7dd');
  artGrad.addColorStop(0.55, kind.glow);
  artGrad.addColorStop(1, kind.frame);
  roundRect(ctx, x + 9, artY, w - 18, artH, 8);
  ctx.fillStyle = artGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,227,178,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawGlyph(ctx, def.art, x + w / 2, artY + artH / 2, Math.min(74, w * 0.46), '#173a5e');
  // type ribbon
  const rarityColor = { starter: '#9aa3b2', common: '#cfd8e3', uncommon: '#7fd4ff', rare: GOLD, curse: '#8a93a2' }[def.rarity];
  text(ctx, `${kind.label} · ${def.rarity.toUpperCase()}`, x + w / 2, artY + artH + 14, 11.5, rarityColor, 'center', '800');
  // rules text on bright parchment — readable at a glance, never clipped
  const body = card.upgraded ? def.text.replace(/\d+/g, (n) => String(Number(n) + 3)) : def.text;
  const rulesY = artY + artH + 26;
  roundRect(ctx, x + 8, rulesY, w - 16, y + h - rulesY - 8, 8);
  ctx.fillStyle = '#fff8e1';
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  wrap(ctx, body, x + w / 2, rulesY + 16, w - 26, w > 150 ? 15 : 13.5, '#26303c', 18);
  if (opts.tag) {
    ctx.font = '800 12px Georgia, serif';
    const tw = ctx.measureText(opts.tag).width + 20;
    roundRect(ctx, x + w / 2 - tw / 2, artY + artH - 24, tw, 20, 10);
    ctx.fillStyle = opts.tagColor || '#0e7490';
    ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, opts.tag, x + w / 2, artY + artH - 13, 12, '#ffffff', 'center', '800');
  }
  // cost orb
  ctx.beginPath(); ctx.arc(x + 4, y + 4, 19, 0, 6.29);
  const orb = ctx.createRadialGradient(x - 2, y - 2, 2, x + 4, y + 4, 20);
  orb.addColorStop(0, '#ffe9a8');
  orb.addColorStop(1, '#b87a1e');
  ctx.fillStyle = orb;
  ctx.fill();
  ctx.strokeStyle = '#5a3d10';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, def.unplayable ? '—' : String(def.cost), x + 4, y + 6, 21, '#2a1c08', 'center', '800');
  ctx.restore();
  return h;
}

function topBar(ctx, run, ui) {
  panel(ctx, 14, 12, W - 28, 52, 'rgba(8,47,73,0.94)');
  drawGlyph(ctx, 'heart', 46, 38, 30, '#ff8fa3');
  hpBar(ctx, 70, 29, 190, run.hp, run.maxHp);
  drawGlyph(ctx, 'coin', 300, 38, 30, GOLD);
  text(ctx, `${run.gold} gold`, 322, 39, 19, GOLD);
  text(ctx, `Floor ${Math.max(1, run.floor)} / 9`, 452, 39, 18, DIM);
  text(ctx, `Deck ${run.deck.length}`, 580, 39, 18, DIM);
  // relics — icon + NAME pills, so the HUD says what you carry
  let rx = 716;
  const shown = [];
  for (const id of run.relics) {
    ctx.font = '700 12.5px Georgia, serif';
    const pw = ctx.measureText(RELICS[id].name).width + 42;
    if (rx + pw > W - 248) break;
    shown.push([id, pw]);
    rx += pw + 7;
  }
  let px = 716;
  for (const [id, pw] of shown) {
    roundRect(ctx, px, 20, pw, 36, 18);
    ctx.fillStyle = 'rgba(255,243,207,0.96)'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    drawGlyph(ctx, RELICS[id].icon, px + 19, 38, 24, '#92400e');
    text(ctx, RELICS[id].name, px + 34, 39, 12.5, '#26303c', 'left', '700');
    if (ui.mx > px && ui.mx < px + pw && ui.my > 20 && ui.my < 56) ui.tooltip = `${RELICS[id].name} — ${RELICS[id].text}`;
    px += pw + 7;
  }
  if (shown.length < run.relics.length) {
    text(ctx, `+${run.relics.length - shown.length} relics`, px + 4, 39, 13, GOLD, 'left', '700');
  }
  button(ctx, ui, W - 236, 20, 104, 36, 'Deck (D)', 'deck', null, { size: 16 });
  button(ctx, ui, W - 122, 20, 96, 36, ui.muted ? 'Sound off' : 'Sound on', 'mute', null, { size: 15 });
}

export function enemyPositions(run) {
  const n = run.combat.enemies.length;
  const base = n === 1 ? [905] : n === 2 ? [765, 1035] : [665, 875, 1085];
  return run.combat.enemies.map((e, i) => ({ x: base[i], y: 292 }));
}

function renderTitle(ctx, run, ui, t) {
  drawBackdrop(ctx, W, H, t);
  drawHero(ctx, 300, 430, 1.5, t);
  const keeper = { def: { kind: 'keeper', hue: 25, boss: true }, flash: 0, bob: 1 };
  drawEnemy(ctx, keeper, 990, 420, 1.55, t);
  text(ctx, 'ASHEN ATLAS', W / 2, 118, 86, INK, 'center', '800');
  text(ctx, 'Deck of the Drowned Cartographer — every card redraws the tide', W / 2, 172, 28, GOLD, 'center', '700');
  wrap(ctx, 'Chart nine drowned floors with a deck of ink and lantern-light. Read every enemy intent, ' +
    'spend your energy wisely, claim relics, and sink the Atlas Keeper before the tide takes your name.',
    W / 2, 222, 760, 19, DIM, 26);
  panel(ctx, 390, 300, 500, 168);
  text(ctx, 'HOW TO PLAY', W / 2, 330, 20, GOLD, 'center', '700');
  const lines = [
    'Click a card, then click its target (keys 1–9 work too).',
    '🌊 Attacks FLOOD the Tide (+3 dmg) — skills EBB it (+4 Block).',
    '✦ Every 3rd card a turn: Chart Combo — draw 1, gain 4 Block.',
    'Read the big intent bubbles. Damage previews before you commit.',
  ];
  lines.forEach((l, i) => text(ctx, l, W / 2, 362 + i * 27, 16.5, '#eef3f6', 'center'));
  button(ctx, ui, W / 2 - 150, 500, 300, 62, 'BEGIN THE DESCENT', 'start', null, { size: 22 });
  text(ctx, `Seed ${run.seed} · Mouse + keyboard · M mutes · D views your deck`, W / 2, 606, 16, DIM, 'center');
  text(ctx, 'A complete roguelike deckbuilder: branching map, intents, relics, shop, rest, events, boss.', W / 2, 638, 16, DIM, 'center');
}

function nodePos(node, rows) {
  const row = rows[node.row];
  const spread = Math.min(740, row.length * 230);
  const x = row.length === 1 ? 500 : 500 - spread / 2 + (node.col / (row.length - 1)) * spread;
  const y = 652 - node.row * 55;
  return { x, y };
}

function renderMap(ctx, run, ui, t) {
  drawBackdrop(ctx, W, H, t);
  topBar(ctx, run, ui);
  panel(ctx, 268, 74, 464, 66, 'rgba(8,47,73,0.92)');
  text(ctx, '🗺 THE DROWNED CHART', 500, 98, 32, INK, 'center', '800');
  text(ctx, run.at ? 'Choose your next landing — gold rings are reachable' : 'Choose where the descent begins', 500, 126, 17, '#ffd166', 'center', '700');
  const reach = reachableNodes(run);
  // paths first
  for (const row of run.map) {
    for (const node of row) {
      const a = nodePos(node, run.map);
      for (const up of node.next) {
        const b = nodePos(up, run.map);
        const live = reach.includes(up) && (!run.at || node === run.at);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - 24);
        ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2, b.x, b.y + 24);
        ctx.strokeStyle = live ? '#ffd166' : 'rgba(255,255,255,0.55)';
        ctx.lineWidth = live ? 4.5 : 2.5;
        ctx.setLineDash(live ? [] : [6, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  for (const row of run.map) {
    for (const node of row) {
      const { x, y } = nodePos(node, run.map);
      const kind = NODE_KINDS[node.kind];
      const isReach = reach.includes(node);
      const r = node.kind === 'boss' ? 32 : 23;
      if (isReach) {
        ctx.beginPath(); ctx.arc(x, y, r + 9 + Math.sin(t * 4) * 3, 0, 6.29);
        ctx.strokeStyle = 'rgba(255,209,102,0.85)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29);
      ctx.fillStyle = node.done && node !== run.at ? 'rgba(148,163,184,0.95)' : '#fff3cf';
      ctx.fill();
      ctx.strokeStyle = node === run.at ? '#ffffff' : kind.color;
      ctx.lineWidth = node === run.at ? 4 : 2.5;
      ctx.stroke();
      drawGlyph(ctx, kind.icon, x, y, node.kind === 'boss' ? 38 : 28, node.done && node !== run.at ? '#475569' : '#173a5e');
      ctx.font = '800 12.5px Georgia, serif';
      const lw = ctx.measureText(kind.label).width + 16;
      roundRect(ctx, x - lw / 2, y + r + 2, lw, 19, 9);
      ctx.fillStyle = isReach ? '#b45309' : 'rgba(8,47,73,0.88)';
      ctx.fill();
      text(ctx, kind.label, x, y + r + 12, 12.5, '#ffffff', 'center', '800');
      if (isReach) ui.buttons.push({ x: x - r, y: y - r, w: r * 2, h: r * 2 + 16, action: 'node', data: node });
      if (ui.mx > x - r && ui.mx < x + r && ui.my > y - r && ui.my < y + r) {
        ui.tooltip = {
          combat: 'Combat — win gold and draft a card',
          elite: 'Elite — harder fight, relic reward',
          rest: 'Rest — heal, or upgrade a card',
          shop: 'Shop — buy cards and a relic, or remove a card',
          event: 'Mystery — a strange shore, a choice',
          boss: 'THE ATLAS KEEPER — end the run, one way or another',
        }[node.kind];
      }
    }
  }
  // legend
  panel(ctx, 1010, 150, 240, 330);
  text(ctx, 'LEGEND', 1130, 182, 20, GOLD, 'center', '700');
  Object.entries(NODE_KINDS).forEach(([id, kind], i) => {
    const y = 222 + i * 42;
    ctx.beginPath(); ctx.arc(1052, y, 17, 0, 6.29);
    ctx.fillStyle = 'rgba(14,34,48,0.95)'; ctx.fill();
    ctx.strokeStyle = kind.color; ctx.lineWidth = 2; ctx.stroke();
    drawGlyph(ctx, kind.icon, 1052, y, 22, kind.color);
    text(ctx, kind.label, 1082, y + 1, 17, INK);
  });
  text(ctx, 'Gold rings mark', 1130, 502, 15, DIM, 'center');
  text(ctx, 'where you can sail.', 1130, 524, 15, DIM, 'center');
  if (run.log.length) text(ctx, run.log[run.log.length - 1], 500, 700, 15, DIM, 'center');
}

function renderCombat(ctx, run, ui, t) {
  const c = run.combat;
  const boss = c.enemies.some((e) => e.def.boss);
  drawBackdrop(ctx, W, H, t, boss ? 'boss' : 'sea');
  ctx.save();
  if (c.shake > 0.02) ctx.translate((Math.random() - 0.5) * 14 * c.shake, (Math.random() - 0.5) * 10 * c.shake);
  topBar(ctx, run, ui);

  // Hook banner + Tide gauge in one panel — the game's promise and its
  // signature meter, impossible to miss, clear of the intent bubbles.
  const bannerGrad = ctx.createLinearGradient(252, 0, 1028, 0);
  if (boss) { bannerGrad.addColorStop(0, '#7f1d3a'); bannerGrad.addColorStop(0.5, '#c9184a'); bannerGrad.addColorStop(1, '#7f1d3a'); }
  else { bannerGrad.addColorStop(0, '#0e7490'); bannerGrad.addColorStop(0.5, '#0891b2'); bannerGrad.addColorStop(1, '#0e7490'); }
  roundRect(ctx, 252, 66, 776, 62, 12);
  ctx.fillStyle = bannerGrad; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, boss
    ? `⚠ FINAL BOSS — THE ATLAS KEEPER${c.bossPhase === 2 ? ' · 🔥 ENRAGED' : c.bossPhase === 3 ? ' · ☠ DESPERATE' : ''} ⚠`
    : '🌊 ASHEN ATLAS — every card redraws the tide 🌙',
    W / 2, 88, boss ? 23 : 21, '#ffffff', 'center', '800');
  const tide = c.tide;
  const tName = tideName(tide);
  text(ctx, `TIDE ${tName} ${tide > 0 ? '+' + tide : tide} — ${tName === 'FLOOD' ? 'Attacks +3 dmg' : tName === 'EBB' ? 'Skills +4 Block, +2 Poison' : 'Flood ≥+2 · Ebb ≤−2'}`,
    272, 113, 14.5, '#ffffff', 'left', '800');
  for (let i = -3; i <= 3; i++) {
    const gx = 596 + (i + 3) * 27;
    roundRect(ctx, gx, 105, 21, 15, 5);
    ctx.fillStyle = i === tide ? (tide >= 2 ? '#7dd3fc' : tide <= -2 ? '#c4b5fd' : '#facc15')
      : Math.abs(i) >= 2 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    if (i === tide) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  const pips = '●'.repeat(c.chain % 3) + '○'.repeat(3 - (c.chain % 3));
  text(ctx, `✦ COMBO ${pips} · Turn ${c.turn}${c.kind === 'elite' ? ' · ELITE' : ''}`, 1008, 113, 14.5, '#ffd166', 'right', '800');

  // combat log, compact, top-left
  panel(ctx, 16, 136, 318, 86, 'rgba(8,47,73,0.82)');
  text(ctx, 'CHART LOG', 32, 152, 13, GOLD, 'left', '800');
  let logY = 172;
  for (const line of run.log.slice(-2)) {
    logY += wrap(ctx, line, 32, logY, 288, 13, '#e0f2fe', 16, 'left') * 16 + 2;
  }

  // hero
  drawHero(ctx, 205, 330, 1.12, t, c.shake);
  text(ctx, 'The Cartographer (you)', 205, 450, 18, '#ffffff', 'center', '800');
  hpBar(ctx, 105, 464, 200, run.hp, run.maxHp, c.block);
  statusChips(ctx, 92, 488, [
    ['Strength', c.strength, '#ffb35c'], ['Weak', c.weak, '#c9a6ff'],
    ['Vuln', c.vuln, '#ff8fa3'], ['Thorns', c.thorns, '#8be06a'],
    ['Block/turn', c.blockPerTurn, '#9fd8ff'],
  ]);

  // damage preview for the hovered / selected card
  const focusCard = c.selected || ui.hoverCard;
  const focusIsAttack = focusCard && c.hand.includes(focusCard) &&
    cardDef(focusCard).fx.some(([op]) => ['dmg', 'hits', 'dmgAll', 'randomHits'].includes(op));

  // enemies
  const positions = enemyPositions(run);
  c.enemies.forEach((enemy, i) => {
    const { x, y } = positions[i];
    if (enemy.dead) {
      ctx.globalAlpha = 0.3;
      drawEnemy(ctx, enemy, x, y + 26, enemy.def.boss ? 1.3 : 1.0, t);
      ctx.globalAlpha = 1;
      text(ctx, 'SUNK', x, y + 36, 26, '#ff6b6b', 'center', '800');
      return;
    }
    const scale = enemy.def.boss ? 1.32 : 1.05;
    drawEnemy(ctx, enemy, x, y, scale, t);
    // intent bubble — big words, readable before the hit lands
    const label = intentText(enemy);
    ctx.font = '800 24px Georgia, serif';
    const bw = ctx.measureText(label).width + 36;
    const bx = enemy.def.boss ? x + 96 : x - bw / 2;
    const by = enemy.def.boss ? 140 : y - 158;
    roundRect(ctx, bx, by, bw, 48, 14);
    ctx.fillStyle = '#fff1f2';
    ctx.fill();
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    const tipX = enemy.def.boss ? bx + 26 : x;
    ctx.moveTo(tipX - 9, by + 48); ctx.lineTo(tipX + 9, by + 48); ctx.lineTo(tipX, by + 62); ctx.closePath();
    ctx.fillStyle = '#fff1f2';
    ctx.fill();
    text(ctx, label, bx + bw / 2, by + 25, 24, '#9f1239', 'center', '800');
    text(ctx, enemy.name + (enemy.def.boss && c.bossPhase > 1 ? ` — Phase ${c.bossPhase}` : ''),
      x, y + 128, 20, '#ffffff', 'center', '800');
    hpBar(ctx, x - 100, y + 142, 200, enemy.hp, enemy.maxHp, enemy.block);
    statusChips(ctx, x - 100, y + 166, [
      ['☠ Poison', enemy.poison, '#8be06a'], ['Weak', enemy.weak, '#c9a6ff'],
      ['Vuln', enemy.vuln, '#ff8fa3'], ['Strength', enemy.strength, '#ffb35c'],
    ]);
    if (focusIsAttack) {
      const dmg = previewDamage(run, focusCard, enemy);
      const lethal = dmg >= enemy.hp;
      const chip = lethal ? `☠ LETHAL −${dmg} HP` : `→ −${dmg} HP`;
      ctx.font = '800 19px Georgia, serif';
      const cw = ctx.measureText(chip).width + 28;
      roundRect(ctx, x - cw / 2, y - 42, cw, 36, 11);
      ctx.fillStyle = lethal ? '#dc2626' : '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      text(ctx, chip, x, y - 23, 19, lethal ? '#ffffff' : '#713f12', 'center', '800');
    }
    const targeted = c.selected && needsTarget(c.selected);
    if (targeted) {
      ctx.beginPath(); ctx.arc(x, y, 98 + Math.sin(t * 5) * 4, 0, 6.29);
      ctx.strokeStyle = 'rgba(255,209,102,0.95)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ui.buttons.push({ x: x - 105, y: y - 130, w: 210, h: 270, action: 'enemy', data: enemy });
    if (ui.mx > x - 105 && ui.mx < x + 105 && ui.my > y - 160 && ui.my < y + 140) {
      ui.tooltip = `${enemy.name}: ${intentDetail(enemy)}`;
    }
  });

  // energy orb + piles, bottom corners clear of the hand
  ctx.beginPath(); ctx.arc(66, 596, 44, 0, 6.29);
  const orb = ctx.createRadialGradient(52, 580, 6, 66, 596, 46);
  orb.addColorStop(0, '#ffe9a8'); orb.addColorStop(1, '#d97706');
  ctx.fillStyle = orb; ctx.fill();
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, `${c.energy}/${c.maxEnergy}`, 66, 592, 27, '#451a03', 'center', '800');
  text(ctx, 'ENERGY', 66, 618, 12, '#451a03', 'center', '800');
  const pile = (x, label, count, glyph) => {
    roundRect(ctx, x, 560, 58, 78, 9);
    ctx.fillStyle = 'rgba(14,116,144,0.97)'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    drawGlyph(ctx, glyph, x + 29, 588, 32, '#ffffff');
    text(ctx, String(count), x + 29, 618, 19, '#ffffff', 'center', '800');
    text(ctx, label, x + 29, 652, 12, '#ffffff', 'center', '800');
  };
  pile(126, 'DRAW', c.drawPile.length, 'atlas');
  pile(1096, 'DISCARD', c.discardPile.length, 'page');
  if (c.exhaustPile.length) text(ctx, `Exhausted ${c.exhaustPile.length}`, 1125, 540, 14, DIM, 'center', '700');

  button(ctx, ui, 1166, 560, 104, 78, 'END TURN', 'endTurn', null, { size: 18 });
  text(ctx, 'Space / E', 1218, 652, 12.5, '#ffffff', 'center', '700');
  if (c.selected) {
    const msg = needsTarget(c.selected)
      ? `Choose a target for ${cardDef(c.selected).name} — click an enemy (Esc cancels)`
      : `Click again to play ${cardDef(c.selected).name}`;
    ctx.font = '800 18px Georgia, serif';
    const mw = ctx.measureText(msg).width + 36;
    roundRect(ctx, W / 2 - mw / 2, 452, mw, 36, 11);
    ctx.fillStyle = 'rgba(8,47,73,0.95)'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, msg, W / 2, 471, 18, '#ffd166', 'center', '800');
  }

  // hand of cards — fully on screen, no overlap, text readable
  const n = c.hand.length;
  const cardW = n <= 5 ? 150 : n === 6 ? 134 : n === 7 ? 120 : 108;
  const spacing = cardW + 10;
  const startX = W / 2 - (spacing * (n - 1)) / 2 - cardW / 2;
  c.hand.forEach((card, i) => {
    const selected = c.selected === card;
    const hover = ui.hoverCard === card;
    const x = startX + i * spacing;
    const y = 500 - (selected ? 26 : hover ? 16 : 0);
    const bonus = cardBonuses(run, card);
    const def = cardDef(card);
    let tag = null, tagColor = '#0e7490';
    if (def.type === 'attack' && bonus.dmg) { tag = `🌊 +${bonus.dmg} DMG`; tagColor = '#0284c7'; }
    else if (def.type === 'skill' && bonus.block) { tag = `🌙 +${bonus.block} BLOCK`; tagColor = '#7c3aed'; }
    else if ((c.chain + 1) % 3 === 0) { tag = '✦ COMBO NEXT'; tagColor = '#b45309'; }
    drawCard(ctx, card, x, y, cardW, {
      selected, glow: canPlay(run, card), dim: !canPlay(run, card), tag, tagColor,
    });
    // key hint chip
    ctx.beginPath(); ctx.arc(x + cardW - 4, y + 4, 13, 0, 6.29);
    ctx.fillStyle = 'rgba(8,47,73,0.95)'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, String(i + 1), x + cardW - 4, y + 5, 14, '#ffffff', 'center', '800');
    ui.buttons.push({ x, y, w: cardW, h: cardW * 1.36, action: 'card', data: card, card: true });
  });

  // floaters
  for (const f of c.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, f.x, f.y - (1 - f.life) * 56, 27, f.color, 'center', '800');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function renderReward(ctx, run, ui, t) {
  drawBackdrop(ctx, W, H, t, 'rest');
  topBar(ctx, run, ui);
  text(ctx, 'VICTORY — CHOOSE A CARD', W / 2, 118, 38, INK, 'center', '800');
  text(ctx, `You salvaged ${run.reward.gold} gold and caught your breath (+4 HP). Draft one card, or sail on lean.`,
    W / 2, 158, 19, DIM, 'center');
  run.reward.cards.forEach((id, i) => {
    const x = 300 + i * 250;
    const hover = ui.mx > x && ui.mx < x + 190 && ui.my > 205 && ui.my < 475;
    drawCard(ctx, { id, upgraded: false }, x, hover ? 192 : 205, 190, { glow: hover });
    ui.buttons.push({ x, y: 195, w: 190, h: 280, action: 'rewardCard', data: id, card: true });
  });
  if (run.reward.relic) {
    const id = run.reward.relic;
    panel(ctx, 390, 500, 500, 74);
    ctx.beginPath(); ctx.arc(440, 537, 26, 0, 6.29);
    ctx.fillStyle = 'rgba(38,64,84,0.95)'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    drawGlyph(ctx, RELICS[id].icon, 440, 537, 34, GOLD);
    text(ctx, `Elite relic: ${RELICS[id].name}`, 482, 524, 20, GOLD, 'left', '700');
    text(ctx, RELICS[id].text, 482, 550, 16, DIM);
  }
  button(ctx, ui, W / 2 - 110, 606, 220, 52, 'Skip card →', 'rewardSkip', null, { size: 19 });
}

function renderShop(ctx, run, ui, t) {
  drawBackdrop(ctx, W, H, t);
  topBar(ctx, run, ui);
  text(ctx, "THE LANTERN MERCHANT", W / 2, 112, 36, INK, 'center', '800');
  text(ctx, `“Charts, charms and second chances. You carry ${run.gold} gold.”`, W / 2, 148, 18, DIM, 'center');
  run.shop.cards.forEach((offer, i) => {
    const x = 92 + i * 228;
    const afford = run.gold >= offer.price && !offer.sold;
    drawCard(ctx, { id: offer.id, upgraded: false }, x, 185, 168, { dim: !afford, glow: afford });
    if (offer.sold) text(ctx, 'SOLD', x + 84, 300, 30, '#ff6b6b', 'center', '800');
    else {
      drawGlyph(ctx, 'coin', x + 52, 462, 26, GOLD);
      text(ctx, `${offer.price} gold`, x + 70, 463, 19, afford ? GOLD : '#e05252', 'left', '700');
      if (afford) ui.buttons.push({ x, y: 185, w: 168, h: 300, action: 'buyCard', data: offer, card: true });
    }
  });
  // relic + removal services
  panel(ctx, 150, 510, 430, 104);
  if (run.shop.relic && !run.shop.relicSold) {
    const id = run.shop.relic;
    ctx.beginPath(); ctx.arc(205, 562, 30, 0, 6.29);
    ctx.fillStyle = 'rgba(38,64,84,0.95)'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    drawGlyph(ctx, RELICS[id].icon, 205, 562, 38, GOLD);
    text(ctx, RELICS[id].name, 250, 540, 20, GOLD, 'left', '700');
    wrap(ctx, RELICS[id].text, 250, 566, 300, 15, DIM, 19, 'left');
    button(ctx, ui, 452, 544, 112, 40, `${run.shop.relicPrice}g`, 'buyRelic', null,
      { size: 17, disabled: run.gold < run.shop.relicPrice });
  } else text(ctx, 'Relic shelf: empty', 365, 562, 19, DIM, 'center');
  panel(ctx, 620, 510, 430, 104);
  text(ctx, 'Burn a card from your deck', 835, 540, 20, INK, 'center', '700');
  text(ctx, 'A leaner deck draws its best cards more often.', 835, 566, 15, DIM, 'center');
  if (!run.shop.removed) {
    button(ctx, ui, 925, 544, 112, 40, `${run.shop.removePrice}g`, 'removeCard', null,
      { size: 17, disabled: run.gold < run.shop.removePrice });
  } else text(ctx, 'Done', 981, 564, 17, DIM, 'center');
  button(ctx, ui, W / 2 - 110, 640, 220, 50, 'Leave shop →', 'toMap', null, { size: 19 });
}

function renderRest(ctx, run, ui, t) {
  drawBackdrop(ctx, W, H, t, 'rest');
  topBar(ctx, run, ui);
  text(ctx, 'A QUIET COVE', W / 2, 128, 40, INK, 'center', '800');
  wrap(ctx, 'Lanterns strung between two wrecks, a fire that asks no questions. ' +
    'Rest here, or spend the calm sharpening one card for the road ahead.',
    W / 2, 182, 820, 19, DIM, 27);
  drawHero(ctx, W / 2, 360, 1.25, t);
  drawGlyph(ctx, 'flame', W / 2 + 130, 420, 72, '#ffb35c');
  const heal = Math.floor(run.maxHp * 0.3);
  button(ctx, ui, 300, 540, 300, 76, `Rest — heal ${heal} HP`, 'restHeal', null, { size: 21 });
  button(ctx, ui, 680, 540, 300, 76, 'Upgrade a card', 'restUpgrade', null, { size: 21 });
  text(ctx, `HP ${run.hp} / ${run.maxHp} · Upgraded cards gain +3 on every number.`, W / 2, 656, 16, DIM, 'center');
}

function renderEvent(ctx, run, ui, t) {
  drawBackdrop(ctx, W, H, t);
  topBar(ctx, run, ui);
  const ev = run.event;
  panel(ctx, 290, 130, 700, 440);
  drawGlyph(ctx, 'question', W / 2, 196, 62, '#7fa8e0');
  text(ctx, ev.title, W / 2, 252, 34, INK, 'center', '800');
  wrap(ctx, ev.body, W / 2, 300, 600, 19, DIM, 27);
  if (ev.resolved) {
    wrap(ctx, ev.resolved, W / 2, 392, 600, 20, '#ffd166', 28);
    button(ctx, ui, W / 2 - 110, 470, 220, 54, 'Sail on →', 'toMap', null, { size: 20 });
  } else {
    ev.choices.forEach((choice, i) => {
      const y = 372 + i * 62;
      button(ctx, ui, 390, y, 500, 50, `${choice.label} — ${choice.detail}`, 'eventChoice', choice, { size: 17 });
    });
  }
}

function renderDeck(ctx, run, ui, t) {
  ctx.fillStyle = 'rgba(4,12,18,0.92)';
  ctx.fillRect(0, 0, W, H);
  const picking = ui.deckMode === 'upgrade' || ui.deckMode === 'remove';
  text(ctx, picking
    ? (ui.deckMode === 'upgrade' ? 'CHOOSE A CARD TO UPGRADE (+3)' : 'CHOOSE A CARD TO BURN')
    : `YOUR DECK — ${run.deck.length} CARDS`, W / 2, 56, 32, INK, 'center', '800');
  const sorted = run.deck.slice().sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  const perRow = 7;
  const cardW = 132;
  sorted.forEach((card, i) => {
    const x = 92 + (i % perRow) * 160;
    const y = 96 + Math.floor(i / perRow) * 196;
    if (y > 540) return;
    const hover = ui.mx > x && ui.mx < x + cardW && ui.my > y && ui.my < y + 188;
    drawCard(ctx, card, x, hover && picking ? y - 8 : y, cardW, { glow: hover && picking, dim: card.upgraded && ui.deckMode === 'upgrade' });
    if (picking && !(card.upgraded && ui.deckMode === 'upgrade')) {
      ui.buttons.push({ x, y, w: cardW, h: 180, action: 'deckPick', data: card, card: true });
    }
  });
  if (!picking) button(ctx, ui, W / 2 - 100, 648, 200, 48, 'Close (D)', 'closeDeck', null, { size: 18 });
  else button(ctx, ui, W / 2 - 100, 648, 200, 48, 'Cancel', 'closeDeck', null, { size: 18 });
}

function renderOver(ctx, run, ui, t) {
  drawBackdrop(ctx, W, H, t, run.won ? 'rest' : 'boss');
  if (run.won) {
    drawHero(ctx, W / 2, 300, 1.6, t);
    text(ctx, 'THE ATLAS IS YOURS', W / 2, 110, 54, GOLD, 'center', '800');
    wrap(ctx, 'The Keeper folds like a finished chart. Every drowned road is inked, named and yours — ' +
      'the tide, for once, reads your map instead of the other way round.',
      W / 2, 168, 860, 20, INK, 28);
  } else {
    const keeper = { def: { kind: 'keeper', hue: 25, boss: true }, flash: 0, bob: 2 };
    drawEnemy(ctx, keeper, W / 2, 310, 1.5, t);
    text(ctx, 'THE TIDE TAKES YOUR NAME', W / 2, 110, 48, '#ff8fa3', 'center', '800');
    wrap(ctx, `You reached floor ${run.floor} of 9 before the ink closed over the chart. ` +
      'The atlas keeps what you drew; the next cartographer starts from your margins.',
      W / 2, 168, 860, 20, INK, 28);
  }
  const s = run.stats;
  panel(ctx, 390, 478, 500, 118);
  text(ctx, `Combats ${s.combats} · Elites ${s.elites} · Cards played ${s.cardsPlayed}`, W / 2, 512, 18, DIM, 'center');
  text(ctx, `Damage dealt ${s.damageDealt} · Gold earned ${s.goldEarned} · Deck ${run.deck.length} cards · Relics ${run.relics.length}`,
    W / 2, 544, 18, DIM, 'center');
  text(ctx, `Seed ${run.seed}`, W / 2, 574, 15, DIM, 'center');
  button(ctx, ui, W / 2 - 150, 622, 300, 56, 'CHART A NEW RUN', 'restart', null, { size: 21 });
}

export function render(ctx, run, ui, t) {
  ui.buttons = [];
  ui.tooltip = '';
  if (run.screen === 'title') renderTitle(ctx, run, ui, t);
  else if (run.screen === 'map') renderMap(ctx, run, ui, t);
  else if (run.screen === 'combat') renderCombat(ctx, run, ui, t);
  else if (run.screen === 'reward') renderReward(ctx, run, ui, t);
  else if (run.screen === 'shop') renderShop(ctx, run, ui, t);
  else if (run.screen === 'rest') renderRest(ctx, run, ui, t);
  else if (run.screen === 'event') renderEvent(ctx, run, ui, t);
  else if (run.screen === 'over') renderOver(ctx, run, ui, t);
  if (ui.deckOpen) renderDeck(ctx, run, ui, t);
  if (ui.tooltip) {
    ctx.font = '600 16px Georgia, serif';
    const w = ctx.measureText(ui.tooltip).width + 28;
    const x = Math.min(W - w - 12, Math.max(12, ui.mx - w / 2));
    const y = Math.min(H - 52, ui.my + 26);
    roundRect(ctx, x, y, w, 38, 9);
    ctx.fillStyle = 'rgba(8,20,28,0.96)';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, ui.tooltip, x + w / 2, y + 20, 16, INK, 'center');
  }
}
