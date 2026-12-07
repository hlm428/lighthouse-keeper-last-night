// main.js — the loop and the wiring: canvas, state, input, sound, art and HUD.
// One job: run the night. The game starts on the title screen; the first
// click or Enter begins it.
import { VIEW_W, VIEW_H } from './config.js';
import { createState, useHotspot, useInventorySlot, startNight, restartNight, currentStep } from './state.js';
import { createInput, focusedHotspot } from './input.js';
import { SoundBank } from './audio.js';
import { drawScene } from './art.js';
import { drawHUD } from './render.js';
import { applyShot, markShotReady } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);

let state = createState();
const sounds = new SoundBank();
const staged = applyShot(state, params);

const input = createInput(canvas, {
  onHover: (id) => { state.hoverHotspot = id; },
  onFirstGesture: () => sounds.ensure(),
  onHotspot: (id) => actOnHotspot(id),
  onInventorySlot: (slot) => {
    if (state.screen === 'title') return;
    const id = state.inventory[slot];
    if (!id) return;
    sounds.ensure();
    useInventorySlot(state, id);
    sounds.click();
  },
  onActivate: () => {
    if (state.screen === 'title') {
      sounds.ensure();
      startNight(state);
      sounds.click();
      return;
    }
    if (state.screen === 'ending') return;
    actOnHotspot(focusedHotspot(input).id);
  },
  onMute: () => {
    state.muted = sounds.toggleMute();
  },
  onRestart: () => {
    if (state.screen === 'title') return;
    state = restartNight(state);
  },
  onEmptyClick: () => {
    // The title screen promises "click to begin": any click starts the night.
    if (state.screen === 'title') {
      sounds.ensure();
      startNight(state);
      return;
    }
    // Clicking anywhere lowers the telescope view.
    if (state.telescopeView) {
      state.telescopeView = false;
      state.dialogue = 'The ship is still out there. The lamp is the only thing that can reach her.';
    }
  },
});

function playKind(kind) {
  if (kind === 'look') sounds.click();
  else if (kind === 'gear') sounds.gear();
  else if (kind === 'oil') sounds.oil();
  else if (kind === 'light') { sounds.match(); sounds.chime(); }
  else if (kind === 'wrong') sounds.wrong();
  else sounds.click();
}

function actOnHotspot(id) {
  sounds.ensure();
  if (state.screen === 'title') {
    startNight(state);
    return;
  }
  if (state.screen === 'ending') return;
  if (state.telescopeView) {
    state.telescopeView = false;
    state.dialogue = state.shipSeen ? 'The ship is still out there. The lamp is the only thing that can reach her.' : state.dialogue;
    return;
  }
  const result = useHotspot(state, id);
  playKind(result.kind);
}

// The debug hook the verify script drives: the whole state, the screen name
// and the current step, so a real browser can play the night end to end.
window.LK = {
  get state() { return state; },
  screen: () => state.screen,
  step: () => currentStep(state).id,
  useHotspot: (id) => actOnHotspot(id),
  selectItem: (id) => { state.selectedItem = id; },
  restart: () => { state = restartNight(state); },
};

function frame(now) {
  const t = now / 1000;
  drawScene(ctx, state, t);
  drawHUD(ctx, state, t);
  if (staged && !window.__shotReady) markShotReady();
  requestAnimationFrame(frame);
}

canvas.width = VIEW_W;
canvas.height = VIEW_H;
requestAnimationFrame(frame);
