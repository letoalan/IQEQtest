import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const CHANGELOG_PATH = join(process.cwd(), 'docs', 'changelog', 'CHANGELOG.md');
const VALID_TYPES = ['Added', 'Changed', 'Fixed', 'Removed', 'Docs'];

function ensureChangelog() {
  if (existsSync(CHANGELOG_PATH)) return;
  mkdirSync(dirname(CHANGELOG_PATH), { recursive: true });
  const header = [
    '# Changelog',
    '',
    'Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).',
    '',
    '## [Unreleased]',
    ''
  ].join('\n');
  writeFileSync(CHANGELOG_PATH, header, 'utf8');
}

function appendEntry(type, message) {
  ensureChangelog();
  const date = new Date().toISOString().slice(0, 10);
  const content = readFileSync(CHANGELOG_PATH, 'utf8');
  const marker = '## [Unreleased]';
  const entry = `\n### ${type} (${date})\n- ${message}\n`;

  if (content.includes(marker)) {
    const updated = content.replace(marker, `${marker}\n${entry}`);
    writeFileSync(CHANGELOG_PATH, updated, 'utf8');
  } else {
    writeFileSync(CHANGELOG_PATH, `${content}\n${entry}`, 'utf8');
  }
}

function main() {
  const [type = 'Changed', ...rest] = process.argv.slice(2);
  const message = rest.join(' ').trim();
  if (!VALID_TYPES.includes(type) || !message) {
    console.error(`Usage: npm run log -- <${VALID_TYPES.join('|')}> <message>`);
    process.exit(1);
  }
  appendEntry(type, message);
  console.log(`Entrée ajoutée au changelog : [${type}] ${message}`);
}

main();
