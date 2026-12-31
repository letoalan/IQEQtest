import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRng, shuffle } from '../src/utils/rng.js';
import { generateSeriesPool } from '../src/items/qi-series.js';
import { generateAsymmetricChain } from '../src/items/rotation/geometry.js';
import { buildSymmetryChoices, minChoiceVisualDistance } from '../src/items/rotation/distractors.js';

const OUT_DIR = join(process.cwd(), 'data', 'banks');
const COUNT_PER_TYPE = 320;
const MATRIX_RULES = ['rotation', 'count', 'xor', 'shape-cycle'];
const SAFE_ANGLES = [20, 40, 60, 120, 140, 160, 200, 220, 240, 300, 320, 340];

function buildMatricesBank(count) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    items.push({
      id: `mat-${String(i + 1).padStart(3, '0')}`,
      family: 'matrices',
      rule: MATRIX_RULES[i % MATRIX_RULES.length],
      seed: 110000 + i * 7919
    });
  }
  return { schemaVersion: '2.0.0', type: 'qi-matrices', count: items.length, items };
}

function buildSeriesBank(count) {
  const items = generateSeriesPool(count);
  return { schemaVersion: '2.0.0', type: 'qi-series', count: items.length, items };
}

function pickClearAngle(voxels, rng) {
  const ordered = shuffle(rng, SAFE_ANGLES);
  let best = ordered[0];
  let bestDist = -1;
  for (const angle of ordered) {
    const opts = { angle, axis: 'vertical' };
    const dist = minChoiceVisualDistance(buildSymmetryChoices(voxels, opts), opts);
    if (dist >= 12) return angle;
    if (dist > bestDist) {
      bestDist = dist;
      best = angle;
    }
  }
  return best;
}

function buildRotationBank(count) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    const seed = 440000 + i * 8191;
    const rng = createRng(seed);
    const voxels = generateAsymmetricChain(rng);
    const angle = pickClearAngle(voxels, rng);
    items.push({
      id: `r3d-${String(i + 1).padStart(3, '0')}`,
      family: 'rotation',
      taskType: 'symmetry-horizontal',
      axis: 'vertical',
      angle,
      seed,
      voxels
    });
  }
  return { schemaVersion: '2.0.0', type: 'qi-rotation', count: items.length, items };
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const matrices = buildMatricesBank(COUNT_PER_TYPE);
  const series = buildSeriesBank(COUNT_PER_TYPE);
  const rotation = buildRotationBank(COUNT_PER_TYPE);

  writeFileSync(join(OUT_DIR, 'qi-matrices.json'), JSON.stringify(matrices, null, 2), 'utf8');
  writeFileSync(join(OUT_DIR, 'qi-series.json'), JSON.stringify(series, null, 2), 'utf8');
  writeFileSync(join(OUT_DIR, 'qi-rotation.json'), JSON.stringify(rotation, null, 2), 'utf8');
  console.log(`OK : qi-matrices (${matrices.count}), qi-series (${series.count}), qi-rotation (${rotation.count}).`);
}

main();
