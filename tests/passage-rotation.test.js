import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  COOLDOWN_PASSAGES,
  isTaskEligible,
  loadPoolState,
  recordPassageTasks
} from '../src/core/passage-pool.js';
import { createRunner } from '../src/core/runner.js';
import { generateQiItems } from '../src/items/qi-generator.js';
import { generateVerbalPool } from '../src/items/qi-verbal.js';
import { generateSeriesPool } from '../src/items/qi-series.js';
import { generateMatrixPool } from '../src/items/qi-matrices.js';
import { generateRotationPool } from '../src/items/qi-rotation.js';
import { prepareQeItems } from '../src/items/qe-bank.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

function runTenPassages(testType, expectedPerPassage, drawFn) {
  const store = createMemoryStorage();
  const seen = new Set();
  let firstIds = [];

  for (let p = 1; p <= COOLDOWN_PASSAGES; p += 1) {
    const state = loadPoolState(testType, store);
    const items = drawFn(p, state);
    expect(items).toHaveLength(expectedPerPassage);
    const ids = items.map((i) => i.id);
    if (p === 1) firstIds = ids;
    for (const id of ids) {
      expect(seen.has(id)).toBe(false);
      seen.add(id);
    }
    recordPassageTasks(testType, ids, store);
  }
  return { seen, firstIds, finalState: loadPoolState(testType, store) };
}

describe('Rotation des tâches : aucune répétition avant 10 passages', () => {
  it('expose 320 tâches QI uniques (80 par domaine)', () => {
    const all = [
      ...generateVerbalPool(),
      ...generateSeriesPool(),
      ...generateMatrixPool(),
      ...generateRotationPool()
    ];
    expect(all).toHaveLength(320);
    expect(new Set(all.map((i) => i.id)).size).toBe(320);
  });

  it('garantit 160 tâches QI distinctes sur 10 passages consécutifs puis rééligibilité au 11e', () => {
    const { seen, firstIds, finalState } = runTenPassages('qi', 16, (p, state) =>
      generateQiItems(1000 + p, 4, { nextPassage: state.passage + 1, lastSeen: state.lastSeen })
    );
    expect(seen.size).toBe(160);
    expect(finalState.passage).toBe(10);
    for (const id of firstIds) {
      expect(isTaskEligible(id, 10, finalState.lastSeen)).toBe(false);
      expect(isTaskEligible(id, 11, finalState.lastSeen)).toBe(true);
    }
  });

  it('garantit 100 tâches QE distinctes sur 10 passages consécutifs puis rééligibilité au 11e', () => {
    const rawBank = JSON.parse(readFileSync(resolve(process.cwd(), 'data/items-qe.json'), 'utf8'));
    const { seen, firstIds, finalState } = runTenPassages('qe', 10, (p, state) =>
      prepareQeItems(rawBank, 2000 + p, {
        perFamily: 5,
        nextPassage: state.passage + 1,
        lastSeen: state.lastSeen
      })
    );
    expect(seen.size).toBe(100);
    for (const id of firstIds) {
      expect(isTaskEligible(id, 10, finalState.lastSeen)).toBe(false);
      expect(isTaskEligible(id, 11, finalState.lastSeen)).toBe(true);
    }
  });
});

describe('Modalités de passage ICAR-16 dans runner.js', () => {
  it('démarre en temps libre par défaut et gère prev() + skip() (Je ne sais pas)', () => {
    const items = [
      { id: 'vr-001', family: 'verbal', correctIndex: 0 },
      { id: 'vr-002', family: 'verbal', correctIndex: 1 }
    ];
    const runner = createRunner({ testType: 'qi', items, seed: 42 });
    expect(runner.start().untimed).toBe(true);

    runner.skip();
    expect(runner.snapshot().currentIndex).toBe(1);
    expect(runner.snapshot().responses[0]).toMatchObject({ itemId: 'vr-001', answer: -1, correct: false });

    runner.prev();
    expect(runner.snapshot().currentIndex).toBe(0);
    expect(runner.snapshot().currentAnswer).toBe(-1);

    runner.answer(0);
    expect(runner.snapshot().responses[0]).toMatchObject({ itemId: 'vr-001', answer: 0, correct: true });
  });
});
