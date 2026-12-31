import {
  canonicalSignature,
  reflectHorizontal,
  reflectLeftRight,
  rotateVertical180,
  voxelKey
} from './geometry.js';
import { visualDistance } from './project.js';

const NEIGHBOR_STEPS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1]
];

function isConnected(voxels) {
  if (voxels.length <= 1) return true;
  const set = new Set(voxels.map(voxelKey));
  const visited = new Set([voxelKey(voxels[0])]);
  const queue = [voxels[0]];

  while (queue.length > 0) {
    const [x, y, z] = queue.shift();
    for (const [dx, dy, dz] of NEIGHBOR_STEPS) {
      const next = [x + dx, y + dy, z + dz];
      const key = voxelKey(next);
      if (set.has(key) && !visited.has(key)) {
        visited.add(key);
        queue.push(next);
      }
    }
  }
  return visited.size === voxels.length;
}

function listDetailCandidates(targetVoxels, forbiddenSigs) {
  const occupied = new Set(targetVoxels.map(voxelKey));
  const candidates = [];

  for (let idx = 0; idx < targetVoxels.length; idx += 1) {
    const [x, y, z] = targetVoxels[idx];
    for (const [dx, dy, dz] of NEIGHBOR_STEPS) {
      const moved = [x + dx, y + dy, z + dz];
      if (occupied.has(voxelKey(moved))) continue;
      const cand = targetVoxels.map((v, i) => (i === idx ? moved : [...v]));
      const sig = canonicalSignature(cand);
      if (!forbiddenSigs.has(sig) && isConnected(cand)) {
        candidates.push(cand);
      }
    }
  }
  return candidates;
}

function buildDetailTrap(targetVoxels, forbiddenSigs, otherChoices, renderOpts) {
  const candidates = listDetailCandidates(targetVoxels, forbiddenSigs);
  let best = null;
  let bestScore = -1;

  for (const cand of candidates) {
    const minDist = Math.min(
      ...otherChoices.map((other) => visualDistance(cand, other, renderOpts))
    );
    if (minDist > bestScore) {
      bestScore = minDist;
      best = cand;
    }
  }

  if (best) return best;
  return targetVoxels.map((v, i) =>
    i === targetVoxels.length - 1 ? [v[0], v[1], v[2] + 1] : [...v]
  );
}

export function buildSymmetryChoices(baseShape, renderOpts = { angle: 20, axis: 'vertical' }) {
  const correct = reflectHorizontal(baseShape);
  const rot180 = rotateVertical180(baseShape);
  const unchanged = baseShape.map((v) => [...v]);
  const forbidden = new Set([
    canonicalSignature(correct),
    canonicalSignature(rot180),
    canonicalSignature(unchanged),
    canonicalSignature(reflectLeftRight(baseShape)),
    canonicalSignature(reflectLeftRight(correct))
  ]);

  const detailTrap = buildDetailTrap(correct, forbidden, [correct, rot180, unchanged], renderOpts);

  return [
    { kind: 'correct', isCorrect: true, voxels: correct },
    { kind: 'rotation-180-vertical', isCorrect: false, voxels: rot180 },
    { kind: 'detail-shift-one-cube', isCorrect: false, voxels: detailTrap },
    { kind: 'unchanged', isCorrect: false, voxels: unchanged }
  ];
}

export function minChoiceVisualDistance(choices, renderOpts) {
  let minD = Infinity;
  for (let i = 0; i < choices.length; i += 1) {
    for (let j = i + 1; j < choices.length; j += 1) {
      const d = visualDistance(choices[i].voxels, choices[j].voxels, renderOpts);
      if (d < minD) minD = d;
    }
  }
  return minD;
}
