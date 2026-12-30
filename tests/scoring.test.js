import { describe, expect, it } from 'vitest';
import { computeRawScores } from '../src/scoring/raw.js';
import {
  buildConfidenceRange,
  computeCronbachAlpha,
  reliabilityFromSessions
} from '../src/scoring/reliability.js';
import { buildDomainProfile, buildResultPayload } from '../src/scoring/profile.js';

describe('Scoring brut et profil', () => {
  const sampleResponses = [
    { itemId: 'mat-001', family: 'matrices', answer: 1, correct: true, rtMs: 12000 },
    { itemId: 'mat-002', family: 'matrices', answer: 0, correct: false, rtMs: 15000 },
    { itemId: 'ser-001', family: 'series', answer: 2, correct: true, rtMs: 11000 },
    { itemId: 'ver-001', family: 'verbal', answer: 3, correct: true, rtMs: 9000 }
  ];

  it('calcule le score brut, le pourcentage et le détail par domaine', () => {
    const scores = computeRawScores(sampleResponses, 4);
    expect(scores.raw).toBe(3);
    expect(scores.max).toBe(4);
    expect(scores.percent).toBe(75);
    expect(scores.byDomain).toEqual({ matrices: 1, series: 1, verbal: 1 });
  });

  it('construit un profil par domaine et un payload v1 conforme', () => {
    const profile = buildDomainProfile(sampleResponses);
    expect(profile.find((d) => d.key === 'matrices')?.percent).toBe(50);

    const payload = buildResultPayload({
      testType: 'qi',
      startedAt: '2026-12-30T11:00:00Z',
      durationSec: 47,
      seed: 482913,
      responses: sampleResponses,
      totalItems: 4
    });
    expect(payload.schemaVersion).toBe('1.0.0');
    expect(payload.reliability.alpha).toBeNull();
    expect(payload.disclaimer).toContain('Indicatif');
  });
});

describe('Fidélité (alpha de Cronbach) et SEM', () => {
  it('retourne effectif insuffisant pour une seule session', () => {
    const rel = computeCronbachAlpha([[1, 0, 1, 1]]);
    expect(rel).toEqual({ alpha: null, sem: null, note: 'effectif insuffisant' });
  });

  it('calcule alpha et SEM sur un échantillon multi-sessions cohérent', () => {
    const matrix = [
      [1, 1, 1, 1],
      [1, 1, 1, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0]
    ];
    const rel = computeCronbachAlpha(matrix);
    expect(rel.alpha).toBeGreaterThan(0.7);
    expect(rel.sem).toBeGreaterThan(0);

    const range = buildConfidenceRange(3, 4, rel.sem);
    expect(range.low).toBeLessThan(3);
    expect(range.high).toBeGreaterThan(3);
  });

  it('estime la fidélité directement depuis des objets sessions', () => {
    const mk = (bits) => ({
      responses: bits.map((b, idx) => ({ itemId: `q-${idx}`, correct: b === 1 }))
    });
    const rel = reliabilityFromSessions([mk([1, 1, 1]), mk([1, 0, 1]), mk([0, 0, 0])]);
    expect(rel.alpha).not.toBeNull();
  });
});
