// Emberlight — the five inventory items: their names, the line Pip says when
// examining them, and a small painted icon for each. Icons are drawn with the
// same canvas helpers as the scenes, at whatever size the caller asks for.

import { state } from './state.js';

export const ITEMS = {
  key: {
    name: 'brass key',
    look: 'Grandpa\'s shed key. Heavy brass, worn smooth by sixty years of pockets.',
  },
  matches: {
    name: 'box of matches',
    look: 'A tin of wax matches from the mantel. Still dry — Grandpa keeps them by the stove for a reason.',
  },
  oilcan: {
    name: 'oil can',
    look: () => state.flags.oilFull
      ? 'The oil can, full to the brim with lamp oil. It sloshes when I walk.'
      : 'The oil can, empty. It echoes when I tap it.',
  },
  lantern: {
    name: 'storm lantern',
    look: () => state.flags.lanternLit
      ? 'The storm lantern, burning steady. Its light makes a small warm room wherever I stand.'
      : 'The storm lantern, cold and dark. Thick glass, a good wick — it just wants a match.',
  },
  scissors: {
    name: 'wick scissors',
    look: 'Wick scissors from the lamp-room desk, with a little tray to catch the charred end.',
  },
};

export function itemName(id) {
  return ITEMS[id]?.name ?? id;
}

export function itemLook(id) {
  const look = ITEMS[id]?.look;
  return typeof look === 'function' ? look() : (look ?? 'It\'s a thing.');
}

// Paints one item's icon centred on (cx, cy), roughly fitting an s×s box.
export function drawItemIcon(g, id, cx, cy, s) {
  g.save();
  g.translate(cx, cy);
  const u = s / 48; // icons are designed on a 48-unit grid
  g.scale(u, u);
  g.lineWidth = 2.4;
  g.strokeStyle = '#241a10';
  if (id === 'key') {
    g.strokeStyle = '#c9962e';
    g.lineWidth = 4;
    g.beginPath(); g.arc(-8, -8, 8, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(-2, -2); g.lineTo(14, 14); g.stroke();
    g.beginPath(); g.moveTo(9, 9); g.lineTo(15, 3); g.moveTo(13, 13); g.lineTo(19, 7); g.stroke();
  } else if (id === 'matches') {
    g.fillStyle = '#a33327';
    g.fillRect(-15, -10, 30, 20);
    g.strokeRect(-15, -10, 30, 20);
    g.fillStyle = '#e8d9b0';
    g.fillRect(-15, -10, 30, 7);
    g.strokeStyle = '#7a4a21';
    g.lineWidth = 2.4;
    for (const dx of [-7, 0, 7]) {
      g.beginPath(); g.moveTo(dx, -14); g.lineTo(dx + 3, 2); g.stroke();
      g.fillStyle = '#5a3220';
      g.beginPath(); g.arc(dx, -15, 3, 0, Math.PI * 2); g.fill();
    }
  } else if (id === 'oilcan') {
    g.fillStyle = '#5b7186';
    g.beginPath();
    g.moveTo(-11, 16); g.lineTo(-11, -4); g.lineTo(-4, -12); g.lineTo(6, -12); g.lineTo(11, -4); g.lineTo(11, 16); g.closePath();
    g.fill(); g.stroke();
    g.beginPath(); g.moveTo(6, -12); g.lineTo(16, -18); g.lineWidth = 3.4; g.stroke();
    g.fillStyle = state.flags.oilFull ? '#ffb347' : '#33424f';
    g.fillRect(-7, 2, 14, 9);
    g.strokeStyle = '#241a10'; g.lineWidth = 1.6; g.strokeRect(-7, 2, 14, 9);
  } else if (id === 'lantern') {
    if (state.flags.lanternLit) {
      const glow = g.createRadialGradient(0, 2, 2, 0, 2, 30);
      glow.addColorStop(0, 'rgba(255,205,110,0.85)');
      glow.addColorStop(1, 'rgba(255,205,110,0)');
      g.fillStyle = glow;
      g.fillRect(-30, -28, 60, 60);
    }
    g.strokeStyle = '#2c2c30';
    g.lineWidth = 3;
    g.beginPath(); g.arc(0, -14, 7, Math.PI, 0); g.stroke();
    g.fillStyle = state.flags.lanternLit ? '#ffd98a' : '#9db4c0';
    g.fillRect(-10, -12, 20, 24);
    g.strokeRect(-10, -12, 20, 24);
    g.fillStyle = '#2c2c30';
    g.fillRect(-13, -15, 26, 4);
    g.fillRect(-13, 12, 26, 4);
    if (state.flags.lanternLit) {
      g.fillStyle = '#ff9d2e';
      g.beginPath(); g.ellipse(0, 4, 3.4, 6, 0, 0, Math.PI * 2); g.fill();
    }
  } else if (id === 'scissors') {
    g.strokeStyle = '#8d99a6';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(-13, 13); g.lineTo(12, -12); g.stroke();
    g.beginPath(); g.moveTo(-13, -13); g.lineTo(12, 12); g.stroke();
    g.beginPath(); g.arc(-15, 15, 5, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(-15, -15, 5, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#c9962e';
    g.fillRect(6, -3, 12, 6);
  }
  g.restore();
}
