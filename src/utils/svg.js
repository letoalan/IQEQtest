export function wrapSvg(body, width, height, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeAttr(label)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

export function escapeAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function drawShape(shape, cx, cy, size, angle = 0) {
  const half = size / 2;
  let el = '';
  if (shape === 'arrow') {
    el = `<line x1="${cx}" y1="${cy + half}" x2="${cx}" y2="${cy - half}"/><polyline points="${cx - half * 0.6},${cy - half * 0.2} ${cx},${cy - half} ${cx + half * 0.6},${cy - half * 0.2}"/>`;
  } else if (shape === 'triangle') {
    el = `<polygon points="${cx},${cy - half} ${cx + half},${cy + half} ${cx - half},${cy + half}"/>`;
  } else if (shape === 'square') {
    el = `<rect x="${cx - half}" y="${cy - half}" width="${size}" height="${size}"/>`;
  } else if (shape === 'diamond') {
    el = `<polygon points="${cx},${cy - half} ${cx + half},${cy} ${cx},${cy + half} ${cx - half},${cy}"/>`;
  } else if (shape === 'cross') {
    el = `<line x1="${cx - half}" y1="${cy}" x2="${cx + half}" y2="${cy}"/><line x1="${cx}" y1="${cy - half}" x2="${cx}" y2="${cy + half}"/>`;
  } else {
    el = `<circle cx="${cx}" cy="${cy}" r="${half}"/>`;
  }
  return angle ? `<g transform="rotate(${angle} ${cx} ${cy})">${el}</g>` : el;
}

export function drawIsoCube(x, y, z, originX, originY, scale = 16) {
  const isoX = originX + (x - y) * scale * 0.866;
  const isoY = originY + (x + y) * scale * 0.5 - z * scale;
  const dx = scale * 0.866;
  const dy = scale * 0.5;
  const top = `${isoX},${isoY - scale} ${isoX + dx},${isoY - dy} ${isoX},${isoY} ${isoX - dx},${isoY - dy}`;
  const left = `${isoX - dx},${isoY - dy} ${isoX},${isoY} ${isoX},${isoY + scale} ${isoX - dx},${isoY + dy}`;
  const right = `${isoX + dx},${isoY - dy} ${isoX},${isoY} ${isoX},${isoY + scale} ${isoX + dx},${isoY + dy}`;
  return [
    `<polygon points="${top}" fill="currentColor" fill-opacity="0.12"/>`,
    `<polygon points="${left}" fill="currentColor" fill-opacity="0.28"/>`,
    `<polygon points="${right}" fill="currentColor" fill-opacity="0.04"/>`
  ].join('');
}
