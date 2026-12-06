// The Clockmaker's Study: the whole puzzle as pure data and pure functions, with no DOM in
// it at all, so the rules can be played through in a test exactly as a player plays them in
// the browser. One room, one mystery: find the brass key, unlock the desk, read the letter.
//
// The story: Mara, the clockmaker's apprentice, has come home to a locked desk and a missing
// father. The portrait knows where the key is; the rug hides it; the desk keeps the letter;
// the letter ends the game. Mara remembers everything the player has done, and her lines
// change with it — she is the NPC who keeps the story straight.

export const HOTSPOT_PORTRAIT = 'portrait';
export const HOTSPOT_RUG = 'rug';
export const HOTSPOT_DESK = 'desk';
export const HOTSPOTS = [HOTSPOT_PORTRAIT, HOTSPOT_RUG, HOTSPOT_DESK];

export const ITEM_WATCH = 'watch';
export const ITEM_PENCIL = 'pencil';
export const ITEM_KEY = 'key';
export const ITEM_LETTER = 'letter';

export const ITEM_NAMES = {
  [ITEM_WATCH]: 'Pocket Watch',
  [ITEM_PENCIL]: 'Pencil',
  [ITEM_KEY]: 'Brass Key',
  [ITEM_LETTER]: 'Sealed Letter',
};

/** Where each hotspot lives on the 1280x480 stage, and the verb its label shows. */
export const HOTSPOT_RECTS = {
  [HOTSPOT_PORTRAIT]: { x: 318, y: 42, w: 168, h: 150, label: 'Portrait of Old Tobias', verb: 'Look' },
  [HOTSPOT_RUG]: { x: 470, y: 312, w: 330, h: 40, label: 'Worn Rug', verb: 'Lift' },
  [HOTSPOT_DESK]: { x: 836, y: 176, w: 176, h: 164, label: 'Locked Desk', verb: 'Unlock' },
};

/** A fresh game: Mara starts with her watch and her pencil, and nothing solved. */
export function freshState() {
  return {
    portraitExamined: false,
    rugLifted: false,
    hasKey: false,
    deskUnlocked: false,
    letterRead: false,
    ended: false,
    inventory: [ITEM_WATCH, ITEM_PENCIL],
    dialogue: {
      speaker: 'MARA',
      text: 'The desk is locked, and Father\u2019s letter is inside. The key must be somewhere in this room.',
    },
    focused: null,
    hovered: null,
  };
}

/** The verb a hotspot answers with right now (it changes as the puzzle moves). */
export function hotspotVerb(state, id) {
  if (id === HOTSPOT_PORTRAIT) return 'Look';
  if (id === HOTSPOT_RUG) return state.rugLifted ? 'Look' : 'Lift';
  if (state.deskUnlocked) return state.letterRead ? 'Look' : 'Read';
  return state.hasKey ? 'Unlock' : 'Look';
}

/** The label a hotspot wears right now. */
export function hotspotLabel(state, id) {
  if (id === HOTSPOT_DESK && state.deskUnlocked) return 'Open Desk';
  if (id === HOTSPOT_DESK && state.hasKey) return 'Locked Desk — key fits!';
  if (id === HOTSPOT_RUG && state.rugLifted) return 'Folded Rug';
  return HOTSPOT_RECTS[id].label;
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/**
 * Play one click on a hotspot. Returns the dialogue line it produced, and mutates the
 * state: inventory gains, flags flip, the ending arrives. Every line is Mara remembering
 * what has already happened, never a generic shrug.
 */
export function activateHotspot(state, id) {
  if (id === HOTSPOT_PORTRAIT) {
    if (!state.portraitExamined) {
      state.portraitExamined = true;
      say(state, 'MARA', 'Old Tobias, glaring down as always\u2026 his eyes point at the rug. Something glints behind the frame.');
    } else if (!state.rugLifted) {
      say(state, 'MARA', 'The portrait keeps staring at the rug. Whatever he hid, it is down there.');
    } else {
      say(state, 'MARA', 'Tobias knew. He always knew where Father hid things.');
    }
    return state.dialogue.text;
  }
  if (id === HOTSPOT_RUG) {
    if (!state.portraitExamined) {
      say(state, 'MARA', 'A worn rug. One corner bulges a little\u2026 but I should look around first. Something here is a clue.');
      return state.dialogue.text;
    }
    if (!state.rugLifted) {
      state.rugLifted = true;
      state.hasKey = true;
      state.inventory = [...state.inventory, ITEM_KEY];
      say(state, 'MARA', 'Under the rug \u2014 a brass key! Cold, heavy, and shaped like a tiny clock.');
      return state.dialogue.text;
    }
    say(state, 'MARA', 'The rug lies folded back. Dust, and the key-shaped dent where it waited.');
    return state.dialogue.text;
  }
  // The desk.
  if (!state.hasKey) {
    say(state, 'MARA', 'Locked tight. The keyhole is brass, shaped like a tiny clock. I need its key.');
    return state.dialogue.text;
  }
  if (!state.deskUnlocked) {
    state.deskUnlocked = true;
    say(state, 'MARA', 'The brass key turns with a soft click. The drawer slides open \u2014 a sealed letter waits inside.');
    return state.dialogue.text;
  }
  if (!state.letterRead) return readLetter(state);
  say(state, 'MARA', 'The drawer stands open and empty now. Everything Father left me, I have read.');
  return state.dialogue.text;
}

/** Read the sealed letter: the ending. Only possible once the desk is open. */
export function readLetter(state) {
  if (!state.deskUnlocked) {
    say(state, 'MARA', 'I have no letter yet. Whatever Father left me is still locked away.');
    return state.dialogue.text;
  }
  if (!state.inventory.includes(ITEM_LETTER)) {
    state.inventory = [...state.inventory, ITEM_LETTER];
  }
  state.letterRead = true;
  state.ended = true;
  say(state, 'FATHER\u2019S LETTER', '\u201CMy dearest Mara \u2014 the shop is yours now. Wind the clock, and keep the time.\u201D');
  return state.dialogue.text;
}

/** Use an inventory item: the letter reads, the key points at the desk, the rest just talk. */
export function useItem(state, item) {
  if (item === ITEM_LETTER) return readLetter(state);
  if (item === ITEM_KEY) {
    if (!state.deskUnlocked) {
      say(state, 'MARA', 'The brass key, shaped like a tiny clock. It belongs in the desk\u2019s keyhole.');
    } else {
      say(state, 'MARA', 'The key did its work. The desk is open.');
    }
    return state.dialogue.text;
  }
  if (item === ITEM_WATCH) {
    say(state, 'MARA', 'Father\u2019s pocket watch. It still ticks \u2014 ten past nine, as it always is when I am late.');
    return state.dialogue.text;
  }
  say(state, 'MARA', 'My pencil. Every repair starts with a sketch, Father said.');
  return state.dialogue.text;
}

/** Which hotspot, if any, holds the point (x, y) on the stage. */
export function hotspotAt(x, y) {
  for (const id of HOTSPOTS) {
    const r = HOTSPOT_RECTS[id];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
  }
  return null;
}

/** Which inventory slot, if any, holds the point (x, y) in the strip. */
export function inventorySlotAt(state, x, y) {
  if (y < 420 || y > 472) return -1;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 24 + i * 96;
    if (x >= sx && x <= sx + 84) return i;
  }
  return -1;
}
