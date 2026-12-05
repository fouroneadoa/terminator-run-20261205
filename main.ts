// TERMINATOR RUN — entrypoint (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository into the output directory
// and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// The output directory comes from MAKEFUN_OUTPUT_DIR, falling back to OUT_DIR;
// the program never writes anywhere else and never deletes the output directory.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = new URL('.', import.meta.url).pathname;

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUT_DIR;
  if (!dir) {
    throw new Error('no output directory: set MAKEFUN_OUTPUT_DIR (or OUT_DIR)');
  }
  return dir;
}

/** The output is only done when the game, the screenshots and the dossier
 *  are all in place: a missing screenshot or a missing index.html is a loud
 *  failure here, not a silent one at the gate. */
function validateOutput(out: string): void {
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/: expected 3 or 4 images, found ${shots.length}`);
  }
  if (!existsSync(join(out, 'game', 'index.html'))) {
    throw new Error('game/index.html missing from the output');
  }
  if (!existsSync(join(out, 'dossier.json'))) {
    throw new Error('dossier.json missing from the output');
  }
  process.stdout.write(`terminator-run: ${shots.length} screenshots, game/index.html present\n`);
}

function main(): void {
  const out = outputDir();
  mkdirSync(out, { recursive: true });
  for (const name of ['game', 'screenshots']) {
    const src = join(repoRoot, name);
    if (!existsSync(src)) throw new Error(`missing ${name}/ in the repository`);
    cpSync(src, join(out, name), { recursive: true });
  }
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  process.stdout.write(`terminator-run: wrote ${out}/dossier.json (${dossier.length} bytes)\n`);
  validateOutput(out);
}

main();
