// Emberlight — screenshot states. Opening the game with ?shot=<name> puts it
// straight into a composed, real moment of play (the same trick the kit's
// starter uses): the scene, Pip's place, the inventory and one line of
// dialogue are set up, and the hotspots glint so a still frame still shows
// what can be used. Nothing here draws anything the game itself cannot —
// the screenshots are honest renders of the game's own code.

import { state, give } from './state.js';
import { say } from './dialogue.js';
import { placePip } from './actor.js';
import { flashGlints } from './input.js';

const SETUPS = {
  // Cover: the cottage, the quest just given, key and matches already in
  // hand, Grandpa mid-speech, Miso asleep on the rug.
  start() {
    state.flags.introDone = true;
    give('key');
    give('matches');
    placePip(560, 575, -1);
    say({ who: 'Grandpa', text: 'The lamp\'s dark and the Meridian\'s due at midnight, Pip. My leg won\'t take those stairs — it\'s your light tonight.' });
  },
  // The yard in the storm: shed ahead, tower dark above, oil can in hand.
  yard() {
    state.scene = 'yard';
    state.flags.introDone = true;
    give('key');
    give('oilcan');
    placePip(430, 585, 1);
    say({ who: 'Pip', text: 'The shed lock is stiff with salt — but Grandpa\'s key was made for it. Oil first, then the climb.' });
  },
  // The lamp room, one step from the ending: lantern lit, can full.
  play() {
    state.scene = 'lamproom';
    state.flags.introDone = true;
    state.flags.lanternLit = true;
    state.flags.oilFull = true;
    give('lantern');
    give('oilcan');
    placePip(400, 560, 1);
    say({ who: 'Pip', text: 'The great lamp — cold, dark, and dry as a bone. Oil, a trimmed wick, and one brave match.' });
  },
  // The ending: the lamp lit, the beam sweeping, the ship turning away.
  end() {
    state.scene = 'lamproom';
    state.flags.introDone = true;
    state.flags.lanternLit = true;
    state.flags.oilFull = true;
    state.flags.lampOiled = true;
    state.flags.wickTrimmed = true;
    state.flags.lampLit = true;
    give('matches');
    give('scissors');
    placePip(430, 565, 1);
    say({ who: 'Grandpa', text: 'There she is… there she is. You did it, Pip — you brought the light back.' });
  },
};

export function applyShotFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name || !SETUPS[name]) return false;
  SETUPS[name]();
  // Keep the hotspot glints up for the whole screenshot session.
  flashGlints(60 * 60 * 1000);
  return true;
}
