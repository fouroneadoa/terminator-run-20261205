// TERMINATOR RUN — ledger math and self-checks.
// Every headline total on every frame is proven here from the same lines the
// frame prints. verifyAll() runs 12 checks; the cover's audit strip prints
// its result, so a wrong number cannot ship silently.

import { SHOTS, TOTAL_CROSSES, TOTAL_VEINS, TOTAL_BANKS } from './data.js';

/** Sum of a ledger's signed amounts. */
export function sumLedger(lines) {
  return lines.reduce((n, l) => n + l.amount, 0);
}

/** Whether every line's running total follows from the previous line.
 *  The first line is the starting point (its `after` is the start value). */
export function runningTotalsHold(lines, start) {
  if (lines.length === 0) return false;
  if (lines[0].after !== start) return false;
  let running = lines[0].after;
  for (const l of lines.slice(1)) {
    running += l.amount;
    if (l.after !== running) return false;
  }
  return true;
}

/** Whether a ledger's last running total equals the shot's headline figure. */
export function ledgerEndsAt(lines, headline) {
  return lines.length > 0 && lines[lines.length - 1].after === headline;
}

/** The 12 checks the audit strip reports. Each names what it proves. */
export function verifyAll() {
  const c = SHOTS.cover, m = SHOTS.mid, d = SHOTS.depart, b = SHOTS.debrief;
  const checks = [
    { name: 'cover battery sums to 14', pass: ledgerEndsAt(c.batteryLedger, 14) && runningTotalsHold(c.batteryLedger, 100) },
    { name: 'cover ore sums to 8300', pass: sumLedger(c.oreLedger) === 8300 && ledgerEndsAt(c.oreLedger, 8300) },
    { name: 'mid battery sums to 68', pass: ledgerEndsAt(m.batteryLedger, 68) && runningTotalsHold(m.batteryLedger, 100) },
    { name: 'mid ore sums to 4050', pass: sumLedger(m.oreLedger) === 4050 && ledgerEndsAt(m.oreLedger, 4050) },
    { name: 'depart battery sums to 96', pass: ledgerEndsAt(d.batteryLedger, 96) && runningTotalsHold(d.batteryLedger, 100) },
    { name: 'debrief battery sums to 9', pass: ledgerEndsAt(b.batteryLedger, 9) && runningTotalsHold(b.batteryLedger, 100) },
    { name: 'debrief ore sums to 14300', pass: b.oreLedger.reduce((n, l) => n + l.banked, 0) === 14300 && b.oreLedger[b.oreLedger.length - 1].after === 14300 },
    { name: 'debrief base + bonus = total', pass: b.oreBase + b.oreBonus === b.oreTotal && b.oreLedger.reduce((n, l) => n + l.base, 0) === b.oreBase },
    { name: '12 x 3 = 36 crosses', pass: TOTAL_CROSSES === 36 },
    { name: '12 x 4 = 48 veins', pass: TOTAL_VEINS === 48 },
    { name: '12 x 2 = 24 banks', pass: TOTAL_BANKS === 24 },
    { name: 'ledgers grow monotonically to the debrief', pass: monotonic(c, m, d, b) },
  ];
  const passed = checks.filter((x) => x.pass).length;
  return { checks, passed, total: checks.length, ok: passed === checks.length };
}

/** Each ledger line count never shrinks from depart -> mid -> cover -> debrief. */
function monotonic(c, m, d, b) {
  const count = (lines, label) => {
    const found = lines.find((l) => l.label.startsWith(label));
    if (!found) return 0;
    const n = /x (\d+)/.exec(found.label);
    return n ? Number(n[1]) : 0;
  };
  const pairs = [
    [count(d.batteryLedger, 'SCAN'), count(m.batteryLedger, 'SCAN'), count(c.batteryLedger, 'SCAN'), count(b.batteryLedger, 'SCAN')],
    [count(m.batteryLedger, 'DIG'), count(c.batteryLedger, 'DIG'), count(b.batteryLedger, 'DIG')],
    [count(m.batteryLedger, 'DARK'), count(c.batteryLedger, 'DARK'), count(b.batteryLedger, 'DARK')],
    [count(m.batteryLedger, 'LIGHT'), count(c.batteryLedger, 'LIGHT'), count(b.batteryLedger, 'LIGHT')],
  ];
  return pairs.every((seq) => seq.every((v, i) => i === 0 || v >= seq[i - 1]));
}

/** Signed amount as the frame prints it: +10, -36, 0. */
export function fmtSigned(n) {
  return (n > 0 ? '+' : '') + n.toLocaleString('en-US');
}

/** Thousands separator, as the frame prints it: 13,600. */
export function fmt(n) {
  return n.toLocaleString('en-US');
}
