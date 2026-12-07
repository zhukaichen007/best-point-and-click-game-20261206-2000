// inventory.js — the strip along the bottom of the screen. Items are
// picked up by clicking hotspots and used by selecting one, then clicking
// the thing it belongs to. Clicking an empty strip slot, or pressing Esc,
// puts the item away.
import { ITEMS } from './state.js';

export const STRIP = { x: 24, y: 636, slot: 64, gap: 10, h: 64 };

export function slotRect(index) {
  return {
    x: STRIP.x + index * (STRIP.slot + STRIP.gap),
    y: STRIP.y,
    w: STRIP.slot,
    h: STRIP.h,
  };
}

export function slotAt(state, px, py) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

// Draw one item's little picture inside its slot.
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  if (id === 'brassKey') {
    ctx.strokeStyle = '#d8b84a';
    ctx.beginPath();
    ctx.arc(-8, -4, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(16, 6);
    ctx.moveTo(12, 2);
    ctx.lineTo(16, 8);
    ctx.moveTo(8, -2);
    ctx.lineTo(12, 4);
    ctx.stroke();
  } else if (id === 'oilCan') {
    ctx.fillStyle = '#7d8a96';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(-14, -6);
    ctx.quadraticCurveTo(-14, -14, -6, -14);
    ctx.lineTo(6, -14);
    ctx.quadraticCurveTo(14, -14, 14, -6);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a5560';
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(22, -16);
    ctx.stroke();
    ctx.fillStyle = '#c8a84a';
    ctx.fillRect(-6, -18, 12, 5);
  } else if (id === 'rag') {
    ctx.strokeStyle = '#d8d2c2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.lineTo(-10, 12);
    ctx.lineTo(0, 2);
    ctx.lineTo(10, 12);
    ctx.lineTo(14, -12);
    ctx.closePath();
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a63a2e';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-11, -7, 22, 4);
    ctx.strokeStyle = '#e8c49a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(-4, -6);
    ctx.moveTo(2, -14);
    ctx.lineTo(6, -6);
    ctx.stroke();
  } else if (id === 'logbook') {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-13, -12, 26, 24);
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -12, 26, 24);
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(8, -4);
    ctx.moveTo(-8, 2);
    ctx.lineTo(8, 2);
    ctx.moveTo(-8, 8);
    ctx.lineTo(4, 8);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  ctx.save();
  // Panel behind the strip.
  ctx.fillStyle = 'rgba(16, 22, 38, 0.88)';
  ctx.fillRect(0, 624, 1280, 96);
  ctx.strokeStyle = '#d8c690';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 624);
  ctx.lineTo(1280, 624);
  ctx.stroke();
  ctx.fillStyle = '#d8c690';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PIP\u2019S POCKETS', 24, 618 - 8 + 8);
  for (let i = 0; i < state.inventory.length; i++) {
    const it = state.inventory[i];
    const r = slotRect(i);
    const selected = state.selected === it.id;
    ctx.fillStyle = selected ? '#3a2e1a' : '#232a3a';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? '#ffe9a8' : '#5a6a7d';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    drawItemIcon(ctx, it.id, r.x + r.w / 2, r.y + r.h / 2 - 4);
    ctx.fillStyle = '#d8c690';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(it.name, r.x + r.w / 2, r.y + r.h - 6);
  }
  // The selected item's blurb, or the latest toast, on the right.
  ctx.textAlign = 'right';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  const label = state.selected
    ? `${ITEMS[state.selected].name} — ${ITEMS[state.selected].blurb}`
    : state.toast;
  if (label) ctx.fillText(label, 1256, 668);
  ctx.restore();
}
