import {
  canonicalSignature,
  reflectHorizontal,
  reflectLeftRight,
  rotateVertical180,
  voxelKey
} from './geometry.js';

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

function buildDetailTrap(targetVoxels, forbiddenSigs) {
  const occupied = new Set(targetVoxels.map(voxelKey));
  const indices = [targetVoxels.length - 1, 0, Math.floor(targetVoxels.length / 2)];

  for (const idx of indices) {
    const [x, y, z] = targetVoxels[idx];
    for (const [dx, dy, dz] of NEIGHBOR_STEPS) {
      const moved = [x + dx, y + dy, z + dz];
      if (occupied.has(voxelKey(moved))) continue;
      const candidate = targetVoxels.map((v, i) => (i === idx ? moved : [...v]));
      const sig = canonicalSignature(candidate);
      if (!forbiddenSigs.has(sig) && isConnected(candidate)) {
        return candidate;
      }
    }
  }
  const fallback = targetVoxels.map((v, i) =>
    i === targetVoxels.length - 1 ? [v[0], v[1], v[2] + 1] : [...v]
  );
  return fallback;
}

export function buildSymmetryChoices(baseShape) {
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

  const detailTrap = buildDetailTrap(correct, forbidden);

  return [
    { kind: 'correct', isCorrect: true, voxels: correct },
    { kind: 'rotation-180-vertical', isCorrect: false, voxels: rot180 },
    { kind: 'detail-shift-one-cube', isCorrect: false, voxels: detailTrap },
    { kind: 'unchanged', isCorrect: false, voxels: unchanged }
  ];
}
