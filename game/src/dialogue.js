// Emberlight — the dialogue box: a queue of spoken lines with a typewriter
// reveal, drawn above the inventory strip. While lines remain, the world
// waits; a click first completes the current line, then moves to the next.
// `say` accepts a single line or a list, and an optional callback that runs
// when the queue drains — puzzle beats hang their effects on that.

import { DIALOG_Y, DIALOG_H, PARCHMENT, VOICES } from './config.js';

const queue = [];
let current = null;   // { who, text, shown } — shown counts revealed chars
let onDrain = null;
let charTimer = 0;

const CHARS_PER_SECOND = 55;

export function say(lines, after = null) {
  const list = Array.isArray(lines) ? lines : [lines];
  for (const line of list) {
    if (typeof line === 'string') queue.push({ who: 'Pip', text: line });
    else queue.push({ who: line.who ?? 'Pip', text: line.text });
  }
  if (after) onDrain = after;
  if (!current) next();
}

export function speaking() {
  return current !== null || queue.length > 0;
}

function next() {
  current = queue.shift() ?? null;
  if (current) current.shown = 0;
  charTimer = 0;
  if (!current && onDrain) {
    const cb = onDrain;
    onDrain = null;
    cb();
  }
}

// A click while speaking: finish the line, or move on to the next one.
export function advance() {
  if (!current) return false;
  if (current.shown < current.text.length) {
    current.shown = current.text.length;
  } else {
    next();
  }
  return true;
}

export function update(dt) {
  if (!current) return;
  charTimer += dt * CHARS_PER_SECOND;
  const whole = Math.floor(charTimer);
  if (whole > 0) {
    charTimer -= whole;
    current.shown = Math.min(current.text.length, current.shown + whole);
  }
}

export function draw(g, viewW) {
  if (!current) return;
  g.save();
  // Panel with a hand-painted wobble: two stacked translucent fills.
  g.fillStyle = 'rgba(16, 12, 8, 0.88)';
  roundRect(g, 24, DIALOG_Y, viewW - 48, DIALOG_H - 12, 14);
  g.fill();
  g.strokeStyle = 'rgba(255, 179, 71, 0.55)';
  g.lineWidth = 2;
  roundRect(g, 24, DIALOG_Y, viewW - 48, DIALOG_H - 12, 14);
  g.stroke();

  const who = current.who;
  if (who) {
    g.font = '600 21px Georgia, serif';
    g.fillStyle = VOICES[who] ?? VOICES[''];
    g.textBaseline = 'top';
    g.fillText(who, 48, DIALOG_Y + 14);
  }
  g.font = '24px Georgia, serif';
  g.fillStyle = PARCHMENT;
  g.textBaseline = 'top';
  wrapText(g, current.text.slice(0, current.shown), 48, DIALOG_Y + (who ? 46 : 18), viewW - 120, 30);

  if (current.shown >= current.text.length) {
    // A soft pulsing "next" chevron.
    const pulse = 0.55 + 0.45 * Math.sin(performance.now() / 280);
    g.fillStyle = `rgba(255, 217, 138, ${pulse.toFixed(3)})`;
    const x = viewW - 58;
    const y = DIALOG_Y + DIALOG_H - 34;
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x + 14, y); g.lineTo(x + 7, y + 9); g.closePath();
    g.fill();
  }
  g.restore();
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrapText(g, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (g.measureText(trial).width > maxW && line !== '') {
      g.fillText(line, x, ly);
      ly += lineH;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') g.fillText(line, x, ly);
}
