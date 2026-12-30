import { createRng } from '../utils/rng.js';
import { COOLDOWN_PASSAGES, selectTasksWithCooldown } from '../core/passage-pool.js';
import { generateMatrixPool } from './qi-matrices.js';
import { generateSeriesPool } from './qi-series.js';
import { generateVerbalPool } from './qi-verbal.js';
import { generateRotationPool } from './qi-rotation.js';

export const QI_DEFAULTS = {
  durationSec: 1200,
  perFamily: 4,
  poolSizePerFamily: 80,
  cooldownPassages: COOLDOWN_PASSAGES
};

export function generateQiItems(
  seed,
  perFamily = QI_DEFAULTS.perFamily,
  { nextPassage = 1, lastSeen = {}, renderMode = 'median', cooldown = COOLDOWN_PASSAGES } = {}
) {
  const rng = createRng(seed);
  const selectOpts = { nextPassage, lastSeen, rng, cooldown };

  // Ordre des 4 sous-tests inspiré du livret ICAR-16 : VR -> LN -> MR -> R3D (4 x 4 = 16 items)
  const verbal = selectTasksWithCooldown(generateVerbalPool(), perFamily, selectOpts);
  const series = selectTasksWithCooldown(generateSeriesPool(QI_DEFAULTS.poolSizePerFamily), perFamily, selectOpts);
  const matrices = selectTasksWithCooldown(generateMatrixPool(QI_DEFAULTS.poolSizePerFamily), perFamily, selectOpts);
  const rotation = selectTasksWithCooldown(
    generateRotationPool(QI_DEFAULTS.poolSizePerFamily, { renderMode }),
    perFamily,
    selectOpts
  );

  return [...verbal, ...series, ...matrices, ...rotation];
}
