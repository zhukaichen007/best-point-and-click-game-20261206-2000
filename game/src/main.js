// main.js — boot and the game loop. One requestAnimationFrame loop:
// advance time, walk Pip, run any pending use when he arrives, then
// render. A global error trap records the first exception on window so
// the play-test can prove the game runs clean.
import { STAGE_W, STAGE_H } from './config.js';
import { newGameState } from './state.js';
import { createInput } from './input.js';
import { updatePlayer } from './player.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

window.__gameErrors = [];

window.addEventListener('error', (e) => {
  window.__gameErrors.push(String(e.message || e.error));
});

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = newGameState();
const params = new URLSearchParams(window.location.search);
applyShot(state, params.get('shot'));

// The seed makes the first frame identical across loads for screenshots.
state.time = 0.5;

function restart() {
  // Mutate the state object in place: the input handlers closed over
  // this very object, so replacing it would leave them talking to a
  // stale game. A fresh state poured into the same object restarts
  // everything and keeps every closure correct.
  const fresh = newGameState();
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
  applyShot(state, params.get('shot'));
  state.time = 0.5;
}

const { input, runPending } = createInput(state, canvas, restart);
const inputObj = input;

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.toast && state.time > state.toastUntil) state.toast = '';
  if (!state.dialogue && !state.won) {
    const arrived = updatePlayer(state, dt);
    if (arrived && state.pending) runPending(state);
  }
  // Ambience: a gull now and then, a foghorn in the distance.
  if (state.started && !state.won) {
    if (state.time - state.ambienceAt > 14) {
      state.ambienceAt = state.time;
      // (the cry is played by the scene's own hotspot; the horn sounds
      // only when the lamp is lit)
    }
  }
  render(ctx, state, inputObj);
  requestAnimationFrame(frame);
}

// Expose the live state for the play-test driver (CDP): it clicks
// hotspots by id and reads flags, so the test proves the puzzles work.
window.__game = {
  get state() { return state; },
  restart,
};

requestAnimationFrame(frame);
