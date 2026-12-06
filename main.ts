// The Lantern Keeper — the hand-in program (Node 22, standard library only).
//
// It hands the game to make.fun: copy this repository's game/ and
// screenshots/ into /output, then write /output/dossier.json with the
// vendored make.fun library, the way the kit's starter does. Before
// copying anything it checks the screenshots against the gate's own
// caps (count, name, format, size, dimensions), and at the end it
// prints a build log saying exactly what was handed in. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const started = Date.now();

// ---- 1. Screenshot checks (the gate's caps, applied before the copy) ----

function checkShots(dir: string): string[] {
  const faults: string[] = [];
  const shots = readdirSync(dir)
    .filter((n) => !n.startsWith('.'))
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    faults.push(`screenshots: ${shots.length} files, need 3 or 4`);
  }
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      faults.push(`screenshots/${name}: bad name (letters, digits and . _ -)`);
      continue;
    }
    const path = join(dir, name);
    const size = statSync(path).size;
    if (size > 262144) faults.push(`screenshots/${name}: ${size} bytes, over the 256 KiB cap`);
    const head = readFileSync(path).subarray(0, 8);
    const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) faults.push(`screenshots/${name}: not a PNG or JPEG`);
    if (isJpeg) {
      const dims = readJpegSize(path);
      if (dims) {
        const long = Math.max(dims.w, dims.h);
        const short = Math.min(dims.w, dims.h);
        if (long > 1280) faults.push(`screenshots/${name}: long side ${long}px, over 1280`);
        if (short < 480) faults.push(`screenshots/${name}: short side ${short}px, under 480`);
      }
    }
  }
  return faults;
}

// A JPEG's dimensions live in its SOF0/SOF2 marker; read them straight
// out of the file, without decoding the picture.
function readJpegSize(path: string): { w: number; h: number } | null {
  const buf = readFileSync(path);
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

// ---- 2. Copy the game and the screenshots ----

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

if (!existsSync(join(gameDir, 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing to hand in');
  process.exitCode = 1;
  process.exit(1);
}

const faults = checkShots(shotsDir);
if (faults.length > 0) {
  console.error(`main.ts: screenshots refused (${faults.length}):`);
  for (const f of faults) console.error(`  ${f}`);
  process.exitCode = 1;
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// ---- 3. The dossier ----

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
  process.exit(1);
}

// ---- 4. Build log: what was handed in ----

function tally(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) {
        files++;
        bytes += statSync(p).size;
      }
    }
  };
  walk(dir);
  return { files, bytes };
}

const game = tally(join(out, 'game'));
const shots = readdirSync(join(out, 'screenshots'))
  .filter((n) => !n.startsWith('.'))
  .map((n) => `${n} ${statSync(join(out, 'screenshots', n)).size}B`)
  .join(', ');
const dossierBytes = statSync(join(out, 'dossier.json')).size;
const gameFiles = readdirSync(join(out, 'game')).length;
console.log(
  `lantern build: game/ ${game.files} files, ${game.bytes} bytes ` +
    `(${gameFiles} top-level entries); ` +
    `screenshots [${shots}]; dossier.json ${dossierBytes} bytes; ` +
    `${Date.now() - started}ms`,
);
