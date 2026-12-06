// The screenshot scenes behind ?shot=title|key|desk|end. Each one plays the real rules
// forward from a fresh game — the same clicks a player would make, in the same order —
// so every frame is what a short game really looks like, and the same scene always
// paints the same pixels. The cover (title) is the first by name.

import {
  HOTSPOT_DESK, HOTSPOT_PORTRAIT, HOTSPOT_RUG, activateHotspot, freshState, readLetter,
} from './state.js';

/**
 * Set `state` to the named scene and return the dialogue the scene opens with.
 * Unknown names stage the title scene.
 */
export function stageShot(name, state) {
  const fresh = freshState();
  Object.assign(state, fresh);
  if (name === 'key') {
    activateHotspot(state, HOTSPOT_PORTRAIT);
    activateHotspot(state, HOTSPOT_RUG);
    return state.dialogue;
  }
  if (name === 'desk') {
    activateHotspot(state, HOTSPOT_PORTRAIT);
    activateHotspot(state, HOTSPOT_RUG);
    activateHotspot(state, HOTSPOT_DESK);
    return state.dialogue;
  }
  if (name === 'end') {
    activateHotspot(state, HOTSPOT_PORTRAIT);
    activateHotspot(state, HOTSPOT_RUG);
    activateHotspot(state, HOTSPOT_DESK);
    readLetter(state);
    return state.dialogue;
  }
  return state.dialogue;
}

/** The four shots, in the order they are taken, with their file names. */
export const SHOTS = [
  { name: 'title', file: '1-title.jpg' },
  { name: 'key', file: '2-key.jpg' },
  { name: 'desk', file: '3-desk.jpg' },
  { name: 'end', file: '4-ending.jpg' },
];
