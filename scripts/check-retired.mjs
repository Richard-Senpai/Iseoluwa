import fs from 'node:fs';
import path from 'node:path';

/**
 * Guard script (`pnpm check:retired`, Cleanup Prompt Section 1.3):
 * Fails if the source still contains any retired identifiers.
 */
const RETIRED_IDENTIFIERS = [
  ['Flowing', 'Line'].join(''),
  ['Strike', 'List'].join(''),
  ['Scroll', 'ScrubMedia'].join(''),
  ['Team', 'Story'].join(''),
  ['process', 'scrub', 'media'].join('-'),
];

const SCAN_DIRS = ['src', 'scripts', 'docs'];
const SCAN_FILES = ['package.json'];
const ALLOWED_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.css', '.md']);

function collectFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, results);
    } else if (ALLOWED_EXTS.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

const rootDir = process.cwd();
const filesToScan = [
  ...SCAN_DIRS.flatMap((d) => collectFiles(path.join(rootDir, d))),
  ...SCAN_FILES.map((f) => path.join(rootDir, f)).filter((f) => fs.existsSync(f)),
];

const violations = [];

for (const filePath of filesToScan) {
  const relPath = path.relative(rootDir, filePath);
  if (relPath === 'scripts/check-retired.mjs') continue;

  const content = fs.readFileSync(filePath, 'utf8');
  for (const id of RETIRED_IDENTIFIERS) {
    if (content.includes(id)) {
      violations.push(`${relPath}: contains retired identifier "${id}"`);
    }
  }
}

if (violations.length > 0) {
  console.error('Retired identifier guard failed:');
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

console.log('check:retired passed — zero retired identifiers found.');
