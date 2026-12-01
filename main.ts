// main.ts — program penyerahan Kebun Empat Musim (Node 22, stdlib saja).
// Menyalin game/ dan screenshots/ dari repo ini ke /output (atau
// MAKEFUN_OUTPUT_DIR di luar grader) lalu menulis /output/dossier.json
// dengan buildDossier dari vendor/makefun-game.ts (salinan kit, tak diubah).
// Deterministik: dua kali jalan menulis byte yang sama.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const GAME_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(src: string, dest: string): number {
  let files = 0;
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src).sort()) {
    const from = join(src, name);
    const to = join(dest, name);
    const st = statSync(from);
    if (st.isDirectory()) {
      files += copyTree(from, to);
    } else if (st.isFile()) {
      cpSync(from, to);
      files += 1;
    }
  }
  return files;
}

function main(): void {
  for (const dir of ['game', 'screenshots']) {
    if (!existsSync(join(REPO_ROOT, dir))) {
      throw new Error(`main.ts: ${dir}/ tidak ada di repo`);
    }
  }
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  const gameFiles = copyTree(join(REPO_ROOT, 'game'), join(OUT_DIR, 'game'));
  const shotFiles = copyTree(join(REPO_ROOT, 'screenshots'), join(OUT_DIR, 'screenshots'));
  const dossier = buildDossier(REPO_ROOT, GAME_CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
  console.log(`main.ts: game/ ${gameFiles} file, screenshots/ ${shotFiles} file, dossier.json ${dossier.length} byte -> ${OUT_DIR}`);
}

main();
