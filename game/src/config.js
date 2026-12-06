// Emberlight — shared constants: stage size, layout bands and the palette the
// painted scenes are built from. Everything visual reads its numbers here so
// the four rooms stay in one art voice.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The inventory strip is a permanent bar along the bottom of the stage.
export const STRIP_Y = 648;
export const STRIP_H = VIEW_H - STRIP_Y;

// The dialogue box sits just above the inventory strip while someone speaks.
export const DIALOG_Y = 528;
export const DIALOG_H = STRIP_Y - DIALOG_Y;

// Pip's walking speed in stage pixels per second, before depth scaling.
export const WALK_SPEED = 300;

// Warm interior / cold storm palette.
export const INK = '#14100c';
export const PARCHMENT = '#f3e5c8';
export const AMBER = '#ffb347';
export const LAMP_GLOW = '#ffd98a';
export const SEA_DEEP = '#12283a';
export const SEA_FOAM = '#9fd8e8';
export const NIGHT_SKY = '#1b2a3d';
export const COAT_YELLOW = '#f2b134';
export const CAP_RED = '#c63b2e';

// Speaker colours in the dialogue box.
export const VOICES = {
  Pip: '#ffd98a',
  Grandpa: '#cfe3ff',
  Miso: '#ffc7e3',
  '': '#e8e2d4',
};
