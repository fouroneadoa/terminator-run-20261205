// TERMINATOR RUN — boot. Two modes, one renderer:
//   ?shot=cover|depart|mid|debrief   draws one scripted frame, once, deterministically
//   (no animation, no clock) — this is how the screenshots are taken.
//   no query                        live play: keyboard drives the rover, the
//   terminator advances, every minute in the dark pays x4 and costs 3% battery.
//
// Deterministic: the scripted frames use only data.js tables and a fixed-seed
// RNG, so two runs draw the same pixels.

import { SHOTS } from './data.js';
import { drawShot, drawLive, W, H } from './render.js';
import { createInput } from './input.js';
import { newRun, step } from './sim.js';

const params = new URLSearchParams(location.search);
const shotId = params.get('shot');
const layout = params.get('layout') || 'a';
// ?px=1200 renders the same frame at a smaller pixel size (uniform transform,
// same draw calls): the screenshots must stay under the 256 KiB cap.
const px = Number(params.get('px') || 1280);
const scale = px / W;

const canvas = document.getElementById('game');
canvas.width = Math.round(W * scale);
canvas.height = Math.round(H * scale);
canvas.style.width = `${Math.round(W * scale)}px`;
canvas.style.height = `${Math.round(H * scale)}px`;
const ctx = canvas.getContext('2d');
ctx.setTransform(scale, 0, 0, scale, 0, 0);
document.getElementById('hint').style.width = `${Math.round(W * scale)}px`;

if (shotId && SHOTS[shotId]) {
  // Screenshot mode: one deterministic frame, then stop.
  document.title = `TERMINATOR RUN — ${shotId}`;
  drawShot(ctx, shotId, layout);
  document.getElementById('hint').textContent =
    `TERMINATOR RUN — ${shotId} (scripted frame, seed fixed). Play live: open without ?shot=.`;
} else {
  // Live play mode.
  document.title = 'TERMINATOR RUN — ride the line between light and dark';
  const input = createInput();
  const run = newRun();
  let last = performance.now();
  document.getElementById('hint').textContent =
    'ARROWS drive · X cross into dark · L hold the light · S scan (-1%) · D dig (-4%) · B bank at a dawn gate · I de-ice (-5%)';
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(run, input, dt);
    drawLive(ctx, run);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
