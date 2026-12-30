import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const MAX_LINES = 200;
const ROOTS = ['src', 'scripts'];

function collectJsFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      collectJsFiles(full, acc);
    } else if (entry.endsWith('.js')) {
      acc.push(full);
    }
  }
  return acc;
}

function countEffectiveLines(content) {
  return content
    .split(/\r?\n/)
    .filter((line) => {
      const trimmed = line.trim();
      return trimmed.length > 0 && !trimmed.startsWith('//');
    }).length;
}

function main() {
  const cwd = process.cwd();
  const files = ROOTS.flatMap((root) => collectJsFiles(join(cwd, root)));
  const violations = [];

  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    const lines = countEffectiveLines(content);
    if (lines > MAX_LINES) {
      violations.push({ file: relative(cwd, file), lines });
    }
  }

  if (violations.length > 0) {
    console.error(`Modules dépassant ${MAX_LINES} lignes :`);
    for (const v of violations) {
      console.error(`  - ${v.file}: ${v.lines} lignes`);
    }
    process.exit(1);
  }

  console.log(`OK : ${files.length} modules JS vérifiés (<= ${MAX_LINES} lignes).`);
}

main();
