// TERMINATOR RUN — the live simulation step. One fixed step (1/60 s) moves the
// rover, advances the dark, drains or charges the battery, grows frost and
// resolves the priced actions. The numbers are the same ones the frames print:
// dark -3%/min, light +2%/min, dig -4%, scan -1%, de-ice -5%, vein x4 in dark.

import { TOTAL_CROSSES, TOTAL_VEINS, TOTAL_BANKS } from './data.js';

export const RATES = {
  darkDrainPerMin: 3,
  lightChargePerMin: 2,
  digCost: 4,
  scanCost: 1,
  deIceCost: 5,
  darkMult: 4,
  frostPerMinDark: 9,
  frostDamageAt: 100,
};

/** A fresh run: world 1, cross 1, full battery, at dawn gate 1. */
export function newRun() {
  return {
    world: 1, cross: 1, battery: 100, frost: 0, hull: 100,
    dark: false, darkInSec: 130, ore: 0, banked: 0,
    veinsFound: 0, banksUsed: 0, frostEvents: 0, deIces: 0,
    roverX: 0.47, log: ['06:00  DEPART DAWN GATE 1'], over: false, won: false,
  };
}

function log(run, text) {
  run.log.push(text);
  if (run.log.length > 30) run.log.shift();
}

/** Advance the run by dt seconds. Returns nothing; mutates the run. */
export function step(run, input, dt) {
  if (run.over) return;
  // drive along the line
  if (input.held('ArrowLeft')) run.roverX = Math.max(0.08, run.roverX - dt * 0.12);
  if (input.held('ArrowRight')) run.roverX = Math.min(0.92, run.roverX + dt * 0.12);
  // the dark advances on the clock
  run.darkInSec -= dt;
  if (run.darkInSec <= 0 && !run.dark) {
    run.dark = true;
    log(run, `CROSS ${run.cross} — THE DARK TOOK THE LINE`);
  }
  // battery: charge in the light, drain in the dark
  const perSec = run.dark ? -RATES.darkDrainPerMin / 60 : RATES.lightChargePerMin / 60;
  run.battery = Math.max(0, Math.min(100, run.battery + perSec * dt));
  // frost grows only in the dark
  if (run.dark) {
    run.frost = Math.min(100, run.frost + (RATES.frostPerMinDark / 60) * dt);
    if (run.frost >= RATES.frostDamageAt) {
      run.frost = 62;
      run.hull = Math.max(0, run.hull - 9);
      run.frostEvents += 1;
      log(run, `FROST 100% — HULL DAMAGE, NOW ${run.hull}%`);
    }
  }
  // priced actions, one press each
  if (input.wasPressed('x') && !run.dark) {
    run.dark = true; run.darkInSec = 0;
    log(run, `CROSS ${run.cross} INTO DARK — VEIN x${RATES.darkMult}`);
  }
  // returning to the light completes the crossing: bank the progress, next world
  if (input.wasPressed('l') && run.dark) {
    run.dark = false; run.darkInSec = 130;
    run.cross += 1;
    if (run.cross > TOTAL_CROSSES) {
      run.over = true; run.won = true;
      log(run, `ARRIVED — ${run.banked.toLocaleString('en-US')} ORE BANKED, ${Math.round(run.battery)}% BATTERY`);
    } else {
      run.world = Math.min(12, 1 + Math.floor((run.cross - 1) / 3));
      log(run, `HOLD THE LIGHT — CHARGE +${RATES.lightChargePerMin}%/MIN · CROSS ${run.cross} OF ${TOTAL_CROSSES}`);
    }
  }
  if (input.wasPressed('s') && run.battery > RATES.scanCost) {
    run.battery -= RATES.scanCost;
    run.veinsFound += 1;
    log(run, `SCAN — VEIN ${650 + run.veinsFound * 37} ORE, ${run.dark ? 'x4 DARK' : 'x1 LIGHT'}`);
  }
  if (input.wasPressed('d') && run.battery > RATES.digCost) {
    run.battery -= RATES.digCost;
    const base = 650 + run.veinsFound * 37;
    const gained = run.dark ? base * RATES.darkMult : base;
    run.ore += gained;
    log(run, `DIG — +${gained.toLocaleString('en-US')} ORE ${run.dark ? '(x4 DARK)' : '(x1)'}`);
  }
  if (input.wasPressed('b') && !run.dark) {
    run.banked += run.ore;
    run.banksUsed += 1;
    log(run, `BANK AT DAWN GATE — +${run.ore.toLocaleString('en-US')} ORE BANKED`);
    run.ore = 0;
  }
  if (input.wasPressed('i') && run.battery > RATES.deIceCost) {
    run.battery -= RATES.deIceCost;
    run.frost = Math.max(0, run.frost - 40);
    run.deIces += 1;
    log(run, `DE-ICE -${RATES.deIceCost}% — FROST ${Math.round(run.frost)}%`);
  }
  // out of battery in the dark: everything unbanked is lost
  if (run.battery <= 0 && run.dark) {
    run.over = true;
    log(run, `BATTERY 0% IN THE DARK — LOST ${run.ore.toLocaleString('en-US')} ORE UNBANKED`);
  }
  input.endFrame();
}

export { TOTAL_CROSSES, TOTAL_VEINS, TOTAL_BANKS };
