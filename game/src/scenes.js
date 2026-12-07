// scenes.js — the three places Pip can stand, and everything in them he
// can click. Each hotspot carries its label (the verb the cursor shows),
// where Pip walks to use it, and what happens when he gets there —
// plain looking, or using the inventory item he holds out.
import { giveItem, hasItem, ITEMS } from './state.js';
import { marenLines, marenIntro, startDialogue } from './dialogue.js';
import { sfx } from './audio.js';
import * as puzzles from './puzzles.js';

function look(state, text) {
  startDialogue(state, [{ who: '', text }]);
}

function goTo(state, scene, x) {
  state.scene = scene;
  state.pip.x = x;
  state.pip.tx = x;
  state.pip.walking = false;
  state.pending = null;
  state.dialogue = null;
  sfx.creak();
}

// One hotspot: { id, x, y, r, label(state), walkTo, onArrive(state, item) }.
// onArrive gets the selected inventory item id, or null for a plain click.
export const SCENES = {
  cliff: {
    name: 'The Cliff Path',
    groundY: 520,
    hotspots(state) {
      const f = state.flags;
      return [
        {
          id: 'maren', x: 330, y: 450, r: 52,
          label: () => 'Talk to Maren',
          walkTo: { x: 400 },
          onArrive(s) {
            sfx.click();
            const firstMeeting = !s.flags.metMaren;
            if (firstMeeting) {
              s.flags.metMaren = true;
              s.flags.hasKey = true;
              giveItem(s, 'brassKey');
              startDialogue(s, marenIntro());
              return;
            }
            startDialogue(s, marenLines(s));
          },
        },
        {
          id: 'shed', x: 620, y: 520, r: 58,
          label: () => (f.shedOpen ? (f.oilTaken ? 'Look at the shed' : 'Take the oil can') : 'Open the shed'),
          walkTo: { x: 620 },
          onArrive: (s, item) => puzzles.useOnShed(s, item),
        },
        {
          id: 'rag', x: 318, y: 530, r: 34,
          label: () => (f.ragTaken ? 'Look at the hook' : 'Take the rag'),
          walkTo: { x: 330 },
          onArrive: (s) => puzzles.useOnRag(s),
        },
        {
          id: 'cottage', x: 195, y: 500, r: 70,
          label: () => 'Look at the cottage',
          walkTo: { x: 260 },
          onArrive: (s) => look(s, 'Maren\u2019s cottage, warm light in the window. She has kept this light for forty years — tonight it is my turn.'),
        },
        {
          id: 'gulls', x: 830, y: 300, r: 48,
          label: () => 'Look at the gulls',
          walkTo: { x: 760 },
          onArrive: (s) => {
            sfx.gull();
            look(s, 'Three gulls, riding the fog like it owes them money. Maren says they stole her lunch twice this week.');
          },
        },
        {
          id: 'towerDoor', x: 1080, y: 480, r: 60,
          label: () => 'Enter the lighthouse',
          walkTo: { x: 1010 },
          onArrive: (s) => {
            goTo(s, 'base', 150);
            puzzles.toast(s, 'Inside the tower: oil tank, logbook, stairs up to the lamp.');
          },
        },
      ];
    },
  },

  base: {
    name: 'The Foot of the Tower',
    groundY: 520,
    hotspots(state) {
      const f = state.flags;
      return [
        {
          id: 'tank', x: 560, y: 460, r: 64,
          label: () => (f.tankFilled ? 'Look at the oil tank' : 'Fill the oil tank'),
          walkTo: { x: 560 },
          onArrive: (s, item) => puzzles.useOnTank(s, item),
        },
        {
          id: 'logbook', x: 845, y: 480, r: 40,
          label: () => (f.logRead ? 'Look at the logbook' : 'Read the logbook'),
          walkTo: { x: 845 },
          onArrive: (s) => puzzles.useOnLogbook(s),
        },
        {
          id: 'matches', x: 903, y: 480, r: 36,
          label: () => (f.matchesTaken ? 'Look at the tin' : 'Take the matches'),
          walkTo: { x: 903 },
          onArrive: (s) => puzzles.useOnMatches(s),
        },
        {
          id: 'stairsUp', x: 1130, y: 420, r: 70,
          label: () => 'Climb to the lamp room',
          walkTo: { x: 1060 },
          onArrive: (s) => {
            goTo(s, 'lamp', 200);
            puzzles.toast(s, 'The lamp room: the great lens, the lamp, the crank.');
          },
        },
        {
          id: 'doorOut', x: 140, y: 420, r: 60,
          label: () => 'Step back outside',
          walkTo: { x: 200 },
          onArrive: (s) => {
            goTo(s, 'cliff', 980);
            puzzles.toast(s, 'Back on the cliff path. The fog is thickening.');
          },
        },
      ];
    },
  },

  lamp: {
    name: 'The Lamp Room',
    groundY: 520,
    hotspots(state) {
      const f = state.flags;
      return [
        {
          id: 'lens', x: 640, y: 330, r: 120,
          label: () => (f.lensClean ? 'Look at the lens' : 'Clean the lens'),
          walkTo: { x: 640 },
          onArrive: (s, item) => puzzles.useOnLens(s, item),
        },
        {
          id: 'lamp', x: 640, y: 480, r: 46,
          label: () => (f.lampLit ? 'Look at the lamp' : 'Light the lamp'),
          walkTo: { x: 640 },
          onArrive: (s, item) => puzzles.useOnLamp(s, item),
        },
        {
          id: 'crank', x: 920, y: 500, r: 60,
          label: () => (f.crankTurns >= 3 ? 'Look at the crank' : `Turn the crank (${f.crankTurns}/3)`),
          walkTo: { x: 860 },
          onArrive: (s) => puzzles.useOnCrank(s),
        },
        {
          id: 'window', x: 180, y: 280, r: 70,
          label: () => 'Look out at the fog',
          walkTo: { x: 300 },
          onArrive: (s) => look(s, f.lampLit
            ? 'Through the window, the beam turns over the water — and far out, a ship\u2019s light answers.'
            : 'Fog, and more fog. Somewhere out there the supply ship is feeling its way toward the rocks.'),
        },
        {
          id: 'stairsDown', x: 130, y: 480, r: 56,
          label: () => 'Climb back down',
          walkTo: { x: 190 },
          onArrive: (s) => {
            goTo(s, 'base', 1060);
            puzzles.toast(s, 'Down at the foot of the tower again.');
          },
        },
      ];
    },
  },
};

export function currentScene(state) {
  return SCENES[state.scene];
}

export function hotspotAt(state, px, py) {
  const list = currentScene(state).hotspots(state);
  let best = null;
  let bestD = Infinity;
  for (const h of list) {
    const d = Math.hypot(px - h.x, py - h.y);
    if (d <= h.r && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

// A wrong pairing (an item used on a hotspot that takes no item) is
// answered here, so every click gets a response.
export function useItemOnHotspot(state, hotspot, itemId) {
  const f = state.flags;
  const takesItem = {
    shed: ['brassKey'],
    tank: ['oilCan'],
    lens: ['rag'],
    lamp: ['matches'],
  }[hotspot.id];
  if (takesItem && takesItem.includes(itemId)) return false; // handled by the hotspot itself
  if (takesItem) {
    const itemName = ITEMS[itemId] ? ITEMS[itemId].name : itemId;
    const targetNames = { shed: 'shed', tank: 'oil tank', lens: 'lens', lamp: 'lamp' };
    puzzles.wrongUse(state, itemName, targetNames[hotspot.id] || hotspot.id);
    return true;
  }
  return false;
}
