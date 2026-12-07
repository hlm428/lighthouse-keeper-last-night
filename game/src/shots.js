// shots.js — deterministic staging for the maker's screenshots: the same
// URL the verify script opens (?shot=cover|telescope|chest|ending) puts the
// game in that exact moment, then raises window.__shotReady.
import { LINES } from './config.js';

const STAGES = {
  cover: (state) => {
    state.screen = 'playing';
    state.dialogue = LINES.start;
    state.hoverHotspot = 'telescope';
  },
  telescope: (state) => {
    state.screen = 'playing';
    state.shipSeen = true;
    state.stepIndex = 1;
    state.dialogue = LINES.lookFirst;
    state.telescopeView = true;
  },
  chest: (state) => {
    state.screen = 'playing';
    state.shipSeen = true;
    state.chestOpen = true;
    state.hasLens = true;
    state.inventory = ['key', 'oil', 'lens'];
    state.selectedItem = 'lens';
    state.stepIndex = 2;
    state.dialogue = LINES.chestOpen;
    // R3 close framing: this shot is a close-up of the open chest + lens,
    // not the wide room (body.shot-chest in index.html zooms the canvas
    // onto the chest). Gameplay is untouched: the class only exists on
    // the ?shot=chest staging page.
    document.body.classList.add('shot-chest');
  },
  ending: (state) => {
    state.screen = 'ending';
    state.shipSeen = true;
    state.chestOpen = true;
    state.hasLens = true;
    state.inventory = ['key', 'oil', 'lens'];
    state.oiled = true;
    state.lensFitted = true;
    state.lampLit = true;
    state.shipTurning = true;
    state.stepIndex = 5;
    state.dialogue = LINES.ending;
    state.clicks = 14;
    state.startedAt = performance.now() - 214000;
    state.endedAt = performance.now();
  },
};

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot || !STAGES[shot]) return false;
  STAGES[shot](state);
  return true;
}

// The page is staged and painted once; the verify script waits on this flag.
export function markShotReady() {
  window.__shotReady = true;
}
