// Ashen Atlas — all artwork is drawn in code on canvas: the drowned
// cartographer, the things that guard her atlas, card vignettes and icons.
// No image files, no borrowed sprites.

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The sunken chart itself: deep teal sea, parchment islands, ink coast
// lines, a compass rose and drifting ash.
export function drawBackdrop(ctx, W, H, t, mood = 'sea') {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'boss') { grad.addColorStop(0, '#7c2d4e'); grad.addColorStop(0.55, '#93355a'); grad.addColorStop(1, '#4a1e3a'); }
  else if (mood === 'rest') { grad.addColorStop(0, '#2e7d5b'); grad.addColorStop(0.6, '#1f6a52'); grad.addColorStop(1, '#14453a'); }
  else { grad.addColorStop(0, '#2a8fb8'); grad.addColorStop(0.5, '#1f7aa8'); grad.addColorStop(1, '#155e86'); }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // latitude ink lines
  ctx.strokeStyle = 'rgba(255,244,214,0.16)';
  ctx.lineWidth = 1;
  for (let y = 60; y < H; y += 72) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, y + Math.sin(x / 140 + y) * 5);
    ctx.stroke();
  }
  for (let x = 70; x < W; x += 110) {
    ctx.beginPath();
    for (let y = 0; y <= H; y += 32) ctx.lineTo(x + Math.sin(y / 160 + x) * 5, y);
    ctx.stroke();
  }

  // parchment islands with ink coasts
  const islands = [[150, 130, 90], [1080, 110, 120], [950, 560, 80], [180, 580, 70], [640, 90, 55]];
  for (const [ix, iy, r] of islands) {
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.35) {
      const rr = r * (0.78 + 0.22 * Math.sin(a * 3 + ix));
      const px = ix + Math.cos(a) * rr * 1.35;
      const py = iy + Math.sin(a) * rr * 0.62;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(246,222,168,0.26)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawCompassRose(ctx, 1150, 620, 62, t * 0.02);

  // big warm sun glow, top-left, so the whole chart reads bright
  const sun = ctx.createRadialGradient(150, 60, 10, 150, 60, 520);
  sun.addColorStop(0, mood === 'boss' ? 'rgba(255,150,120,0.55)' : 'rgba(255,236,170,0.65)');
  sun.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 760, 560);
  ctx.beginPath(); ctx.arc(150, 60, 42, 0, 6.29);
  ctx.fillStyle = mood === 'boss' ? '#ffb59a' : '#fff3c4'; ctx.fill();
  // god rays fanning across the water
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#fff7d6';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(150, 60);
    ctx.lineTo(360 + i * 220, H);
    ctx.lineTo(470 + i * 220, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // bright foam shore the fighters stand on
  const shore = ctx.createLinearGradient(0, 392, 0, 492);
  shore.addColorStop(0, 'rgba(255,240,200,0.0)');
  shore.addColorStop(0.35, mood === 'boss' ? 'rgba(255,190,160,0.30)' : 'rgba(255,240,200,0.34)');
  shore.addColorStop(1, 'rgba(255,240,200,0.0)');
  ctx.fillStyle = shore;
  ctx.fillRect(0, 392, W, 100);

  // moon + lantern glow
  const moon = ctx.createRadialGradient(1120, 90, 4, 1120, 90, 130);
  moon.addColorStop(0, 'rgba(255,240,200,0.85)');
  moon.addColorStop(0.25, 'rgba(255,230,170,0.25)');
  moon.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(960, 0, 320, 260);
  ctx.beginPath(); ctx.arc(1120, 90, 30, 0, 6.29);
  ctx.fillStyle = '#f4e3b2'; ctx.fill();
  ctx.beginPath(); ctx.arc(1112, 84, 7, 0, 6.29);
  ctx.fillStyle = 'rgba(190,160,110,0.5)'; ctx.fill();
  ctx.beginPath(); ctx.arc(1132, 100, 5, 0, 6.29); ctx.fill();

  // waves along the floor
  ctx.strokeStyle = 'rgba(200,240,255,0.45)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = H - 26 - row * 18 + Math.sin(x / 55 + t * 1.4 + row * 2) * 5;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // drifting ash / plankton
  ctx.fillStyle = 'rgba(255,230,190,0.5)';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + t * (6 + (i % 5) * 3)) % W;
    const y = (i * 97 + Math.sin(t + i) * 14 + H) % H;
    ctx.globalAlpha = 0.12 + 0.25 * ((i * 7) % 10) / 10;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawCompassRose(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = 'rgba(232,213,163,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, 6.29); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? r : r * 0.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.lineTo(Math.cos(a + 0.16) * len * 0.72, Math.sin(a + 0.16) * len * 0.72);
    ctx.lineTo(Math.cos(a - 0.16) * len * 0.72, Math.sin(a - 0.16) * len * 0.72);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(232,185,60,0.5)' : 'rgba(232,213,163,0.3)';
    ctx.fill();
  }
  ctx.restore();
}

// The cartographer: hooded, lantern in one hand, chart-scroll in the other.
export function drawHero(ctx, x, y, scale, t, hurt = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 4);
  ctx.scale(scale, scale);
  // shadow
  ctx.beginPath(); ctx.ellipse(0, 96, 52, 12, 0, 0, 6.29);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  // cloak
  const cloak = ctx.createLinearGradient(0, -70, 0, 95);
  cloak.addColorStop(0, hurt > 0 ? '#c94f66' : '#2f7fb8');
  cloak.addColorStop(1, '#1b4f7a');
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.bezierCurveTo(38, -70, 46, -10, 54, 92);
  ctx.quadraticCurveTo(28, 78, 12, 92);
  ctx.quadraticCurveTo(0, 80, -12, 92);
  ctx.quadraticCurveTo(-28, 78, -54, 92);
  ctx.bezierCurveTo(-46, -10, -38, -70, 0, -78);
  ctx.fillStyle = cloak; ctx.fill();
  ctx.strokeStyle = 'rgba(232,185,60,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  // sash + belt
  ctx.fillStyle = '#b8452e';
  ctx.fillRect(-30, 6, 60, 12);
  ctx.fillStyle = '#e8b93c';
  ctx.fillRect(-7, 4, 14, 16);
  // hood + face
  ctx.beginPath(); ctx.arc(0, -58, 30, 0, 6.29);
  ctx.fillStyle = '#2a6ea3'; ctx.fill();
  ctx.strokeStyle = 'rgba(232,185,60,0.8)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -54, 19, 0, 6.29);
  ctx.fillStyle = '#e8c39a'; ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(-7, -56, 2.6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -56, 2.6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -46, 6, 0.25, Math.PI - 0.25); ctx.stroke();
  // hair strands
  ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-17, -66); ctx.quadraticCurveTo(-22, -30, -16, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(17, -66); ctx.quadraticCurveTo(22, -30, 16, -8); ctx.stroke();
  // lantern arm (right)
  ctx.strokeStyle = '#2f7fb8'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -22); ctx.quadraticCurveTo(58, -8, 66, 18); ctx.stroke();
  const sway = Math.sin(t * 2.4) * 4;
  ctx.save(); ctx.translate(66 + sway, 34);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 66);
  glow.addColorStop(0, 'rgba(255,190,90,0.75)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(-66, -66, 132, 132);
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 3;
  roundRect(ctx, -13, -16, 26, 34, 5);
  ctx.fillStyle = '#ffca6a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 1, 7, 0, 6.29); ctx.fillStyle = '#fff3c4'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(0, -26); ctx.lineTo(8, -16); ctx.stroke();
  ctx.restore();
  // chart scroll (left)
  ctx.strokeStyle = '#2f7fb8'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(-30, -22); ctx.quadraticCurveTo(-56, -4, -60, 16); ctx.stroke();
  ctx.save(); ctx.translate(-62, 26); ctx.rotate(0.5);
  roundRect(ctx, -9, -26, 18, 52, 8);
  ctx.fillStyle = '#e8d5a3'; ctx.fill();
  ctx.strokeStyle = '#a8843c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,60,30,0.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-5, -14); ctx.quadraticCurveTo(4, -4, -4, 6); ctx.quadraticCurveTo(3, 14, -3, 20); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function eye(ctx, x, y, r, color = '#ffd166') {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fillStyle = color; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, 6.29); ctx.fillStyle = '#14100c'; ctx.fill();
}

// One painter per enemy kind. `flash` whitens the body after a hit.
export function drawEnemy(ctx, enemy, x, y, scale, t) {
  const { kind, hue } = enemy.def;
  const bob = Math.sin(t * 2 + enemy.bob) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.beginPath(); ctx.ellipse(0, 92, 56, 12, 0, 0, 6.29);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  const body = enemy.flash > 0.3 ? '#ffffff' : `hsl(${hue}, 68%, 52%)`;
  const dark = enemy.flash > 0.3 ? '#e2e8f0' : `hsl(${hue}, 60%, 34%)`;
  const light = `hsl(${hue}, 85%, 72%)`;
  // bright rim so silhouettes pop off the sea
  ctx.beginPath(); ctx.arc(0, -6, 86, 0, 6.29);
  const halo = ctx.createRadialGradient(0, -6, 20, 0, -6, 86);
  halo.addColorStop(0, `hsla(${hue}, 90%, 78%, 0.38)`);
  halo.addColorStop(1, `hsla(${hue}, 90%, 78%, 0)`);
  ctx.fillStyle = halo; ctx.fill();

  if (kind === 'wraith') {
    ctx.beginPath();
    ctx.moveTo(0, -84);
    ctx.bezierCurveTo(44, -80, 50, -10, 44, 60);
    for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(34 - i * 17, 84, 24 - i * 17, 58);
    ctx.bezierCurveTo(-50, -10, -44, -80, 0, -84);
    ctx.fillStyle = body; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(0, -52, 24, 0, 6.29); ctx.fillStyle = dark; ctx.fill();
    eye(ctx, -9, -54, 5, '#aef3ff'); eye(ctx, 9, -54, 5, '#aef3ff');
    ctx.strokeStyle = light; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-40, -6); ctx.quadraticCurveTo(-66, 8, -58, 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -6); ctx.quadraticCurveTo(66, 8, 58, 34); ctx.stroke();
  } else if (kind === 'brute') {
    ctx.beginPath(); ctx.ellipse(0, 6, 58, 72, 0, 0, 6.29); ctx.fillStyle = body; ctx.fill();
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, r = 26 + (i % 4) * 10;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 1.15 + 4, 8 + (i % 3) * 3, 0, 6.29);
      ctx.fillStyle = i % 2 ? dark : light; ctx.fill();
    }
    eye(ctx, -16, -34, 6); eye(ctx, 16, -34, 6);
    ctx.strokeStyle = '#14100c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -8, 18, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.fillStyle = '#e8d5a3';
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(dx - 4, 2); ctx.lineTo(dx, 14); ctx.lineTo(dx + 4, 2); ctx.fill(); }
  } else if (kind === 'squid') {
    ctx.beginPath();
    ctx.moveTo(0, -88);
    ctx.bezierCurveTo(38, -70, 42, -18, 30, 8);
    ctx.lineTo(-30, 8);
    ctx.bezierCurveTo(-42, -18, -38, -70, 0, -88);
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const sx = -28 + i * 14;
      ctx.beginPath();
      ctx.moveTo(sx, 8);
      ctx.quadraticCurveTo(sx + Math.sin(t * 3 + i * 1.7) * 16, 44, sx + Math.cos(t * 2.4 + i) * 20, 78);
      ctx.stroke();
    }
    eye(ctx, -14, -34, 8, '#ffe9a8'); eye(ctx, 14, -34, 8, '#ffe9a8');
    ctx.beginPath(); ctx.arc(0, -8, 7, 0, 6.29); ctx.fillStyle = dark; ctx.fill();
  } else if (kind === 'scribe') {
    ctx.beginPath();
    ctx.moveTo(0, -80); ctx.bezierCurveTo(36, -72, 42, 20, 48, 90);
    ctx.lineTo(-48, 90); ctx.bezierCurveTo(-42, 20, -36, -72, 0, -80);
    ctx.fillStyle = body; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -54, 23, 0, 6.29); ctx.fillStyle = '#d9c9a8'; ctx.fill();
    eye(ctx, -8, -56, 4, '#5a3a1a'); eye(ctx, 8, -56, 4, '#5a3a1a');
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, -40); ctx.lineTo(8, -40); ctx.stroke();
    // open ledger
    ctx.save(); ctx.translate(0, 22);
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(-30, -28, -44, -16); ctx.lineTo(-44, 22); ctx.quadraticCurveTo(-22, 12, 0, 20); ctx.closePath();
    ctx.fillStyle = '#e8d5a3'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(30, -28, 44, -16); ctx.lineTo(44, 22); ctx.quadraticCurveTo(22, 12, 0, 20); ctx.closePath();
    ctx.fillStyle = '#dcc491'; ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,0.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-36, -6 + i * 9); ctx.lineTo(-8, -10 + i * 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -10 + i * 9); ctx.lineTo(36, -6 + i * 9); ctx.stroke();
    }
    ctx.restore();
    // quill
    ctx.strokeStyle = '#f4e3b2'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(38, 6); ctx.quadraticCurveTo(62, -26, 58, -52); ctx.stroke();
  } else if (kind === 'knight') {
    ctx.beginPath();
    ctx.moveTo(-34, 90); ctx.lineTo(-30, -20); ctx.quadraticCurveTo(0, -38, 30, -20); ctx.lineTo(34, 90); ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    // coral helm
    ctx.beginPath(); ctx.arc(0, -52, 27, Math.PI, 0); ctx.lineTo(27, -30); ctx.lineTo(-27, -30); ctx.closePath();
    ctx.fillStyle = dark; ctx.fill();
    ctx.strokeStyle = light; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const dx of [-18, -6, 6, 18]) {
      ctx.beginPath(); ctx.moveTo(dx, -74); ctx.quadraticCurveTo(dx * 1.5, -96, dx * 1.9, -108 + Math.abs(dx)); ctx.stroke();
    }
    ctx.fillStyle = '#14100c'; ctx.fillRect(-18, -48, 36, 7);
    eye(ctx, -9, -44, 3.5, '#ff8fa3'); eye(ctx, 9, -44, 3.5, '#ff8fa3');
    // shield + spear
    ctx.beginPath();
    ctx.moveTo(-58, -18); ctx.lineTo(-26, -26); ctx.lineTo(-26, 34); ctx.quadraticCurveTo(-42, 52, -58, 34); ctx.closePath();
    ctx.fillStyle = light; ctx.fill();
    ctx.strokeStyle = '#e8b93c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(46, 70); ctx.lineTo(58, -78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(58, -96); ctx.lineTo(48, -72); ctx.lineTo(68, -72); ctx.closePath();
    ctx.fillStyle = '#cfd8e3'; ctx.fill();
  } else if (kind === 'serpent') {
    ctx.strokeStyle = body; ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-52, 78);
    ctx.bezierCurveTo(-10, 40, -46, 6, -6, -22);
    ctx.bezierCurveTo(24, -42, 18, -66, 34, -80);
    ctx.stroke();
    ctx.strokeStyle = light; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-46, 66); ctx.bezierCurveTo(-8, 32, -38, 2, -2, -26); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(42, -84, 24, 16, 0.4, 0, 6.29); ctx.fillStyle = body; ctx.fill();
    eye(ctx, 48, -90, 5, '#c8ffb0');
    ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(62, -78); ctx.lineTo(80, -72); ctx.moveTo(80, -72); ctx.lineTo(86, -80); ctx.moveTo(80, -72); ctx.lineTo(88, -66); ctx.stroke();
    ctx.fillStyle = '#e8d5a3';
    ctx.beginPath(); ctx.moveTo(52, -70); ctx.lineTo(56, -58); ctx.lineTo(60, -70); ctx.fill();
  } else if (kind === 'widow') {
    ctx.beginPath(); ctx.ellipse(0, 26, 42, 52, 0, 0, 6.29); ctx.fillStyle = body; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -38, 26, 0, 6.29); ctx.fillStyle = dark; ctx.fill();
    // bell skirt markings
    ctx.strokeStyle = '#e8b93c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 22, 26, 0.4, Math.PI - 0.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 40, 18, 0.4, Math.PI - 0.4); ctx.stroke();
    eye(ctx, -10, -42, 5, '#ffb3d9'); eye(ctx, 10, -42, 5, '#ffb3d9');
    eye(ctx, -20, -30, 3.5, '#ffb3d9'); eye(ctx, 20, -30, 3.5, '#ffb3d9');
    ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const ly = -6 + i * 24;
        ctx.beginPath();
        ctx.moveTo(side * 34, ly);
        ctx.quadraticCurveTo(side * 72, ly - 22, side * 78, ly + 34);
        ctx.stroke();
      }
    }
  } else if (kind === 'moth') {
    // great glowing wings, a lantern-belly, feathery antennae
    for (const side of [-1, 1]) {
      ctx.save(); ctx.scale(side, 1); ctx.rotate(-0.25 + Math.sin(t * 6) * 0.08);
      ctx.beginPath(); ctx.ellipse(52, -34, 52, 26, -0.5, 0, 6.29);
      ctx.fillStyle = light; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(44, 8, 40, 20, 0.5, 0, 6.29);
      ctx.fillStyle = body; ctx.fill();
      ctx.beginPath(); ctx.arc(66, -44, 11, 0, 6.29); ctx.fillStyle = '#fff3c4'; ctx.fill();
      ctx.beginPath(); ctx.arc(66, -44, 5, 0, 6.29); ctx.fillStyle = dark; ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(0, 6, 24, 58, 0, 0, 6.29); ctx.fillStyle = dark; ctx.fill();
    const belly = ctx.createRadialGradient(0, 26, 2, 0, 26, 34);
    belly.addColorStop(0, 'rgba(255,220,130,0.95)'); belly.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = belly; ctx.beginPath(); ctx.arc(0, 26, 34, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -52, 22, 0, 6.29); ctx.fillStyle = body; ctx.fill();
    eye(ctx, -9, -55, 6, '#fff3c4'); eye(ctx, 9, -55, 6, '#fff3c4');
    ctx.strokeStyle = light; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 8, -70);
      ctx.quadraticCurveTo(side * 30, -96, side * 44, -92); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(side * (16 + i * 9), -82 - i * 4);
        ctx.lineTo(side * (22 + i * 9), -70 - i * 4); ctx.stroke();
      }
    }
  } else { // keeper — the boss, a giant chart-golem with a compass crown
    const robe = ctx.createLinearGradient(0, -60, 0, 95);
    robe.addColorStop(0, enemy.flash > 0.3 ? '#ffffff' : '#6d5bd0');
    robe.addColorStop(1, enemy.flash > 0.3 ? '#e2e8f0' : '#3d2f8f');
    ctx.beginPath();
    ctx.moveTo(-54, 92); ctx.lineTo(-46, -28); ctx.quadraticCurveTo(-30, -50, 0, -50);
    ctx.quadraticCurveTo(30, -50, 46, -28); ctx.lineTo(54, 92); ctx.closePath();
    ctx.fillStyle = robe; ctx.fill();
    ctx.strokeStyle = 'rgba(232,185,60,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    // gold sash across the robe
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(184,69,46,0.9)';
    ctx.beginPath();
    ctx.moveTo(-54, 34); ctx.lineTo(54, -6); ctx.lineTo(54, 16); ctx.lineTo(-54, 56); ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(232,213,163,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-42, -6 + i * 26);
      ctx.quadraticCurveTo(0, 6 + i * 26, 42, -6 + i * 26);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, -66, 34, 0, 6.29); ctx.fillStyle = '#54449e'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,185,60,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    drawCompassRose(ctx, 0, -112, 30, t * 0.3);
    eye(ctx, -13, -70, 6, '#ffb35c'); eye(ctx, 13, -70, 6, '#ffb35c');
    ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -50, 14, 0.25, Math.PI - 0.25); ctx.stroke();
    // atlas tome in one hand, ink quill-spear in the other
    ctx.save(); ctx.translate(-66, 26); ctx.rotate(-0.2);
    roundRect(ctx, -26, -32, 52, 64, 4);
    ctx.fillStyle = '#5a2e22'; ctx.fill();
    ctx.strokeStyle = '#e8b93c'; ctx.lineWidth = 3; ctx.stroke();
    drawCompassRose(ctx, 0, 0, 17, 0);
    ctx.restore();
    ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(58, 78); ctx.lineTo(76, -84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(76, -108); ctx.lineTo(64, -80); ctx.lineTo(88, -80); ctx.closePath();
    ctx.fillStyle = '#f4e3b2'; ctx.fill();
  }
  ctx.restore();
}

// Small glyphs for cards, nodes and relics, drawn in a 48x48 box at (x,y).
export function drawGlyph(ctx, glyph, x, y, size, color = '#f4e3b2') {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 48;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const P = {
    slash() { ctx.beginPath(); ctx.moveTo(-14, 16); ctx.quadraticCurveTo(2, -2, 16, -16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 18); ctx.quadraticCurveTo(8, 4, 18, -6); ctx.globalAlpha = 0.55; ctx.stroke(); ctx.globalAlpha = 1; },
    shield() { ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(15, -11); ctx.lineTo(15, 4);
      ctx.quadraticCurveTo(15, 15, 0, 19); ctx.quadraticCurveTo(-15, 15, -15, 4); ctx.lineTo(-15, -11); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 19); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; },
    compass() { ctx.beginPath(); ctx.arc(0, 0, 17, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(5, 5); ctx.lineTo(0, 1); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill(); },
    lantern() { roundRect(ctx, -10, -13, 20, 27, 4); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, -13); ctx.lineTo(0, -20); ctx.lineTo(6, -13); ctx.stroke(); },
    salt() { for (const [dx, dy] of [[-9, 10], [0, -2], [9, 10], [-4, -13], [6, -12]]) {
      ctx.beginPath(); ctx.moveTo(dx, dy - 7); ctx.lineTo(dx + 6, dy + 5); ctx.lineTo(dx - 6, dy + 5); ctx.closePath(); ctx.stroke(); } },
    venom() { ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(13, 2, 10, 10);
      ctx.quadraticCurveTo(7, 19, 0, 19); ctx.quadraticCurveTo(-7, 19, -10, 10);
      ctx.quadraticCurveTo(-13, 2, 0, -18); ctx.stroke();
      ctx.beginPath(); ctx.arc(-3, 8, 3, 0, 6.29); ctx.fill(); },
    eye() { ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, -15, 18, 0);
      ctx.quadraticCurveTo(0, 15, -18, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.29); ctx.fill(); },
    wave() { for (const dy of [-9, 2, 13]) { ctx.beginPath();
      for (let x = -18; x <= 18; x += 4) ctx.lineTo(x, dy + Math.sin(x / 6 + dy) * 4); ctx.stroke(); } },
    wall() { ctx.strokeRect(-17, -13, 34, 27);
      ctx.beginPath(); ctx.moveTo(-17, -4); ctx.lineTo(17, -4); ctx.moveTo(-17, 5); ctx.lineTo(17, 5);
      ctx.moveTo(-6, -13); ctx.lineTo(-6, -4); ctx.moveTo(7, -4); ctx.lineTo(7, 5); ctx.moveTo(-6, 5); ctx.lineTo(-6, 14); ctx.stroke(); },
    gull() { ctx.beginPath(); ctx.moveTo(-18, 2); ctx.quadraticCurveTo(-8, -12, 0, -2);
      ctx.quadraticCurveTo(8, -12, 18, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(2, 8, -3, 15); ctx.stroke(); },
    anchor() { ctx.beginPath(); ctx.arc(0, -13, 5, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 15); ctx.moveTo(-11, -2); ctx.lineTo(11, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, 4); ctx.quadraticCurveTo(-14, 16, 0, 17);
      ctx.quadraticCurveTo(14, 16, 16, 4); ctx.stroke(); },
    sextant() { ctx.beginPath(); ctx.arc(0, -14, 20, 0.5, 2.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-14, 8); ctx.moveTo(0, -14); ctx.lineTo(13, 9); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -14, 4, 0, 6.29); ctx.fill(); },
    spiral() { ctx.beginPath();
      for (let a = 0; a < 12.5; a += 0.3) { const r = 2 + a * 1.25;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke(); },
    fog() { for (const [dy, w] of [[-10, 13], [0, 18], [10, 13]]) {
      ctx.beginPath(); ctx.moveTo(-w, dy); ctx.quadraticCurveTo(0, dy - 7, w, dy); ctx.stroke(); } },
    coral() { ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -4);
      ctx.moveTo(0, 4); ctx.quadraticCurveTo(-12, 0, -14, -13);
      ctx.moveTo(0, -2); ctx.quadraticCurveTo(12, -6, 13, -17);
      ctx.moveTo(0, -4); ctx.quadraticCurveTo(-3, -14, 1, -19); ctx.stroke(); },
    wind() { ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(6, -14, 12, -6);
      ctx.quadraticCurveTo(16, 0, 8, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, 6); ctx.quadraticCurveTo(2, 0, 16, 8); ctx.stroke(); },
    fury() { ctx.beginPath(); ctx.moveTo(2, -19); ctx.lineTo(-9, 2); ctx.lineTo(0, 2);
      ctx.lineTo(-3, 19); ctx.lineTo(11, -3); ctx.lineTo(2, -3); ctx.closePath(); ctx.fill(); },
    bell() { ctx.beginPath(); ctx.moveTo(-13, 12); ctx.quadraticCurveTo(-13, -10, 0, -14);
      ctx.quadraticCurveTo(13, -10, 13, 12); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 16, 4, 0, 6.29); ctx.fill(); },
    storm() { ctx.beginPath(); ctx.arc(-6, -8, 9, 0, 6.29); ctx.arc(7, -8, 10, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2, 2); ctx.lineTo(-8, 16); ctx.moveTo(8, 2); ctx.lineTo(3, 16); ctx.stroke(); },
    atlas() { roundRect(ctx, -15, -17, 30, 34, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 17); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.29); ctx.stroke(); },
    lighthouse() { ctx.beginPath(); ctx.moveTo(-7, 18); ctx.lineTo(-4, -8); ctx.lineTo(4, -8); ctx.lineTo(7, 18); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -13, 5, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-16, -15); ctx.lineTo(-8, -12); ctx.moveTo(16, -15); ctx.lineTo(8, -12); ctx.stroke(); },
    phoenix() { ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(-16, 2, -12, -14);
      ctx.quadraticCurveTo(-5, -4, 0, -8); ctx.quadraticCurveTo(3, -17, 10, -18);
      ctx.quadraticCurveTo(15, -2, 0, 16); ctx.stroke(); },
    kraken() { ctx.beginPath(); ctx.arc(0, -8, 11, Math.PI, 0); ctx.stroke();
      for (const dx of [-11, -4, 4, 11]) { ctx.beginPath(); ctx.moveTo(dx, -8);
        ctx.quadraticCurveTo(dx + 5, 4, dx - 3, 16); ctx.stroke(); } },
    sail() { ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(15, -2, 2, 10); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-13, 16); ctx.quadraticCurveTo(0, 21, 14, 16); ctx.stroke(); },
    page() { roundRect(ctx, -12, -17, 24, 34, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, -8); ctx.lineTo(7, -8); ctx.moveTo(-7, 0); ctx.lineTo(7, 0);
      ctx.moveTo(-7, 8); ctx.lineTo(3, 8); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; },
    sword() { ctx.beginPath(); ctx.moveTo(-13, 13); ctx.lineTo(10, -10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -16); ctx.lineTo(16, -16); ctx.lineTo(16, -10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(-4, 10); ctx.stroke(); },
    skull() { ctx.beginPath(); ctx.arc(0, -4, 14, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      ctx.strokeRect(-8, 6, 16, 9);
      ctx.beginPath(); ctx.arc(-6, -3, 3.6, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -3, 3.6, 0, 6.29); ctx.fill(); },
    flame() { ctx.beginPath(); ctx.moveTo(0, 17); ctx.quadraticCurveTo(-14, 4, -7, -8);
      ctx.quadraticCurveTo(-3, -2, 0, -5); ctx.quadraticCurveTo(2, -14, 8, -18);
      ctx.quadraticCurveTo(14, -2, 0, 17); ctx.stroke(); },
    coin() { ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; },
    question() { ctx.font = 'bold 36px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 2); },
    crown() { ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(-18, -8); ctx.lineTo(-7, 2);
      ctx.lineTo(0, -14); ctx.lineTo(7, 2); ctx.lineTo(18, -8); ctx.lineTo(16, 12); ctx.closePath(); ctx.stroke(); },
    key() { ctx.beginPath(); ctx.arc(-8, -8, 8, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(15, 15); ctx.moveTo(8, 8); ctx.lineTo(15, 4);
      ctx.moveTo(12, 12); ctx.lineTo(18, 9); ctx.stroke(); },
    amulet() { ctx.beginPath(); ctx.arc(0, 4, 11, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -4); ctx.quadraticCurveTo(0, -20, 11, -4); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 4, 4.5, 0, 6.29); ctx.fill(); },
    inkwell() { ctx.beginPath(); ctx.moveTo(-11, 16); ctx.lineTo(-8, -4); ctx.lineTo(8, -4); ctx.lineTo(11, 16); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -6); ctx.quadraticCurveTo(14, -16, 12, -20); ctx.stroke(); },
    feather() { ctx.beginPath(); ctx.moveTo(-12, 16); ctx.quadraticCurveTo(-10, -8, 13, -17);
      ctx.quadraticCurveTo(12, 6, -12, 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, 16); ctx.lineTo(10, -13); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; },
    heart() { ctx.beginPath(); ctx.moveTo(0, 15); ctx.quadraticCurveTo(-19, 0, -13, -11);
      ctx.quadraticCurveTo(-6, -18, 0, -9); ctx.quadraticCurveTo(6, -18, 13, -11);
      ctx.quadraticCurveTo(19, 0, 0, 15); ctx.stroke(); },
    thorn() { ctx.beginPath(); ctx.moveTo(-4, 17); ctx.quadraticCurveTo(2, 0, -2, -17); ctx.stroke();
      for (const dy of [-9, 1, 10]) { ctx.beginPath(); ctx.moveTo(0, dy); ctx.lineTo(11, dy - 6); ctx.stroke(); } },
  };
  (P[glyph] || P.question)();
  ctx.restore();
}
