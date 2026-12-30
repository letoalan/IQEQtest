import { describe, expect, it } from 'vitest';
import { serializeResultJson } from '../src/export/json.js';
import { serializeResultCsv } from '../src/export/csv.js';
import { parseImportedJson, validateResultObject } from '../src/export/import.js';

const VALID_RESULT = {
  schemaVersion: '1.0.0',
  test: 'qi',
  startedAt: '2026-12-30T11:00:00Z',
  durationSec: 1180,
  seed: 482913,
  responses: [
    { itemId: 'mat-001', family: 'matrices', answer: 2, correct: true, rtMs: 31200 },
    { itemId: 'ser-001', family: 'series', answer: 0, correct: false, rtMs: 22100 }
  ],
  scores: {
    raw: 1,
    max: 2,
    percent: 50,
    byDomain: { matrices: 1, series: 0 }
  },
  reliability: { alpha: null, sem: null, note: 'effectif insuffisant' },
  disclaimer: 'Indicatif, non normé, non diagnostique.'
};

describe('Export et import JSON/CSV', () => {
  it('sérialise et réimporte un résultat JSON v1 valide', () => {
    const raw = serializeResultJson(VALID_RESULT);
    const parsed = parseImportedJson(raw);
    expect(parsed.valid).toBe(true);
    expect(parsed.data).toEqual(VALID_RESULT);
  });

  it('rejette un JSON invalide ou un schéma non supporté', () => {
    expect(parseImportedJson('{bad json').valid).toBe(false);
    expect(validateResultObject({ ...VALID_RESULT, schemaVersion: '2.0.0' }).valid).toBe(false);
    expect(validateResultObject({ ...VALID_RESULT, test: 'autre' }).valid).toBe(false);
  });

  it('exporte un CSV bien formé avec en-têtes et lignes', () => {
    const csv = serializeResultCsv(VALID_RESULT);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('test,seed,startedAt,itemId,family,answer,correct,rtMs');
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain('mat-001,matrices,2,true,31200');
  });
});
