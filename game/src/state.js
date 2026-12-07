// state.js — the night itself: where the puzzle chain stands, what Mara
// carries, what she has already done (she remembers), and the clock.
// One job: hold the rules and answer "what happens when the player does X".
import { ITEMS, LINES, STEPS } from './config.js';

export function createState() {
  return {
    screen: 'title', // title | playing | ending
    stepIndex: 0, // 0 look, 1 open, 2 oil, 3 lens, 4 light, 5 done
    inventory: ['key', 'oil'],
    selectedItem: null, // id of the selected inventory item, or null
    hasLens: false,
    chestOpen: false,
    oiled: false,
    lensFitted: false,
    lampLit: false,
    shipSeen: false,
    shipTurning: false,
    dialogue: LINES.start,
    clicks: 0,
    startedAt: 0,
    elapsedMs: 0,
    endedAt: 0,
    hoverHotspot: null,
    telescopeView: false, // the circular telescope overlay
    log: [], // Mara's remembered moments, newest last (max 3 shown)
    muted: false,
  };
}

export function currentStep(state) {
  return STEPS[state.stepIndex];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

function remember(state, text) {
  state.log.push(text);
  if (state.log.length > 3) state.log.shift();
}

function advance(state, line) {
  state.stepIndex = Math.min(state.stepIndex + 1, STEPS.length - 1);
  state.dialogue = line;
}

// The heart of the game: a click on a hotspot. Returns nothing; it rewrites
// the state and the caller plays the matching sound by the returned kind.
export function useHotspot(state, id) {
  state.clicks += 1;
  state.telescopeView = false;
  if (state.screen !== 'playing') return { kind: 'none' };

  if (id === 'telescope') {
    if (state.selectedItem === 'lens') {
      state.dialogue = LINES.wrongLensOnTelescope;
      return { kind: 'wrong' };
    }
    if (!state.shipSeen) {
      state.shipSeen = true;
      state.telescopeView = true;
      advance(state, LINES.lookFirst);
      remember(state, 'Saw the ship in the fog.');
      return { kind: 'look' };
    }
    state.telescopeView = true;
    state.dialogue = LINES.lookAgain;
    return { kind: 'look' };
  }

  if (id === 'chest') {
    if (state.chestOpen) {
      state.dialogue = LINES.chestAgain;
      return { kind: 'none' };
    }
    if (state.stepIndex < 1) {
      state.dialogue = LINES.telescopeBefore;
      return { kind: 'wrong' };
    }
    if (state.selectedItem === 'oil') {
      state.dialogue = LINES.wrongOilOnChest;
      return { kind: 'wrong' };
    }
    if (!hasItem(state, 'key')) {
      state.dialogue = LINES.chestLocked;
      return { kind: 'wrong' };
    }
    state.chestOpen = true;
    state.hasLens = true;
    state.inventory = ['key', 'oil', 'lens'];
    advance(state, LINES.chestOpen);
    remember(state, 'Found the spare lens in the chest.');
    return { kind: 'gear' };
  }

  if (id === 'lamp') {
    if (state.stepIndex < 1) {
      state.dialogue = LINES.telescopeBefore;
      return { kind: 'wrong' };
    }
    if (!state.oiled) {
      if (state.selectedItem === 'key') {
        state.dialogue = LINES.wrongKeyOnLamp;
        return { kind: 'wrong' };
      }
      if (state.selectedItem === 'oil' || state.selectedItem === null) {
        state.oiled = true;
        advance(state, LINES.lampOiled);
        remember(state, 'Oiled the lamp wick.');
        return { kind: 'oil' };
      }
      state.dialogue = LINES.lampDry;
      return { kind: 'wrong' };
    }
    if (!state.lensFitted) {
      if (state.selectedItem === 'lens' || state.selectedItem === null) {
        state.lensFitted = true;
        advance(state, LINES.lampFitted);
        remember(state, 'Fitted the spare lens.');
        return { kind: 'gear' };
      }
      state.dialogue = LINES.lampLensFirst;
      return { kind: 'wrong' };
    }
    if (!state.lampLit) {
      state.lampLit = true;
      state.shipTurning = true;
      state.screen = 'ending';
      state.endedAt = performance.now();
      advance(state, LINES.ending);
      remember(state, 'Lit the lamp. The ship turned.');
      return { kind: 'light' };
    }
    state.dialogue = LINES.ending;
    return { kind: 'none' };
  }

  return { kind: 'none' };
}

// Clicking an inventory slot selects (or deselects) that item.
export function useInventorySlot(state, id) {
  if (state.screen !== 'playing') return;
  state.clicks += 1;
  state.selectedItem = state.selectedItem === id ? null : id;
  const item = ITEMS[id];
  state.dialogue = item.blurb;
}

export function startNight(state) {
  state.screen = 'playing';
  state.startedAt = performance.now();
  state.dialogue = LINES.start;
}

export function restartNight(state) {
  const fresh = createState();
  fresh.screen = 'playing';
  fresh.startedAt = performance.now();
  fresh.dialogue = LINES.start;
  return fresh;
}

export function elapsedSeconds(state) {
  if (state.screen === 'title') return 0;
  const end = state.screen === 'ending' ? state.endedAt : performance.now();
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
