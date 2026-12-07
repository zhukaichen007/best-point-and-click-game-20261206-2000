// dialogue.js — the dialogue box: one line at a time, click or Enter to
// advance. Lines are plain data; scenes choose which lines to show based
// on the flags, so the NPC remembers what Pip has done.
export function startDialogue(state, lines) {
  if (!lines || lines.length === 0) return;
  state.dialogue = { lines, index: 0 };
}

export function currentLine(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index];
}

// Advance one line. Returns true while dialogue is still open.
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

export function closeDialogue(state) {
  state.dialogue = null;
}

// Maren's introduction, shown once, on the first meeting.
export function marenIntro() {
  return [
    { who: 'Maren', text: 'Pip. You\u2019re awake. Good. The lamp went out in the night storm.' },
    { who: 'Maren', text: 'The supply ship rounds Gull Rock at dawn. No light, no ship. That\u2019s the whole of it.' },
    { who: 'Pip', text: 'Then I\u2019ll light it. What do I need?' },
    { who: 'Maren', text: 'Oil from the shed, a clean lens, three turns of the crank — then a match. My logbook has the order.' },
    { who: 'Maren', text: 'Take the shed key. And mind the gulls. They stole my lunch twice this week.' },
  ];
}

// Maren's lines, chosen by what has already happened. She never repeats
// the introduction once Pip has met her, and she notices each job done.
export function marenLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      { who: 'Maren', text: 'There she is. The light, turning again, like she never left.' },
      { who: 'Maren', text: 'Hear that horn? That\u2019s the Gull Rock supply ship. You brought her home, Pip.' },
      { who: 'Pip', text: 'We did. You taught me the order. I only followed it.' },
      { who: 'Maren', text: 'Then you\u2019re a keeper now, not an apprentice. Don\u2019t forget it.' },
    ];
  }
  if (f.tankFilled && f.lensClean && f.crankTurns >= 3) {
    return [
      { who: 'Maren', text: 'Glass clean, tank full, three turns on the crank. You did read my logbook.' },
      { who: 'Maren', text: 'Then strike the match, Pip. Strike it and don\u2019t look away.' },
    ];
  }
  if (f.tankFilled && f.lensClean) {
    return [
      { who: 'Maren', text: 'Oil in, glass clean. The crank still needs its three turns, mind.' },
      { who: 'Maren', text: 'Three turns raises the wick into the lens. Skip it and the light comes out thin as soup.' },
    ];
  }
  if (f.tankFilled) {
    return [
      { who: 'Maren', text: 'Tank\u2019s full, good. But the lens is still black as a chimney.' },
      { who: 'Maren', text: 'My rag hangs by the cottage door. Wipe every pane, or the light won\u2019t carry past the rocks.' },
    ];
  }
  if (f.oilTaken) {
    return [
      { who: 'Maren', text: 'That\u2019s the oil. Pour it slow into the tank at the foot of the tower.' },
      { who: 'Maren', text: 'And Pip — read the logbook on the table there. My handwriting, my rules. They matter tonight.' },
    ];
  }
  if (f.hasKey) {
    return [
      { who: 'Maren', text: 'The shed key, yes. The oil can is inside, under the shelf.' },
      { who: 'Maren', text: 'Hurry now. The fog is thickening and the ship comes at dawn.' },
    ];
  }
  if (f.metMaren) {
    return [
      { who: 'Maren', text: 'You\u2019re still here? The lamp, Pip. The lamp is dark and the ship is coming.' },
      { who: 'Maren', text: 'Take the shed key from my pocket — the oil can is in the shed.' },
    ];
  }
  return marenIntro();
}

// Pip's own narration when a hotspot has nothing new to say.
export function narration(text) {
  return [{ who: '', text }];
}