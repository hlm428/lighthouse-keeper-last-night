// render.js — everything drawn on top of the painted scene: the dialogue bar
// with Mara's line, the objective, the inventory strip, hover tags, the
// telescope view, and the title and ending screens. One job: the HUD.
import {
  PALETTE, VIEW_W, VIEW_H, DIALOGUE_H, INVENTORY_H, SCENE_BOTTOM,
  HOTSPOTS, ITEMS, TITLE, SUBTITLE, OBJECTIVE_PREFIX,
} from './config.js';
import { currentStep, formatTime, elapsedSeconds } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawDialogueBar(ctx, state) {
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, 0, VIEW_W, DIALOGUE_H);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, DIALOGUE_H - 3, VIEW_W, 3);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'italic 600 15px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MARA — KEEPER OF THE LIGHT', 28, 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '22px Georgia, "Times New Roman", serif';
  ctx.fillText(state.dialogue, 28, 46, 900);
  // Objective, top right.
  const step = currentStep(state);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '600 13px Georgia, serif';
  ctx.fillText(OBJECTIVE_PREFIX.toUpperCase(), 1252, 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  ctx.fillText(step.objective, 1252, 44);
}

function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-14, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(20, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 9);
    ctx.moveTo(19, 0);
    ctx.lineTo(19, 9);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, -18, -8, 34, 26, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(26, -16);
    ctx.lineTo(26, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-6, -16, 12, 8);
    ctx.fillStyle = '#2c4a66';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', -1, 10);
  } else if (id === 'lens') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(190, 230, 245, 0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, state, t) {
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, SCENE_BOTTOM, VIEW_W, INVENTORY_H);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, SCENE_BOTTOM, VIEW_W, 3);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'italic 600 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MARA\u2019S SATCHEL', 28, SCENE_BOTTOM + 18);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click an item to take it in hand — then click where it belongs.', 28, SCENE_BOTTOM + 84);

  state.inventory.forEach((id, i) => {
    const x = 210 + i * 160;
    const y = SCENE_BOTTOM + 52;
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(201, 151, 63, 0.35)' : 'rgba(255, 255, 255, 0.06)';
    rr(ctx, x - 62, y - 34, 124, 68, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassLight : 'rgba(201, 151, 63, 0.5)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x - 62, y - 34, 124, 68, 10);
    ctx.stroke();
    drawItemIcon(ctx, id, x - 28, y);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[id].name, x - 2, y - 8);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`[${i + 1}]`, x - 2, y + 14);
  });

  // Clock, clicks and mute, bottom right.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Night ${formatTime(elapsedSeconds(state))}   ·   ${state.clicks} clicks   ·   ${state.muted ? 'MUTED (M)' : 'SOUND ON (M)'}`, 1252, SCENE_BOTTOM + 52);
  // Mara's remembered moments.
  if (state.log.length > 0) {
    ctx.fillStyle = 'rgba(201, 151, 63, 0.9)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Mara remembers: ' + state.log[state.log.length - 1], 1252, SCENE_BOTTOM + 82);
  }
}

function drawHoverTag(ctx, state) {
  if (!state.hoverHotspot) return;
  const h = HOTSPOTS.find((x) => x.id === state.hoverHotspot);
  if (!h) return;
  ctx.font = '600 17px Georgia, serif';
  const w = Math.max(ctx.measureText(h.name).width, ctx.measureText(h.hint).width) + 28;
  const x = Math.max(12, Math.min(VIEW_W - w - 12, h.labelX - w / 2));
  const y = h.labelY - 58;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, 50, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, 50, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(h.name, x + w / 2, y + 16);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText(h.hint, x + w / 2, y + 36);
}

// The telescope's round view: the fog, the ship, and the rocks below her.
function drawTelescopeView(ctx, state, t) {
  ctx.fillStyle = 'rgba(8, 10, 18, 0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = 640;
  const cy = 330;
  const r = 240;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#2c3358');
  sky.addColorStop(0.6, '#8a6a58');
  sky.addColorStop(1, '#1d3248');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#22394f';
  ctx.fillRect(cx - r, cy + 60, r * 2, r - 60);
  // Fog drifting across the glass.
  for (let i = 0; i < 8; i++) {
    const fx = cx - r + ((i * 137 + t * 12) % (r * 2));
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#c8d4de';
    ctx.beginPath();
    ctx.ellipse(fx, cy + 40 + Math.sin(i * 2.1) * 40, 90, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The ship, big and close now, and the rocks under her bow.
  ctx.fillStyle = '#0d1626';
  ctx.beginPath();
  ctx.moveTo(cx - 150, cy + 150);
  ctx.lineTo(cx - 110, cy + 95);
  ctx.lineTo(cx - 80, cy + 130);
  ctx.lineTo(cx - 40, cy + 100);
  ctx.lineTo(cx + 10, cy + 150);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(cx + 30, cy + 40);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = '#101c2e';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(38, 16);
  ctx.lineTo(-38, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-4, -52, 4, 52);
  ctx.fillStyle = 'rgba(240, 230, 200, 0.9)';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(26, -12);
  ctx.lineTo(0, -12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 60 + i * 40, cy + 62);
    ctx.quadraticCurveTo(cx - 40 + i * 40, cy + 56, cx - 20 + i * 40, cy + 62);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#0a0d14';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 236, 255, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('\u201cThere — a ship in the fog, headed straight for the rocks.\u201d', cx, cy + r + 40);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText('Click anywhere to lower the telescope', cx, cy + r + 66);
}

function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(10, 8, 12, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText('A POINT & CLICK STORY IN ONE LAMP ROOM', 640, 218);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '54px Georgia, serif';
  ctx.fillText(TITLE, 640, 288);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText(SUBTITLE, 640, 330);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Mara has kept this light for forty years. Tonight it goes out for good —', 640, 396);
  ctx.fillText('unless she can light it one last time, and turn the ship in the fog.', 640, 424);
  const pulse = 0.6 + 0.4 * Math.sin(t * 2.4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('Click to begin the last night', 640, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Mouse: click the glowing hotspots  ·  1 / 2 / 3: take an item in hand  ·  Tab / arrows: choose a hotspot, Enter: use it  ·  M: sound  ·  R: start over', 640, 560);
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(10, 14, 24, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 290, 150, 700, 380, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, 290, 150, 700, 380, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText('THE LAST NIGHT', 640, 196);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '40px Georgia, serif';
  ctx.fillText('The Light Is Lit', 640, 252);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('\u201cThere she goes — the beam finds her, and she turns.', 640, 302);
  ctx.fillText('Goodnight, old friend.\u201d  — Mara', 640, 332);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`The night took ${formatTime(elapsedSeconds(state))} and ${state.clicks} clicks.`, 640, 392);
  ctx.fillText('The ship is safe. The light can rest now.', 640, 422);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText('Press R to keep the light one more night', 640, 486);
}

export function drawHUD(ctx, state, t) {
  drawDialogueBar(ctx, state);
  drawInventory(ctx, state, t);
  drawHoverTag(ctx, state);
  if (state.telescopeView) drawTelescopeView(ctx, state, t);
  if (state.screen === 'title') drawTitle(ctx, t);
  if (state.screen === 'ending') drawEnding(ctx, state);
}
