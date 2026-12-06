// Emberlight — boot and the frame loop. One canvas, painted fresh each
// frame from the current scene: background and props, then Pip, then the
// dialogue box, the inventory strip and the cursor's floating label. The
// opening line of dialogue plays as soon as the game starts (unless a
// ?shot= state has already set the stage).

import { VIEW_W, VIEW_H, STRIP_Y, PARCHMENT } from './config.js';
import { state, elapsedSeconds } from './state.js';
import { SCENES, drawHotspotGlints, gotoScene } from './scenes.js';
import { drawPip, updatePip, placePip, pip } from './actor.js';
import * as dialogue from './dialogue.js';
import { drawInventory } from './inventory.js';
import { bindInput, pointer, hoverLabel, glintsActive } from './input.js';
import { applyShotFromQuery } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

function toStage(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

bindInput(canvas, toStage);

const inShot = applyShotFromQuery();
if (!inShot) {
  placePip(560, 575, -1);
  // The opening beat: a rumble of thunder, then Grandpa speaks. His talk
  // hotspot runs the same lines when clicked before the intro is done.
  setTimeout(() => sfx.thunder(), 600);
  setTimeout(() => {
    const grandpa = SCENES.cottage.hotspots.find((s) => s.id === 'grandpa');
    if (!state.flags.introDone) grandpa.use();
  }, 1100);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  dialogue.update(dt);
  if (!dialogue.speaking()) updatePip(dt);

  const scene = SCENES[state.scene];
  g.clearRect(0, 0, VIEW_W, VIEW_H);
  scene.paint(g, t);

  if (glintsActive() && !state.over) drawHotspotGlints(g, scene, t);

  drawPip(g, t);
  dialogue.draw(g, VIEW_W);
  drawInventory(g, pointer.hoverItem, t);

  // The room's name, a quiet caption in the top-left.
  g.save();
  g.font = '600 16px Georgia, serif';
  g.fillStyle = 'rgba(10, 8, 6, 0.45)';
  const label = scene.title;
  g.fillRect(14, 12, g.measureText(label).width + 20, 26);
  g.fillStyle = 'rgba(243, 229, 200, 0.9)';
  g.textBaseline = 'middle';
  g.fillText(label, 24, 26);
  g.restore();

  // Floating hover label beside the cursor.
  const label2 = hoverLabel();
  if (label2 && !dialogue.speaking()) {
    g.save();
    g.font = '600 16.5px Georgia, serif';
    const w = g.measureText(label2).width + 20;
    let lx = pointer.x + 16;
    if (lx + w > VIEW_W) lx = pointer.x - w - 8;
    const ly = Math.min(pointer.y + 14, STRIP_Y - 34);
    g.fillStyle = 'rgba(16, 12, 8, 0.88)';
    g.fillRect(lx, ly, w, 26);
    g.strokeStyle = 'rgba(255, 179, 71, 0.5)';
    g.strokeRect(lx, ly, w, 26);
    g.fillStyle = '#ffd98a';
    g.textBaseline = 'middle';
    g.fillText(label2, lx + 10, ly + 14);
    g.restore();
  }

  if (state.selected && !dialogue.speaking()) {
    g.save();
    g.font = '15px Georgia, serif';
    g.fillStyle = 'rgba(243, 229, 200, 0.85)';
    g.textAlign = 'center';
    g.fillText('click somewhere to use it — right-click or Esc to put it back', VIEW_W / 2, STRIP_Y - 12);
    g.restore();
  }

  if (state.over) drawEndCard(g, t);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function drawEndCard(g, t) {
  g.save();
  g.fillStyle = 'rgba(6, 8, 12, 0.72)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = VIEW_W / 2;
  g.textAlign = 'center';
  g.fillStyle = '#ffd98a';
  g.font = '600 54px Georgia, serif';
  g.fillText('THE END', cx, 250);
  g.fillStyle = PARCHMENT;
  g.font = '25px Georgia, serif';
  g.fillText('The Meridian passed the rocks safely,', cx, 316);
  g.fillText('and Emberlight burns again.', cx, 350);
  g.font = '19px Georgia, serif';
  g.fillStyle = '#b9c8d4';
  const secs = elapsedSeconds();
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  g.fillText(`Time on the tower: ${mm}:${ss}   ·   Things tried: ${state.actions}`, cx, 404);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  g.fillStyle = `rgba(255, 217, 138, ${pulse.toFixed(3)})`;
  g.font = '600 21px Georgia, serif';
  g.fillText('click anywhere to play again', cx, 470);
  g.restore();
}

// A handle for automated play-testing: the whole game, reachable from the
// console or a headless browser checking the entry end to end.
window.__ember = { state, SCENES, gotoScene, dialogue, pip };
