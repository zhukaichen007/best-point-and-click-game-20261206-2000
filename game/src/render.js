// render.js — one frame of the game: the painted scene, the characters,
// the hotspot markers, Pip, the dialogue box, the inventory strip, and
// the title and win overlays. Everything the screenshots show comes
// from this file.
import { STAGE_W, STAGE_H, COLORS } from './config.js';
import { drawCliffBackground, drawBaseBackground, drawLampBackground, drawPip, drawMaren, drawGull, drawBeam } from './art.js';
import { currentScene } from './scenes.js';
import { currentLine } from './dialogue.js';
import { drawInventoryStrip } from './inventory.js';
import { cursorLabel } from './input.js';

const BACKGROUNDS = {
  cliff: drawCliffBackground,
  base: drawBaseBackground,
  lamp: drawLampBackground,
};

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawHotspotMarkers(ctx, state, input) {
  // The rings stay visible even while a dialogue line is open: the
  // cover shot must show usable hotspots and a dialogue line together.
  if (!state.started || state.won) return;
  const dimmed = !!state.dialogue;
  const t = state.time;
  for (const h of currentScene(state).hotspots(state)) {
    const pulse = 1 + Math.sin(t * 3 + h.x) * 0.15;
    const hovered = !dimmed && input.hover && input.hover.id === h.id;
    ctx.save();
    ctx.globalAlpha = dimmed ? 0.45 : 1;
    ctx.strokeStyle = hovered ? '#ffffff' : COLORS.hotspotRing;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 10 * pulse + (hovered ? 4 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.hotspotRing;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (hovered) {
      ctx.globalAlpha = 0.9;
      ctx.font = 'bold 16px Georgia, serif';
      const label = cursorLabel(state, input);
      const w = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(STAGE_W - w - 28, h.x - w / 2));
      const ly = h.y - 52;
      ctx.fillStyle = 'rgba(16, 22, 38, 0.9)';
      ctx.fillRect(lx - 8, ly - 20, w + 16, 28);
      ctx.strokeStyle = COLORS.uiEdge;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx - 8, ly - 20, w + 16, 28);
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx, ly + 1);
    }
    ctx.restore();
  }
}

function drawDialogueBox(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  ctx.save();
  // Low and short, so the characters stay visible above it: the walk
  // line is 520 and this panel starts at 536.
  const x = 140;
  const y = 536;
  const w = 1000;
  const h = 88;
  ctx.fillStyle = COLORS.uiPanel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLORS.uiEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  if (line.who) {
    ctx.fillStyle = COLORS.lampWarm;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.who, x + 24, y + 24);
  }
  ctx.fillStyle = '#f4ead2';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, line.text, w - 48);
  lines.forEach((ln, i) => ctx.fillText(ln, x + 24, y + 50 + i * 22));
  ctx.fillStyle = '#d8c690';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', x + w - 18, y + h - 10);
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 26, 0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Last Light', STAGE_W / 2, 250);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('of Gull Rock', STAGE_W / 2, 322);
  ctx.fillStyle = COLORS.lampWarm;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A point-and-click tale of fog, oil and one stubborn lamp', STAGE_W / 2, 372);
  ctx.fillStyle = '#d8c690';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click to walk · Click a glowing ring to use it · Pick up objects, then click them in your pockets to use them', STAGE_W / 2, 440);
  ctx.fillText('Tab cycles places to use · Enter uses one · 1–5 pick an object · Esc puts it away', STAGE_W / 2, 468);
  const blink = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click to begin —', STAGE_W / 2, 540);
  ctx.restore();
}

function drawWin(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 26, 0.66)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.lampWarm;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The light is back.', STAGE_W / 2, 300);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The beam turns over Gull Rock, and far out in the fog the supply ship', STAGE_W / 2, 352);
  ctx.fillText('sounds its horn. Pip is a keeper now — not an apprentice.', STAGE_W / 2, 384);
  const blink = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click or press R to play again —', STAGE_W / 2, 452);
  ctx.restore();
}

export function render(ctx, state, input) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  BACKGROUNDS[state.scene](ctx, state);
  if (state.scene === 'cliff') {
    drawBeam(ctx, state);
    // Maren waits by the cottage, and the gulls ride the fog.
    drawMaren(ctx, 330, 520, state.time);
    drawGull(ctx, 820 + Math.sin(state.time * 0.4) * 30, 250, state.time, 0);
    drawGull(ctx, 900 + Math.cos(state.time * 0.3) * 24, 300, state.time, 1.7);
    drawGull(ctx, 760 + Math.sin(state.time * 0.5 + 2) * 20, 330, state.time, 3.1);
  }
  // Pip, always on the walk line.
  const pip = state.pip;
  drawPip(ctx, pip.x, pip.y, pip.face, pip.bob, pip.walking);
  drawHotspotMarkers(ctx, state, input);
  // Scene name, top left.
  ctx.save();
  ctx.fillStyle = 'rgba(16, 22, 38, 0.75)';
  ctx.fillRect(16, 16, 260, 34);
  ctx.strokeStyle = COLORS.uiEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(16, 16, 260, 34);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(currentScene(state).name, 30, 39);
  ctx.restore();
  // Cursor label follows the mouse when it is over empty ground.
  if (state.started && !state.dialogue && !state.won && input.hover) {
    // (the label is drawn with the hovered marker above)
  }
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  if (!state.started) drawTitle(ctx, state);
  if (state.won) drawWin(ctx, state);
}
