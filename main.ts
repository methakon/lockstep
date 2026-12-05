// Lockstep's hand-in program (Node 22, standard library only).
//
// The game itself is game/: plain static files a desktop browser opens from
// disk, no build step and no network request. This program does the one thing
// the grader asks of the repository: it copies game/ and screenshots/ into the
// output directory and writes dossier.json there, the summary of the entry the
// judge reads. The dossier is built by the vendored make.fun library so that
// the graders' own copy of that library produces the same bytes.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The house caps for this bounty. Only text_max_bytes shapes the dossier's
// bytes; the rest are passed so a run here fails where the grader would fail.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy one directory of the repository into the output, or fail loudly. */
function handIn(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from) || !statSync(from).isDirectory()) {
    throw new Error(`main.ts: ${name}/ is missing beside main.ts, so there is nothing to hand in`);
  }
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

/** Write the dossier the judge reads, reporting every reason the library refuses. */
function writeDossier(): void {
  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    return;
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    console.error(`main.ts: no dossier.json written: ${error.message}`);
    process.exitCode = 1;
  }
}

mkdirSync(outputDir, { recursive: true });
handIn('game');
handIn('screenshots');
writeDossier();
