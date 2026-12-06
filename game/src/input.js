// Mouse and keyboard for the Study: hover answers back with a verb and a pointer cursor,
// Tab walks the three hotspots, Enter uses the focused one, and clicking an inventory
// item uses it. Every answer is instant — the game never leaves the player waiting.

import {
  HOTSPOTS, activateHotspot, hotspotAt, inventorySlotAt, useItem,
} from './state.js';

/** Wire a canvas to a live game state, repainting after every move. */
export function wireInput(canvas, state, repaint, announce) {
  const status = document.getElementById('status');

  function cursorFor(x, y) {
    if (hotspotAt(x, y) !== null) return 'pointer';
    if (inventorySlotAt(state, x, y) !== -1) return 'pointer';
    return 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const hit = hotspotAt(x, y);
    if (hit !== state.hovered) {
      state.hovered = hit;
      repaint();
    }
    canvas.style.cursor = cursorFor(x, y);
  });

  canvas.addEventListener('mouseleave', () => {
    if (state.hovered !== null) {
      state.hovered = null;
      repaint();
    }
  });

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const hit = hotspotAt(x, y);
    if (hit !== null) {
      activateHotspot(state, hit);
    } else {
      const slot = inventorySlotAt(state, x, y);
      if (slot !== -1) useItem(state, state.inventory[slot]);
    }
    announce();
    repaint();
  });

  canvas.setAttribute('tabindex', '0');
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const current = state.focused === null ? -1 : HOTSPOTS.indexOf(state.focused);
      const next = HOTSPOTS[(current + 1) % HOTSPOTS.length];
      state.focused = next;
      state.hovered = null;
      repaint();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (state.focused !== null) {
        activateHotspot(state, state.focused);
        announce();
        repaint();
      }
      return;
    }
    if (event.key >= '1' && event.key <= '9') {
      const slot = Number(event.key) - 1;
      if (slot < state.inventory.length) {
        useItem(state, state.inventory[slot]);
        announce();
        repaint();
      }
    }
  });

  if (status !== null) status.textContent = state.dialogue.text;
}
