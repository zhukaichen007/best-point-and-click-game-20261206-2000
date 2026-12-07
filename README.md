[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000) [![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zhukaichen007/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000) [![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zhukaichen007/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

An original point-and-click adventure. The lamp of Gull Rock lighthouse
went out in a night storm, and the supply ship rounds the rocks at dawn.
Pip, the keeper's apprentice, has one night to bring the light back —
with a brass key, a can of oil, a clean rag and a tin of matches, in the
order Maren's logbook gives.

- **Three painted scenes:** the fog-bound cliff path with Maren's cottage
  and the oil shed, the foot of the tower with its oil tank and logbook,
  and the lamp room with the great sooty lens, the lamp and the crank.
- **Puzzles from the story, not from combining everything:** the shed
  needs Maren's key; the tank drinks only oil; the lens wants only the
  rag; the crank needs exactly three turns; the match strikes only when
  the other three jobs are done. Wrong pairings get an answer from Pip.
- **An NPC who remembers:** Maren's lines change with every job Pip
  finishes — she will not repeat her introduction, and she notices the
  oil, the clean glass and the crank.
- **Feel:** click anywhere and Pip walks there at once; click another
  place mid-walk and he turns on his heel. The cursor always says what
  will answer back ("Talk to Maren", "Use Oil can on the tank").
  Synthesised sounds throughout — gulls, a foghorn, the crank, the
  match, the ship's horn when the light returns. No audio files ship
  with the game; every sound is made by WebAudio.
- **Complete game:** title screen, dialogue, inventory strip, win
  screen with the beam turning over the cove, and restart.

## How to run it

Serve `game/` with any static HTTP server and open `game/index.html`
in desktop Chrome. No network requests, no build step.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## Controls

| Input | Action |
| --- | --- |
| Click ground | Walk there |
| Click a glowing ring | Walk to it and use it |
| Click an inventory slot | Hold that object out (click again to put it away) |
| Click a hotspot while holding an object | Use the object on it |
| Tab | Cycle the places you can use |
| Enter / Space | Use the focused place / advance dialogue |
| 1–5 | Pick an inventory object |
| Esc | Put the object away / advance dialogue |
| R (after the win) | Play again |

## Screenshots

The cover shows the cliff scene mid-conversation with Maren, two
objects in Pip's pockets and the hotspots glowing. The other shots show
the foot of the tower, the lamp room one crank-turn from the light, and
the win — the beam turning over Gull Rock.
