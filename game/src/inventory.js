// Emberlight — the inventory strip: a permanent bar along the bottom of the
// stage. Items sit in slots; a click selects one for "use X on ...", a
// second click on another item tries to combine them, and a right-click
// examines. The strip also carries the game's title and a hint button.

import { state } from './state.js';
import { STRIP_Y, STRIP_H, VIEW_W, PARCHMENT } from './config.js';
import { drawItemIcon, itemName } from './items.js';

export const SLOT = 62;          // slot pitch in px
export const SLOT_X0 = 172;      // first slot's left edge, clear of the title

export function slotRect(index) {
  return { x: SLOT_X0 + index * SLOT, y: STRIP_Y + 6, w: 54, h: STRIP_H - 12 };
}

export function itemAtPoint(x, y) {
  if (y < STRIP_Y) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

export function hintButtonAt(x, y) {
  return x >= VIEW_W - 108 && x <= VIEW_W - 16 && y >= STRIP_Y + 10 && y <= STRIP_Y + STRIP_H - 10;
}

export function drawInventory(g, hoverItem, t) {
  g.save();
  // The bar itself: dark leather with a brass top edge.
  g.fillStyle = 'rgba(20, 14, 9, 0.96)';
  g.fillRect(0, STRIP_Y, VIEW_W, STRIP_H);
  g.fillStyle = '#c9962e';
  g.fillRect(0, STRIP_Y, VIEW_W, 3);

  g.fillStyle = PARCHMENT;
  g.font = '600 17px Georgia, serif';
  g.textBaseline = 'middle';
  g.fillText('EMBERLIGHT', 18, STRIP_Y + 22);
  g.font = '12.5px Georgia, serif';
  g.fillStyle = '#9db0a4';
  g.fillText('the last lighthouse', 18, STRIP_Y + 44);

  for (let i = 0; i < state.inventory.length; i++) {
    const id = state.inventory[i];
    const r = slotRect(i);
    const selected = state.selected === id;
    const hovered = hoverItem === id;
    g.fillStyle = selected ? 'rgba(255, 179, 71, 0.28)' : 'rgba(255, 255, 255, 0.06)';
    g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = selected ? '#ffb347' : hovered ? '#e8d9b0' : 'rgba(232, 217, 176, 0.35)';
    g.lineWidth = selected ? 2.6 : 1.6;
    g.strokeRect(r.x, r.y, r.w, r.h);
    drawItemIcon(g, id, r.x + r.w / 2, r.y + r.h / 2, 44);
  }

  // Hint button: a small brass "?" that pulses the hotspots.
  const hx = VIEW_W - 108;
  const hy = STRIP_Y + 10;
  g.fillStyle = 'rgba(255, 255, 255, 0.06)';
  g.fillRect(hx, hy, 92, STRIP_H - 20);
  g.strokeStyle = 'rgba(232, 217, 176, 0.35)';
  g.lineWidth = 1.6;
  g.strokeRect(hx, hy, 92, STRIP_H - 20);
  g.fillStyle = PARCHMENT;
  g.font = '15px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('? hotspots', hx + 46, STRIP_Y + STRIP_H / 2 + 1);
  g.textAlign = 'left';
  g.restore();

  // Name tag for the hovered item.
  if (hoverItem) {
    g.save();
    g.font = '600 16px Georgia, serif';
    const label = state.selected && state.selected !== hoverItem
      ? `use ${itemName(state.selected)} on ${itemName(hoverItem)}`
      : itemName(hoverItem);
    const w = g.measureText(label).width + 22;
    g.fillStyle = 'rgba(16, 12, 8, 0.9)';
    g.fillRect(SLOT_X0, STRIP_Y - 34, w, 26);
    g.fillStyle = '#ffd98a';
    g.textBaseline = 'middle';
    g.fillText(label, SLOT_X0 + 11, STRIP_Y - 20);
    g.restore();
  }
}
