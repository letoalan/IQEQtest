import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const REQUIRED_FIELDS = ['type', 'title', 'status', 'version', 'updated'];
const LINK_FIELDS = ['sources', 'limits'];

function collectMdFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      collectMdFiles(full, acc);
    } else if (entry.endsWith('.md')) {
      acc.push(full);
    }
  }
  return acc;
}

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const rawVal = line.slice(idx + 1).trim();
    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      data[key] = rawVal
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      data[key] = rawVal;
    }
  }
  return data;
}

function validateFile(file, cwd) {
  const errors = [];
  const rel = relative(cwd, file);
  const meta = parseFrontmatter(readFileSync(file, 'utf8'));
  if (!meta) return [`${rel}: frontmatter YAML manquant`];

  for (const field of REQUIRED_FIELDS) {
    if (!meta[field]) errors.push(`${rel}: champ obligatoire manquant (${field})`);
  }
  for (const field of LINK_FIELDS) {
    const links = Array.isArray(meta[field]) ? meta[field] : [];
    for (const target of links) {
      const resolved = resolve(dirname(file), target);
      if (!existsSync(resolved)) {
        errors.push(`${rel}: lien cassé dans ${field} -> ${target}`);
      }
    }
  }
  return errors;
}

function main() {
  const cwd = process.cwd();
  const versionFile = join(cwd, 'okf.version');
  if (!existsSync(versionFile) || !readFileSync(versionFile, 'utf8').trim()) {
    console.error('Fichier okf.version manquant ou vide.');
    process.exit(1);
  }
  const files = collectMdFiles(join(cwd, 'docs', 'okf'));
  if (files.length === 0) {
    console.error('Aucune fiche OKF trouvée dans docs/okf.');
    process.exit(1);
  }
  const errors = files.flatMap((file) => validateFile(file, cwd));
  if (errors.length > 0) {
    console.error('Erreurs OKF :');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  const ver = readFileSync(versionFile, 'utf8').trim();
  console.log(`OK : ${files.length} fiches OKF validées (version ${ver}).`);
}

main();
