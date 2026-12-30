import { createRng, pick, shuffle } from '../utils/rng.js';
import { generateAsymmetricChain, isAsymmetric } from './rotation/geometry.js';
import { buildSymmetryChoices } from './rotation/distractors.js';
import { renderVoxelSvg } from './rotation/paint.js';
import { DEFAULT_HUE } from './rotation/render-modes.js';

const ANGLES_STEP_20 = Array.from({ length: 18 }, (_, i) => i * 20);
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

export function generateRotationItem(params = {}) {
  const seed = params.seed ?? 482913;
  const rng = createRng(seed);
  const shape = resolveBaseShape(params.baseShape, rng);
  const axis = VALID_AXES.includes(params.axis) ? params.axis : 'vertical';
  const angle = params.angle == null ? pick(rng, ANGLES_STEP_20) : snapAngle20(params.angle);
  const taskType = params.taskType || 'symmetry-horizontal';
  const renderMode = params.renderMode || 'median';
  const hue = params.hue ?? DEFAULT_HUE;
  const renderOpts = { angle, axis, renderMode, hue };

  const choices = shuffle(rng, buildSymmetryChoices(shape));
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
    correctIndex: choices.findIndex((c) => c.isCorrect)
  };
}

export function generateRotationPool(poolSize = 80, config = {}) {
  const pool = [];
  for (let i = 0; i < poolSize; i += 1) {
    pool.push(
      generateRotationItem({
        seed: 440000 + i * 8191,
        angle: ((i * 20) % 360),
        axis: i % 2 === 0 ? 'vertical' : 'horizontal',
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
