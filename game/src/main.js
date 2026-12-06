// The Clockmaker's Study — bootstrap. One room, one mystery, painted on a canvas.
//
// Play it: click the portrait, the rug and the desk, or Tab between them and press Enter.
// Click an inventory item to use it; the sealed letter ends the game. Screenshots are
// staged with ?shot=title|key|desk|end, which plays the real rules forward to that scene
// and paints one fixed frame, so a screenshot is always the game itself, never a mock-up.
//
// The game is plain static files: index.html and these modules, no library, no network.

import { freshState } from './state.js';
import { paintGame } from './paint.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const status = document.getElementById('status');

function announce() {
  if (status !== null) status.textContent = state.dialogue.text;
}

/** One fixed frame, painted synchronously: what the screenshots capture. */
function paintOnce(time) {
  paintGame(ctx, state, time);
  announce();
}

if (shot !== null) {
  // Screenshot mode: stage the scene, paint once at a fixed time, and stop. Nothing
  // here reads the clock, so the same URL always renders the same pixels.
  stageShot(shot, state);
  paintOnce(0);
} else {
  // Live play: a gentle loop for the pendulum and the candle flame, repainting the
  // same room four times a second is plenty for a point and click game.
  let last = 0;
  wireInput(canvas, state, () => paintOnce(performance.now() / 1000), announce);
  const loop = (now) => {
    if (now - last > 250) {
      paintOnce(now / 1000);
      last = now;
    }
    requestAnimationFrame(loop);
  };
  paintOnce(0);
  requestAnimationFrame(loop);
  canvas.focus();
}
