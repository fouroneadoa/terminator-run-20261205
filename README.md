# TERMINATOR RUN — ride the line between light and dark

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/fouroneadoa/terminator-run-20261205/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/fouroneadoa/terminator-run-20261205/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

A space exploration game for the [make.fun best space exploration game bounty](https://make.fun/c/best-space-exploration-game-20261204-1200).

## The game

Every planet has a bright side and a dark side, split by the terminator — the
line between light and dark. The rover rides that line. Ore on the dark side
pays **×4**, but every minute in the dark costs **3% battery** and grows frost;
the bright side charges **+2%/min** but pays only **×1**. Ore counts only when
banked at a dawn gate before the battery hits zero: **bank it at dawn or lose
it in the dark**.

Every crossing of the terminator is one priced decision, repeated on all 12
worlds:

- **[X] CROSS INTO DARK** — vein ×4, battery −3%/min, frost rising
- **[L] HOLD THE LIGHT** — vein ×1, charge +2%/min, safe

Plus the systems that serve that decision: SCAN (−1%, reveals a vein's value)
vs DIG blind (−4%, value unknown), FROST (100% = hull damage, DE-ICE −5%),
24 dawn gates to bank at, and a crew of 4 whose dark-hours only recover in
the light.

## Inventory

12 worlds · 36 crosses (12 × 3) · 48 veins (12 × 4) · 24 dawn banks (12 × 2) ·
18 frosts · 4 crew · log of 30+ finds. Every ledger on every frame adds up —
the game self-checks all 12 totals and prints the result on the cover's audit
strip (CHECKS 12/12 PASS).

## Play

Open `game/index.html` in a desktop browser (or `node serve` — any static
server). Arrow keys drive the rover along the line; X crosses into the dark,
L holds the light, S scans, D digs, B banks at a dawn gate, I de-ices.

The four screenshots are real renders of the game's own code
(`?shot=cover|depart|mid|debrief`, fixed seed): the hard run at cross 22 of
36 with 14% battery and the dark 0:42 away, the first crossing, digging in the
dark by headlight, and the debrief receipt — arrived with 9% battery.

## Build

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory (`MAKEFUN_OUTPUT_DIR`, falling back to `OUT_DIR`)
and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Deterministic: the same seed draws the same frames, and two runs write
byte-identical output.
