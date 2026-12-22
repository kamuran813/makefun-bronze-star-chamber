// Entry point for the Bronze Star-Chart Chamber escape room submission.
//
// The grader runs this file with Node. Its job is deliberately small:
// stage the playable game and its screenshots into the output folder,
// then ask the vendored make.fun helper to describe that bundle as a
// dossier.json the judges can read. Everything else — the puzzles, the
// artwork, the inventory — lives inside game/index.html, which runs
// offline in a desktop browser with no network access at all.
//
// Output location: /output inside the grader sandbox. When we test
// locally we point MAKEFUN_OUTPUT_DIR at a scratch folder instead, so
// a test run never scribbles over anything important.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Resolve paths relative to this file, not the caller's cwd, so the
// script behaves the same however the grader chooses to invoke it.
const submissionDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps below mirror the bounty rules: at most four screenshots,
// each no larger than 256 KiB, a generous ceiling on total game size,
// and a text budget for the dossier itself. Passing them explicitly
// means a rule violation fails loudly here instead of silently
// producing a dossier the judges would reject.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageFolder(name: string): void {
  const from = join(submissionDir, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

function main(): void {
  // Fail fast with a readable message if the bundle is incomplete,
  // rather than letting the dossier builder report a confusing
  // missing-file error after half the copying is done.
  const entryPage = join(submissionDir, 'game', 'index.html');
  if (!existsSync(entryPage)) {
    throw new Error(`game/index.html not found next to main.ts (looked in ${submissionDir})`);
  }

  mkdirSync(outputDir, { recursive: true });

  // The game itself is mandatory; screenshots are staged when present
  // so a missing folder surfaces as a dossier complaint, not a crash
  // halfway through copying.
  stageFolder('game');
  stageFolder('screenshots');

  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const kib = Math.round(Buffer.byteLength(dossier) / 1024);
  console.log(`Bronze Star-Chart Chamber: dossier.json (${kib} KiB) written to ${outputDir}`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    // A refused dossier means the bundle broke a bounty rule; print
    // the reason plainly and exit nonzero so the failure is visible.
    console.error('dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
