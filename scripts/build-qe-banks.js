import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'data', 'banks');
const CONTEXTS = ['travail', 'etudes', 'famille', 'social'];
const VARIANTS = [
  { suffix: '', prefix: '' },
  { suffix: '-v2', prefix: 'En fin de semaine, dans un climat déjà chargé : ' },
  { suffix: '-v3', prefix: 'Alors que plusieurs personnes observent la scène : ' },
  { suffix: '-v4', prefix: 'Après un échange tendu la veille sur le même sujet : ' }
];

function lowerFirst(str) {
  return str ? str[0].toLowerCase() + str.slice(1) : str;
}

function expandDomain(baseItems, domain) {
  const expanded = [];
  for (let vIdx = 0; vIdx < VARIANTS.length; vIdx += 1) {
    const variant = VARIANTS[vIdx];
    for (let i = 0; i < baseItems.length; i += 1) {
      const src = baseItems[i];
      const id = `${src.id}${variant.suffix}`;
      const pairedWith = src.pairedWith ? `${src.pairedWith}${variant.suffix}` : null;
      const stem = variant.prefix ? `${variant.prefix}${lowerFirst(src.stem)}` : src.stem;
      const context = vIdx === 0 ? src.context : CONTEXTS[(CONTEXTS.indexOf(src.context) + vIdx) % CONTEXTS.length];
      expanded.push({
        ...src,
        id,
        domain,
        context,
        stem,
        pairedWith,
        keySource: { method: 'author-draft', raters: 1, iccOrW: null, version: '0.2' }
      });
    }
  }
  return expanded;
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const raw = JSON.parse(readFileSync(join(process.cwd(), 'data', 'qe', 'items-v2.json'), 'utf8'));
  const compBase = raw.items.filter((it) => it.domain === 'comprehension');
  const gestBase = raw.items.filter((it) => it.domain === 'gestion');

  const compItems = expandDomain(compBase, 'comprehension');
  const gestItems = expandDomain(gestBase, 'gestion');

  writeFileSync(
    join(OUT_DIR, 'qe-comprehension.json'),
    JSON.stringify({ schemaVersion: '2.0.0', type: 'qe-comprehension', count: compItems.length, items: compItems }, null, 2),
    'utf8'
  );
  writeFileSync(
    join(OUT_DIR, 'qe-gestion.json'),
    JSON.stringify({ schemaVersion: '2.0.0', type: 'qe-gestion', count: gestItems.length, items: gestItems }, null, 2),
    'utf8'
  );
  console.log(`OK : qe-comprehension (${compItems.length}), qe-gestion (${gestItems.length}).`);
}

main();
