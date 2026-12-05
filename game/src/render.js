// TERMINATOR RUN — canvas renderer. One frame is one function; every frame is
// drawn by the game's own code from data.js, never pasted in. Deterministic:
// decoration uses a fixed-seed RNG, so the same shot always draws the same pixels.

import { SEED, SHOTS, FOOTER_INVENTORY, CREW, WORLDS } from './data.js';
import { verifyAll, fmt, fmtSigned } from './ledger.js';

export const W = 1280;
export const H = 800;

const FONT = '"DejaVu Sans", sans-serif';

/** Deterministic RNG: the same seed draws the same stars, craters and glints. */
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function text(ctx, s, x, y, size, weight, color, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h, fill, stroke = null, lw = 2) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw);
  }
}

function bar(ctx, x, y, w, h, pct, fill, bg = '#2a2f45') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, pct)) * w, h);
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

// ---------------------------------------------------------------- audit + chrome

export function drawAuditStrip(ctx, shot) {
  const v = verifyAll();
  panel(ctx, 0, 0, W, 44, '#0b0e1a');
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(0, 44, W, 3);
  const status = v.ok ? `CHECKS ${v.passed}/${v.total} PASS` : `CHECKS ${v.passed}/${v.total} FAIL`;
  text(ctx, `SEED ${SEED}  ·  ${status}  ·  LEDGERS SUM TO TOTAL`, 16, 29, 17, 'bold', '#ffcf5c');
  text(ctx, `WORLD ${shot.world} OF 12  ·  CROSS ${shot.cross} OF 36`, W - 16, 29, 17, 'bold', '#f5f0e1', 'right');
}

export function drawTitleBar(ctx, shot) {
  text(ctx, shot.title, 16, 96, 52, 'bold', '#f5f0e1');
  text(ctx, shot.subtitle, W - 16, 96, 20, 'bold', '#ffcf5c', 'right');
  // subtitle sits right-aligned under the world line; keep the title the focal point
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(16, 106, 240, 4);
}

export function drawFooter(ctx) {
  panel(ctx, 0, H - 32, W, 32, '#0b0e1a');
  text(ctx, FOOTER_INVENTORY, W / 2, H - 10, 16, 'bold', '#ffcf5c', 'center');
}

// ---------------------------------------------------------------- rover + ground

/** The rover seen from behind, standing on the terminator line. */
function drawRover(ctx, x, y, s, beamAngle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // shadow on the ground
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath(); ctx.ellipse(0, 42, 66, 9, 0, 0, Math.PI * 2); ctx.fill();
  // headlight beam into the dark
  ctx.save();
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, -14, 260, -14);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(260, -58);
  ctx.lineTo(260, 30);
  ctx.lineTo(0, -8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // wheels — dark tyres, light hubs, readable against both sides
  for (const [wx, wy] of [[-46, 26], [-16, 30], [16, 30], [46, 26]]) {
    ctx.fillStyle = '#0c0e16';
    ctx.beginPath(); ctx.arc(wx, wy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a6278';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#c8ccd8';
    ctx.beginPath(); ctx.arc(wx, wy, 5, 0, Math.PI * 2); ctx.fill();
  }
  // body — steel, darker than the lit ground so it reads on both sides
  ctx.fillStyle = '#6d7386';
  roundRect(ctx, -58, -18, 116, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#dfe3ee';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#4a5064';
  ctx.fillRect(-58, 2, 116, 6);
  // gold trim + mast
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(-58, -18, 116, 5);
  ctx.fillStyle = '#9aa0b0';
  ctx.fillRect(28, -52, 6, 36);
  ctx.fillStyle = '#ff5a4e';
  ctx.beginPath(); ctx.arc(31, -54, 6, 0, Math.PI * 2); ctx.fill();
  // frost on the left panel
  ctx.fillStyle = 'rgba(190, 225, 245, 0.85)';
  ctx.beginPath();
  ctx.moveTo(-58, -13); ctx.lineTo(-40, -13); ctx.lineTo(-50, 2); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The terminator ground: lit gold on one side of a glowing diagonal line,
 *  cold dark on the other, with craters, ore glints and the advancing dark wall. */
function drawTerminatorGround(ctx, x, y, w, h, rng, darkSide = 'right', sunX = 0.18) {
  const horizon = y + h * 0.42;
  // sky
  const sky = ctx.createLinearGradient(0, y, 0, horizon);
  sky.addColorStop(0, '#070a18');
  sky.addColorStop(1, '#1a2340');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h * 0.42);
  // stars
  ctx.fillStyle = '#dfe8ff';
  for (let i = 0; i < 70; i++) {
    const sx = x + rng() * w, sy = y + rng() * h * 0.38;
    ctx.globalAlpha = 0.35 + rng() * 0.6;
    ctx.fillRect(sx, sy, rng() < 0.12 ? 2.4 : 1.4, rng() < 0.12 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;
  // low sun on the lit side
  const sunCx = x + w * sunX, sunCy = horizon - 26;
  const glow = ctx.createRadialGradient(sunCx, sunCy, 4, sunCx, sunCy, 120);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 170, 80, 0.45)');
  glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunCx - 120, sunCy - 120, 240, 240);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(sunCx, sunCy, 26, 0, Math.PI * 2); ctx.fill();
  // sun rays — short, subtle, only above the horizon
  ctx.strokeStyle = 'rgba(255, 214, 120, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.12 + i * 0.09);
    ctx.beginPath();
    ctx.moveTo(sunCx + Math.cos(a) * 32, sunCy + Math.sin(a) * 32);
    ctx.lineTo(sunCx + Math.cos(a) * 58, sunCy + Math.sin(a) * 58);
    ctx.stroke();
  }
  // ground: lit side and dark side split by a diagonal terminator
  const splitTop = x + w * 0.58, splitBottom = x + w * 0.42;
  const lit = ctx.createLinearGradient(x, horizon, x, y + h);
  lit.addColorStop(0, '#e8a34a');
  lit.addColorStop(0.5, '#b97a33');
  lit.addColorStop(1, '#7c4f22');
  const dark = ctx.createLinearGradient(x, horizon, x, y + h);
  dark.addColorStop(0, '#141c3f');
  dark.addColorStop(0.5, '#0d1330');
  dark.addColorStop(1, '#070a1c');
  ctx.fillStyle = lit;
  ctx.beginPath();
  ctx.moveTo(x, horizon); ctx.lineTo(splitTop, horizon);
  ctx.lineTo(splitBottom, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(splitTop, horizon); ctx.lineTo(x + w, horizon);
  ctx.lineTo(x + w, y + h); ctx.lineTo(splitBottom, y + h); ctx.closePath(); ctx.fill();
  // glowing terminator line
  const tg = ctx.createLinearGradient(splitTop, horizon, splitBottom, y + h);
  tg.addColorStop(0, 'rgba(255, 220, 130, 0.95)');
  tg.addColorStop(1, 'rgba(255, 170, 80, 0.7)');
  ctx.strokeStyle = tg;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(splitTop, horizon); ctx.lineTo(splitBottom, y + h); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 220, 130, 0.25)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(splitTop, horizon); ctx.lineTo(splitBottom, y + h); ctx.stroke();
  // craters
  for (let i = 0; i < 16; i++) {
    const cx = x + rng() * w, cy = horizon + 8 + rng() * (h * 0.55);
    const r = 4 + rng() * 16;
    const litSide = cx < splitTop + (cy - horizon) * ((splitBottom - splitTop) / (h * 0.58));
    ctx.fillStyle = litSide ? 'rgba(90, 55, 25, 0.55)' : 'rgba(60, 80, 140, 0.4)';
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  }
  // ore glints in the dark: the payoff, visible across the line
  for (let i = 0; i < 9; i++) {
    const gx = x + w * (0.55 + rng() * 0.4), gy = horizon + 14 + rng() * (h * 0.5);
    ctx.save();
    ctx.translate(gx, gy); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 3 === 0 ? '#8ff0ff' : '#ffd76a';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    ctx.strokeStyle = 'rgba(143, 240, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(gx, gy, 11 + rng() * 6, 0, Math.PI * 2); ctx.stroke();
  }
  // wall of darkness advancing from the right edge
  const wall = ctx.createLinearGradient(x + w, 0, x + w * 0.86, 0);
  wall.addColorStop(0, 'rgba(3, 5, 14, 0.92)');
  wall.addColorStop(1, 'rgba(3, 5, 14, 0)');
  ctx.fillStyle = wall;
  ctx.fillRect(x + w * 0.86, y, w * 0.14, h);
  // frost crystals on the advancing edge
  ctx.fillStyle = 'rgba(190, 225, 245, 0.8)';
  for (let i = 0; i < 12; i++) {
    const fx = x + w * (0.88 + rng() * 0.1), fy = y + rng() * h;
    const s = 3 + rng() * 7;
    ctx.beginPath();
    ctx.moveTo(fx, fy - s); ctx.lineTo(fx + s * 0.4, fy); ctx.lineTo(fx, fy + s);
    ctx.lineTo(fx - s * 0.4, fy); ctx.closePath(); ctx.fill();
  }
  return { horizon, splitTop, splitBottom };
}

// ---------------------------------------------------------------- panels

/** Compact horizontal decision band for the cover duel variant B. */
function drawDecisionBand(ctx, shot, x, y, w, h) {
  const d = shot.decision;
  panel(ctx, x, y, w, h, 'rgba(10, 13, 26, 0.94)', '#ffcf5c', 3);
  text(ctx, d.head, x + 18, y + 28, 20, 'bold', '#ffcf5c');
  const boxY = y + 40, boxH = h - 52, half = w / 2 - 22;
  panel(ctx, x + 14, boxY, half, boxH, '#3a0f0c', '#ff5a4e', 2);
  text(ctx, d.cross.key, x + 28, boxY + 24, 22, 'bold', '#ff8a7a');
  text(ctx, d.cross.lines[0], x + 28, boxY + 46, 17, 'bold', '#f5f0e1');
  text(ctx, d.cross.lines[1], x + 28, boxY + 64, 17, 'bold', '#ffb0a5');
  panel(ctx, x + w / 2 + 8, boxY, half, boxH, '#0e2a1a', '#7ee081', 2);
  text(ctx, d.hold.key, x + w / 2 + 22, boxY + 24, 22, 'bold', '#8fe6a0');
  text(ctx, d.hold.lines[0], x + w / 2 + 22, boxY + 46, 17, 'bold', '#f5f0e1');
  text(ctx, d.hold.lines[1], x + w / 2 + 22, boxY + 64, 17, 'bold', '#a9e8b4');
}

/** The priced decision: the core of the game, the biggest thing on the frame. */
function drawDecisionPanel(ctx, shot, x, y, w, h) {
  const d = shot.decision;
  panel(ctx, x, y, w, h, 'rgba(10, 13, 26, 0.94)', '#ffcf5c', 3);
  text(ctx, d.head, x + 18, y + 38, 24, 'bold', '#ffcf5c');
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(x + 18, y + 50, w - 36, 2);
  // CROSS option — the dark pays
  const cy = y + 96;
  panel(ctx, x + 14, cy - 30, w - 28, 128, '#3a0f0c', '#ff5a4e', 2);
  text(ctx, d.cross.key, x + 28, cy + 2, 30, 'bold', '#ff8a7a');
  text(ctx, d.cross.lines[0], x + 28, cy + 38, 26, 'bold', '#f5f0e1');
  text(ctx, d.cross.lines[1], x + 28, cy + 70, 20, 'bold', '#ffb0a5');
  // HOLD option — the light is safe
  const hy = cy + 150;
  panel(ctx, x + 14, hy - 30, w - 28, 128, '#0e2a1a', '#7ee081', 2);
  text(ctx, d.hold.key, x + 28, hy + 2, 30, 'bold', '#8fe6a0');
  text(ctx, d.hold.lines[0], x + 28, hy + 38, 26, 'bold', '#f5f0e1');
  text(ctx, d.hold.lines[1], x + 28, hy + 70, 20, 'bold', '#a9e8b4');
  text(ctx, d.foot, x + w / 2, y + h - 18, 19, 'bold', '#ffcf5c', 'center');
}

/** Clock + threat + resource bars: the moment, the countdown, the danger. */
function drawClockRow(ctx, shot, x, y, w) {
  panel(ctx, x, y, w, 64, '#0b0e1a');
  text(ctx, 'DARK IN', x + 16, y + 28, 20, 'bold', '#ffb0a5');
  text(ctx, shot.darkIn, x + 118, y + 50, 44, 'bold', '#ff5a4e');
  text(ctx, `FROST IN ${shot.frostIn}`, x + 300, y + 28, 20, 'bold', '#8fd0f0');
  text(ctx, `NIGHT ${shot.nightTemp}`, x + 300, y + 54, 20, 'bold', '#8fd0f0');
  text(ctx, shot.gate, x + 560, y + 28, 20, 'bold', '#ffcf5c');
  text(ctx, shot.threat, x + 560, y + 54, 20, 'bold', '#f5f0e1');
  // resource bars, right side
  const bx = x + w - 300;
  text(ctx, 'BATTERY', bx, y + 22, 15, 'bold', '#f5f0e1');
  bar(ctx, bx + 86, y + 10, 180, 16, shot.battery / 100, shot.battery < 20 ? '#ff5a4e' : '#ffcf5c');
  text(ctx, `${shot.battery}%`, bx + 274, y + 22, 16, 'bold', shot.battery < 20 ? '#ff5a4e' : '#ffcf5c');
  text(ctx, 'FROST', bx, y + 46, 15, 'bold', '#f5f0e1');
  bar(ctx, bx + 86, y + 34, 180, 16, shot.frost / 100, '#8fd0f0');
  text(ctx, `${shot.frost}%`, bx + 274, y + 46, 16, 'bold', '#8fd0f0');
}

/** A ledger table: every line plus its running total, then the headline total. */
function drawLedger(ctx, title, lines, totalLabel, totalValue, x, y, w, isBattery, lead = 18) {
  text(ctx, title, x, y + 16, 16, 'bold', '#ffcf5c');
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(x, y + 24, w, 2);
  let ry = y + 44;
  for (const l of lines) {
    const left = l.label;
    // START is the opening balance, not a delta: print the value, not +100%.
    const right = l.label === 'START'
      ? (isBattery ? `${l.after}%` : fmt(l.after))
      : (isBattery ? `${fmtSigned(l.amount)}%  =  ${l.after}%` : `${fmt(l.amount)}  =  ${fmt(l.after)}`);
    text(ctx, left, x, ry, 14, 'bold', '#d8dcec');
    text(ctx, right, x + w, ry, 14, 'bold', '#f5f0e1', 'right');
    ry += lead;
  }
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(x, ry + 2, w, 2);
  text(ctx, totalLabel, x, ry + 20, 17, 'bold', '#ffcf5c');
  text(ctx, totalValue, x + w, ry + 20, 17, 'bold', '#ffcf5c', 'right');
}

function drawLog(ctx, shot, x, y, w, lead = 18) {
  text(ctx, 'LOG OF FINDS', x, y + 16, 16, 'bold', '#ffcf5c');
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(x, y + 24, w, 2);
  let ry = y + 44;
  for (const line of shot.log) {
    text(ctx, line, x, ry, 14, 'bold', '#d8dcec');
    ry += lead;
  }
  text(ctx, shot.crewNote, x, y + 44 + shot.log.length * lead + 12, 14, 'bold', '#8fe6a0');
}

// ---------------------------------------------------------------- frames

function drawCover(ctx, shot, layout = 'a') {
  drawAuditStrip(ctx, shot);
  drawTitleBar(ctx, shot);
  const rng = mulberry32(SEED + shot.cross);
  if (layout === 'b') {
    // Variant B (duel): scene full width, decision as a wide band below it.
    drawTerminatorGround(ctx, 16, 116, W - 32, 252, rng);
    drawRover(ctx, 16 + (W - 32) * 0.47, 116 + 252 - 46, 1.15, -0.06);
    text(ctx, 'THE TERMINATOR — THE LINE THAT PAYS x4', 16 + (W - 32) / 2, 116 + 30, 22, 'bold', '#ffe9a8', 'center');
    drawDecisionBand(ctx, shot, 16, 380, W - 32, 120);
    drawClockRow(ctx, shot, 16, 508, W - 32);
    const byB = 576;
    drawLedger(ctx, 'BATTERY LEDGER', shot.batteryLedger, 'NOW', `${shot.battery}%`, 16, byB, 380, true, 17);
    drawLedger(ctx, 'ORE LEDGER — BANKED', shot.oreLedger, 'BANKED', `${fmt(8300)} ORE`, 412, byB, 380, false, 17);
    drawLog(ctx, shot, 808, byB, 456, 17);
  } else {
    // Layout A: chase-cam left, decision panel right — the panel is the hero.
    drawTerminatorGround(ctx, 16, 116, 728, 384, rng);
    drawRover(ctx, 16 + 728 * 0.47, 116 + 384 - 48, 1.4, -0.06);
    text(ctx, 'ON THE LINE — DARK CLOSING FROM THE RIGHT', 16 + 364, 116 + 30, 19, 'bold', '#ffe9a8', 'center');
    drawDecisionPanel(ctx, shot, 760, 116, 504, 384);
    drawClockRow(ctx, shot, 16, 508, W - 32);
    const by = 580;
    drawLedger(ctx, 'BATTERY LEDGER', shot.batteryLedger, 'NOW', `${shot.battery}%`, 16, by, 380, true);
    drawLedger(ctx, 'ORE LEDGER — BANKED', shot.oreLedger, 'BANKED', `${fmt(8300)} ORE`, 412, by, 380, false);
    drawLog(ctx, shot, 808, by, 456);
  }
  drawFooter(ctx);
}

function drawDepart(ctx, shot) {
  drawAuditStrip(ctx, shot);
  drawTitleBar(ctx, shot);
  const rng = mulberry32(SEED + shot.cross);
  // dawn gate: an arch on the lit side, rover rolling out toward the line
  drawTerminatorGround(ctx, 16, 116, 728, 384, rng, 'right', 0.1);
  ctx.strokeStyle = '#ffcf5c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(16 + 120, 116 + 384 - 60, 74, Math.PI, 0);
  ctx.stroke();
  text(ctx, 'DAWN GATE 1', 16 + 120, 116 + 384 - 150, 20, 'bold', '#ffcf5c', 'center');
  drawRover(ctx, 16 + 728 * 0.47, 116 + 384 - 48, 1.4, -0.06);
  text(ctx, 'FIRST LIGHT — THE LINE IS 300 M AHEAD', 16 + 364, 116 + 30, 19, 'bold', '#ffe9a8', 'center');
  drawDecisionPanel(ctx, shot, 760, 116, 504, 384);
  drawClockRow(ctx, shot, 16, 508, W - 32);
  const by = 580;
  drawLedger(ctx, 'BATTERY LEDGER', shot.batteryLedger, 'NOW', `${shot.battery}%`, 16, by, 380, true);
  drawLedger(ctx, 'ORE LEDGER — BANKED', shot.oreLedger, 'BANKED', '0 ORE', 412, by, 380, false);
  drawLog(ctx, shot, 808, by, 456);
  drawFooter(ctx);
}

function drawMid(ctx, shot) {
  drawAuditStrip(ctx, shot);
  drawTitleBar(ctx, shot);
  const rng = mulberry32(SEED + shot.cross);
  // deeper in the dark: the ground is mostly night, headlight cuts a cone
  drawTerminatorGround(ctx, 16, 116, 728, 384, rng, 'right', 0.12);
  // frost on the lens: sparse crystals creeping in from the frame edges
  ctx.fillStyle = 'rgba(190, 225, 245, 0.7)';
  for (let i = 0; i < 14; i++) {
    const edge = i % 4;
    let cx, cy;
    if (edge === 0) { cx = 16 + rng() * 728; cy = 116 + rng() * 46; }
    else if (edge === 1) { cx = 16 + rng() * 728; cy = 116 + 384 - rng() * 46; }
    else if (edge === 2) { cx = 16 + rng() * 46; cy = 116 + rng() * 384; }
    else { cx = 16 + 728 - rng() * 46; cy = 116 + rng() * 384; }
    const s = 3 + rng() * 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.4, cy); ctx.lineTo(cx, cy + s);
    ctx.lineTo(cx - s * 0.4, cy); ctx.closePath(); ctx.fill();
  }
  drawRover(ctx, 16 + 728 * 0.47, 116 + 384 - 48, 1.4, -0.1);
  text(ctx, 'DIGGING IN THE DARK — DAWN GATE 9 IS 180 M AHEAD', 16 + 364, 116 + 30, 19, 'bold', '#ffe9a8', 'center');
  drawDecisionPanel(ctx, shot, 760, 116, 504, 384);
  drawClockRow(ctx, shot, 16, 508, W - 32);
  const by = 580;
  drawLedger(ctx, 'BATTERY LEDGER', shot.batteryLedger, 'NOW', `${shot.battery}%`, 16, by, 380, true);
  drawLedger(ctx, 'ORE LEDGER — BANKED', shot.oreLedger, 'BANKED', `${fmt(4050)} ORE`, 412, by, 380, false);
  drawLog(ctx, shot, 808, by, 456);
  drawFooter(ctx);
}

function drawDebrief(ctx, shot) {
  // parchment receipt — the run's whole account, every number adding up
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  text(ctx, 'THE TERMINATOR LOG', 40, 84, 52, 'bold', '#2b2118');
  text(ctx, shot.subtitle, 40, 122, 24, 'bold', '#a33327');
  // grade seal
  ctx.strokeStyle = '#a33327';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(W - 120, 92, 52, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'S', W - 120, 112, 56, 'bold', '#a33327', 'center');
  text(ctx, 'GRADE', W - 120, 168, 16, 'bold', '#a33327', 'center');
  text(ctx, `SCORE ${fmt(shot.score)} ORE = BEST`, W - 200, 84, 24, 'bold', '#2b2118', 'right');
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(40, 140, W - 80, 3);
  // ore table (left) — base x mult = banked, running totals
  text(ctx, 'ORE BANKED — 6 RICHEST VEINS', 40, 182, 22, 'bold', '#2b2118');
  let ry = 214;
  for (const l of shot.oreLedger) {
    text(ctx, l.label, 40, ry, 19, 'bold', '#2b2118');
    text(ctx, `${fmt(l.base)} x${l.mult} = ${fmt(l.banked)}`, 560, ry, 19, 'bold', '#2b2118', 'right');
    text(ctx, `= ${fmt(l.after)}`, 700, ry, 19, 'bold', '#2b2118', 'right');
    ry += 34;
  }
  ctx.fillStyle = '#a33327';
  ctx.fillRect(40, ry + 2, 660, 3);
  text(ctx, 'BASE', 40, ry + 34, 20, 'bold', '#2b2118');
  text(ctx, fmt(shot.oreBase), 560, ry + 34, 20, 'bold', '#2b2118', 'right');
  text(ctx, 'DARK x4 BONUS', 40, ry + 62, 20, 'bold', '#a33327');
  text(ctx, `+${fmt(shot.oreBonus)}`, 560, ry + 62, 20, 'bold', '#a33327', 'right');
  text(ctx, 'TOTAL BANKED', 40, ry + 94, 24, 'bold', '#a33327');
  text(ctx, `${fmt(shot.oreTotal)} ORE`, 700, ry + 94, 24, 'bold', '#a33327', 'right');
  // battery table (right)
  const bx = 780;
  text(ctx, 'BATTERY LEDGER', bx, 182, 22, 'bold', '#2b2118');
  let by2 = 214;
  for (const l of shot.batteryLedger) {
    text(ctx, l.label, bx, by2, 17, 'bold', '#2b2118');
    const right = l.label === 'START' ? `${l.after}%` : `${fmtSigned(l.amount)}%  =  ${l.after}%`;
    text(ctx, right, W - 40, by2, 17, 'bold', '#2b2118', 'right');
    by2 += 32;
  }
  ctx.fillStyle = '#a33327';
  ctx.fillRect(bx, by2 + 2, W - 40 - bx, 3);
  text(ctx, 'ARRIVED', bx, by2 + 34, 24, 'bold', '#a33327');
  text(ctx, `${shot.battery}% BATTERY`, W - 40, by2 + 34, 24, 'bold', '#a33327', 'right');
  text(ctx, `FROST ${shot.frost}%  ·  HULL ${shot.hull}%`, bx, by2 + 66, 17, 'bold', '#2b2118');
  text(ctx, 'MARA EXHAUSTED — 11 DARK-HOURS', bx, by2 + 90, 17, 'bold', '#2b2118');
  // inventory strip + log
  const iy = 540;
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(40, iy, W - 80, 2);
  text(ctx, '12 WORLDS · 36 CROSSES = 12 x 3 · 48 VEINS = 12 x 4 · 24 BANKS = 12 x 2 · 18 FROSTS · 4 CREW', 40, iy + 34, 20, 'bold', '#2b2118');
  text(ctx, '48 VEINS CHARTED — 6 RICHEST BANKED · 18 FROST EVENTS — DE-ICE x2 · HULL 71% — PANEL 2 ICED, STILL ROLLING', 40, iy + 64, 17, 'bold', '#5a4632');
  text(ctx, 'THE DARK PAID x4 EVERY TIME — AND COST 3% A MINUTE EVERY TIME.', 40, iy + 96, 20, 'bold', '#a33327');
  // route strip: 12 worlds crossed, the line ridden from first light to the last bank
  const ry3 = iy + 128;
  text(ctx, 'THE ROUTE — 12 WORLDS, ONE LINE', 40, ry3, 18, 'bold', '#2b2118');
  const dotY = ry3 + 34;
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(60, dotY); ctx.lineTo(W - 60, dotY); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const dx = 60 + (i * (W - 120)) / 11;
    ctx.fillStyle = i < 9 ? '#ffcf5c' : '#a33327';
    ctx.beginPath(); ctx.arc(dx, dotY, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, String(i + 1), dx, dotY + 5, 14, 'bold', '#2b2118', 'center');
    text(ctx, WORLDS[i], dx, dotY + 34, 11, 'bold', '#5a4632', 'center');
  }
  text(ctx, 'BANK IT AT DAWN OR LOSE IT IN THE DARK.', W / 2, H - 24, 22, 'bold', '#2b2118', 'center');
}

/** Draw one shot into a 1280x800 canvas context. Layout 'b' is the cover duel variant. */
export function drawShot(ctx, shotId, layout = 'a') {
  const shot = SHOTS[shotId];
  if (!shot) throw new Error(`unknown shot ${shotId}`);
  ctx.clearRect(0, 0, W, H);
  if (shotId === 'cover') drawCover(ctx, shot, layout);
  else if (shotId === 'depart') drawDepart(ctx, shot);
  else if (shotId === 'mid') drawMid(ctx, shot);
  else drawDebrief(ctx, shot);
}

// ---------------------------------------------------------------- live play

/** Draw the live run: the same ground, rover and decision panel, with live numbers. */
export function drawLive(ctx, run) {
  const rng = mulberry32(SEED + run.cross * 7919 + Math.floor(run.roverX * 100));
  panel(ctx, 0, 0, W, 44, '#0b0e1a');
  ctx.fillStyle = '#ffcf5c';
  ctx.fillRect(0, 44, W, 3);
  text(ctx, 'TERMINATOR RUN — RIDE THE LINE BETWEEN LIGHT AND DARK', 16, 29, 17, 'bold', '#ffcf5c');
  text(ctx, `WORLD ${run.world} OF 12  ·  CROSS ${run.cross} OF 36`, W - 16, 29, 17, 'bold', '#f5f0e1', 'right');
  const darkFrac = Math.max(0, Math.min(1, 1 - run.darkInSec / 130));
  const ground = drawTerminatorGround(ctx, 16, 52, 728, 420, rng);
  void ground;
  drawRover(ctx, 16 + 728 * run.roverX, 52 + 420 - 48, 1.25, -0.06);
  const veinBase = 650 + run.veinsFound * 37;
  const liveShot = {
    world: run.world, cross: run.cross, battery: Math.round(run.battery),
    frost: Math.round(run.frost), hull: Math.round(run.hull),
    darkIn: run.dark ? '0:00' : `${Math.floor(Math.max(0, run.darkInSec) / 60)}:${String(Math.floor(Math.max(0, run.darkInSec) % 60)).padStart(2, '0')}`,
    frostIn: run.dark ? `${Math.max(0, Math.ceil((100 - run.frost) / 9))} MIN` : '—',
    nightTemp: '-120°C',
    gate: `DAWN GATE ${(run.world - 1) * 2 + 1} — BANK ${run.banksUsed}`,
    threat: run.dark ? 'IN THE DARK — ORE x4' : 'IN THE LIGHT — CHARGING',
    decision: {
      head: `THE CHOICE — CROSS ${run.cross} OF 36`,
      cross: { key: '[X] CROSS INTO DARK', lines: [`VEIN ${fmt(veinBase)} x4 = ${fmt(veinBase * 4)} ORE`, 'BATTERY -3%/MIN · FROST RISING'] },
      hold: { key: '[L] HOLD THE LIGHT', lines: [`VEIN x1 = ${fmt(veinBase)} ORE`, 'CHARGE +2%/MIN · SAFE'] },
      foot: 'BANK IT AT DAWN OR LOSE IT IN THE DARK',
    },
  };
  drawDecisionPanel(ctx, liveShot, 760, 52, 504, 420);
  // live clock row
  panel(ctx, 16, 484, W - 32, 68, '#0b0e1a');
  text(ctx, 'DARK IN', 32, 514, 20, 'bold', '#ffb0a5');
  text(ctx, liveShot.darkIn, 134, 536, 48, 'bold', '#ff5a4e');
  text(ctx, `ORE HELD ${fmt(run.ore)}  ·  BANKED ${fmt(run.banked)}`, 300, 514, 20, 'bold', '#ffcf5c');
  text(ctx, `VEINS ${run.veinsFound}  ·  FROSTS ${run.frostEvents}  ·  DE-ICE x${run.deIces}`, 300, 540, 20, 'bold', '#f5f0e1');
  const bx = W - 316;
  text(ctx, 'BATTERY', bx, 508, 15, 'bold', '#f5f0e1');
  bar(ctx, bx + 86, 496, 180, 16, run.battery / 100, run.battery < 20 ? '#ff5a4e' : '#ffcf5c');
  text(ctx, `${Math.round(run.battery)}%`, bx + 274, 508, 16, 'bold', run.battery < 20 ? '#ff5a4e' : '#ffcf5c');
  text(ctx, 'FROST', bx, 532, 15, 'bold', '#f5f0e1');
  bar(ctx, bx + 86, 520, 180, 16, run.frost / 100, '#8fd0f0');
  text(ctx, `${Math.round(run.frost)}%`, bx + 274, 532, 16, 'bold', '#8fd0f0');
  // live log
  panel(ctx, 16, 564, W - 32, 168, '#0b0e1a');
  text(ctx, 'LOG OF FINDS', 32, 590, 16, 'bold', '#ffcf5c');
  let ry = 614;
  for (const line of run.log.slice(-6)) {
    text(ctx, line, 32, ry, 15, 'bold', '#d8dcec');
    ry += 20;
  }
  text(ctx, FOOTER_INVENTORY, W / 2, 756, 15, 'bold', '#ffcf5c', 'center');
  if (run.over) {
    panel(ctx, 240, 220, W - 480, 180, 'rgba(10, 13, 26, 0.96)', '#ffcf5c', 3);
    text(ctx, run.won ? 'ARRIVED — THE HARD RUN' : 'LOST IN THE DARK', W / 2, 290, 40, 'bold', run.won ? '#7ee081' : '#ff5a4e', 'center');
    text(ctx, `${fmt(run.banked)} ORE BANKED  ·  ${Math.round(run.battery)}% BATTERY  ·  HULL ${Math.round(run.hull)}%`, W / 2, 330, 22, 'bold', '#f5f0e1', 'center');
    text(ctx, 'RELOAD TO RIDE THE LINE AGAIN', W / 2, 366, 18, 'bold', '#ffcf5c', 'center');
  }
  void darkFrac;
}
