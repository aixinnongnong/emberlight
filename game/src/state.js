// Emberlight — the whole game state in one small object: where Pip stands,
// what the story flags say, and what the inventory holds. Puzzle code reads
// and writes flags here; nothing else keeps story truth.

export function newState() {
  return {
    scene: 'cottage',          // cottage | yard | shed | lamproom
    flags: {
      introDone: false,        // Grandpa has explained the night
      shedUnlocked: false,     // brass key turned in the shed lock
      oilFull: false,          // the oil can has been filled at the barrel
      lanternLit: false,       // matches met the storm lantern
      lampOiled: false,        // oil poured into the great lamp
      wickTrimmed: false,      // scissors met the great lamp's wick
      lampLit: false,          // the ending has begun
      catHintGiven: false,     // Miso has stared at the mantel shelf
      grandpaWarnedStair: false,
      readLogbook: false,
    },
    inventory: [],             // item ids, in pickup order
    selected: null,            // item id chosen for "use X on ..."
    actions: 0,                // counted interactions, shown on the end card
    startedAt: null,           // ms timestamp of the first real action
    endedAt: null,
    over: false,               // the end card is showing
  };
}

export let state = newState();

export function resetState() {
  state = newState();
  return state;
}

export function has(item) {
  return state.inventory.includes(item);
}

export function give(item) {
  if (!has(item)) state.inventory.push(item);
}

export function markAction() {
  state.actions += 1;
  if (state.startedAt === null) state.startedAt = performance.now();
}

export function elapsedSeconds() {
  if (state.startedAt === null) return 0;
  const end = state.endedAt ?? performance.now();
  return Math.max(0, Math.round((end - state.startedAt) / 1000));
}
