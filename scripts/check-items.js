import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateQeItemV2 } from '../src/items/qe/bank.js';
import { shuffleOptions } from '../src/items/qe/shuffle.js';

export const ABSOLUTE_WORDS = [
  'toujours',
  'jamais',
  'complètement',
  'totalement',
  'absolument',
  'uniquement',
  'forcément',
  'systématiquement',
  'définitivement',
  'entièrement',
  'aucunement',
  'constamment'
];

function median(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function tokenize(text) {
  return new Set(
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

export function jaccardSimilarity(textA, textB) {
  const a = tokenize(textA);
  const b = tokenize(textB);
  let inter = 0;
  for (const w of a) if (b.has(w)) inter += 1;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function checkItemRules(item) {
  const errors = [];
  const schemaRes = validateQeItemV2(item);
  if (!schemaRes.valid) errors.push(`${item.id}: ${schemaRes.error}`);

  const lengths = item.options.map((o) => o.text.length);
  const med = median(lengths);
  for (const opt of item.options) {
    const dev = Math.abs(opt.text.length - med) / med;
    if (dev > 0.15) {
      errors.push(`${item.id}.${opt.id}: écart longueur ${(dev * 100).toFixed(1)}% > 15%`);
    }
    const lower = opt.text.toLowerCase();
    for (const word of ABSOLUTE_WORDS) {
      if (new RegExp(`\\b${word}\\b`, 'i').test(lower)) {
        errors.push(`${item.id}.${opt.id}: mot absolu interdit (${word})`);
      }
    }
  }
  for (let i = 0; i < item.options.length; i += 1) {
    for (let j = i + 1; j < item.options.length; j += 1) {
      const sim = jaccardSimilarity(item.options[i].text, item.options[j].text);
      if (sim >= 0.6) {
        errors.push(`${item.id}: Jaccard ${sim.toFixed(2)} >= 0.6 entre ${item.options[i].id} et ${item.options[j].id}`);
      }
    }
  }
  return errors;
}

function checkPositionUniformity(items, seeds = 10000) {
  const counts = [0, 0, 0, 0];
  let total = 0;
  for (let s = 1; s <= seeds; s += 1) {
    const item = items[(s - 1) % items.length];
    const shuffled = shuffleOptions(item.options, s, item.id);
    for (let pos = 0; pos < shuffled.length; pos += 1) {
      if (shuffled[pos].key === 2) {
        counts[pos] += 1;
        total += 1;
      }
    }
  }
  return counts.map((c) => (total > 0 ? c / total : 0));
}

function checkDomainLengthBias(items) {
  const errors = [];
  for (const domain of ['comprehension', 'gestion']) {
    const list = items.filter((it) => it.domain === domain);
    if (list.length === 0) continue;
    const longestIsBest = list.filter((it) => {
      const maxLen = Math.max(...it.options.map((o) => o.text.length));
      return it.options.some((o) => o.key === 2 && o.text.length === maxLen);
    }).length;
    if (longestIsBest / list.length > 0.35) {
      errors.push(`${domain}: key=2 est la plus longue dans ${((longestIsBest / list.length) * 100).toFixed(1)}% (> 35%)`);
    }
  }
  return errors;
}

export function auditQeItemsV2(items, seedSamples = 10000) {
  const errors = [...items.flatMap(checkItemRules), ...checkDomainLengthBias(items)];
  const dilemmes = items.filter((it) => it.type === 'dilemme').length;
  const fullLevels = items.filter((it) => {
    const keys = new Set(it.options.map((o) => o.key));
    return keys.has(0) && keys.has(1) && keys.has(2);
  }).length;

  if (dilemmes / items.length < 0.4) errors.push(`Dilemmes < 40% (${dilemmes}/${items.length})`);
  if (fullLevels / items.length < 0.7) errors.push(`Items avec niveaux 0/1/2 < 70% (${fullLevels}/${items.length})`);

  const dist = checkPositionUniformity(items, seedSamples);
  dist.forEach((ratio, idx) => {
    if (ratio < 0.2 || ratio > 0.3) {
      errors.push(`Position ${idx} hors [20%, 30%] sur ${seedSamples} graines : ${(ratio * 100).toFixed(2)}%`);
    }
  });

  return { ok: errors.length === 0, errors, count: items.length, positionDistribution: dist };
}

function loadAllQeBankItems() {
  const cwd = process.cwd();
  const comp = JSON.parse(readFileSync(resolve(cwd, 'data/banks/qe-comprehension.json'), 'utf8')).items;
  const gest = JSON.parse(readFileSync(resolve(cwd, 'data/banks/qe-gestion.json'), 'utf8')).items;
  return [...comp, ...gest];
}

function main() {
  const items = loadAllQeBankItems();
  const result = auditQeItemsV2(items, 10000);
  if (!result.ok) {
    console.error('Échec des contrôles QE v2 :');
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`OK : ${result.count} items QE v2 conformes aux contrôles qualité.`);
}

if (process.argv[1]?.endsWith('check-items.js')) {
  main();
}
