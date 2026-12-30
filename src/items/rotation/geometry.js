const DIRS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1]
];

export function voxelKey([x, y, z]) {
  return `${x},${y},${z}`;
}

export function normalizeVoxels(voxels) {
  const minX = Math.min(...voxels.map((v) => v[0]));
  const minY = Math.min(...voxels.map((v) => v[1]));
  const minZ = Math.min(...voxels.map((v) => v[2]));
  return voxels
    .map(([x, y, z]) => [x - minX, y - minY, z - minZ])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

export function canonicalSignature(voxels) {
  return normalizeVoxels(voxels).map(voxelKey).join(';');
}

export function areVoxelsEqual(a, b) {
  return canonicalSignature(a) === canonicalSignature(b);
}

export function reflectHorizontal(voxels) {
  return voxels.map(([x, y, z]) => [x, y, -z]);
}

export function reflectLeftRight(voxels) {
  return voxels.map(([x, y, z]) => [-x, y, z]);
}

export function rotateVertical180(voxels) {
  return voxels.map(([x, y, z]) => [-x, -y, z]);
}

export function rotatePoint(point, angleDeg, axis = 'vertical') {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const [x, y, z] = point;
  if (axis === 'horizontal') {
    return [x, y * cos - z * sin, y * sin + z * cos];
  }
  return [x * cos - y * sin, x * sin + y * cos, z];
}

const REFLECTION_TRANSFORMS = [
  ([x, y, z]) => [-x, y, z],
  ([x, y, z]) => [x, -y, z],
  ([x, y, z]) => [x, y, -z],
  ([x, y, z]) => [y, x, z],
  ([x, y, z]) => [-y, -x, z],
  ([x, y, z]) => [z, y, x],
  ([x, y, z]) => [-z, y, -x],
  ([x, y, z]) => [x, z, y],
  ([x, y, z]) => [x, -z, -y]
];

export function hasSymmetryPlane(voxels) {
  const baseSig = canonicalSignature(voxels);
  return REFLECTION_TRANSFORMS.some((fn) => canonicalSignature(voxels.map(fn)) === baseSig);
}

export function isAsymmetric(voxels) {
  return !hasSymmetryPlane(voxels);
}

function tryBuildBentChain(rng, targetLength) {
  const lengths = splitIntoFourSegments(rng, targetLength);
  const voxels = [[0, 0, 0]];
  const occupied = new Set(['0,0,0']);
  let pos = [0, 0, 0];
  let prevAxis = -1;

  for (let seg = 0; seg < 4; seg += 1) {
    const candidates = DIRS.filter((_, idx) => Math.floor(idx / 2) !== prevAxis);
    const dir = candidates[Math.floor(rng() * candidates.length)];
    prevAxis = Math.floor(DIRS.indexOf(dir) / 2);
    for (let step = 0; step < lengths[seg]; step += 1) {
      const next = [pos[0] + dir[0], pos[1] + dir[1], pos[2] + dir[2]];
      const key = voxelKey(next);
      if (occupied.has(key)) return null;
      occupied.add(key);
      voxels.push(next);
      pos = next;
    }
  }
  return voxels;
}

function splitIntoFourSegments(rng, totalCubes) {
  const steps = totalCubes - 1;
  const lengths = [1, 1, 1, 1];
  let rem = steps - 4;
  while (rem > 0) {
    const idx = Math.floor(rng() * 4);
    if (lengths[idx] < 3) {
      lengths[idx] += 1;
      rem -= 1;
    }
  }
  return lengths;
}

const FALLBACK_CHAIN = [
  [0, 0, 0], [1, 0, 0], [2, 0, 0],
  [2, 1, 0], [2, 2, 0],
  [2, 2, 1], [2, 2, 2],
  [1, 2, 2], [0, 2, 2]
];

export function generateAsymmetricChain(rng) {
  const targetLength = 8 + Math.floor(rng() * 3);
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const candidate = tryBuildBentChain(rng, targetLength);
    if (candidate && isAsymmetric(candidate) && !areVoxelsEqual(candidate, reflectHorizontal(candidate))) {
      return candidate;
    }
  }
  return FALLBACK_CHAIN.map((v) => [...v]);
}
