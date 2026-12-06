// Emberlight — painting helpers shared by every scene: gradients, grain,
// weather and light. Scenes compose these into their backgrounds so the four
// rooms read as one hand-painted world rather than four flat fills.

import { VIEW_W, VIEW_H } from './config.js';

let grainCanvas = null;

// A tile of soft random grain, painted once and laid over scenes at low alpha
// to take the digital edge off flat colour.
export function grain(g) {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 256;
    grainCanvas.height = 256;
    const gg = grainCanvas.getContext('2d');
    const img = gg.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 118 + Math.floor(Math.random() * 40);
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    gg.putImageData(img, 0, 0);
  }
  g.save();
  g.globalAlpha = 0.05;
  g.globalCompositeOperation = 'overlay';
  const pattern = g.createPattern(grainCanvas, 'repeat');
  g.fillStyle = pattern;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.restore();
}

export function vignette(g, strength = 0.32) {
  const grad = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.95);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, `rgba(4,6,10,${strength})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function linear(g, x0, y0, x1, y1, stops) {
  const grad = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) grad.addColorStop(at, colour);
  return grad;
}

// Storm sky with slow-scudding cloud bands; `t` is seconds since boot.
export function stormSky(g, t, horizon = 400) {
  g.fillStyle = linear(g, 0, 0, 0, horizon, [[0, '#131e2e'], [0.7, '#24344c'], [1, '#33465e']]);
  g.fillRect(0, 0, VIEW_W, horizon + 2);
  g.save();
  g.fillStyle = 'rgba(10, 16, 26, 0.32)';
  for (let band = 0; band < 5; band++) {
    const y = 26 + band * 52;
    const drift = ((t * (6 + band * 3)) + band * 340) % (VIEW_W + 520) - 260;
    for (let i = -1; i < 3; i++) {
      g.beginPath();
      g.ellipse(drift + i * 620, y, 240 + band * 22, 20 + band * 3, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

// A choppy sea: layered wave bands whose crests crawl with time.
export function sea(g, t, top, bottom) {
  g.fillStyle = linear(g, 0, top, 0, bottom, [[0, '#1d3a52'], [1, '#0d1f30']]);
  g.fillRect(0, top, VIEW_W, bottom - top);
  g.save();
  for (let row = 0; row < 7; row++) {
    const y = top + 14 + row * ((bottom - top - 20) / 7);
    const speed = 26 + row * 9;
    const off = (t * speed + row * 130) % 90;
    g.strokeStyle = `rgba(159, 216, 232, ${0.10 + row * 0.03})`;
    g.lineWidth = 2;
    g.beginPath();
    for (let x = -90 + off; x < VIEW_W + 40; x += 90) {
      g.arc(x, y, 16, Math.PI * 1.08, Math.PI * 1.55);
    }
    g.stroke();
  }
  g.restore();
}

// Diagonal rain streaks for the outdoor scenes, wrapped over the stage.
export function rain(g, t, count = 130) {
  g.save();
  g.strokeStyle = 'rgba(190, 220, 240, 0.34)';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i < count; i++) {
    const seed = i * 197.3;
    const x = ((seed * 7.1 + t * 620) % (VIEW_W + 120)) - 60;
    const y = ((seed * 3.7 + t * 880) % (VIEW_H + 60)) - 30;
    g.moveTo(x, y);
    g.lineTo(x - 7, y + 22);
  }
  g.stroke();
  g.restore();
}

// A soft pool of lamplight.
export function glow(g, x, y, r, colour = '255, 190, 100', alpha = 0.5) {
  const grad = g.createRadialGradient(x, y, 2, x, y, r);
  grad.addColorStop(0, `rgba(${colour}, ${alpha})`);
  grad.addColorStop(1, `rgba(${colour}, 0)`);
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

// Painted wooden planks for cottage walls and floors.
export function planks(g, x, y, w, h, base, dark) {
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  g.save();
  g.strokeStyle = dark;
  g.globalAlpha = 0.35;
  g.lineWidth = 2;
  const rows = Math.max(2, Math.round(h / 46));
  for (let i = 1; i < rows; i++) {
    const yy = y + (h / rows) * i;
    g.beginPath();
    g.moveTo(x, yy + Math.sin(i * 7.3) * 2);
    g.lineTo(x + w, yy + Math.cos(i * 5.1) * 2);
    g.stroke();
  }
  g.restore();
}

// Rough stone blocks for the lighthouse and yard walls.
export function stonework(g, x, y, w, h, base) {
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  g.save();
  g.strokeStyle = 'rgba(10, 12, 16, 0.4)';
  g.lineWidth = 2;
  const rowH = 44;
  for (let yy = y + rowH; yy < y + h; yy += rowH) {
    g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();
    const off = ((yy / rowH) % 2) * 40;
    for (let xx = x + off; xx < x + w; xx += 84) {
      g.beginPath(); g.moveTo(xx, yy - rowH); g.lineTo(xx, yy); g.stroke();
    }
  }
  g.restore();
}

// A five-point star of lamplight sparkle used to flag hotspots on request.
export function sparkle(g, x, y, r, alpha) {
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = '#ffe9b0';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x - r, y); g.lineTo(x + r, y);
  g.moveTo(x, y - r); g.lineTo(x, y + r);
  g.stroke();
  g.restore();
}
