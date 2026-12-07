// state.js — the whole game state in one plain object, plus newGame().
// Every puzzle flag lives here so the NPC, the scenes and the win check
// all read the same truth, and restarting is one call.
export function newGameState() {
  return {
    scene: 'cliff',
    started: false, // title screen until the first click / key
    won: false,
    winTime: 0,
    // Pip, the apprentice. x/y are stage coordinates; tx is where he walks to.
    pip: { x: 180, y: 520, tx: 180, face: 1, walking: false, bob: 0 },
    // What Pip carries. Items are { id, name, blurb }.
    inventory: [],
    selected: null, // id of the inventory item held out for use, or null
    // Story flags the NPC remembers and the puzzles read.
    flags: {
      metMaren: false,
      hasKey: false,
      shedOpen: false,
      oilTaken: false,
      tankFilled: false,
      ragTaken: false,
      lensClean: false,
      crankTurns: 0,
      matchesTaken: false,
      lampLit: false,
      logRead: false,
      gullsFed: false,
    },
    // Dialogue currently on screen: { lines: [{who, text}], index } or null.
    dialogue: null,
    // A pending action: { hotspot, item } run when Pip arrives.
    pending: null,
    // One-line narration shown above the inventory strip.
    toast: '',
    toastUntil: 0,
    // Foghorn / gull ambience timers.
    ambienceAt: 0,
    time: 0,
  };
}

// The items Pip can carry, in the order they join the strip.
export const ITEMS = {
  brassKey: { id: 'brassKey', name: 'Brass key', blurb: 'Heavy, warm from Maren\u2019s pocket.' },
  oilCan: { id: 'oilCan', name: 'Oil can', blurb: 'Sloshes. Lamp oil, still good.' },
  rag: { id: 'rag', name: 'Clean rag', blurb: 'Maren\u2019s rag, stiff with salt.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Dry, in a waxed tin.' },
  logbook: { id: 'logbook', name: 'Logbook', blurb: 'Maren\u2019s hand: clean glass, full tank, three turns, then strike.' },
};

export function giveItem(state, id) {
  if (!state.inventory.some((it) => it.id === id)) {
    state.inventory.push(ITEMS[id]);
  }
}

export function hasItem(state, id) {
  return state.inventory.some((it) => it.id === id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((it) => it.id !== id);
  if (state.selected === id) state.selected = null;
}

// The lamp can only be lit when the story's three preparations are done.
export function lampReady(state) {
  return state.flags.tankFilled && state.flags.lensClean && state.flags.crankTurns >= 3;
}

export function checkWin(state) {
  if (state.flags.lampLit && !state.won) {
    state.won = true;
    state.winTime = state.time;
    return true;
  }
  return false;
}
