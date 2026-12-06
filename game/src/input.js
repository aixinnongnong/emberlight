// Emberlight — pointer and keyboard input. The model is the classic one:
// hover names things, a left click walks Pip to a hotspot and uses it (or
// uses the selected inventory item on it), a right click only looks. Clicks
// on the floor just walk. While dialogue runs, clicks advance the words.

import { state, markAction } from './state.js';
import { SCENES, combineItems } from './scenes.js';
import { itemAtPoint, hintButtonAt } from './inventory.js';
import { itemLook, itemName } from './items.js';
import { say, speaking, advance } from './dialogue.js';
import { walkTo, pip } from './actor.js';
import { sfx, wakeAudio } from './audio.js';

export const pointer = { x: 0, y: 0, hoverSpot: null, hoverItem: null };
let glintUntil = 0; // ms timestamp; hotspots glint while now < this

export function glintsActive() {
  return performance.now() < glintUntil;
}

export function flashGlints(ms = 2600) {
  glintUntil = performance.now() + ms;
}

function spotAt(scene, x, y) {
  // Later hotspots in the list sit "in front" and win the point.
  for (let i = scene.hotspots.length - 1; i >= 0; i--) {
    const spot = scene.hotspots[i];
    const [rx, ry, rw, rh] = spot.rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spot;
  }
  return null;
}

function clampToFloor(scene, x, y) {
  const f = scene.floor;
  return {
    x: Math.min(f.x1, Math.max(f.x0, x)),
    y: Math.min(f.y1, Math.max(f.y0, y)),
  };
}

function useSpot(spot) {
  if (state.selected) {
    const item = state.selected;
    const handled = spot.onItem ? spot.onItem(item) : false;
    if (!handled) {
      const { defaultRefusal } = spotFallbacks;
      defaultRefusal(item, spot);
    }
    if (state.selected === item && !handled) state.selected = null;
    return;
  }
  spot.use();
}

// Refusal lines for "use item on hotspot" pairs with no authored answer.
const spotFallbacks = {
  defaultRefusal(item, spot) {
    markAction();
    sfx.refuse();
    const lines = {
      key: `The brass key doesn't fit the ${spot.name}. It only fits the shed.`,
      matches: `I'm not setting fire to the ${spot.name}. Grandpa would skin me.`,
      oilcan: state.flags.oilFull
        ? `Pouring lamp oil on the ${spot.name} would just make a mess.`
        : `The empty can dribbles nothing but air onto the ${spot.name}.`,
      lantern: `The lantern lights my way; it does nothing to the ${spot.name}.`,
      scissors: `No call to snip the ${spot.name}.`,
    };
    say({ who: 'Pip', text: lines[item] ?? 'That doesn\'t work.' });
  },
};

function lookSpot(spot) {
  markAction();
  const text = typeof spot.look === 'function' ? spot.look() : spot.look;
  say({ who: 'Pip', text });
}

export function bindInput(canvas, toStage) {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toStage(ev);
    pointer.x = p.x;
    pointer.y = p.y;
    const scene = SCENES[state.scene];
    pointer.hoverItem = itemAtPoint(p.x, p.y);
    pointer.hoverSpot = pointer.hoverItem ? null : spotAt(scene, p.x, p.y);
    canvas.style.cursor = pointer.hoverItem || pointer.hoverSpot || hintButtonAt(p.x, p.y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (ev) => {
    wakeAudio();
    const p = toStage(ev);
    if (ev.button === 2) {
      // Right click: look only.
      if (speaking()) return;
      const item = itemAtPoint(p.x, p.y);
      if (item) { markAction(); say({ who: 'Pip', text: itemLook(item) }); return; }
      const spot = spotAt(SCENES[state.scene], p.x, p.y);
      if (spot) lookSpot(spot);
      return;
    }
    if (ev.button !== 0) return;

    if (state.over) { window.location.reload(); return; }
    if (speaking()) { advance(); return; }

    if (hintButtonAt(p.x, p.y)) { sfx.click(); flashGlints(); return; }

    const item = itemAtPoint(p.x, p.y);
    if (item) {
      markAction();
      sfx.click();
      if (state.selected && state.selected !== item) {
        if (!combineItems(state.selected, item)) {
          say({ who: 'Pip', text: 'Those don\'t go together.' });
        }
        if (state.selected) state.selected = null;
        else state.selected = null;
      } else if (state.selected === item) {
        markAction();
        say({ who: 'Pip', text: itemLook(item) });
        state.selected = null;
      } else {
        state.selected = item;
      }
      return;
    }

    const scene = SCENES[state.scene];
    const spot = spotAt(scene, p.x, p.y);
    if (spot) {
      const [wx, wy] = spot.walk;
      walkTo(wx, wy, () => useSpot(spot));
      return;
    }
    // Bare floor: just walk there, and drop any selected item.
    state.selected = null;
    const dest = clampToFloor(scene, p.x, p.y);
    walkTo(dest.x, dest.y);
  });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  window.addEventListener('keydown', (ev) => {
    if (ev.key === ' ' || ev.key === 'Enter') {
      if (speaking()) { ev.preventDefault(); advance(); }
    } else if (ev.key === 'Escape') {
      state.selected = null;
    } else if (ev.key === 'h' || ev.key === 'H') {
      flashGlints();
    }
  });
}

// The floating label drawn beside the cursor: the hovered thing's name, or
// "use <item> on <thing>" while an item is selected.
export function hoverLabel() {
  if (pointer.hoverItem) {
    return state.selected && state.selected !== pointer.hoverItem
      ? `use ${itemName(state.selected)} on ${itemName(pointer.hoverItem)}`
      : itemName(pointer.hoverItem);
  }
  if (pointer.hoverSpot) {
    return state.selected
      ? `use ${itemName(state.selected)} on ${pointer.hoverSpot.name}`
      : pointer.hoverSpot.name;
  }
  return null;
}
