// player.js — Pip walks. A click sets a target; Pip turns toward it and
// walks until he arrives, then the pending action runs. Clicking somewhere
// else mid-walk retargets at once — walking and using answer together,
// never one after the other.
import { WALK_SPEED, INTERACT_RANGE } from './config.js';
import { sfx } from './audio.js';

export function walkTo(state, x) {
  const pip = state.pip;
  pip.tx = Math.max(40, Math.min(1240, x));
  if (Math.abs(pip.tx - pip.x) > 4) {
    pip.walking = true;
    pip.face = pip.tx > pip.x ? 1 : -1;
  } else {
    pip.walking = false;
  }
}

export function stopWalking(state) {
  state.pip.walking = false;
  state.pip.tx = state.pip.x;
}

// One frame of walking. Returns true when Pip just arrived.
export function updatePlayer(state, dt) {
  const pip = state.pip;
  if (!pip.walking) return false;
  const dx = pip.tx - pip.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    pip.x = pip.tx;
    pip.walking = false;
    return true;
  }
  pip.x += Math.sign(dx) * step;
  pip.bob += dt * 11;
  // Soft footfalls, timed to the bob.
  if (Math.sin(pip.bob * 2) > 0.96) sfx.step();
  return false;
}

// Is Pip close enough to use this hotspot?
export function inRange(state, hotspot) {
  return Math.abs(state.pip.x - hotspot.walkTo.x) <= INTERACT_RANGE;
}
