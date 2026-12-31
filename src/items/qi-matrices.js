import { createRng, pick, randInt, shuffle } from '../utils/rng.js';
import { drawShape, wrapSvg } from '../utils/svg.js';

const SHAPES = ['arrow', 'triangle', 'square', 'diamond', 'circle', 'cross'];
const ANGLES_6 = [0, 45, 90, 135, 180, 225, 270, 315];

function renderCellSvg(content, label) {
  return wrapSvg(`<rect x="4" y="4" width="64" height="64" rx="6" opacity="0.25"/>${content}`, 72, 72, label);
}

function renderMatrixGrid(cells) {
  const parts = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const ox = c * 76 + 6;
      const oy = r * 76 + 6;
      parts.push(`<rect x="${ox}" y="${oy}" width="68" height="68" rx="6" opacity="0.35"/>`);
      if (r === 2 && c === 2) {
        parts.push(`<text x="${ox + 34}" y="${oy + 44}" text-anchor="middle" font-size="28" fill="currentColor" stroke="none">?</text>`);
      } else {
        parts.push(`<g transform="translate(${ox - 2} ${oy - 2})">${cells[r * 3 + c]}</g>`);
      }
    }
  }
  return wrapSvg(parts.join(''), 236, 236, 'Matrice logique 3 par 3 avec case manquante');
}

function buildRotationMatrix(rng, id) {
  const shape = pick(rng, ['arrow', 'triangle']);
  const stepCol = pick(rng, [45, 90, 135]);
  const stepRow = pick(rng, [45, 90]);
  const baseAngle = pick(rng, ANGLES_6);
  const cells = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      cells.push(drawShape(shape, 36, 36, 32, (baseAngle + r * stepRow + c * stepCol) % 360));
    }
  }
  const target = (baseAngle + 2 * stepRow + 2 * stepCol) % 360;
  const distractors = [45, 90, 135, 180, 270].map((d) => (target + d) % 360);
  const rawOpts = [target, ...distractors].map((ang, i) => ({
    isCorrect: i === 0,
    svg: renderCellSvg(drawShape(shape, 36, 36, 32, ang), `Option ${i + 1}`)
  }));
  return finalizeMatrixItem(
    id,
    cells,
    rawOpts,
    rng,
    `Rotation horaire de +${stepCol}° par colonne et +${stepRow}° par ligne : la case manquante est orientée à ${target}°.`
  );
}

function drawDots(count, shape) {
  const positions = [[20, 20], [52, 20], [36, 36], [20, 52], [52, 52], [36, 18]];
  return positions.slice(0, count).map(([x, y]) => drawShape(shape, x, y, 11)).join('');
}

function buildCountMatrix(rng, id) {
  const rowShapes = shuffle(rng, ['circle', 'square', 'triangle', 'diamond', 'cross']).slice(0, 3);
  const start = randInt(rng, 1, 2);
  const cells = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      cells.push(drawDots(start + c + (r === 2 ? 1 : 0), rowShapes[r]));
    }
  }
  const correctCount = start + 3;
  const correctShape = rowShapes[2];
  const rawOpts = [
    { isCorrect: true, svg: renderCellSvg(drawDots(correctCount, correctShape), 'Option A') },
    { isCorrect: false, svg: renderCellSvg(drawDots(Math.max(1, correctCount - 1), correctShape), 'Option B') },
    { isCorrect: false, svg: renderCellSvg(drawDots(Math.min(6, correctCount + 1), correctShape), 'Option C') },
    { isCorrect: false, svg: renderCellSvg(drawDots(correctCount, rowShapes[0]), 'Option D') },
    { isCorrect: false, svg: renderCellSvg(drawDots(correctCount, rowShapes[1]), 'Option E') },
    { isCorrect: false, svg: renderCellSvg(drawDots(Math.max(1, correctCount - 2), rowShapes[0]), 'Option F') }
  ];
  return finalizeMatrixItem(
    id,
    cells,
    rawOpts,
    rng,
    `Chaque ligne conserve sa forme et le nombre de symboles augmente de +1 par colonne (+1 sur la ligne 3), soit ${correctCount} symboles.`
  );
}

function drawBitMask(mask) {
  const lines = [
    '<line x1="16" y1="16" x2="56" y2="16"/>',
    '<line x1="56" y1="16" x2="56" y2="56"/>',
    '<line x1="16" y1="56" x2="56" y2="56"/>',
    '<line x1="16" y1="16" x2="16" y2="56"/>',
    '<line x1="16" y1="16" x2="56" y2="56"/>',
    '<line x1="56" y1="16" x2="16" y2="56"/>'
  ];
  return lines.filter((_, bit) => (mask & (1 << bit)) !== 0).join('');
}

function buildXorMatrix(rng, id) {
  const masks = [];
  for (let r = 0; r < 3; r += 1) {
    const a = randInt(rng, 1, 62);
    const b = randInt(rng, 1, 62);
    masks.push(a, b, (a ^ b) || 1);
  }
  const target = masks[8];
  const candidates = [target, target ^ 1, target ^ 2, target ^ 6, target ^ 16, target ^ 24];
  const rawOpts = candidates.map((m, i) => ({
    isCorrect: i === 0,
    svg: renderCellSvg(drawBitMask(m || 5), `Option ${i + 1}`)
  }));
  return finalizeMatrixItem(
    id,
    masks.map(drawBitMask),
    rawOpts,
    rng,
    'Superposition XOR sur chaque ligne : les segments présents dans les deux premières cases disparaissent dans la troisième.'
  );
}

function buildShapeCycleMatrix(rng, id) {
  const trio = shuffle(rng, SHAPES).slice(0, 3);
  const sizes = [16, 26, 36];
  const cells = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      cells.push(drawShape(trio[(r + c) % 3], 36, 36, sizes[c]));
    }
  }
  const targetShape = trio[(2 + 2) % 3];
  const rawOpts = [
    { isCorrect: true, svg: renderCellSvg(drawShape(targetShape, 36, 36, sizes[2]), 'Option 1') },
    { isCorrect: false, svg: renderCellSvg(drawShape(targetShape, 36, 36, sizes[0]), 'Option 2') },
    { isCorrect: false, svg: renderCellSvg(drawShape(targetShape, 36, 36, sizes[1]), 'Option 3') },
    { isCorrect: false, svg: renderCellSvg(drawShape(trio[0], 36, 36, sizes[2]), 'Option 4') },
    { isCorrect: false, svg: renderCellSvg(drawShape(trio[2], 36, 36, sizes[2]), 'Option 5') },
    { isCorrect: false, svg: renderCellSvg(drawShape(trio[0], 36, 36, sizes[1]), 'Option 6') }
  ];
  return finalizeMatrixItem(
    id,
    cells,
    rawOpts,
    rng,
    'Permutation cyclique des trois formes par ligne et colonne, combinée à une augmentation de taille de gauche à droite.'
  );
}

function finalizeMatrixItem(id, cells, rawOpts, rng, explanation = '') {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const shuffled = shuffle(rng, rawOpts);
  return {
    id,
    family: 'matrices',
    prompt: 'Quelle figure (A à F) complète logiquement la case manquante (?) de la matrice ?',
    stimulusSvg: renderMatrixGrid(cells),
    visualOptions: true,
    options: shuffled.map((o, idx) => ({ label: letters[idx], svg: o.svg })),
    correctIndex: shuffled.findIndex((o) => o.isCorrect),
    explanation
  };
}

const RULE_BUILDERS = {
  rotation: buildRotationMatrix,
  count: buildCountMatrix,
  xor: buildXorMatrix,
  'shape-cycle': buildShapeCycleMatrix
};

export function hydrateMatrixSpec(spec, sessionSeed = null) {
  const builder = RULE_BUILDERS[spec.rule] || buildRotationMatrix;
  const seed = sessionSeed ? ((spec.seed ^ sessionSeed) >>> 0) : spec.seed;
  return builder(createRng(seed), spec.id);
}

export function generateMatrixPool(poolSize = 80) {
  const builders = [buildRotationMatrix, buildCountMatrix, buildXorMatrix, buildShapeCycleMatrix];
  const pool = [];
  for (let i = 0; i < poolSize; i += 1) {
    const taskRng = createRng(110000 + i * 7919);
    const id = `mat-${String(i + 1).padStart(3, '0')}`;
    pool.push(builders[i % builders.length](taskRng, id));
  }
  return pool;
}

export function generateMatrixItems(rng, count = 4) {
  return shuffle(rng, generateMatrixPool(80)).slice(0, count);
}

export { SHAPES };
