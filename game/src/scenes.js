// Emberlight — the four rooms and everything in them. Each scene paints its
// own background and props, and lists its hotspots: a rectangle, the point
// Pip walks to, a look line, and a use action. All puzzle logic lives in the
// use actions, written as small story beats: every step follows from the
// last, and Grandpa and Miso remember what Pip has already done.
//
// Story chain: Grandpa gives the brass key → the shed unlocks → oil can and
// storm lantern inside → fill the can at the barrel → light the lantern
// with the mantel matches → climb to the lamp room → oil the great lamp →
// trim its wick with the desk scissors → light it with the matches → the
// Meridian passes the rocks safely.

import { state, has, give, markAction } from './state.js';
import { say } from './dialogue.js';
import { sfx } from './audio.js';
import { placePip } from './actor.js';
import { drawGrandpa, drawCat } from './actor.js';
import { glow, grain, linear, planks, rain, sea, sparkle, stonework, stormSky, vignette } from './art.js';
import { STRIP_Y } from './config.js';

// ---------------------------------------------------------------- helpers

function pip_(text) { return { who: 'Pip', text }; }
function gp(text) { return { who: 'Grandpa', text }; }

// Switch rooms, landing Pip at a sensible spot by the door used.
export function gotoScene(id, x, y, face = 1) {
  state.scene = id;
  placePip(x, y, face);
}

// ------------------------------------------------------------- the cottage

function paintCottage(g, t) {
  // Walls and floor
  planks(g, 0, 0, 1280, 470, '#6b4630', '#4a2e1f');
  planks(g, 0, 470, 1280, STRIP_Y - 470, '#7d5638', '#5a3a24');
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.fillRect(0, 462, 1280, 8);
  // Window with the storm outside (left)
  g.fillStyle = '#3a281a';
  g.fillRect(64, 84, 236, 250);
  g.save();
  g.beginPath(); g.rect(76, 96, 212, 226); g.clip();
  stormSky(g, t, 330);
  sea(g, t, 210, 322);
  g.fillStyle = '#0e1622';
  g.beginPath(); // headland silhouette
  g.moveTo(76, 322); g.lineTo(150, 250); g.lineTo(230, 322); g.closePath(); g.fill();
  rain(g, t, 26);
  g.restore();
  g.strokeStyle = '#3a281a'; g.lineWidth = 10;
  g.strokeRect(64, 84, 236, 250);
  g.beginPath(); g.moveTo(182, 84); g.lineTo(182, 334); g.moveTo(64, 209); g.lineTo(300, 209); g.stroke();
  // Stove with a live fire (right-centre)
  glow(g, 905, 380, 130, '255,140,50', 0.35);
  g.fillStyle = '#23262b';
  g.fillRect(838, 268, 140, 190);
  g.fillRect(890, 208, 34, 62);
  g.fillStyle = '#17191d';
  g.fillRect(852, 300, 112, 96);
  const flick = 0.8 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.08;
  g.fillStyle = `rgba(255, ${Math.round(120 * flick)}, 30, 0.9)`;
  g.beginPath(); g.ellipse(908, 372, 34 * flick, 20 * flick, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255, 205, 110, 0.95)';
  g.beginPath(); g.ellipse(908, 378, 17 * flick, 11 * flick, 0, 0, Math.PI * 2); g.fill();
  // Kettle on the stove top, always on the boil
  g.fillStyle = '#31363d';
  g.beginPath(); g.ellipse(962, 258, 24, 12, 0, Math.PI, 0); g.fill();
  g.fillRect(938, 246, 48, 12);
  g.strokeStyle = '#31363d'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(942, 252); g.lineTo(928, 242); g.stroke();
  const steam = (t * 14) % 26;
  g.strokeStyle = `rgba(230, 235, 240, ${0.35 - steam * 0.012})`;
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(930, 238 - steam * 0.4); g.quadraticCurveTo(924, 226 - steam * 0.4, 932, 216 - steam * 0.4); g.stroke();
  // The 1962 photograph by the door: the tower, and Grandpa waving
  g.fillStyle = '#3a281a';
  g.fillRect(1006, 196, 74, 58);
  g.fillStyle = '#cdbb96';
  g.fillRect(1012, 202, 62, 46);
  g.fillStyle = '#5a6a76';
  g.fillRect(1036, 210, 12, 30);
  g.fillStyle = '#ffd98a';
  g.fillRect(1038, 212, 8, 6);
  // Mantel shelf above the stove, with the match tin
  g.fillStyle = '#4a2e1f';
  g.fillRect(820, 246, 176, 12);
  if (!has('matches')) {
    g.fillStyle = '#a33327';
    g.fillRect(852, 226, 34, 20);
    g.fillStyle = '#e8d9b0';
    g.fillRect(852, 226, 34, 7);
  }
  // Cupboard (centre-left)
  g.fillStyle = '#54382a';
  g.fillRect(392, 190, 150, 268);
  g.strokeStyle = '#3a2418'; g.lineWidth = 4;
  g.strokeRect(404, 204, 56, 110); g.strokeRect(472, 204, 56, 110);
  g.strokeRect(404, 330, 124, 110);
  g.fillStyle = '#c9962e';
  g.beginPath(); g.arc(466, 258, 5, 0, Math.PI * 2); g.fill();
  // Door to the yard (far right)
  g.fillStyle = '#4e3421';
  g.fillRect(1096, 150, 130, 308);
  g.strokeStyle = '#33200f'; g.lineWidth = 5; g.strokeRect(1096, 150, 130, 308);
  g.beginPath(); g.moveTo(1096, 300); g.lineTo(1226, 300); g.stroke();
  g.fillStyle = '#c9962e';
  g.beginPath(); g.arc(1120, 316, 7, 0, Math.PI * 2); g.fill();
  glow(g, 1161, 140, 60, '255,190,100', 0.18);
  // Rug and Miso
  g.fillStyle = '#71393a';
  g.beginPath(); g.ellipse(640, 560, 190, 34, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#8d4a4c'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(640, 560, 160, 26, 0, 0, Math.PI * 2); g.stroke();
  // Grandpa in his chair (left-centre), drawn by the hotspot painter below
  drawGrandpa(g, t, 250, 520, 1.25);
  drawCat(g, t, 700, 556, 1.1);
  grain(g);
  vignette(g, 0.26);
}

function grandpaTalk() {
  markAction();
  const f = state.flags;
  if (!f.introDone) {
    f.introDone = true;
    say([
      gp('There — did you feel it? The light\'s gone out. First time in sixty years this tower\'s gone dark on my watch.'),
      pip_('The storm took it? Grandpa, the Meridian\'s due past the rocks at midnight!'),
      gp('Aye. And my leg won\'t take those stairs tonight. It\'s your light now, Pip — if you\'ve the nerve for it.'),
      pip_('Tell me what to do.'),
      gp('The great lamp wants oil and a trimmed wick, and a match to wake it. The shed key\'s mine — take it. Mind the oil can\'s dry: fill it at the barrel.'),
    ], () => { give('key'); sfx.pickup(); say(pip_('(Got the brass key.)')); });
    return;
  }
  if (f.lampLit) { say(gp('There she shines. Sixty years I kept her, and tonight she kept herself — through you.')); return; }
  if (has('lantern') && f.lanternLit && f.oilFull) {
    if (!f.grandpaWarnedStair) {
      f.grandpaWarnedStair = true;
      say([gp('Lantern lit and oil aboard — that\'s the way. Mind the third stair up, it creaks something wicked.'), pip_('Third stair. Got it.')]);
    } else say(gp('Third stair, Pip. And hold the rail — the wind gets in the tower door.'));
    return;
  }
  if (has('lantern') && !f.lanternLit) { say(gp('That lantern wants a match before it\'s any use on the stairs. The tin\'s on the mantel, where it\'s always been.')); return; }
  if (has('oilcan') && !f.oilFull) { say(gp('Can\'s no good empty, love. The barrel\'s in the shed, same as ever — fill her right up.')); return; }
  if (!has('oilcan')) { say(gp('Shed first, Pip. Oil can and the storm lantern both live there. The key I gave you fits its lock.')); return; }
  say(gp('You\'re doing grand, Pip. The Meridian\'s counting on that light.'));
}

const cottage = {
  title: 'The Keeper\'s Cottage',
  paint: paintCottage,
  floor: { x0: 60, x1: 1240, y0: 500, y1: 630 },
  hotspots: [
    {
      id: 'grandpa', name: 'Grandpa', rect: [150, 300, 200, 220], walk: [330, 560],
      look: 'Grandpa, keeper of this light for sixty years, nursing the leg he twisted at noon. His eyes keep drifting to the window — to where the light should be.',
      use: grandpaTalk,
      onItem: (item) => { say(gp('No use handing me that, love. My hands have done their climbing.')); return true; },
    },
    {
      id: 'cat', name: 'Miso the cat', rect: [640, 505, 130, 70], walk: [620, 590],
      look: 'Miso, the lighthouse cat, asleep through a storm that\'s shaking the windows. Nothing rattles Miso.',
      use() {
        markAction();
        sfx.purr();
        if (!state.flags.catHintGiven && !has('matches')) {
          state.flags.catHintGiven = true;
          say([pip_('Psst. Miso. Some of us have a ship to save.'), { who: 'Miso', text: 'Mrrp.' }, pip_('She\'s staring at the mantel shelf. Even the cat knows where the matches live.')]);
        } else {
          say([{ who: 'Miso', text: 'Purr… purr…' }, pip_('Warm cat. Cold night. One of us has the right idea.')]);
        }
      },
      onItem: (item) => { say(pip_('Miso has no use for that. Miso has no use for anything but fish and warm rugs.')); return true; },
    },
    {
      id: 'window', name: 'window', rect: [64, 84, 236, 250], walk: [200, 520],
      look: () => state.flags.lampLit
        ? 'Our beam sweeps the water now, steady and gold. Out past the rocks, a ship\'s light turns — slow, safe, and away.'
        : 'Rain like gravel on the glass. The sea\'s all white teeth tonight, and somewhere out there the Meridian is feeling for a light that isn\'t burning.',
      use() { say(pip_(state.flags.lampLit ? 'Safe. She\'s past safe.' : 'Midnight, she said. We have till midnight.')); },
    },
    {
      id: 'stove', name: 'the stove', rect: [838, 208, 140, 250], walk: [880, 540],
      look: 'The stove\'s been lit since October. Grandpa says a lighthouse runs on oil and tea, in that order.',
      use() { say(pip_('I warm my hands a moment. The kettle\'s singing, but there\'s no time for tea tonight.')); },
      onItem(item) {
        if (item === 'lantern' && !state.flags.lanternLit) { say(pip_('Better to light the lantern with a match than go fishing for embers.')); return true; }
        return false;
      },
    },
    {
      id: 'mantel', name: 'mantel shelf', rect: [820, 218, 176, 40], walk: [900, 540],
      look: 'Above the stove: a tin of wax matches, Grandpa\'s pipe stand, and a photograph of the tower in 1962, with Grandpa on the gallery, waving.',
      use() {
        markAction();
        if (!has('matches')) {
          give('matches'); sfx.pickup();
          say(pip_('(Took the box of matches.) Grandpa keeps them by the stove so they stay dry.'));
        } else say(pip_('The photograph\'s Grandpa at twenty, all hair and grin. The tower behind him is burning bright.'));
      },
      onItem: () => false,
    },
    {
      id: 'cupboard', name: 'cupboard', rect: [392, 190, 150, 268], walk: [470, 540],
      look: 'Cups, plates, a jar of pickled eggs of great age, and Grandpa\'s good biscuits — strictly for after church and emergencies.',
      use() {
        markAction();
        say(state.flags.lampLit
          ? pip_('Ship saved. That counts as an emergency — one good biscuit, earned.')
          : pip_('Not biscuit weather yet. Ship first.'));
      },
      onItem: () => false,
    },
    {
      id: 'door-yard', name: 'door to the yard', rect: [1096, 150, 130, 308], walk: [1150, 560],
      look: 'The cottage door. Beyond it: the yard, the shed, and the tower, all taking the storm\'s worst.',
      use() { gotoScene('yard', 180, 580, 1); },
      onItem: () => false,
    },
  ],
};

// ---------------------------------------------------------------- the yard

function paintYard(g, t) {
  stormSky(g, t, 380);
  sea(g, t, 380, 470);
  // The headland the yard stands on
  g.fillStyle = '#20262c';
  g.beginPath();
  g.moveTo(0, 470); g.lineTo(1280, 440); g.lineTo(1280, STRIP_Y); g.lineTo(0, STRIP_Y); g.closePath(); g.fill();
  g.fillStyle = '#2a3238';
  g.fillRect(0, 500, 1280, 10);
  // Cottage (left), warm windows
  g.fillStyle = '#4a3423';
  g.fillRect(40, 250, 300, 250);
  g.fillStyle = '#33200f';
  g.beginPath(); g.moveTo(20, 255); g.lineTo(190, 165); g.lineTo(360, 255); g.closePath(); g.fill();
  glow(g, 130, 340, 60);
  g.fillStyle = '#ffd98a';
  g.fillRect(100, 310, 58, 66);
  g.fillStyle = '#4a3423';
  g.fillRect(124, 310, 8, 66); g.fillRect(100, 340, 58, 7);
  g.fillStyle = '#5d422c';
  g.fillRect(238, 330, 66, 170);
  // The lighthouse (right): a tall stone tower, its lamp room dark or lit
  stonework(g, 940, 90, 190, 410, '#565d66');
  g.fillStyle = '#454b53';
  g.fillRect(920, 70, 230, 26);
  g.fillStyle = '#2c3138';
  g.fillRect(972, 18, 126, 56);
  if (state.flags.lampLit) {
    glow(g, 1035, 46, 90, '255, 210, 120', 0.9);
    g.fillStyle = '#ffe9b0';
    g.fillRect(990, 28, 90, 36);
    // The great beam, sweeping slowly out to sea
    const ang = Math.sin(t * 0.45) * 0.5 - 0.15;
    g.save();
    g.translate(1035, 46);
    g.rotate(ang);
    const beam = g.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    g.fillStyle = beam;
    g.beginPath(); g.moveTo(0, -8); g.lineTo(-700, -70); g.lineTo(-700, 54); g.lineTo(0, 8); g.closePath(); g.fill();
    g.restore();
  } else {
    g.fillStyle = '#79828c';
    g.fillRect(990, 28, 90, 36);
  }
  g.fillStyle = '#33383f';
  g.fillRect(995, 380, 80, 120); // tower door
  // Shed (centre)
  g.fillStyle = '#3d2c1c';
  g.fillRect(520, 330, 220, 170);
  g.fillStyle = '#2a1d10';
  g.beginPath(); g.moveTo(500, 334); g.lineTo(630, 268); g.lineTo(760, 334); g.closePath(); g.fill();
  g.fillStyle = state.flags.shedUnlocked ? '#241708' : '#54402a';
  g.fillRect(592, 356, 76, 144);
  if (!state.flags.shedUnlocked) {
    g.fillStyle = '#c9962e';
    g.fillRect(652, 420, 10, 16);
  }
  // Wood pile and well dressing
  g.fillStyle = '#4f3a22';
  for (let i = 0; i < 5; i++) g.fillRect(400 + (i % 2) * 8, 452 - i * 13, 92, 11);
  g.fillStyle = '#39424c';
  g.fillRect(806, 420, 70, 80);
  g.fillStyle = '#232a31';
  g.beginPath(); g.moveTo(796, 422); g.lineTo(841, 388); g.lineTo(886, 422); g.closePath(); g.fill();
  rain(g, t, 150);
  grain(g);
  vignette(g, 0.4);
}

const yard = {
  title: 'The Yard',
  paint: paintYard,
  floor: { x0: 40, x1: 1240, y0: 520, y1: 632 },
  hotspots: [
    {
      id: 'door-cottage', name: 'cottage door', rect: [238, 330, 66, 170], walk: [280, 560],
      look: 'Home. Lamplight, stove-heat, and Grandpa doing his worrying from an armchair.',
      use() { gotoScene('cottage', 1080, 570, -1); },
      onItem: () => false,
    },
    {
      id: 'shed-door', name: 'shed door', rect: [592, 356, 76, 144], walk: [630, 560],
      look: () => state.flags.shedUnlocked
        ? 'The shed door, unlocked and swinging a little in the wind. Oil and old rope smells roll out.'
        : 'The shed door, locked. The lock is stiff with salt spray, but Grandpa\'s brass key was made for it.',
      use() {
        markAction();
        if (state.flags.shedUnlocked) { gotoScene('shed', 200, 580, 1); return; }
        say(pip_('Locked. The keyhole\'s green with salt — it wants the brass key.'));
      },
      onItem(item) {
        if (item === 'key' && !state.flags.shedUnlocked) {
          markAction();
          state.flags.shedUnlocked = true;
          state.selected = null;
          sfx.unlock();
          say(pip_('The key turns like it\'s been waiting all evening. The shed is open.'), () => gotoScene('shed', 200, 580, 1));
          return true;
        }
        return false;
      },
    },
    {
      id: 'tower-door', name: 'lighthouse door', rect: [995, 380, 80, 120], walk: [1035, 560],
      look: 'The tower door. Ninety-one iron stairs above it, and the great lamp at the top, dark for the first time in sixty years.',
      use() {
        markAction();
        if (!state.flags.lanternLit) {
          sfx.refuse();
          say(pip_('I open it a crack — black as a well inside, and the wind howling down the stair. I can\'t climb that blind. I need the lantern, lit.'));
          return;
        }
        gotoScene('lamproom', 180, 590, 1);
      },
      onItem: () => false,
    },
    {
      id: 'woodpile', name: 'wood pile', rect: [392, 380, 110, 90], walk: [450, 570],
      look: 'Winter\'s firewood, stacked by Grandpa with a surveyor\'s eye. A spider has opinions about the top row.',
      use() { say(pip_('No time to split logs. The stove can mind itself for one night.')); },
      onItem: () => false,
    },
    {
      id: 'well', name: 'the old well', rect: [796, 388, 90, 112], walk: [830, 570],
      look: 'The old well, capped since the pipe came in \'89. On still nights Grandpa swears he can hear the sea down it.',
      use() { say(pip_('I listen at the cap. Sea-sound, or wind-sound. Tonight, everything sounds like weather.')); },
      onItem: () => false,
    },
  ],
};

// ---------------------------------------------------------------- the shed

function paintShed(g, t) {
  g.fillStyle = '#4c3a28';
  g.fillRect(0, 0, 1280, STRIP_Y);
  g.fillStyle = '#3a2b1e';
  for (let x = 0; x < 1280; x += 92) g.fillRect(x, 0, 4, STRIP_Y);
  g.fillStyle = '#2e2015';
  g.fillRect(0, 470, 1280, STRIP_Y - 470);
  // Shaft of storm light from the door (left)
  const shaft = linear(g, 0, 0, 620, 0, [[0, 'rgba(190,210,230,0.20)'], [1, 'rgba(190,210,230,0)']]);
  g.fillStyle = shaft;
  g.beginPath(); g.moveTo(0, 130); g.lineTo(620, 300); g.lineTo(620, 520); g.lineTo(0, 470); g.closePath(); g.fill();
  g.fillStyle = '#241708';
  g.fillRect(30, 130, 130, 340);
  // Oil barrel (centre-right)
  g.fillStyle = '#4d5a66';
  g.beginPath(); g.ellipse(880, 300, 105, 26, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(775, 300, 210, 170);
  g.beginPath(); g.ellipse(880, 470, 105, 26, 0, 0, Math.PI); g.fill();
  g.strokeStyle = '#333d46'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(880, 356, 106, 24, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(880, 424, 106, 24, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#c9962e';
  g.fillRect(866, 282, 28, 12);
  // Shelf with the oil can and lantern (centre)
  g.fillStyle = '#5d422c';
  g.fillRect(330, 330, 330, 14);
  g.fillRect(346, 344, 12, 90); g.fillRect(632, 344, 12, 90);
  if (!has('oilcan')) {
    g.fillStyle = '#5b7186';
    g.fillRect(420, 288, 44, 42);
    g.beginPath(); g.moveTo(452, 288); g.lineTo(478, 268); g.lineWidth = 5; g.strokeStyle = '#5b7186'; g.stroke();
  }
  if (!has('lantern')) {
    g.strokeStyle = '#22242a'; g.lineWidth = 4;
    g.strokeRect(540, 276, 40, 54);
    g.fillStyle = '#9db4c0';
    g.fillRect(546, 284, 28, 38);
    g.beginPath(); g.arc(560, 272, 10, Math.PI, 0); g.stroke();
  }
  // Rope coils and tools on the back wall
  g.strokeStyle = '#8a6b42'; g.lineWidth = 7;
  for (const r of [26, 17]) { g.beginPath(); g.arc(1120, 220, r, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = '#6e6e74'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(1064, 300); g.lineTo(1096, 360); g.stroke();
  g.beginPath(); g.moveTo(1180, 296); g.lineTo(1160, 366); g.stroke();
  // Cobweb corner
  g.strokeStyle = 'rgba(220,225,230,0.35)'; g.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(1280, 0); g.lineTo(1140 + i * 32, 66 - i * 8); g.stroke(); }
  grain(g);
  vignette(g, 0.42);
}

const shed = {
  title: 'The Shed',
  paint: paintShed,
  floor: { x0: 60, x1: 1240, y0: 500, y1: 630 },
  hotspots: [
    {
      id: 'door-yard', name: 'shed door', rect: [30, 130, 130, 340], walk: [180, 570],
      look: 'Back to the yard — and the storm, patient as ever.',
      use() { gotoScene('yard', 630, 580, -1); },
      onItem: () => false,
    },
    {
      id: 'shelf', name: 'the shelf', rect: [330, 260, 330, 90], walk: [500, 560],
      look: 'The shed shelf: the oil can, the storm lantern, three jars of nails sorted by a man who sorts everything.',
      use() {
        markAction();
        if (!has('oilcan')) { give('oilcan'); sfx.pickup(); say(pip_('(Took the oil can.) Empty as a drum — the barrel will fix that.')); return; }
        if (!has('lantern')) { give('lantern'); sfx.pickup(); say(pip_('(Took the storm lantern.) Heavy glass, good wick. It wants oil of its own kind: a match.')); return; }
        say(pip_('Jars of nails now. I\'ve taken everything that matters.'));
      },
      onItem: () => false,
    },
    {
      id: 'barrel', name: 'oil barrel', rect: [775, 274, 210, 196], walk: [860, 560],
      look: 'The lamp-oil barrel, stamped KEEPER\'S RESERVE in Grandpa\'s own stencil. It smells of paraffin and winter.',
      use() {
        markAction();
        if (!has('oilcan')) { say(pip_('Oil enough for a month of nights — but nothing to carry it in. The can\'s on the shelf.')); return; }
        if (state.flags.oilFull) { say(pip_('The can\'s already full to sloshing.')); return; }
        say(pip_('The tap\'s stiff. Everything on this rock is stiff except the wind.'));
      },
      onItem(item) {
        if (item === 'oilcan') {
          markAction();
          if (state.flags.oilFull) { say(pip_('Already full. One can is all the lamp drinks in a night.')); return true; }
          state.flags.oilFull = true;
          state.selected = null;
          sfx.pour();
          say(pip_('The can fills with a slow, honeyed glug. That\'s the great lamp\'s supper, right there.'));
          return true;
        }
        return false;
      },
    },
    {
      id: 'tools', name: 'tools and rope', rect: [1040, 170, 200, 200], walk: [1120, 560],
      look: 'Coils of rope, a marlinspike, Grandpa\'s second-best hammer. Everything oiled, everything in its place.',
      use() { say(pip_('Nothing here lights a lamp. Grandpa\'s orderliness is a comfort, though.')); },
      onItem: () => false,
    },
    {
      id: 'cobweb', name: 'cobweb', rect: [1130, 0, 150, 90], walk: [1160, 540],
      look: 'A cobweb of architectural ambition. Its builder has survived forty storms in this corner.',
      use() { say([{ who: 'Pip', text: 'Evening, Mrs Spider. Big night for both of us.' }]); },
      onItem: () => false,
    },
  ],
};

// ------------------------------------------------------------- the lamp room

function paintLampRoom(g, t) {
  // Curved stone walls of the tower top
  stonework(g, 0, 0, 1280, STRIP_Y, '#4a5058');
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(0, 470, 1280, STRIP_Y - 470);
  // Gallery window (right): the sea and, far off, the Meridian
  g.fillStyle = '#101c2a';
  g.fillRect(880, 90, 330, 300);
  g.save();
  g.beginPath(); g.rect(880, 90, 330, 300); g.clip();
  sea(g, t, 250, 390);
  stormSky(g, t, 250);
  // The ship: a small lit silhouette feeling its way along
  const shipX = state.flags.lampLit ? 1150 - ((t * 8) % 60) : 1060 + Math.sin(t * 0.3) * 8;
  g.fillStyle = '#0a0f16';
  g.fillRect(shipX, 300, 74, 16);
  g.fillRect(shipX + 30, 282, 8, 20);
  g.fillStyle = '#ffd98a';
  g.fillRect(shipX + 8, 292, 5, 5); g.fillRect(shipX + 58, 292, 5, 5);
  rain(g, t, 40);
  g.restore();
  g.strokeStyle = '#22262c'; g.lineWidth = 10; g.strokeRect(880, 90, 330, 300);
  // A framed chart of the rocks on the wall above the desk, marked in pencil
  g.fillStyle = '#2e2620';
  g.fillRect(96, 108, 220, 150);
  g.fillStyle = '#d8c9a3';
  g.fillRect(104, 116, 204, 134);
  g.strokeStyle = '#7a6a4d'; g.lineWidth = 2;
  g.beginPath(); // the coastline, charted
  g.moveTo(104, 190); g.bezierCurveTo(160, 150, 210, 210, 262, 168); g.lineTo(308, 196); g.stroke();
  g.fillStyle = '#8a2f27';
  for (const [rx, ry] of [[168, 208], [206, 224], [244, 200]]) {
    g.beginPath(); g.moveTo(rx, ry - 6); g.lineTo(rx + 6, ry + 5); g.lineTo(rx - 6, ry + 5); g.closePath(); g.fill();
  }
  g.fillStyle = '#4a3b28';
  g.font = 'italic 15px Georgia, serif';
  g.fillText('Ember Rock — mind the teeth', 118, 240);
  // Rope coil and a bucket of lens cloths by the stairs
  g.strokeStyle = '#8a6b42'; g.lineWidth = 6;
  for (const r of [22, 14]) { g.beginPath(); g.ellipse(1052, 500, r, r * 0.4, 0, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = '#39424c';
  g.fillRect(742, 478, 44, 34);
  g.fillStyle = '#cfd6da';
  g.fillRect(748, 470, 32, 10);
  // The great lamp (centre): brass, glass, and the heart of the story
  const lit = state.flags.lampLit;
  if (lit) glow(g, 560, 250, 260, '255, 205, 105', 0.75);
  g.fillStyle = '#6b5322';
  g.fillRect(430, 400, 260, 26);           // base plinth
  g.fillRect(545, 330, 30, 74);            // stem
  g.fillStyle = '#8a6d2f';
  g.fillRect(470, 300, 180, 34);           // oil reservoir
  // Glass chamber
  g.fillStyle = lit ? 'rgba(255, 214, 120, 0.92)' : 'rgba(170, 195, 210, 0.5)';
  g.fillRect(478, 168, 164, 134);
  g.strokeStyle = '#3d3d42'; g.lineWidth = 6; g.strokeRect(478, 168, 164, 134);
  g.beginPath(); g.moveTo(560, 168); g.lineTo(560, 302); g.stroke();
  // The flame / cold wick
  if (lit) {
    const fl = 1 + Math.sin(t * 11) * 0.08;
    g.fillStyle = '#ff9d2e';
    g.beginPath(); g.ellipse(560, 268, 17 * fl, 34 * fl, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff3c4';
    g.beginPath(); g.ellipse(560, 276, 8 * fl, 18 * fl, 0, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = '#22242a';
    g.fillRect(552, 262, 16, 40);
  }
  // Lens hoops and the great concentric rings of the Fresnel lens
  g.strokeStyle = 'rgba(61, 61, 66, 0.8)'; g.lineWidth = 4;
  for (const yy of [196, 232, 268]) { g.beginPath(); g.moveTo(478, yy); g.lineTo(642, yy); g.stroke(); }
  g.strokeStyle = lit ? 'rgba(255, 240, 200, 0.5)' : 'rgba(200, 220, 235, 0.28)';
  g.lineWidth = 3;
  for (const r of [86, 108, 130]) {
    g.beginPath(); g.ellipse(560, 235, r * 0.62, r, 0, 0, Math.PI * 2); g.stroke();
  }
  // Cap and vent
  g.fillStyle = '#3d3d42';
  g.beginPath(); g.moveTo(462, 168); g.lineTo(560, 118); g.lineTo(658, 168); g.closePath(); g.fill();
  g.fillRect(548, 92, 24, 28);
  // Keeper's desk (left) with logbook and the scissors drawer
  g.fillStyle = '#4e3421';
  g.fillRect(90, 380, 240, 16);
  g.fillRect(104, 396, 14, 74); g.fillRect(302, 396, 14, 74);
  g.fillStyle = '#7a2e2e';
  g.fillRect(140, 356, 74, 24);
  g.fillStyle = '#e8dcc0';
  g.fillRect(146, 360, 62, 16);
  g.fillStyle = '#5d422c';
  g.fillRect(96, 402, 228, 26);
  g.fillStyle = '#c9962e';
  g.beginPath(); g.arc(210, 415, 5, 0, Math.PI * 2); g.fill();
  // Stair hatch (bottom right of the room)
  g.fillStyle = '#22242a';
  g.fillRect(1120, 520, 130, 60);
  g.strokeStyle = '#101216'; g.lineWidth = 4; g.strokeRect(1120, 520, 130, 60);
  grain(g);
  vignette(g, 0.38);
}

function lightTheLamp() {
  const f = state.flags;
  f.lampLit = true;
  state.endedAt = performance.now();
  sfx.matchStrike();
  sfx.lit();
  setTimeout(() => sfx.horn(), 1400);
  setTimeout(() => sfx.thunder(), 2600);
  say([
    pip_('The wick catches. Then the oil. Then the whole room is gold.'),
    pip_('Ninety-one stairs below, a voice comes up the tower, thin as thread through the wind—'),
    gp('There she is… THERE she is! You did it, Pip. You brought her back.'),
    pip_('Out on the water, the Meridian\'s lights swing — slow, certain — and turn away from the rocks.'),
  ], () => { state.over = true; });
}

const lamproom = {
  title: 'The Lamp Room',
  paint: paintLampRoom,
  floor: { x0: 60, x1: 1240, y0: 500, y1: 630 },
  hotspots: [
    {
      id: 'lamp', name: 'the great lamp', rect: [430, 92, 260, 334], walk: [560, 540],
      look: () => {
        const f = state.flags;
        if (f.lampLit) return 'The great lamp, burning the way it has burned ten thousand nights: steady, gold, and utterly unconcerned with storms.';
        const bits = ['The great lamp, cold and dark.'];
        bits.push(f.lampOiled ? 'Its reservoir is full of fresh oil.' : 'Its reservoir is dry as a bone.');
        bits.push(f.wickTrimmed ? 'Its wick is trimmed neat and square.' : 'Its wick is ragged and charred at the edge.');
        return bits.join(' ');
      },
      use() {
        markAction();
        const f = state.flags;
        if (f.lampLit) { say(pip_('Burning. I could watch it all night — but Grandpa\'s kettle will be on by now.')); return; }
        if (!f.lampOiled) { say(pip_('I turn the valve — nothing. The reservoir\'s dry. The great lamp drinks oil before it gives light.')); return; }
        if (!f.wickTrimmed) { say(pip_('Oil\'s in. But look at that wick — ragged as a moth\'s wing. Light it now and it\'ll smoke the lens black. It wants trimming.')); return; }
        say(pip_('Oil in, wick trimmed. All she wants now is a match. (Select the matches, then click the lamp.)'));
      },
      onItem(item) {
        const f = state.flags;
        if (item === 'oilcan') {
          markAction();
          if (!f.oilFull) { sfx.refuse(); say(pip_('The can\'s empty. The lamp can\'t drink air.')); return true; }
          if (f.lampOiled) { say(pip_('The reservoir\'s full already. Any more and it\'ll weep oil down the glass.')); return true; }
          f.lampOiled = true;
          state.selected = null;
          sfx.pour();
          say(pip_('I pour slow, the way Grandpa taught me — a thin gold stream until the gauge glass brims.'));
          return true;
        }
        if (item === 'scissors') {
          markAction();
          if (f.wickTrimmed) { say(pip_('Trimmed already, neat as you like.')); return true; }
          f.wickTrimmed = true;
          state.selected = null;
          sfx.snip();
          say(pip_('Snip — the charred edge comes away in the little tray. A square, clean wick. Grandpa would approve.'));
          return true;
        }
        if (item === 'matches') {
          markAction();
          if (f.lampLit) { say(pip_('She\'s lit. Save the matches for the stove.')); return true; }
          if (!f.lampOiled) { sfx.refuse(); say(pip_('A match against a dry lamp just makes a sad little flare. Oil first.')); return true; }
          if (!f.wickTrimmed) { sfx.refuse(); say(pip_('Light that ragged wick and the lens smokes black in a minute. Trim first — the scissors live here somewhere.')); return true; }
          state.selected = null;
          lightTheLamp();
          return true;
        }
        return false;
      },
    },
    {
      id: 'desk', name: 'keeper\'s desk', rect: [90, 350, 240, 120], walk: [230, 540],
      look: 'The keeper\'s desk: sixty years of logbooks, a tide table, and a drawer that sticks in damp weather. Which is to say, always.',
      use() {
        markAction();
        if (!has('scissors')) {
          give('scissors'); sfx.pickup();
          say(pip_('The drawer gives with a screech — and there they are: the wick scissors, oiled and bright. (Took the wick scissors.)'));
        } else say(pip_('The drawer holds pencils worn to stubs and a tide table for 1974. Grandpa keeps everything.'));
      },
      onItem: () => false,
    },
    {
      id: 'logbook', name: 'the logbook', rect: [140, 350, 74, 30], walk: [200, 530],
      look: 'The logbook, in Grandpa\'s upright hand: "Wind NW, force 9. Lamp lit 18:02. All well." Sixty years of "all well".',
      use() {
        markAction();
        state.flags.readLogbook = true;
        say([
          pip_('The last page but one, in pencil: "Keeper\'s leg bad. Grandchild Pip to tend the light if the worst comes."'),
          pip_('He wrote that in the spring. He\'s been trusting me with this all along.'),
        ]);
      },
      onItem: () => false,
    },
    {
      id: 'gallery', name: 'gallery window', rect: [880, 90, 330, 300], walk: [1010, 540],
      look: () => state.flags.lampLit
        ? 'Our beam goes round and round, laying a gold road on the water — and the Meridian is following it out to the deep.'
        : 'Through the streaming glass: the Meridian\'s lights, small and stubborn, working closer to the rocks with every minute the lamp stays dark.',
      use() { say(pip_(state.flags.lampLit ? 'Past. She\'s past and safe.' : 'Closer than I\'d like. Work faster, Pip.')); },
      onItem: () => false,
    },
    {
      id: 'stairs', name: 'the stairs down', rect: [1120, 520, 130, 60], walk: [1150, 590],
      look: 'Ninety-one iron stairs down to the yard. The third one creaks something wicked.',
      use() { gotoScene('yard', 1010, 580, -1); },
      onItem: () => false,
    },
  ],
};

export const SCENES = { cottage, yard, shed, lamproom };

// Item-on-item combinations, tried when the player clicks one inventory item
// while another is selected. Returns true when the pair did something.
export function combineItems(a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'lantern+matches') {
    markAction();
    if (state.flags.lanternLit) { say(pip_('The lantern\'s already lit, burning steady.')); return true; }
    state.flags.lanternLit = true;
    state.selected = null;
    sfx.matchStrike();
    say(pip_('One match, held low the way Grandpa taught me — and the lantern blooms into light. The tower stairs are mine now.'));
    return true;
  }
  if (pair === 'matches+oilcan') {
    sfx.refuse();
    say(pip_(state.flags.oilFull
      ? 'Match plus full oil can — that\'s a fire in my hands, not a lamp lit. No.'
      : 'Lighting an empty oil can achieves a brief, pointless flame. No.'));
    return true;
  }
  if (pair === 'key+scissors' || pair === 'key+lantern' || pair === 'oilcan+scissors' || pair === 'lantern+oilcan' || pair === 'lantern+scissors' || pair === 'matches+scissors') {
    sfx.refuse();
    say(pip_('Those two don\'t want anything to do with each other.'));
    return true;
  }
  return false;
}

// For the screenshot states: force every hotspot in the current scene to
// glint, so a still frame still shows what can be used.
export function drawHotspotGlints(g, scene, t) {
  for (const spot of scene.hotspots) {
    const [x, y, w, h] = spot.rect;
    const pulse = 0.45 + 0.35 * Math.sin(t * 2.4 + (x + y) * 0.01);
    sparkle(g, x + w / 2, y + h / 2, 13, pulse);
  }
}
