// config.js — the one place for the game's fixed numbers.
// The canvas is a fixed 1280x720 stage; the page scales it to the window.
export const STAGE_W = 1280;
export const STAGE_H = 720;
export const GROUND_Y = 520; // the walk line every scene shares
export const WALK_SPEED = 260; // pixels per second
export const INTERACT_RANGE = 26; // how close Pip must stand to use a hotspot

export const COLORS = {
  nightSkyTop: '#1b2b4a',
  nightSkyMid: '#3a4a6b',
  fogBand: '#8fa3bd',
  seaDeep: '#22384f',
  seaLight: '#4d6f8a',
  rockDark: '#2e2a33',
  rockLight: '#4a4450',
  cottageWall: '#c9b18c',
  cottageRoof: '#7a4a3a',
  lampWarm: '#ffd98a',
  lighthouseWhite: '#e8e2d4',
  lighthouseRed: '#a63a2e',
  ink: '#1d2433',
  paper: '#f4ead2',
  uiPanel: 'rgba(16, 22, 38, 0.88)',
  uiEdge: '#d8c690',
  hotspotRing: '#ffe9a8',
};

// A tiny deterministic RNG so painted textures look the same every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
