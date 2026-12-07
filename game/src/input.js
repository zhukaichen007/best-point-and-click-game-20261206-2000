// input.js — mouse and keyboard. The cursor always says what will answer
// back: hovering a hotspot shows its verb, and a held-out inventory item
// changes the verb to "Use X on …". Tab cycles hotspots, Enter uses the
// focused one, number keys pick inventory items, Esc puts things away.
import { hotspotAt, currentScene, useItemOnHotspot } from './scenes.js';
import { walkTo, stopWalking } from './player.js';
import { advanceDialogue } from './dialogue.js';
import { slotAt } from './inventory.js';
import { sfx, ensureAudio } from './audio.js';

export function createInput(state, canvas, restart) {
  const input = {
    mouse: { x: -1, y: -1 },
    hover: null,
    focusIndex: -1,
  };

  function toStage(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  function focusedHotspot() {
    const list = currentScene(state).hotspots(state);
    if (input.focusIndex < 0 || input.focusIndex >= list.length) return null;
    return list[input.focusIndex];
  }

  // Send Pip to a hotspot; when he arrives, use it (with the held item).
  function activate(hotspot) {
    if (!hotspot) return;
    const item = state.selected;
    state.pending = { hotspot, item };
    walkTo(state, hotspot.walkTo.x);
    // Already standing there: use it now.
    if (Math.abs(state.pip.x - hotspot.walkTo.x) <= 26) {
      runPending(state);
    }
  }

  // The pending action, run on arrival. Returns true if it ran.
  function runPending(state) {
    const p = state.pending;
    if (!p) return false;
    state.pending = null;
    stopWalking(state);
    if (p.item) {
      // A held-out item used on a hotspot that takes it: the hotspot
      // handles it; anything else gets a "doesn't fit" line.
      if (useItemOnHotspot(state, p.hotspot, p.item)) return true;
    }
    p.hotspot.onArrive(state, p.item);
    state.selected = null;
    return true;
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toStage(e);
    input.mouse = p;
    if (state.dialogue || !state.started) {
      input.hover = null;
      return;
    }
    input.hover = hotspotAt(state, p.x, p.y);
  });

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    if (!state.started) {
      state.started = true;
      sfx.click();
      return;
    }
    if (state.dialogue) {
      advanceDialogue(state);
      sfx.click();
      return;
    }
    // The win overlay only takes clicks once its dialogue has closed:
    // a click that advances the last line must not restart the game.
    if (state.won) {
      restart();
      return;
    }
    const p = toStage(e);
    // Inventory strip first: clicking a slot selects that item.
    const slot = slotAt(state, p.x, p.y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      state.selected = state.selected === item.id ? null : item.id;
      sfx.click();
      return;
    }
    const hotspot = hotspotAt(state, p.x, p.y);
    if (hotspot) {
      activate(hotspot);
      return;
    }
    // Empty ground: walk there, and drop any pending use.
    if (p.y > 470 && p.y < 624) {
      state.pending = null;
      state.selected = null;
      walkTo(state, p.x);
    } else if (p.y < 470) {
      state.selected = null;
    }
  });

  window.addEventListener('keydown', (e) => {
    ensureAudio();
    if (!state.started && (e.key === 'Enter' || e.key === ' ')) {
      state.started = true;
      sfx.click();
      return;
    }
    if (state.dialogue) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') advanceDialogue(state);
      return;
    }
    if (state.won && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) {
      restart();
      return;
    }
    if (e.key === 'Escape') {
      state.selected = null;
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const list = currentScene(state).hotspots(state);
      input.focusIndex = (input.focusIndex + 1) % list.length;
      input.hover = list[input.focusIndex];
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      const h = focusedHotspot() || input.hover;
      if (h) activate(h);
      return;
    }
    const num = parseInt(e.key, 10);
    if (num >= 1 && num <= state.inventory.length) {
      const item = state.inventory[num - 1];
      state.selected = state.selected === item.id ? null : item.id;
      sfx.click();
    }
  });

  return { input, runPending };
}

// The verb the cursor shows right now.
export function cursorLabel(state, input) {
  if (!state.started || state.dialogue || state.won) return '';
  const h = input.hover;
  if (!h) return '';
  if (state.selected) {
    const item = state.inventory.find((it) => it.id === state.selected);
    const noun = h.label(state).replace(/^(Talk to |Open |Take |Look at |Fill |Clean |Light |Turn |Climb |Enter |Step |Read )/, '');
    return `Use ${item ? item.name : state.selected} on ${noun.toLowerCase()}`;
  }
  return h.label(state);
}
