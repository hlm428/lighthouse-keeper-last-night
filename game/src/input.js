// input.js — mouse and keyboard for one lamp room: hovering a hotspot makes
// it glow and names it, clicking uses it, keys do the same without a mouse.
// One job: turn raw events into game actions and keep the cursor honest.
import { HOTSPOTS, VIEW_W, VIEW_H } from './config.js';

export function createInput(canvas, hooks) {
  const input = {
    mouseX: -1,
    mouseY: -1,
    hovered: null,
    focusIndex: 0, // keyboard focus among the hotspots
  };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function hotspotAt(x, y) {
    for (const h of HOTSPOTS) {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    // The inventory strip lives at the bottom; slots are laid out by render.js
    // (centres 210 / 370 / 530, each box 124 wide).
    const stripTop = VIEW_H - 104;
    if (y < stripTop + 14 || y > VIEW_H - 14) return null;
    const slotW = 160;
    const startX = 148;
    const index = Math.floor((x - startX) / slotW);
    if (index < 0 || index > 2) return null;
    return index;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGameCoords(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.hovered = hotspotAt(p.x, p.y);
    canvas.style.cursor = input.hovered ? 'pointer' : 'default';
    hooks.onHover(input.hovered ? input.hovered.id : null);
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouseX = -1;
    input.mouseY = -1;
    input.hovered = null;
    hooks.onHover(null);
  });

  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    hooks.onFirstGesture();
    const hot = hotspotAt(p.x, p.y);
    if (hot) {
      hooks.onHotspot(hot.id);
      return;
    }
    const slot = inventorySlotAt(p.x, p.y);
    if (slot !== null) {
      hooks.onInventorySlot(slot);
      return;
    }
    hooks.onEmptyClick();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      input.focusIndex = (input.focusIndex + 1) % HOTSPOTS.length;
      hooks.onHover(HOTSPOTS[input.focusIndex].id);
      return;
    }
    hooks.onFirstGesture();
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      hooks.onActivate();
      return;
    }
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      hooks.onInventorySlot(Number(event.key) - 1);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      input.focusIndex = (input.focusIndex + HOTSPOTS.length - 1) % HOTSPOTS.length;
      hooks.onHover(HOTSPOTS[input.focusIndex].id);
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      input.focusIndex = (input.focusIndex + 1) % HOTSPOTS.length;
      hooks.onHover(HOTSPOTS[input.focusIndex].id);
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      hooks.onRestart();
    }
  });

  return input;
}

// Which hotspot the keyboard is pointing at right now.
export function focusedHotspot(input) {
  return HOTSPOTS[input.focusIndex];
}
