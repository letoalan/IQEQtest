export const DOMAIN_LABELS = {
  matrices: 'Matrices logiques',
  series: 'Suites',
  verbal: 'Raisonnement verbal',
  rotation: 'Rotation mentale',
  comprehension: 'Compréhension des émotions',
  gestion: 'Gestion des émotions'
};

export const TEST_LABELS = {
  qi: 'Test de QI indicatif',
  qe: 'Test de QE indicatif'
};

export const DISCLAIMERS = {
  qi: 'Indicatif, non normé, non diagnostique. Ne remplace pas un bilan psychométrique.',
  qe: 'Indicatif, non normé, traduction française non validée, non diagnostique.'
};

export function labelDomain(key) {
  return DOMAIN_LABELS[key] || key;
}

export function formatDuration(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const min = Math.floor(safe / 60);
  const sec = safe % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
