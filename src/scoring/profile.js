import { DISCLAIMERS, labelDomain } from '../utils/i18n.js';
import { computeRawScores } from './raw.js';
import { buildConfidenceRange } from './reliability.js';

export function buildDomainProfile(responses) {
  const stats = {};
  for (const r of responses) {
    if (!stats[r.family]) {
      stats[r.family] = { key: r.family, label: labelDomain(r.family), correct: 0, total: 0 };
    }
    stats[r.family].total += 1;
    if (r.correct) stats[r.family].correct += 1;
  }
  return Object.values(stats).map((d) => ({
    ...d,
    percent: d.total > 0 ? Number(((d.correct / d.total) * 100).toFixed(1)) : 0
  }));
}

export function buildResultPayload({
  testType,
  startedAt,
  durationSec,
  seed,
  responses,
  totalItems,
  reliability = { alpha: null, sem: null, note: 'effectif insuffisant' }
}) {
  const scores = computeRawScores(responses, totalItems);
  return {
    schemaVersion: '1.0.0',
    test: testType,
    startedAt: startedAt || new Date().toISOString(),
    durationSec: Math.max(0, Math.round(durationSec)),
    seed,
    responses,
    scores,
    reliability,
    disclaimer: DISCLAIMERS[testType] || 'Indicatif, non normé, non diagnostique.'
  };
}

export function describeRange(result) {
  const range = buildConfidenceRange(result.scores.raw, result.scores.max, result.reliability?.sem);
  if (!range) return 'Fourchette indisponible (effectif insuffisant pour estimer le SEM).';
  return `Fourchette indicative (±1 SEM) : entre ${range.low} et ${range.high} sur ${result.scores.max}.`;
}
