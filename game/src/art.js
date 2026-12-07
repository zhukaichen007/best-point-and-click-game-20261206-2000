// art.js — every picture in the game is painted here with canvas paths:
// the three scenes, the two characters, the gulls and the light beam.
// No image files ship with the game; the art is code, so the screenshots
// are renders of the game's own drawing.
import { COLORS, mulberry32 } from './config.js';

function sky(ctx, top, mid, horizonY) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonY);
  g.addColorStop(0, top);
  g.addColorStop(1, mid);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, horizonY);
}

function fogBands(ctx, rng, baseY, bands, color) {
  ctx.save();
  for (let i = 0; i < bands; i++) {
    const y = baseY + rng() * 90;
    const x = rng() * 1280;
    const w = 260 + rng() * 420;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.10 + rng() * 0.12;
    ctx.beginPath();
    ctx.ellipse(x, y, w, 26 + rng() * 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function speckle(ctx, rng, n, x0, y0, x1, y1, color, alpha) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    ctx.fillRect(x, y, 2 + rng() * 3, 2 + rng() * 2);
  }
  ctx.restore();
}

function sea(ctx, rng, horizonY) {
  const g = ctx.createLinearGradient(0, horizonY, 0, 620);
  g.addColorStop(0, COLORS.seaLight);
  g.addColorStop(1, COLORS.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY, 1280, 620 - horizonY);
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = horizonY + 18 + i * 14 + rng() * 6;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 40) {
      const yy = y + Math.sin((x + i * 90) * 0.01) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function lighthouseTower(ctx, x, baseY, h, lit) {
  const w = 86;
  ctx.save();
  // Tower body, slightly tapered, with red bands.
  ctx.fillStyle = COLORS.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.lineTo(x - w / 2 + 12, baseY - h);
  ctx.lineTo(x + w / 2 - 12, baseY - h);
  ctx.lineTo(x + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.lighthouseRed;
  ctx.fillRect(x - w / 2 + 4, baseY - h * 0.62, w - 8, h * 0.16);
  ctx.fillRect(x - w / 2 + 8, baseY - h * 0.3, w - 16, h * 0.14);
  // Gallery and lamp room.
  ctx.fillStyle = '#2b2f3a';
  ctx.fillRect(x - 52, baseY - h - 46, 104, 46);
  ctx.fillStyle = lit ? COLORS.lampWarm : '#5a6a7d';
  ctx.fillRect(x - 40, baseY - h - 40, 80, 30);
  ctx.fillStyle = '#1d2433';
  ctx.beginPath();
  ctx.moveTo(x - 56, baseY - h - 46);
  ctx.lineTo(x, baseY - h - 78);
  ctx.lineTo(x + 56, baseY - h - 46);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = COLORS.lampWarm;
    ctx.beginPath();
    ctx.arc(x, baseY - h - 25, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function cottage(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = COLORS.cottageWall;
  ctx.fillRect(x, y - 130, 210, 130);
  ctx.fillStyle = COLORS.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 128);
  ctx.lineTo(x + 105, y - 196);
  ctx.lineTo(x + 226, y - 128);
  ctx.closePath();
  ctx.fill();
  // Warm window, door, chimney.
  ctx.fillStyle = COLORS.lampWarm;
  ctx.fillRect(x + 28, y - 96, 44, 44);
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 28, y - 96, 44, 44);
  ctx.beginPath();
  ctx.moveTo(x + 50, y - 96);
  ctx.lineTo(x + 50, y - 52);
  ctx.moveTo(x + 28, y - 74);
  ctx.lineTo(x + 72, y - 74);
  ctx.stroke();
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(x + 138, y - 88, 44, 88);
  ctx.fillStyle = COLORS.lampWarm;
  ctx.beginPath();
  ctx.arc(x + 182, y - 44, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(x + 168, y - 210, 26, 60);
  ctx.restore();
}

// --- Scene backgrounds -------------------------------------------------

export function drawCliffBackground(ctx, state) {
  const rng = mulberry32(20261206);
  const lit = state.flags.lampLit;
  sky(ctx, COLORS.nightSkyTop, COLORS.nightSkyMid, 400);
  // Stars, and a low moon half-hidden by fog.
  ctx.save();
  ctx.fillStyle = '#dfe6f2';
  for (let i = 0; i < 70; i++) {
    const sx = rng() * 1280;
    const sy = rng() * 300;
    ctx.globalAlpha = 0.25 + rng() * 0.6;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = '#e8e2c8';
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(1050, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  sea(ctx, rng, 400);
  // Moonlight shivering on the water, under the moon.
  ctx.save();
  ctx.fillStyle = 'rgba(232, 226, 200, 0.28)';
  for (let i = 0; i < 12; i++) {
    const y = 410 + i * 9;
    const w = 60 + rng() * 90;
    ctx.fillRect(1050 - w / 2 + (rng() - 0.5) * 30, y, w, 3);
  }
  ctx.restore();
  fogBands(ctx, rng, 380, 6, COLORS.fogBand);
  // Rocky headland on the right, carrying the lighthouse.
  ctx.fillStyle = COLORS.rockDark;
  ctx.beginPath();
  ctx.moveTo(880, 620);
  ctx.lineTo(980, 430);
  ctx.lineTo(1180, 430);
  ctx.lineTo(1280, 560);
  ctx.lineTo(1280, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.rockLight;
  ctx.beginPath();
  ctx.moveTo(980, 430);
  ctx.lineTo(1060, 430);
  ctx.lineTo(1010, 620);
  ctx.lineTo(940, 620);
  ctx.closePath();
  ctx.fill();
  lighthouseTower(ctx, 1080, 440, 300, lit);
  // Grassy cliff top where Pip walks.
  const g = ctx.createLinearGradient(0, 470, 0, 720);
  g.addColorStop(0, '#3d4a35');
  g.addColorStop(1, '#232a1e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, 1280, 250);
  // Worn path from the cottage to the tower.
  ctx.strokeStyle = '#6b5a44';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(180, 540);
  ctx.quadraticCurveTo(480, 510, 760, 535);
  ctx.quadraticCurveTo(900, 545, 980, 520);
  ctx.stroke();
  speckle(ctx, rng, 260, 0, 480, 1280, 700, '#7a8a5a', 0.25);
  cottage(ctx, 90, 600);
  // The oil shed, small and weathered, with its padlock.
  ctx.save();
  ctx.fillStyle = '#7d6a52';
  ctx.fillRect(560, 500, 120, 100);
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(548, 502);
  ctx.lineTo(620, 452);
  ctx.lineTo(692, 502);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(606, 540, 28, 60);
  if (!state.flags.shedOpen) {
    ctx.fillStyle = '#c8a84a';
    ctx.beginPath();
    ctx.arc(620, 540, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Rag on the cottage wall hook.
  if (!state.flags.ragTaken) {
    ctx.save();
    ctx.strokeStyle = '#d8d2c2';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(300, 520);
    ctx.lineTo(300, 556);
    ctx.lineTo(318, 540);
    ctx.lineTo(336, 556);
    ctx.lineTo(336, 520);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  fogBands(ctx, rng, 520, 3, COLORS.fogBand);
}

export function drawBaseBackground(ctx, state) {
  const rng = mulberry32(77001);
  // Stone interior, warm lamplight from a wall sconce.
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#3a3230');
  g.addColorStop(1, '#241f1e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let y = 60; y < 560; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let x = 40; x < 1280; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(0, 560, 1280, 160);
  speckle(ctx, rng, 300, 0, 0, 1280, 720, '#6a5a4a', 0.2);
  // Arched door back out to the cliff.
  ctx.fillStyle = '#17120f';
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.lineTo(60, 300);
  ctx.quadraticCurveTo(140, 210, 220, 300);
  ctx.lineTo(220, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 6;
  ctx.stroke();
  // Winding stairs up to the lamp room.
  ctx.fillStyle = '#5a4a3a';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(1020 + i * 8, 520 - i * 52, 190 - i * 8, 18);
  }
  // The oil tank, with a brass gauge.
  ctx.fillStyle = '#3d4a55';
  ctx.beginPath();
  ctx.ellipse(560, 540, 90, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(470, 380, 180, 160);
  ctx.fillStyle = state.flags.tankFilled ? '#c8a84a' : '#2b333c';
  ctx.beginPath();
  ctx.arc(560, 430, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8a84a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(560, 430, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d8c690';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 560, 470);
  // Table with the logbook and the matches tin.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(760, 500, 200, 18);
  ctx.fillRect(780, 518, 14, 42);
  ctx.fillRect(926, 518, 14, 42);
  if (!state.flags.logRead) {
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.translate(810, 478);
    ctx.rotate(-0.06);
    ctx.fillRect(0, 0, 70, 22);
    ctx.restore();
  }
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#a63a2e';
    ctx.fillRect(880, 472, 46, 28);
    ctx.fillStyle = '#d8c690';
    ctx.fillRect(884, 476, 38, 6);
  }
  // Wall sconce glow.
  const glow = ctx.createRadialGradient(1120, 180, 10, 1120, 180, 260);
  glow.addColorStop(0, 'rgba(255, 217, 138, 0.35)');
  glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(860, 0, 420, 440);
  ctx.fillStyle = COLORS.lampWarm;
  ctx.beginPath();
  ctx.arc(1120, 180, 12, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLampBackground(ctx, state) {
  const rng = mulberry32(99002);
  const lit = state.flags.lampLit;
  // Round lamp room: dark brass walls, ring windows on the fog.
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#2e2a26');
  g.addColorStop(1, '#191614');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  // Windows: three arched panes looking out on fog and sea.
  const windows = [180, 640, 1100];
  for (const wx of windows) {
    ctx.fillStyle = lit ? '#ffe9a8' : '#7d93a8';
    ctx.beginPath();
    ctx.moveTo(wx - 70, 420);
    ctx.lineTo(wx - 70, 180);
    ctx.quadraticCurveTo(wx, 110, wx + 70, 180);
    ctx.lineTo(wx + 70, 420);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2e22';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx, 130);
    ctx.lineTo(wx, 420);
    ctx.moveTo(wx - 70, 280);
    ctx.lineTo(wx + 70, 280);
    ctx.stroke();
  }
  fogBands(ctx, rng, 200, 4, 'rgba(200, 214, 228, 0.5)');
  // Floor.
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 140, 560);
    ctx.lineTo(i * 140 - 40, 720);
    ctx.stroke();
  }
  // The great lens in its brass frame, centre stage.
  ctx.save();
  ctx.translate(640, 330);
  ctx.fillStyle = '#6a5a34';
  ctx.fillRect(-150, -130, 300, 300);
  ctx.fillStyle = state.flags.lensClean ? 'rgba(190, 225, 245, 0.75)' : 'rgba(70, 66, 58, 0.9)';
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8a84a';
  ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
    ctx.lineTo(Math.cos(a) * 118, Math.sin(a) * 118);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.lensClean) {
    ctx.fillStyle = 'rgba(40, 36, 28, 0.55)';
    ctx.beginPath();
    ctx.arc(-30, -20, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(40, 30, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = COLORS.lampWarm;
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // The lamp beneath the lens, and the crank wheel beside it.
  ctx.fillStyle = '#2b2f3a';
  ctx.fillRect(600, 470, 80, 60);
  ctx.fillStyle = lit ? COLORS.lampWarm : '#5a4a3a';
  ctx.beginPath();
  ctx.ellipse(640, 462, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(920, 500, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(920, 500);
  ctx.lineTo(920 + Math.cos(state.flags.crankTurns * 2.1) * 56, 500 + Math.sin(state.flags.crankTurns * 2.1) * 56);
  ctx.stroke();
  ctx.fillStyle = '#c8a84a';
  ctx.beginPath();
  ctx.arc(920, 500, 12, 0, Math.PI * 2);
  ctx.fill();
  // Stairs down.
  ctx.fillStyle = '#5a4a3a';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(60 + i * 10, 520 - i * 40, 120 - i * 10, 16);
  }
}

// --- Characters ----------------------------------------------------------

export function drawPip(ctx, x, y, face, bob, walking) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * (walking ? 2 : 0));
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const legSwing = walking ? Math.sin(bob * 2) * 6 : 0;
  // Legs.
  ctx.strokeStyle = '#2b2f3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -34);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Coat: a small dark-blue bell shape, readable by silhouette.
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(18, -70, 16, -34);
  ctx.lineTo(-16, -34);
  ctx.quadraticCurveTo(-18, -70, 0, -78);
  ctx.fill();
  // Red scarf — the one bright mark that finds Pip in the fog.
  ctx.strokeStyle = '#c23b2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-10, -70);
  ctx.quadraticCurveTo(0, -64, 12, -70);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8 * face, -68);
  ctx.quadraticCurveTo(16 * face, -58, 12 * face, -46);
  ctx.stroke();
  // Head and cap.
  ctx.fillStyle = '#e8c49a';
  ctx.beginPath();
  ctx.arc(0, -88, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.arc(0, -92, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -94, 26, 5);
  // Face, turned the way he walks.
  ctx.fillStyle = '#1d2433';
  ctx.beginPath();
  ctx.arc(5 * face, -88, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMaren(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long grey shawl over a dark dress; tall, still, unmistakable.
  ctx.fillStyle = '#5a5a60';
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(26, -108, 24, -40);
  ctx.lineTo(20, 0);
  ctx.lineTo(-20, 0);
  ctx.lineTo(-24, -40);
  ctx.quadraticCurveTo(-26, -108, 0, -118);
  ctx.fill();
  ctx.strokeStyle = '#8a8a90';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -60);
  ctx.quadraticCurveTo(0, -52, 22, -60);
  ctx.stroke();
  // Head, grey bun, lined face.
  ctx.fillStyle = '#e0b890';
  ctx.beginPath();
  ctx.arc(0, -128, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8c8c8';
  ctx.beginPath();
  ctx.arc(0, -140, 11, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -142, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2433';
  ctx.beginPath();
  ctx.arc(-5, -128, 2, 0, Math.PI * 2);
  ctx.arc(5, -128, 2, 0, Math.PI * 2);
  ctx.fill();
  // Walking stick, tapping softly as she waits.
  ctx.strokeStyle = '#6b4a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, -60);
  ctx.lineTo(30 + Math.sin(t * 1.2) * 2, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawGull(ctx, x, y, t, phase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2 + phase) * 6);
  ctx.strokeStyle = '#e8e8e8';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const flap = Math.sin(t * 6 + phase) * 0.5;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-5, -6 - flap * 10, 0, 0);
  ctx.quadraticCurveTo(5, -6 - flap * 10, 12, 0);
  ctx.stroke();
  ctx.restore();
}

// The beam itself, sweeping the fog once the lamp is lit.
export function drawBeam(ctx, state) {
  if (!state.flags.lampLit) return;
  const t = state.time;
  const angle = -0.5 + Math.sin(t * 0.35) * 0.45;
  ctx.save();
  ctx.translate(1080, 115);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, 900, 0);
  g.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
  g.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(900, -90);
  ctx.lineTo(900, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
