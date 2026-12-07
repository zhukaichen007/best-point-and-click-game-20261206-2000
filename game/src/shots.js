// shots.js — deterministic states for the maker's screenshots. A ?shot=
// query in the page URL jumps the game to a staged moment: the cover
// (cliff scene, dialogue open, two objects in the pockets), the lamp
// room mid-puzzle, and the win. These are the game's own states, reached
// through its own code — the screenshots are real renders of it.
import { newGameState, giveItem } from './state.js';
import { startDialogue } from './dialogue.js';

export function applyShot(state, shot) {
  if (!shot) return state;
  if (shot === 'cover') {
    // The cover: Maren mid-conversation, Pip beside her, oil can and
    // matches already in the pockets, hotspots glowing.
    state.started = true;
    state.scene = 'cliff';
    state.pip.x = 420;
    state.pip.tx = 420;
    state.flags.metMaren = true;
    state.flags.hasKey = true;
    giveItem(state, 'oilCan');
    giveItem(state, 'matches');
    startDialogue(state, [
      { who: 'Maren', text: 'Oil from the shed, a clean lens, three turns of the crank — then a match. My logbook has the order.' },
    ]);
    return state;
  }
  if (shot === 'base') {
    // The foot of the tower: tank filled, logbook read, matches in hand.
    state.started = true;
    state.scene = 'base';
    state.pip.x = 560;
    state.pip.tx = 560;
    state.flags.metMaren = true;
    state.flags.shedOpen = true;
    state.flags.oilTaken = true;
    state.flags.tankFilled = true;
    state.flags.logRead = true;
    state.flags.matchesTaken = true;
    giveItem(state, 'matches');
    giveItem(state, 'logbook');
    state.toast = 'Tank full, gauge gold. Up the stairs to the lamp room.';
    state.toastUntil = 99999;
    return state;
  }
  if (shot === 'lamp') {
    // The lamp room: lens cleaned, crank turned twice, lamp waiting.
    state.started = true;
    state.scene = 'lamp';
    state.pip.x = 640;
    state.pip.tx = 640;
    state.flags.metMaren = true;
    state.flags.shedOpen = true;
    state.flags.oilTaken = true;
    state.flags.tankFilled = true;
    state.flags.ragTaken = true;
    state.flags.lensClean = true;
    state.flags.crankTurns = 2;
    state.flags.logRead = true;
    state.flags.matchesTaken = true;
    giveItem(state, 'matches');
    giveItem(state, 'logbook');
    startDialogue(state, [
      { who: 'Pip', text: 'Clean glass. Full tank. One more turn of the crank — then the match.' },
    ]);
    return state;
  }
  if (shot === 'win') {
    // The win: lamp lit, beam turning, Maren's last line on screen.
    state.started = true;
    state.scene = 'cliff';
    state.pip.x = 420;
    state.pip.tx = 420;
    state.flags.metMaren = true;
    state.flags.shedOpen = true;
    state.flags.oilTaken = true;
    state.flags.tankFilled = true;
    state.flags.ragTaken = true;
    state.flags.lensClean = true;
    state.flags.crankTurns = 3;
    state.flags.logRead = true;
    state.flags.matchesTaken = true;
    state.flags.lampLit = true;
    state.won = true;
    state.winTime = 0;
    return state;
  }
  return state;
}
