import { escapeAttr } from '../utils/svg.js';

function hatchDefs() {
  return `
    <defs>
      <pattern id="hatch-0" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="var(--bg)" stroke-width="2" opacity="0.45"/>
      </pattern>
      <pattern id="hatch-1" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="var(--bg)" stroke-width="2" opacity="0.45"/>
      </pattern>
      <pattern id="hatch-2" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.2" fill="var(--bg)" opacity="0.45"/>
      </pattern>
      <pattern id="hatch-3" width="8" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="4" x2="8" y2="4" stroke="var(--bg)" stroke-width="2" opacity="0.45"/>
      </pattern>
    </defs>
  `;
}

export function renderDomainChart(profile) {
  if (!profile || profile.length === 0) {
    return '<p class="muted">Aucune donnée de domaine à afficher.</p>';
  }
  const rowH = 44;
  const height = profile.length * rowH + 24;
  const width = 560;
  const labelW = 200;
  const barMaxW = 260;

  const rows = profile
    .map((domain, idx) => {
      const y = 16 + idx * rowH;
      const barW = Math.round((domain.percent / 100) * barMaxW);
      const fillVar = idx % 2 === 0 ? 'var(--accent)' : 'var(--accent2)';
      const patId = `hatch-${idx % 4}`;
      return `
        <g transform="translate(0 ${y})">
          <text x="0" y="20" fill="var(--text)" font-size="13">${escapeAttr(domain.label)}</text>
          <rect x="${labelW}" y="6" width="${barMaxW}" height="20" rx="4" fill="var(--bg)" stroke="var(--border)"/>
          <rect x="${labelW}" y="6" width="${barW}" height="20" rx="4" fill="${fillVar}"/>
          <rect x="${labelW}" y="6" width="${barW}" height="20" rx="4" fill="url(#${patId})"/>
          <text x="${labelW + barMaxW + 10}" y="20" fill="var(--text)" font-size="13" font-family="var(--font-mono)">
            ${domain.correct}/${domain.total} (${domain.percent}%)
          </text>
        </g>
      `;
    })
    .join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Profil indicatif par domaine">
      ${hatchDefs()}
      ${rows}
    </svg>
  `;
}
