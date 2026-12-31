import { createRng, shuffle } from '../utils/rng.js';
import { generateAsymmetricChain, isAsymmetric } from './rotation/geometry.js';
import { buildSymmetryChoices, minChoiceVisualDistance } from './rotation/distractors.js';
import { renderVoxelSvg } from './rotation/paint.js';
import { DEFAULT_HUE } from './rotation/render-modes.js';

// Angles par pas de 20° évitant les vues rasantes (0°, 90°, 180°, 270°) pour garantir 3 faces lisibles
const SAFE_ANGLES_20 = [20, 40, 60, 120, 140, 160, 200, 220, 240, 300, 320, 340];
const VALID_AXES = ['vertical', 'horizontal'];

function snapAngle20(angle) {
  return (((Math.round(angle / 20) * 20) % 360) + 360) % 360;
}

function buildPrompt(taskType) {
  if (taskType === 'symmetry-horizontal') {
    return 'Quelle figure correspond à la symétrie de cet assemblage par rapport à un plan horizontal ?';
  }
  return 'Quelle figure correspond à la transformation demandée de cet assemblage de cubes ?';
}

function resolveBaseShape(baseShape, rng) {
  const shape = baseShape ? baseShape.map((v) => [...v]) : generateAsymmetricChain(rng);
  if (!isAsymmetric(shape)) {
    throw new Error('La figure de base doit être asymétrique (sans plan de symétrie propre).');
  }
  return shape;
}

function renderOptions(choices, renderOpts) {
  const letters = ['A', 'B', 'C', 'D'];
  return choices.map((choice, idx) => ({
    label: `Figure ${letters[idx]}`,
    kind: choice.kind,
    voxels: choice.voxels,
    svg: renderVoxelSvg(choice.voxels, {
      ...renderOpts,
      label: `Proposition ${letters[idx]} pour la tâche de symétrie 3D`
    })
  }));
}

function pickClearAngle(shape, axis, rng) {
  const ordered = shuffle(rng, SAFE_ANGLES_20);
  let bestAngle = ordered[0];
  let bestDist = -1;
  for (const ang of ordered) {
    const opts = { angle: ang, axis };
    const dist = minChoiceVisualDistance(buildSymmetryChoices(shape, opts), opts);
    if (dist >= 12) return ang;
    if (dist > bestDist) {
      bestDist = dist;
      bestAngle = ang;
    }
  }
  return bestAngle;
}

export function generateRotationItem(params = {}) {
  const seed = params.seed ?? 482913;
  const rng = createRng(seed);
  const shape = resolveBaseShape(params.baseShape, rng);
  const axis = VALID_AXES.includes(params.axis) ? params.axis : 'vertical';
  const angle = params.angle == null ? pickClearAngle(shape, axis, rng) : snapAngle20(params.angle);
  const taskType = params.taskType || 'symmetry-horizontal';
  const renderMode = params.renderMode || 'median';
  const hue = params.hue ?? DEFAULT_HUE;
  const renderOpts = { angle, axis, renderMode, hue };

  const choices = shuffle(rng, buildSymmetryChoices(shape, renderOpts));
  return {
    id: params.id || 'r3d-001',
    family: 'rotation',
    taskType,
    seed,
    angle,
    axis,
    renderMode,
    hue,
    baseShape: shape,
    prompt: buildPrompt(taskType),
    stimulusSvg: renderVoxelSvg(shape, {
      ...renderOpts,
      label: 'Figure 3D de référence à comparer aux quatre propositions'
    }),
    visualOptions: true,
    options: renderOptions(choices, renderOpts),
    correctIndex: choices.findIndex((c) => c.isCorrect),
    explanation: `Symétrie par rapport à un plan horizontal (z → −z en conservant x–y), vue à ${angle}° autour de l'axe ${axis === 'vertical' ? 'vertical' : 'horizontal'}. Les trois distracteurs correspondent à une rotation de 180°, un cube déplacé visible et la figure inchangée.`
  };
}

export function generateRotationPool(poolSize = 80, config = {}) {
  const pool = [];
  for (let i = 0; i < poolSize; i += 1) {
    pool.push(
      generateRotationItem({
        seed: 440000 + i * 8191,
        axis: 'vertical',
        taskType: 'symmetry-horizontal',
        renderMode: config.renderMode || 'median',
        hue: config.hue ?? DEFAULT_HUE,
        id: `r3d-${String(i + 1).padStart(3, '0')}`
      })
    );
  }
  return pool;
}

export function generateRotationItems(rng, count = 4, config = {}) {
  return shuffle(rng, generateRotationPool(80, config)).slice(0, count);
}
