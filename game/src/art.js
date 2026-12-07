// art.js — the painted lamp room, drawn fresh every frame on canvas: dusk sea
// through three arched windows, the brass telescope, the sea chest, the great
// lens, and Mara the keeper. One job: draw the world. It never changes state.
import { PALETTE, VIEW_W, VIEW_H, SCENE_TOP, SCENE_BOTTOM, HOTSPOTS } from './config.js';
import { mulberry32, range } from './random.js';

const rng = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: range(rng, 0, VIEW_W), y: range(rng, SCENE_TOP, 300), r: range(rng, 0.6, 1.8), a: range(rng, 0.3, 0.9),
}));
const FOG = Array.from({ length: 14 }, () => ({
  x: range(rng, 0, VIEW_W), y: range(rng, 330, 560), w: range(rng, 120, 300), h: range(rng, 18, 42),
  speed: range(rng, 0.05, 0.22), phase: range(rng, 0, Math.PI * 2), a: range(rng, 0.08, 0.2),
}));
const WAVES = Array.from({ length: 26 }, () => ({
  x: range(rng, 0, VIEW_W), y: range(rng, 400, 600), len: range(rng, 30, 110), a: range(rng, 0.1, 0.3),
}));
const GRAIN = (() => {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const g = c.getContext('2d');
  const gr = mulberry32(7);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = gr() > 0.5 ? 'rgba(255,240,210,0.5)' : 'rgba(0,0,0,0.5)';
    g.fillRect(Math.floor(gr() * 160), Math.floor(gr() * 160), 1, 1);
  }
  return c;
})();

const WINDOWS = [
  { x: 70, w: 330, cx: 235 },
  { x: 470, w: 340, cx: 640 },
  { x: 880, w: 330, cx: 1045 },
];
const WIN_TOP = 150;
const WIN_BOTTOM = 545;
const HORIZON = 400;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function windowPath(ctx, win) {
  const r = win.w / 2;
  ctx.beginPath();
  ctx.moveTo(win.x, WIN_BOTTOM);
  ctx.lineTo(win.x, WIN_TOP);
  ctx.arc(win.cx, WIN_TOP, r, Math.PI, 0);
  ctx.lineTo(win.x + win.w, WIN_BOTTOM);
  ctx.closePath();
}

// The world outside: dusk sky, low sun, sea, fog, rocks and the ship.
function drawExterior(ctx, state, t) {
  const sky = ctx.createLinearGradient(0, SCENE_TOP, 0, HORIZON);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, SCENE_TOP, VIEW_W, HORIZON - SCENE_TOP);

  for (const s of STARS) {
    ctx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * 0.8 + s.x));
    ctx.fillStyle = '#e8ecff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;

  // Low sun sinking into the fog.
  const sun = ctx.createRadialGradient(880, 385, 4, 880, 385, 150);
  sun.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sun.addColorStop(0.4, 'rgba(240, 150, 80, 0.5)');
  sun.addColorStop(1, 'rgba(240, 150, 80, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(700, 220, 360, 330);

  const sea = ctx.createLinearGradient(0, HORIZON, 0, SCENE_BOTTOM);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, HORIZON, VIEW_W, SCENE_BOTTOM - HORIZON);

  ctx.strokeStyle = 'rgba(180, 210, 230, 0.35)';
  ctx.lineWidth = 2;
  for (const w of WAVES) {
    ctx.globalAlpha = w.a;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + Math.sin(t * 0.6 + w.x * 0.01) * 2);
    ctx.quadraticCurveTo(w.x + w.len / 2, w.y - 5, w.x + w.len, w.y + Math.sin(t * 0.6 + w.x * 0.01) * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // The rocks the ship is headed for, and the ship herself.
  ctx.fillStyle = '#0d1626';
  ctx.beginPath();
  ctx.moveTo(560, 470);
  ctx.lineTo(600, 415);
  ctx.lineTo(625, 452);
  ctx.lineTo(660, 420);
  ctx.lineTo(700, 470);
  ctx.closePath();
  ctx.fill();
  drawShip(ctx, state, t, 752, 428, 0.55);

  for (const f of FOG) {
    const x = f.x + Math.sin(t * f.speed + f.phase) * 26;
    ctx.globalAlpha = f.a;
    ctx.fillStyle = PALETTE.fog;
    ellipse(ctx, x, f.y, f.w, f.h);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawShip(ctx, state, t, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (state.shipTurning) ctx.rotate(-0.12 + Math.sin(t * 0.5) * 0.01);
  ctx.fillStyle = '#101c2e';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(38, 16);
  ctx.lineTo(-38, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-4, -52, 4, 52);
  ctx.fillRect(-26, -38, 3, 38);
  ctx.fillStyle = 'rgba(16, 28, 46, 0.9)';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(26, -12);
  ctx.lineTo(0, -12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-26, -38);
  ctx.lineTo(-4, -10);
  ctx.lineTo(-26, -10);
  ctx.closePath();
  ctx.fill();
  if (state.shipTurning) {
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-52, 18);
    ctx.quadraticCurveTo(-90, 26, -120, 20);
    ctx.stroke();
  }
  ctx.restore();
}

// The room: stone walls with three arched windows, a plank floor, warm dark.
function drawRoom(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.beginPath();
  ctx.rect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  for (const win of WINDOWS) windowPath(ctx, win);
  ctx.fill('evenodd');

  ctx.fillStyle = PALETTE.wallDark;
  ctx.beginPath();
  ctx.rect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  for (const win of WINDOWS) windowPath(ctx, win);
  ctx.fill('evenodd');
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, SCENE_TOP, VIEW_W, 26);
  ctx.globalAlpha = 1;

  // Window frames and mullions.
  for (const win of WINDOWS) {
    ctx.strokeStyle = '#2a1c12';
    ctx.lineWidth = 10;
    windowPath(ctx, win);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    windowPath(ctx, win);
    ctx.stroke();
    ctx.strokeStyle = '#2a1c12';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(win.cx, WIN_TOP - win.w / 2 + 8);
    ctx.lineTo(win.cx, WIN_BOTTOM);
    ctx.moveTo(win.x, 320);
    ctx.lineTo(win.x + win.w, 320);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(win.x - 8, WIN_BOTTOM - 6, win.w + 16, 14);
  }

  // Plank floor.
  const floor = ctx.createLinearGradient(0, 545, 0, SCENE_BOTTOM);
  floor.addColorStop(0, PALETTE.floorLight);
  floor.addColorStop(1, PALETTE.floor);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 545, VIEW_W, SCENE_BOTTOM - 545);
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 552 + i * 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(640, 545);
  ctx.lineTo(560, SCENE_BOTTOM);
  ctx.moveTo(640, 545);
  ctx.lineTo(730, SCENE_BOTTOM);
  ctx.stroke();
}

function drawTelescope(ctx, state, t) {
  ctx.save();
  ctx.translate(196, 300);
  ctx.strokeStyle = '#3a2a16';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(-38, 225);
  ctx.moveTo(0, 30);
  ctx.lineTo(4, 228);
  ctx.moveTo(0, 30);
  ctx.lineTo(42, 222);
  ctx.stroke();
  ctx.rotate(-0.42);
  const tube = ctx.createLinearGradient(-70, 0, 70, 0);
  tube.addColorStop(0, PALETTE.brassDark);
  tube.addColorStop(0.5, PALETTE.brassLight);
  tube.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = tube;
  rr(ctx, -72, -13, 144, 26, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(-72, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#bfe6f2';
  ctx.beginPath();
  ctx.arc(-72, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 62, -8, 16, 16, 4);
  ctx.fill();
  ctx.restore();
}

function drawChest(ctx, state) {
  ctx.save();
  ctx.translate(330, 520);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 62, 95, 12);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  rr(ctx, -78, -18, 156, 74, 8);
  ctx.fill();
  ctx.fillStyle = '#7d5230';
  rr(ctx, -78, -18, 156, 22, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,18,8,0.6)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 52, -16);
    ctx.lineTo(i * 52, 54);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-62, -18, 12, 74);
  ctx.fillRect(50, -18, 12, 74);
  if (state.chestOpen) {
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8a5c34';
    rr(ctx, -78, -22, 156, 22, 8);
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, 70);
    glow.addColorStop(0, 'rgba(255, 215, 120, 0.9)');
    glow.addColorStop(1, 'rgba(255, 215, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-70, -80, 140, 140);
    ctx.fillStyle = '#e8d9a0';
    ctx.beginPath();
    ctx.ellipse(0, -8, 22, 14, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,150,70,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -8, 22, 14, -0.4, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, 6, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, 2, 4, 10);
  }
  ctx.restore();
}

function drawLamp(ctx, state, t) {
  ctx.save();
  ctx.translate(1000, 320);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 228, 90, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-16, 130, 32, 100);
  ctx.fillRect(-52, 226, 104, 12);
  // Gears at the base.
  for (const [gx, gy, gr] of [[-58, 168, 20], [58, 178, 16]]) {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.1;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
      ctx.lineTo(gx + Math.cos(a) * (gr + 6), gy + Math.sin(a) * (gr + 6));
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(gx, gy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The Fresnel lens housing.
  ctx.fillStyle = '#2a1c12';
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 0, 84, 0, Math.PI * 2);
  ctx.fill();
  const lit = state.lampLit;
  const glass = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
  if (lit) {
    glass.addColorStop(0, '#fff6d0');
    glass.addColorStop(0.5, '#ffe9a0');
    glass.addColorStop(1, '#d8a848');
  } else if (state.lensFitted) {
    glass.addColorStop(0, '#cfeef8');
    glass.addColorStop(0.6, '#8fc4d8');
    glass.addColorStop(1, '#5d8ba0');
  } else {
    glass.addColorStop(0, '#7d99a8');
    glass.addColorStop(1, '#4a5f6e');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? 'rgba(255, 240, 190, 0.9)' : 'rgba(220, 240, 250, 0.55)';
  ctx.lineWidth = 2;
  for (const r of [18, 34, 50, 66]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-74, 0);
  ctx.lineTo(74, 0);
  ctx.moveTo(0, -74);
  ctx.lineTo(0, 74);
  ctx.stroke();
  const core = lit ? 16 + Math.sin(t * 6) * 2 : 9;
  ctx.fillStyle = lit ? '#fffbe8' : state.oiled ? '#e8c860' : '#8a7a50';
  ctx.beginPath();
  ctx.arc(0, 0, core, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 190);
    glow.addColorStop(0, 'rgba(255, 225, 140, 0.5)');
    glow.addColorStop(1, 'rgba(255, 225, 140, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Mara: white-haired keeper in a dark teal cloak, lantern in hand, standing
// in the middle window's light so she reads by silhouette.
function drawMara(ctx, state, t) {
  ctx.save();
  ctx.translate(640, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 598, 62, 10);
  ctx.fill();
  const sway = Math.sin(t * 0.7) * 2;
  // Cloak.
  const cloak = ctx.createLinearGradient(-40, 380, 50, 600);
  cloak.addColorStop(0, '#2a4a48');
  cloak.addColorStop(1, '#16282a');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-34 + sway, 392);
  ctx.quadraticCurveTo(-52, 500, -46, 596);
  ctx.lineTo(48, 596);
  ctx.quadraticCurveTo(54, 500, 36 + sway, 392);
  ctx.quadraticCurveTo(0, 378, -34 + sway, 392);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (const fx of [-22, 0, 22]) {
    ctx.beginPath();
    ctx.moveTo(fx, 420);
    ctx.quadraticCurveTo(fx + 4, 510, fx - 2, 592);
    ctx.stroke();
  }
  // Warm rim light on her left side.
  ctx.strokeStyle = 'rgba(255, 200, 120, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34 + sway, 392);
  ctx.quadraticCurveTo(-52, 500, -46, 596);
  ctx.stroke();
  // Shawl over the shoulders.
  ctx.fillStyle = '#1c3336';
  ctx.beginPath();
  ctx.moveTo(-36, 396);
  ctx.quadraticCurveTo(0, 372, 38, 396);
  ctx.quadraticCurveTo(20, 428, 0, 430);
  ctx.quadraticCurveTo(-20, 428, -36, 396);
  ctx.closePath();
  ctx.fill();
  // Head and white hair.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(0, 366, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9e6dd';
  ctx.beginPath();
  ctx.arc(0, 352, 26, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(28, 352, 24, 372);
  ctx.lineTo(18, 356);
  ctx.quadraticCurveTo(0, 344, -18, 356);
  ctx.lineTo(-24, 372);
  ctx.quadraticCurveTo(-28, 352, 0, 352);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 330, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(-14, 362, 5, 3);
  ctx.fillRect(9, 362, 5, 3);
  // Right arm and lantern.
  ctx.strokeStyle = '#22423f';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, 420);
  ctx.quadraticCurveTo(58, 448, 66, 478);
  ctx.stroke();
  const flicker = 0.75 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
  const lg = ctx.createRadialGradient(70, 492, 2, 70, 492, 44);
  lg.addColorStop(0, `rgba(255, 210, 130, ${0.55 * flicker})`);
  lg.addColorStop(1, 'rgba(255, 210, 130, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(70, 492, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 58, 478, 24, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  rr(ctx, 62, 484, 16, 20, 3);
  ctx.fill();
  ctx.restore();
}

// The beam, once the lamp is lit: a cone of light sweeping out to the ship.
function drawBeam(ctx, state, t) {
  if (!state.lampLit) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const wobble = Math.sin(t * 0.4) * 8;
  const beam = ctx.createLinearGradient(1000, 320, 380, 400);
  beam.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
  beam.addColorStop(0.6, 'rgba(255, 225, 150, 0.45)');
  beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(1000, 292);
  ctx.lineTo(380, 318 + wobble);
  ctx.lineTo(380, 482 + wobble);
  ctx.lineTo(1000, 348);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 220, 140, 0.10)';
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
}

// Hotspot glow rings: the pulse says "you can click me".
function drawHotspotGlows(ctx, state, t) {
  for (const h of HOTSPOTS) {
    const hovered = state.hoverHotspot === h.id;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + h.x);
    ctx.save();
    ctx.globalAlpha = hovered ? 0.95 : 0.35 + pulse * 0.3;
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (hovered ? 1.02 : 0.94 + pulse * 0.04), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = hovered ? 1 : 0.7;
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.moveTo(h.labelX, h.labelY - 14);
    ctx.lineTo(h.labelX + 7, h.labelY - 5);
    ctx.lineTo(h.labelX, h.labelY + 4);
    ctx.lineTo(h.labelX - 7, h.labelY - 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function drawScene(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawExterior(ctx, state, t);
  drawRoom(ctx);
  drawTelescope(ctx, state, t);
  drawChest(ctx, state);
  drawLamp(ctx, state, t);
  drawMara(ctx, state, t);
  drawBeam(ctx, state, t);
  drawHotspotGlows(ctx, state, t);
  ctx.globalAlpha = 0.05;
  for (let x = 0; x < VIEW_W; x += 160) {
    for (let y = 0; y < VIEW_H; y += 160) ctx.drawImage(GRAIN, x, y);
  }
  ctx.globalAlpha = 1;
}
