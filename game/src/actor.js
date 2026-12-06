// Emberlight — the people: Pip (who walks where the player clicks), Grandpa
// (seated, rocking gently in his chair) and Miso the cat. Figures are simple
// painted shapes with strong silhouettes — a yellow raincoat and red cap for
// Pip — so they read at a glance in any room.

import { WALK_SPEED } from './config.js';
import { sfx } from './audio.js';

export const pip = {
  x: 640,
  y: 566,
  face: 1,          // 1 = facing right, -1 = left
  target: null,     // { x, y, after } while walking
  phase: 0,         // walk-cycle phase
  stepTimer: 0,
};

export function placePip(x, y, face = 1) {
  pip.x = x;
  pip.y = y;
  pip.face = face;
  pip.target = null;
}

export function walkTo(x, y, after = null) {
  pip.target = { x, y, after };
  if (x !== pip.x) pip.face = x > pip.x ? 1 : -1;
}

export function walking() {
  return pip.target !== null;
}

export function updatePip(dt) {
  if (!pip.target) return;
  const dx = pip.target.x - pip.x;
  const dy = pip.target.y - pip.y;
  const dist = Math.hypot(dx, dy);
  const depth = 0.82 + (pip.y / 720) * 0.35;
  const step = WALK_SPEED * depth * dt;
  if (dist <= step || dist < 2) {
    pip.x = pip.target.x;
    pip.y = pip.target.y;
    const after = pip.target.after;
    pip.target = null;
    if (after) after();
    return;
  }
  pip.x += (dx / dist) * step;
  pip.y += (dy / dist) * step;
  pip.phase += dt * 11;
  pip.stepTimer -= dt;
  if (pip.stepTimer <= 0) {
    pip.stepTimer = 0.24;
    sfx.step();
  }
}

// Depth scale: figures lower on the stage stand closer and draw larger.
export function depthScale(y) {
  return 0.72 + (y / 720) * 0.5;
}

export function drawPip(g, t) {
  const s = depthScale(pip.y);
  const moving = walking();
  const bob = moving ? Math.abs(Math.sin(pip.phase)) * 4 : Math.sin(t * 1.6) * 1.2;
  g.save();
  g.translate(pip.x, pip.y - bob * s);
  g.scale(s * pip.face, s);
  // Shadow
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.beginPath(); g.ellipse(0, bob * 0 + 2, 20, 5, 0, 0, Math.PI * 2); g.fill();
  // Legs (swing while walking)
  const swing = moving ? Math.sin(pip.phase) * 9 : 0;
  g.strokeStyle = '#26303a';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -34); g.lineTo(swing, 0); g.stroke();
  g.beginPath(); g.moveTo(0, -34); g.lineTo(-swing, 0); g.stroke();
  // Yellow raincoat: a bell of a coat with a belt line
  g.fillStyle = '#f2b134';
  g.beginPath();
  g.moveTo(-15, -78);
  g.quadraticCurveTo(0, -88, 15, -78);
  g.lineTo(19, -30);
  g.quadraticCurveTo(0, -24, -19, -30);
  g.closePath(); g.fill();
  g.strokeStyle = '#8a5a12';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(-17, -44); g.lineTo(17, -44); g.stroke();
  // Arm
  g.strokeStyle = '#e0a02a';
  g.lineWidth = 6;
  const armSwing = moving ? Math.sin(pip.phase) * 6 : 2;
  g.beginPath(); g.moveTo(8, -70); g.lineTo(16, -48 + armSwing); g.stroke();
  // Head
  g.fillStyle = '#f0c8a0';
  g.beginPath(); g.arc(2, -92, 13, 0, Math.PI * 2); g.fill();
  // Hair tuft
  g.fillStyle = '#4a2f1d';
  g.beginPath(); g.arc(0, -97, 12, Math.PI * 1.02, Math.PI * 1.72); g.fill();
  // Red cap with a brim toward facing
  g.fillStyle = '#c63b2e';
  g.beginPath(); g.arc(2, -96, 13.5, Math.PI, 0); g.fill();
  g.fillRect(2, -97, 17, 4);
  g.restore();
}

export function drawGrandpa(g, t, x, y, s = 1) {
  const rock = Math.sin(t * 0.7) * 0.02;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.rotate(rock);
  // Armchair: high back, rolled arms
  g.fillStyle = '#5d2f28';
  g.beginPath();
  g.moveTo(-52, 6); g.lineTo(-52, -92); g.quadraticCurveTo(0, -108, 52, -92); g.lineTo(52, 6); g.closePath(); g.fill();
  g.fillStyle = '#6d3a30';
  g.fillRect(-58, -34, 20, 44);
  g.fillRect(38, -34, 20, 44);
  // Blanket over the legs
  g.fillStyle = '#3f5a52';
  g.beginPath();
  g.moveTo(-34, -30); g.lineTo(34, -30); g.lineTo(40, 8); g.lineTo(-40, 8); g.closePath(); g.fill();
  g.strokeStyle = '#2c423b';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(-36, -12); g.lineTo(38, -12); g.stroke();
  // Torso and cardigan
  g.fillStyle = '#54606e';
  g.beginPath();
  g.moveTo(-26, -34); g.quadraticCurveTo(0, -46, 26, -34); g.lineTo(22, -78); g.quadraticCurveTo(0, -88, -22, -78); g.closePath(); g.fill();
  // Arm resting toward the mug side
  g.strokeStyle = '#54606e';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(20, -70); g.lineTo(42, -40); g.stroke();
  // Head with white beard
  g.fillStyle = '#e8bd96';
  g.beginPath(); g.arc(0, -100, 17, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e9e6df';
  g.beginPath();
  g.moveTo(-14, -94); g.quadraticCurveTo(0, -64, 14, -94); g.quadraticCurveTo(0, -84, -14, -94); g.fill();
  g.beginPath(); g.arc(0, -112, 16, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  // Closed, tired eyes most of the time
  g.strokeStyle = '#3a2c20';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(-9, -100); g.lineTo(-3, -100); g.moveTo(3, -100); g.lineTo(9, -100); g.stroke();
  g.restore();
}

export function drawCat(g, t, x, y, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const breathe = Math.sin(t * 1.1) * 1.5;
  // Curled body
  g.fillStyle = '#3b3f46';
  g.beginPath(); g.ellipse(0, 0, 34, 15 + breathe * 0.3, 0, 0, Math.PI * 2); g.fill();
  // Head tucked on paws
  g.beginPath(); g.arc(-24, -6, 12, 0, Math.PI * 2); g.fill();
  // Ears
  g.beginPath(); g.moveTo(-33, -14); g.lineTo(-30, -24); g.lineTo(-24, -15); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-20, -16); g.lineTo(-15, -25); g.lineTo(-11, -14); g.closePath(); g.fill();
  // Tail, flicking now and then
  const flick = Math.max(0, Math.sin(t * 0.6)) > 0.92 ? Math.sin(t * 14) * 4 : 0;
  g.strokeStyle = '#3b3f46';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(30, -2); g.quadraticCurveTo(44, -8 + flick, 40, 4); g.stroke();
  // A ginger patch — Miso is a patched cat
  g.fillStyle = '#b06a35';
  g.beginPath(); g.ellipse(10, -8, 10, 6, 0.4, 0, Math.PI * 2); g.fill();
  g.restore();
  // Occasional floating Z
  const cycle = (t % 6);
  if (cycle < 2.4) {
    g.save();
    g.globalAlpha = Math.max(0, 0.7 - cycle * 0.28);
    g.fillStyle = '#cfe3ff';
    g.font = `${Math.round(15 * s)}px Georgia, serif`;
    g.fillText('z', x - 34 * s, y - 34 * s - cycle * 9);
    g.restore();
  }
}
