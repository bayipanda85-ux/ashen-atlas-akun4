// Ashen Atlas — Deck of the Drowned Cartographer, handed in for the
// make.fun roguelike deckbuilder bounty.
//
// The game is the static site under game/ (index.html plus five ES modules:
// data, engine, art, render, audio — no library, no assets, no network).
// This program is only the hand-in: it sanity-checks the entry the way the
// cartographer checks a chart before sailing, copies game/ and
// screenshots/ to /output (MAKEFUN_OUTPUT_DIR stands in outside the
// grader), and writes /output/dossier.json with the kit's vendored
// buildDossier.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/**
 * My own pre-flight check, run before anything is copied. It catches the
 * mistakes that would sink the entry: a missing front door, the wrong
 * number of screenshots, a screenshot that is not really a JPEG/PNG or is
 * over the size cap, a game file reaching out to the network (the atlas
 * must play offline, from files under game/ alone), or a missing card /
 * enemy table that would leave the deck empty.
 */
function chartCheck(root: string): string[] {
  const problems: string[] = [];

  if (!existsSync(join(root, 'game', 'index.html'))) {
    problems.push('game/index.html is missing — the atlas has no front door');
  }
  for (const mod of ['data.js', 'engine.js', 'art.js', 'render.js', 'audio.js', 'main.js']) {
    if (!existsSync(join(root, 'game', 'src', mod))) {
      problems.push(`game/src/${mod} is missing — the run cannot start`);
    }
  }

  const shotsDir = join(root, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => /\.(jpe?g|png)$/i.test(name)).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} images, want 3 or 4`);
  }
  for (const name of shots) {
    const bytes = readFileSync(join(shotsDir, name));
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    if (!isJpeg && !isPng) problems.push(`screenshots/${name} is neither JPEG nor PNG`);
    if (bytes.length > 262144) problems.push(`screenshots/${name} is over the 256 KiB cap`);
  }

  // Walk game/ and refuse anything that would phone home or load remotely.
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) {
        walk(path);
        continue;
      }
      if (!/\.(html|js|css|json)$/i.test(entry)) continue;
      const text = readFileSync(path, 'utf8');
      if (/https?:\/\//.test(text) || /(?:src|href)\s*=\s*["']\/\//.test(text)) {
        problems.push(`${path.slice(root.length)} references a remote URL`);
      }
      if (/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(text)) {
        problems.push(`${path.slice(root.length)} makes network calls`);
      }
    }
  };
  if (existsSync(join(root, 'game'))) walk(join(root, 'game'));

  return problems;
}

const problems = chartCheck(here);
if (problems.length > 0) {
  for (const problem of problems) console.error(`ashen-atlas: ${problem}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The gate's caps for this bounty: at most 4 screenshots of 256 KiB, at
// most 993 entries and 48 MiB under game/, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`ashen-atlas: handed in game/ + screenshots/, dossier.json is ${dossier.length} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`ashen-atlas: dossier refused (${err.limit ?? 'rule'}): ${err.message}`);
    process.exit(1);
  }
  throw err;
}
