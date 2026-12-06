// The painter: every pixel of the Clockmaker's Study, drawn by hand on one canvas.
// No images, no network, no fonts beyond the platform's serif and sans — just shapes,
// gradients and a seeded speckle, so the room looks painted and always paints the same.
// The stage is 1280x480: scene 0–360, dialogue bar 360–420, inventory strip 420–480.

import { frameRandom } from './rng.js';
import {
  HOTSPOT_RECTS, HOTSPOTS, ITEM_KEY, ITEM_LETTER, ITEM_PENCIL, ITEM_WATCH,
  ITEM_NAMES, hotspotLabel, hotspotVerb,
} from './state.js';

const W = 1280;
const H = 480;
const SCENE_H = 340;
const FLOOR_Y = 300;

/** Wrap dialogue text to the bar's width. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function strokeEllipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** The room itself: wall, wainscot, floorboards, window with rain, and a brass plaque. */
function paintRoom(ctx, rng) {
  // Wall: warm ochre with a soft lamp glow from the right.
  const wall = ctx.createLinearGradient(0, 0, W, 0);
  wall.addColorStop(0, '#6d4a2c');
  wall.addColorStop(0.55, '#7d5a35');
  wall.addColorStop(1, '#5d3d22');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE_H);

  // Wallpaper speckle, seeded so it never moves between runs.
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let i = 0; i < 260; i += 1) {
    ctx.fillRect(rng() * W, rng() * 300, 2, 2);
  }
  ctx.fillStyle = 'rgba(255,220,160,0.05)';
  for (let i = 0; i < 120; i += 1) {
    ctx.fillRect(rng() * W, rng() * 300, 2, 2);
  }

  // Picture rail and wainscot.
  ctx.fillStyle = '#4a2c15';
  ctx.fillRect(0, 268, W, 6);
  ctx.fillStyle = '#3c2412';
  ctx.fillRect(0, 274, W, 26);
  ctx.fillStyle = 'rgba(255,210,150,0.10)';
  ctx.fillRect(0, 274, W, 2);

  // Floorboards.
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(0, FLOOR_Y, W, SCENE_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let y = FLOOR_Y + 8; y < SCENE_H; y += 9) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 14; i += 1) {
    const x = rng() * W;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x, SCENE_H);
    ctx.stroke();
  }
  // Warm light pooling on the floorboards.
  const pool = ctx.createRadialGradient(920, 350, 10, 920, 350, 260);
  pool.addColorStop(0, 'rgba(255,190,90,0.20)');
  pool.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(620, FLOOR_Y, 660, SCENE_H - FLOOR_Y);

  // Window: night rain over the rooftops, moon in the corner.
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(52, 32, 212, 196);
  ctx.fillStyle = '#16233d';
  ctx.fillRect(60, 40, 196, 180);
  const sky = ctx.createLinearGradient(60, 40, 60, 220);
  sky.addColorStop(0, '#1d2c52');
  sky.addColorStop(1, '#0e1830');
  ctx.fillStyle = sky;
  ctx.fillRect(60, 40, 196, 180);
  // Moon and rooftops.
  ctx.fillStyle = '#f4e8c0';
  ellipse(ctx, 216, 72, 20, 20);
  ctx.fillStyle = '#0a1226';
  ctx.beginPath();
  ctx.moveTo(60, 220);
  ctx.lineTo(110, 168);
  ctx.lineTo(160, 220);
  ctx.lineTo(190, 186);
  ctx.lineTo(256, 220);
  ctx.closePath();
  ctx.fill();
  // Rain, seeded.
  ctx.strokeStyle = 'rgba(190,215,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 46; i += 1) {
    const rx = 62 + rng() * 190;
    const ry = 42 + rng() * 170;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 11);
    ctx.stroke();
  }
  // Window frame and crossbars.
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 8;
  ctx.strokeRect(56, 36, 204, 188);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(158, 40);
  ctx.lineTo(158, 220);
  ctx.moveTo(60, 130);
  ctx.lineTo(256, 130);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(48, 228, 220, 8);

  // Brass plaque with the game's name.
  ctx.fillStyle = '#2c1e12';
  roundRect(ctx, 560, 12, 280, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 560, 12, 280, 26, 6);
  ctx.stroke();
  ctx.fillStyle = '#e8c85a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('T H E   C L O C K M A K E R \u2019 S   S T U D Y', 700, 30);
  ctx.textAlign = 'left';
}

/** The portrait of Old Tobias, stern, glaring down at the rug. */
function paintPortrait(ctx, state) {
  const r = HOTSPOT_RECTS.portrait;
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16);
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  const bg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  bg.addColorStop(0, '#3a2a1a');
  bg.addColorStop(1, '#241708');
  ctx.fillStyle = bg;
  ctx.fillRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
  // Shoulders and coat.
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.moveTo(r.x + 34, r.y + r.h - 4);
  ctx.quadraticCurveTo(r.x + 84, r.y + 96, r.x + 134, r.y + r.h - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(r.x + 74, r.y + 108);
  ctx.lineTo(r.x + 84, r.y + 122);
  ctx.lineTo(r.x + 94, r.y + 108);
  ctx.closePath();
  ctx.fill();
  // Head, bald with white side hair, bushy brows and a moustache — big and plain,
  // so the old man reads even when the screenshot is shrunk to a contact sheet.
  ctx.fillStyle = '#e8b88f';
  ellipse(ctx, r.x + 84, r.y + 60, 33, 39);
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 2;
  strokeEllipse(ctx, r.x + 84, r.y + 60, 33, 39);
  ctx.fillStyle = '#e8e2d2';
  ellipse(ctx, r.x + 53, r.y + 56, 9, 15);
  ellipse(ctx, r.x + 115, r.y + 56, 9, 15);
  // Brows.
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(r.x + 62, r.y + 44, 20, 6);
  ctx.fillRect(r.x + 86, r.y + 44, 20, 6);
  // Eyes that point down at the rug.
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, r.x + 72, r.y + 56, 6, 4);
  ellipse(ctx, r.x + 96, r.y + 56, 6, 4);
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, r.x + 72, r.y + 58, 2.5, 2.5);
  ellipse(ctx, r.x + 96, r.y + 58, 2.5, 2.5);
  // Nose and moustache.
  ctx.strokeStyle = '#b07a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 84, r.y + 58);
  ctx.lineTo(r.x + 82, r.y + 74);
  ctx.stroke();
  ctx.fillStyle = '#cfc4ae';
  ctx.fillRect(r.x + 66, r.y + 76, 36, 9);
  ctx.fillRect(r.x + 74, r.y + 85, 20, 5);
  ctx.fillStyle = '#e8e2d2';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Old Tobias, 1897', r.x + 84, r.y + r.h - 12);
  ctx.textAlign = 'left';
  // A glint behind the frame once the portrait has been examined.
  if (state.portraitExamined) {
    ctx.fillStyle = 'rgba(255,240,170,0.9)';
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 14, r.y + 26);
    ctx.lineTo(r.x + r.w - 6, r.y + 34);
    ctx.lineTo(r.x + r.w - 14, r.y + 42);
    ctx.lineTo(r.x + r.w - 22, r.y + 34);
    ctx.closePath();
    ctx.fill();
  }
}

/** The grandfather clock: tall case, moonlit face, swinging pendulum. */
function paintClock(ctx, time) {
  const x = 1030;
  const y = 20;
  const w = 128;
  const h = 316;
  ctx.fillStyle = '#2e1a0c';
  roundRect(ctx, x - 6, y - 4, w + 12, h + 8, 8);
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 4);
  ctx.stroke();
  // Face: ten past nine, as it always is when Mara is late.
  ctx.fillStyle = '#f2e8c8';
  ellipse(ctx, x + w / 2, y + 62, 44, 44);
  ctx.strokeStyle = '#2e1a0c';
  ctx.lineWidth = 3;
  strokeEllipse(ctx, x + w / 2, y + 62, 44, 44);
  ctx.fillStyle = '#2e1a0c';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('XII', x + w / 2, y + 30);
  ctx.fillText('VI', x + w / 2, y + 100);
  ctx.fillText('IX', x + w / 2 - 34, y + 66);
  ctx.fillText('III', x + w / 2 + 34, y + 66);
  ctx.textAlign = 'left';
  // Hands at ten past nine, as it always is when Mara is late: the short hand just
  // past IX, the long hand on the second mark.
  ctx.strokeStyle = '#2e1a0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 62);
  ctx.lineTo(x + w / 2 - 24, y + 60);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 62);
  ctx.lineTo(x + w / 2 + 31, y + 44);
  ctx.stroke();
  // Pendulum, swinging gently.
  const swing = Math.sin(time * 1.4) * 0.16;
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 116);
  ctx.lineTo(x + w / 2 + Math.sin(swing) * 52, y + 168);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, x + w / 2 + Math.sin(swing) * 52, y + 172, 13, 16);
  // Brass weights.
  ctx.fillStyle = '#8a6d1f';
  ctx.fillRect(x + 28, y + 210, 12, 46);
  ctx.fillRect(x + 88, y + 210, 12, 46);
  ctx.fillStyle = '#c9a227';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Tobias & Son', x + w / 2, y + 292);
  ctx.textAlign = 'left';
}

/** The worn rug: folded back once lifted, the key glinting, the cat asleep on it. */
function paintRug(ctx, state, rng) {
  const r = HOTSPOT_RECTS.rug;
  // Rug body.
  ctx.fillStyle = '#8e2f26';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  roundRect(ctx, r.x + 8, r.y + 7, r.w - 16, r.h - 14, 7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,39,0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i += 1) {
    strokeEllipse(ctx, r.x + 40 + i * 42, r.y + r.h / 2, 12, 9);
  }
  // The folded corner once the rug is lifted, and the key while it waits there.
  if (state.rugLifted) {
    ctx.fillStyle = '#6e2118';
    ctx.beginPath();
    ctx.moveTo(r.x + 6, r.y + 6);
    ctx.lineTo(r.x + 96, r.y + 6);
    ctx.lineTo(r.x + 6, r.y + r.h - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 6, r.y + 6);
    ctx.lineTo(r.x + 96, r.y + 6);
    ctx.lineTo(r.x + 6, r.y + r.h - 6);
    ctx.closePath();
    ctx.stroke();
    if (!state.hasKey) {
      ctx.fillStyle = '#e8c85a';
      ctx.beginPath();
      ctx.moveTo(r.x + 34, r.y + 14);
      ctx.lineTo(r.x + 44, r.y + 20);
      ctx.lineTo(r.x + 34, r.y + 26);
      ctx.lineTo(r.x + 24, r.y + 20);
      ctx.closePath();
      ctx.fill();
    }
  } else if (state.portraitExamined) {
    // A hint of a bulge under the corner, once the portrait has pointed at it.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, r.x + 40, r.y + 16, 26, 6);
  }
  // The cat, asleep on the rug's far end, undisturbed by mysteries.
  const cx = r.x + 36;
  const cy = r.y + r.h / 2 + 2;
  ctx.fillStyle = '#3a3a44';
  ellipse(ctx, cx, cy, 28, 11);
  ellipse(ctx, cx - 26, cy - 4, 11, 10);
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy - 12);
  ctx.lineTo(cx - 28, cy - 20);
  ctx.lineTo(cx - 24, cy - 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy - 12);
  ctx.lineTo(cx - 16, cy - 20);
  ctx.lineTo(cx - 12, cy - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a3a44';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx + 28, cy + 4);
  ctx.quadraticCurveTo(cx + 44, cy - 6, cx + 36, cy - 14);
  ctx.stroke();
  void rng;
}

/** The desk: mahogany, two drawers, a candle, and the letter once it is unlocked. */
function paintDesk(ctx, state, time) {
  const r = HOTSPOT_RECTS.desk;
  // Candle glow behind the desk.
  const glow = ctx.createRadialGradient(r.x + 150, r.y - 6, 4, r.x + 150, r.y - 6, 70);
  glow.addColorStop(0, 'rgba(255,200,110,0.45)');
  glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(r.x + 70, r.y - 76, 160, 150);
  // Desk body.
  ctx.fillStyle = '#5a3018';
  ctx.fillRect(r.x, r.y + 40, r.w, 110);
  ctx.fillStyle = '#6e3c1e';
  ctx.fillRect(r.x - 8, r.y + 32, r.w + 16, 14);
  ctx.fillStyle = '#3c1e0c';
  ctx.fillRect(r.x + 6, r.y + 150, 12, 14);
  ctx.fillRect(r.x + r.w - 18, r.y + 150, 12, 14);
  // Drawers.
  ctx.strokeStyle = '#2e1608';
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 14, r.y + 56, r.w - 28, 40);
  ctx.strokeRect(r.x + 14, r.y + 102, r.w - 28, 40);
  // Brass handles and the keyhole on the centre rail.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(r.x + 76, r.y + 72, 24, 6);
  ctx.fillRect(r.x + 76, r.y + 118, 24, 6);
  ctx.beginPath();
  ctx.arc(r.x + 88, r.y + 99, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c0f06';
  ctx.beginPath();
  ctx.arc(r.x + 88, r.y + 99, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // The open top drawer, with the letter inside.
  if (state.deskUnlocked) {
    ctx.fillStyle = '#7a4522';
    ctx.fillRect(r.x + 14, r.y + 56, r.w - 28, 40);
    ctx.strokeStyle = '#2e1608';
    ctx.strokeRect(r.x + 14, r.y + 56, r.w - 28, 40);
    if (!state.letterRead) {
      ctx.fillStyle = '#f2e8c8';
      ctx.fillRect(r.x + 44, r.y + 64, 88, 26);
      ctx.strokeStyle = '#8a6d3f';
      ctx.lineWidth = 1;
      ctx.strokeRect(r.x + 44, r.y + 64, 88, 26);
      ctx.fillStyle = '#a02818';
      ellipse(ctx, r.x + 88, r.y + 77, 7, 7);
    }
  }
  // Candle and ink pot on the desktop.
  ctx.fillStyle = '#f2e8c8';
  ctx.fillRect(r.x + 142, r.y + 6, 12, 26);
  const flame = 3 + Math.sin(time * 6) * 0.8;
  ctx.fillStyle = '#ffb830';
  ellipse(ctx, r.x + 148, r.y - 2, flame, flame + 3);
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(r.x + 20, r.y + 18, 16, 14);
  ctx.fillStyle = '#2c4a6e';
  ctx.fillRect(r.x + 23, r.y + 12, 10, 6);
  // Scattered papers.
  ctx.fillStyle = 'rgba(242,232,200,0.9)';
  ctx.fillRect(r.x + 44, r.y + 22, 34, 10);
  ctx.fillRect(r.x + 48, r.y + 14, 30, 10);
}

/** Mara, the apprentice: teal coat, auburn hair, brass goggles, standing by the portrait. */
function paintMara(ctx, state) {
  const x = 730;
  const feet = 340;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, x, feet + 2, 34, 7);
  // Boots.
  ctx.fillStyle = '#2e1a0c';
  ctx.fillRect(x - 14, feet - 16, 12, 16);
  ctx.fillRect(x + 2, feet - 16, 12, 16);
  // Coat: a long teal bell of a coat with brass buttons.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(x - 18, feet - 14);
  ctx.quadraticCurveTo(x - 26, feet - 84, x - 12, feet - 104);
  ctx.lineTo(x + 12, feet - 104);
  ctx.quadraticCurveTo(x + 26, feet - 84, x + 18, feet - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, x, feet - 88 + i * 12, 2.5, 2.5);
  }
  // Arms: one resting, one gesturing toward the room.
  ctx.strokeStyle = '#2e6f6a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 12, feet - 96);
  ctx.lineTo(x - 22, feet - 56);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, feet - 96);
  ctx.lineTo(x + 30, feet - 66);
  ctx.stroke();
  ctx.fillStyle = '#d9a986';
  ellipse(ctx, x - 22, feet - 54, 5, 5);
  ellipse(ctx, x + 31, feet - 65, 5, 5);
  // Head, hair in a bun, goggles pushed up on her forehead.
  ctx.fillStyle = '#d9a986';
  ellipse(ctx, x, feet - 122, 17, 19);
  ctx.fillStyle = '#7a3b1e';
  ctx.beginPath();
  ctx.arc(x, feet - 128, 15, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, x, feet - 142, 7, 7);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x - 13, feet - 140, 26, 6);
  ctx.fillStyle = '#9fd8e8';
  ctx.fillRect(x - 10, feet - 139, 8, 4);
  ctx.fillRect(x + 2, feet - 139, 8, 4);
  // Eyes looking right, toward the desk.
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, x + 4, feet - 122, 2, 2.5);
  ellipse(ctx, x + 11, feet - 122, 2, 2.5);
  // A small smile when the mystery is solved.
  ctx.strokeStyle = '#7a3b1e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (state.ended) {
    ctx.arc(x + 7, feet - 114, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  } else {
    ctx.moveTo(x + 2, feet - 113);
    ctx.lineTo(x + 12, feet - 113);
  }
  ctx.stroke();
}

/** A hotspot's gold dashed outline and its parchment label chip. */
function paintHotspot(ctx, state, id) {
  const r = HOTSPOT_RECTS[id];
  const active = state.hovered === id || state.focused === id;
  ctx.save();
  ctx.strokeStyle = active ? '#ffd94a' : 'rgba(232,200,90,0.75)';
  ctx.lineWidth = active ? 3 : 2;
  ctx.setLineDash([8, 6]);
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  // Sparkle corners so the hotspot reads as usable even at a glance.
  ctx.fillStyle = '#ffd94a';
  for (const [sx, sy] of [[r.x - 5, r.y - 5], [r.x + r.w + 5, r.y - 5], [r.x - 5, r.y + r.h + 5], [r.x + r.w + 5, r.y + r.h + 5]]) {
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5);
    ctx.lineTo(sx + 2, sy - 2);
    ctx.lineTo(sx + 5, sy);
    ctx.lineTo(sx + 2, sy + 2);
    ctx.lineTo(sx, sy + 5);
    ctx.lineTo(sx - 2, sy + 2);
    ctx.lineTo(sx - 5, sy);
    ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath();
    ctx.fill();
  }
  // Label chip: name and the verb that answers back. It floats above the hotspot,
  // so it never hides behind the dialogue bar; the rug's chip sits at its left end,
  // clear of Mara where she stands on it.
  const label = `${hotspotLabel(state, id)}  ·  ${hotspotVerb(state, id)}`;
  ctx.font = 'bold 13px Georgia, serif';
  const tw = ctx.measureText(label).width;
  const chipX = id === 'rug'
    ? r.x + 8
    : Math.max(8, Math.min(W - tw - 28, r.x + r.w / 2 - tw / 2 - 8));
  const chipY = r.y - 32;
  ctx.fillStyle = 'rgba(28,18,8,0.88)';
  roundRect(ctx, chipX, chipY, tw + 16, 22, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1;
  roundRect(ctx, chipX, chipY, tw + 16, 22, 6);
  ctx.stroke();
  ctx.fillStyle = '#f2e8c8';
  ctx.textAlign = 'left';
  ctx.fillText(label, chipX + 8, chipY + 15);
  ctx.restore();
}

/** One inventory icon, drawn small and plainly readable. */
function paintItemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === ITEM_WATCH) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -6, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ellipse(ctx, 0, 8, 15, 15);
    ctx.fillStyle = '#f2e8c8';
    ellipse(ctx, 0, 8, 12, 12);
    ctx.strokeStyle = '#2e1a0c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -1);
    ctx.moveTo(0, 8);
    ctx.lineTo(7, 10);
    ctx.stroke();
  } else if (item === ITEM_PENCIL) {
    ctx.rotate(-0.6);
    ctx.fillStyle = '#e8b830';
    ctx.fillRect(-4, -16, 8, 26);
    ctx.fillStyle = '#d9a986';
    ctx.beginPath();
    ctx.moveTo(-4, 10);
    ctx.lineTo(4, 10);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.moveTo(-2, 14);
    ctx.lineTo(2, 14);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c25a7a';
    ctx.fillRect(-4, -20, 8, 4);
  } else if (item === ITEM_KEY) {
    ctx.fillStyle = '#e8c85a';
    ellipse(ctx, -10, 0, 8, 8);
    ctx.fillStyle = '#f2e8c8';
    ellipse(ctx, -10, 0, 4, 4);
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(-4, -2, 26, 4);
    ctx.fillRect(16, -2, 4, 9);
    ctx.fillRect(22, -2, 4, 7);
  } else if (item === ITEM_LETTER) {
    ctx.fillStyle = '#f2e8c8';
    ctx.fillRect(-18, -10, 36, 24);
    ctx.strokeStyle = '#8a6d3f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(0, 4);
    ctx.lineTo(18, -10);
    ctx.stroke();
    ctx.fillStyle = '#a02818';
    ellipse(ctx, 0, 6, 5, 5);
  }
  ctx.restore();
}

/** The dialogue bar and the inventory strip, always on screen. */
function paintUi(ctx, state) {
  // Dialogue bar.
  ctx.fillStyle = '#241708';
  ctx.fillRect(0, SCENE_H, W, 60);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, SCENE_H, W, 2);
  ctx.fillStyle = '#2e1a0c';
  roundRect(ctx, 12, SCENE_H + 8, 110, 44, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1;
  roundRect(ctx, 12, SCENE_H + 8, 110, 44, 6);
  ctx.stroke();
  ctx.fillStyle = '#e8c85a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.dialogue.speaker, 67, SCENE_H + 26);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#c9a227';
  ctx.fillText(state.ended ? 'case closed' : 'apprentice', 67, SCENE_H + 42);
  ctx.textAlign = 'left';
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#f2e8c8';
  const lines = wrapText(ctx, state.dialogue.text, 1080);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 140, SCENE_H + 26 + i * 24);
  });

  // Inventory strip.
  ctx.fillStyle = '#1c1208';
  ctx.fillRect(0, 400, W, 80);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, 400, W, 2);
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, 414);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#a08050';
  ctx.textAlign = 'right';
  ctx.fillText('Tab to look around · Enter to use · Click an item to use it', 1256, 414);
  ctx.textAlign = 'left';
  state.inventory.forEach((item, i) => {
    const sx = 24 + i * 96;
    ctx.fillStyle = '#2e1f10';
    roundRect(ctx, sx, 420, 84, 52, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 1;
    roundRect(ctx, sx, 420, 84, 52, 6);
    ctx.stroke();
    paintItemIcon(ctx, item, sx + 42, 438);
    ctx.fillStyle = '#f2e8c8';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_NAMES[item], sx + 42, 466);
    ctx.textAlign = 'left';
  });
  // Empty slots keep the strip honest about its size.
  for (let i = state.inventory.length; i < 4; i += 1) {
    const sx = 24 + i * 96;
    ctx.strokeStyle = 'rgba(201,162,39,0.35)';
    ctx.setLineDash([4, 4]);
    roundRect(ctx, sx, 420, 84, 52, 6);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** The ending banner across the scene once the letter is read. */
function paintEnding(ctx) {
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('\u2726  THE END  \u2726', W / 2, 150);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#f2e8c8';
  ctx.fillText('The Clockmaker\u2019s Study \u2014 a tiny mystery, solved.', W / 2, 186);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#c9a227';
  ctx.fillText('Mara winds the clock. Somewhere upstairs, her father smiles.', W / 2, 214);
  ctx.textAlign = 'left';
}

/** Paint one whole frame of the game. `time` is seconds; shots pass a fixed time. */
export function paintGame(ctx, state, time = 0) {
  const rng = frameRandom();
  paintRoom(ctx, rng);
  paintPortrait(ctx, state);
  paintClock(ctx, time);
  paintRug(ctx, state, rng);
  paintDesk(ctx, state, time);
  paintMara(ctx, state);
  for (const id of HOTSPOTS) paintHotspot(ctx, state, id);
  if (state.ended) paintEnding(ctx);
  paintUi(ctx, state);
  // A soft vignette over everything, so the scene reads as painted, not flat.
  const vig = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 720);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
