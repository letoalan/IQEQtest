import { rotatePoint } from './geometry.js';

const COS30 = Math.sqrt(3) / 2;
const SIN30 = 0.5;
const PERSPECTIVE_FACTOR = 0.92;

const CUBE_FACES = [
  {
    name: 'px',
    normal: [1, 0, 0],
    corners: [[0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5], [0.5, -0.5, 0.5]]
  },
  {
    name: 'nx',
    normal: [-1, 0, 0],
    corners: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
  },
  {
    name: 'py',
    normal: [0, 1, 0],
    corners: [[-0.5, 0.5, -0.5], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5]]
  },
  {
    name: 'ny',
    normal: [0, -1, 0],
    corners: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]]
  },
  {
    name: 'pz',
    normal: [0, 0, 1],
    corners: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]]
  },
  {
    name: 'nz',
    normal: [0, 0, -1],
    corners: [[-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [0.5, -0.5, -0.5]]
  }
];

function computeCenter(voxels) {
  const n = voxels.length;
  const sum = voxels.reduce((acc, v) => [acc[0] + v[0], acc[1] + v[1], acc[2] + v[2]], [0, 0, 0]);
  return [sum[0] / n, sum[1] / n, sum[2] / n];
}

function projectVertex([x, y, z], maxDepth, baseScale) {
  const depth = Math.max(0, maxDepth - (x + y + z));
  const scale = baseScale * PERSPECTIVE_FACTOR ** (depth * 0.5);
  return [(x - y) * COS30 * scale, ((x + y) * SIN30 - z) * scale];
}

function classifyFaceRole(normal) {
  const [nx, ny, nz] = normal;
  if (nz >= Math.abs(nx) && nz >= Math.abs(ny) && nz > 0.2) return 'top';
  if (nx - ny >= 0) return 'right';
  return 'left';
}

function buildCubeFaces(center3d, angleDeg, axis, maxDepth, baseScale) {
  const faces = [];
  for (const face of CUBE_FACES) {
    const rNorm = rotatePoint(face.normal, angleDeg, axis);
    const viewDot = rNorm[0] + rNorm[1] + rNorm[2];
    if (viewDot <= 0.05) continue;

    const points = face.corners.map((corner) => {
      const rCorner = rotatePoint(corner, angleDeg, axis);
      const world = [
        center3d[0] + rCorner[0],
        center3d[1] + rCorner[1],
        center3d[2] + rCorner[2]
      ];
      return projectVertex(world, maxDepth, baseScale);
    });
    faces.push({ role: classifyFaceRole(rNorm), points, viewDot });
  }
  return faces;
}

export function sortPainterOrder(cubes) {
  return [...cubes].sort((a, b) => a.depthSum - b.depthSum || a.z - b.z || a.x - b.x);
}

export function projectVoxels(voxels, { angle = 0, axis = 'vertical', baseScale = 22 } = {}) {
  const origin = computeCenter(voxels);
  const rotated = voxels.map((v) => {
    const shifted = [v[0] - origin[0], v[1] - origin[1], v[2] - origin[2]];
    const r = rotatePoint(shifted, angle, axis);
    return { x: r[0], y: r[1], z: r[2], depthSum: r[0] + r[1] + r[2] };
  });

  const sorted = sortPainterOrder(rotated);
  const maxDepth = Math.max(...sorted.map((c) => c.depthSum)) + 1.5;

  return sorted.map((cube) => {
    const faces = buildCubeFaces([cube.x, cube.y, cube.z], angle, axis, maxDepth, baseScale);
    const center2d = projectVertex([cube.x, cube.y, cube.z], maxDepth, baseScale);
    return { ...cube, center2d, faces };
  });
}

function normalizedCenters(projected) {
  const xs = projected.map((c) => c.center2d[0]);
  const ys = projected.map((c) => c.center2d[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return projected.map((c) => [c.center2d[0] - cx, c.center2d[1] - cy]);
}

function directedHausdorff(ptsA, ptsB) {
  let maxMin = 0;
  for (const [ax, ay] of ptsA) {
    let minD = Infinity;
    for (const [bx, by] of ptsB) {
      const d = Math.hypot(ax - bx, ay - by);
      if (d < minD) minD = d;
    }
    if (minD > maxMin) maxMin = minD;
  }
  return maxMin;
}

export function visualDistance(voxelsA, voxelsB, opts = {}) {
  const ptsA = normalizedCenters(projectVoxels(voxelsA, { baseScale: 20, ...opts }));
  const ptsB = normalizedCenters(projectVoxels(voxelsB, { baseScale: 20, ...opts }));
  return Math.max(directedHausdorff(ptsA, ptsB), directedHausdorff(ptsB, ptsA));
}

export { PERSPECTIVE_FACTOR };
