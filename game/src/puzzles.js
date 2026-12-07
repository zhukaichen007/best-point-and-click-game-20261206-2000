// puzzles.js — the story's three jobs, in the order Maren's logbook gives:
// oil the tank, clean the lens, three turns of the crank, then strike
// the match. Each step only works on the thing it belongs to, and each
// wrong pairing answers with a line from Pip, not silence.
import { giveItem, hasItem, takeItem, lampReady, checkWin } from './state.js';
import { startDialogue } from './dialogue.js';
import { sfx } from './audio.js';

export function toast(state, text, seconds = 3) {
  state.toast = text;
  state.toastUntil = state.time + seconds;
}

function say(state, who, text) {
  startDialogue(state, [{ who, text }]);
}

// The shed: locked until Maren hands over the key, then the oil can.
export function useOnShed(state, item) {
  const f = state.flags;
  if (item === 'brassKey' && !f.shedOpen) {
    f.shedOpen = true;
    takeItem(state, 'brassKey');
    sfx.unlock();
    sfx.creak();
    say(state, 'Pip', 'The key turns. Salt air and lamp oil — the can is under the shelf, just like Maren said.');
    return true;
  }
  if (f.shedOpen && !f.oilTaken) {
    f.oilTaken = true;
    giveItem(state, 'oilCan');
    sfx.pickup();
    say(state, 'Pip', 'Oil can, full and heavy. One job down, three to go.');
    return true;
  }
  if (f.oilTaken) {
    say(state, 'Pip', 'Empty shelves and old rope. The oil is already in my pocket.');
    return true;
  }
  say(state, 'Pip', 'Padlocked. Maren keeps the key in her pocket — I should talk to her first.');
  sfx.denied();
  return true;
}

// The rag, hanging by the cottage door.
export function useOnRag(state) {
  if (!state.flags.ragTaken) {
    state.flags.ragTaken = true;
    giveItem(state, 'rag');
    sfx.pickup();
    say(state, 'Pip', 'Maren\u2019s rag. Stiff with salt, but it will take the soot off the lens.');
    return true;
  }
  say(state, 'Pip', 'Just the hook now. The rag is in my pocket.');
  return true;
}

// The oil tank at the foot of the tower.
export function useOnTank(state, item) {
  const f = state.flags;
  if (item === 'oilCan' && !f.tankFilled) {
    f.tankFilled = true;
    takeItem(state, 'oilCan');
    sfx.pour();
    say(state, 'Pip', 'Slow and steady. The gauge needle climbs — the tank is full.');
    return true;
  }
  if (f.tankFilled) {
    say(state, 'Pip', 'Tank full, gauge gold. The lamp has what it needs to burn.');
    return true;
  }
  if (item) {
    say(state, 'Pip', 'That doesn\u2019t belong in the tank. The lamp drinks oil, nothing else.');
    sfx.denied();
    return true;
  }
  say(state, 'Pip', 'The oil tank, bone dry. No oil, no light — and the oil is in the shed.');
  return true;
}

// The logbook on the table: the order of the night, in Maren's hand.
export function useOnLogbook(state) {
  state.flags.logRead = true;
  giveItem(state, 'logbook');
  sfx.pickup();
  startDialogue(state, [
    { who: 'Maren\u2019s logbook', text: '\u201CClean glass, full tank, three turns of the crank — then strike the match. In that order. The lens will not forgive a shortcut.\u201D' },
    { who: 'Pip', text: 'Clean glass. Full tank. Three turns. Then the match. I can remember that.' },
  ]);
  return true;
}

// The matches tin on the table.
export function useOnMatches(state) {
  if (!state.flags.matchesTaken) {
    state.flags.matchesTaken = true;
    giveItem(state, 'matches');
    sfx.pickup();
    say(state, 'Pip', 'Matches, dry in their waxed tin. The last piece of the night.');
    return true;
  }
  say(state, 'Pip', 'The tin is empty now. The matches are in my pocket.');
  return true;
}

// The great lens: soot-black until the rag wipes it.
export function useOnLens(state, item) {
  const f = state.flags;
  if (item === 'rag' && !f.lensClean) {
    f.lensClean = true;
    takeItem(state, 'rag');
    sfx.wipe();
    say(state, 'Pip', 'Pane by pane, the soot comes away. Through the glass I can see the fog — and the sea beyond it.');
    return true;
  }
  if (f.lensClean) {
    say(state, 'Pip', 'Clean glass, clear as creek water. The light will carry for miles now.');
    return true;
  }
  if (item) {
    say(state, 'Pip', 'That would only smear the soot around. The lens wants the rag, nothing rougher.');
    sfx.denied();
    return true;
  }
  say(state, 'Pip', 'The lens is black with soot. No light gets through glass like that — Maren\u2019s rag, by the cottage door.');
  return true;
}

// The crank: three turns raise the wick into the lens.
export function useOnCrank(state) {
  const f = state.flags;
  if (f.crankTurns < 3) {
    f.crankTurns += 1;
    sfx.crank();
    if (f.crankTurns < 3) {
      toast(state, `The crank turns — ${f.crankTurns} of 3. The wick climbs a little higher.`);
    } else {
      say(state, 'Pip', 'Three turns. The wick stands tall in the lens, ready for the match.');
    }
    return true;
  }
  say(state, 'Pip', 'Three turns is the whole of it. Any more and the wick would smoke.');
  return true;
}

// The lamp itself: the last step, and the win.
export function useOnLamp(state, item) {
  const f = state.flags;
  if (f.lampLit) {
    say(state, 'Pip', 'Burning bright and steady. The light is turning over the cove.');
    return true;
  }
  if (item === 'matches') {
    if (!lampReady(state)) {
      const missing = [];
      if (!f.tankFilled) missing.push('a full tank');
      if (!f.lensClean) missing.push('a clean lens');
      if (f.crankTurns < 3) missing.push(`three turns of the crank (${f.crankTurns} done)`);
      say(state, 'Pip', `Not yet. The match would only sputter out — the lamp still needs ${missing.join(', ')}.`);
      sfx.denied();
      return true;
    }
    f.lampLit = true;
    takeItem(state, 'matches');
    sfx.strike();
    setTimeout(() => sfx.horn(), 600);
    setTimeout(() => sfx.win(), 1600);
    checkWin(state);
    startDialogue(state, [
      { who: 'Pip', text: 'The match catches — and the lamp takes it. Light, pouring out over the fog!' },
      { who: 'Maren', text: 'There she is. The light, turning again, like she never left.' },
      { who: 'Pip', text: 'Hear that horn? That\u2019s the Gull Rock supply ship. We brought her home.' },
    ]);
    return true;
  }
  if (item) {
    say(state, 'Pip', 'The lamp only answers to a match. Everything else is already done — or still to do.');
    sfx.denied();
    return true;
  }
  say(state, 'Pip', 'The lamp, dark and waiting. Oil, clean glass, three turns — then a match. Maren\u2019s logbook has the order.');
  return true;
}

// A catch-all for using an item on something it does not fit.
export function wrongUse(state, itemName, targetName) {
  say(state, 'Pip', `The ${itemName} doesn\u2019t fit the ${targetName}. Maren would laugh at me for trying.`);
  sfx.denied();
}
