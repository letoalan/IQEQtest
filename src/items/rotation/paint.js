import { escapeAttr } from '../../utils/svg.js';
import { projectVoxels } from './project.js';
import { DEFAULT_HUE, getRenderPalette } from './render-modes.js';

function computeBounds(projected) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const cube of projected) {
    for (const face of cube.faces) {
      for (const [px, py] of face.points) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
    }
  }
  return { minX, maxX, minY, maxY };
}

function formatPoints(points, offsetX, offsetY) {
  return points.map(([x, y]) => `${(x + offsetX).toFixed(1)},${(y + offsetY).toFixed(1)}`).join(' ');
}

function renderShadow(bounds, offsetX, offsetY) {
  const cx = ((bounds.minX + bounds.maxX) / 2 + offsetX).toFixed(1);
  const cy = (bounds.maxY + offsetY + 9).toFixed(1);
  const rx = Math.max(24, (bounds.maxX - bounds.minX) * 0.42).toFixed(1);
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="8" fill="#000000" fill-opacity="0.32"/>`;
}

export function renderVoxelSvg(
  voxels,
  { angle = 0, axis = 'vertical', renderMode = 'median', hue = DEFAULT_HUE, label = 'Figure 3D de cubes' } = {}
) {
  const palette = getRenderPalette(renderMode, hue);
  const projected = projectVoxels(voxels, { angle, axis, baseScale: 20 });
  const bounds = computeBounds(projected);
  const width = 200;
  const height = 180;
  const offsetX = width / 2 - (bounds.minX + bounds.maxX) / 2;
  const offsetY = (height - 14) / 2 - (bounds.minY + bounds.maxY) / 2;

  const polygons = [];
  for (const cube of projected) {
    for (const face of cube.faces) {
      const pts = formatPoints(face.points, offsetX, offsetY);
      const fill = palette.faces[face.role];
      polygons.push(
        `<polygon points="${pts}" fill="${fill}" stroke="${palette.stroke}" stroke-width="${palette.strokeWidth}" stroke-linejoin="round"/>`
      );
    }
  }

  const bgRect = `<rect x="0" y="0" width="${width}" height="${height}" rx="8" fill="${palette.background}"/>`;
  const shadowEl = palette.shadow ? renderShadow(bounds, offsetX, offsetY) : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeAttr(label)}" data-render-mode="${palette.mode}">${bgRect}${shadowEl}<g>${polygons.join('')}</g></svg>`;
}
