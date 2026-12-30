import { describe, expect, it, vi } from 'vitest';
import { createRunner, STATES } from '../src/core/runner.js';
import { createTimer } from '../src/core/timer.js';
import {
  clearActiveSession,
  clearResultHistory,
  loadActiveSession,
  loadResultHistory,
  saveActiveSession,
  saveResultRecord
} from '../src/core/storage.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

describe('Machine à états du runner', () => {
  const items = [
    { id: 'q1', family: 'matrices', correctIndex: 1 },
    { id: 'q2', family: 'series', correctIndex: 2 }
  ];

  it('gère le cycle intro -> question -> pause -> reprise -> fin', () => {
    let clock = 1000;
    const runner = createRunner({ testType: 'qi', items, seed: 111, now: () => clock });
    expect(runner.snapshot().state).toBe(STATES.INTRO);

    runner.start();
    expect(runner.snapshot().state).toBe(STATES.QUESTION);

    clock = 4500;
    runner.answer(1);
    expect(runner.snapshot().currentIndex).toBe(1);
    expect(runner.snapshot().responses[0]).toMatchObject({ itemId: 'q1', correct: true, rtMs: 3500 });

    runner.pause();
    expect(runner.snapshot().state).toBe(STATES.PAUSE);
    runner.resume();
    expect(runner.snapshot().state).toBe(STATES.QUESTION);

    clock = 6500;
    runner.answer(0);
    expect(runner.snapshot().state).toBe(STATES.FINISHED);
    expect(runner.snapshot().responses[1].correct).toBe(false);
  });
});

describe('Minuteur et stockage local', () => {
  it('décrémente le temps et déclenche onExpire', () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    const timer = createTimer({ durationSec: 3, onExpire });
    timer.start();
    vi.advanceTimersByTime(3000);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(timer.getState().remainingSec).toBe(0);
    vi.useRealTimers();
  });

  it('sauvegarde et recharge les sessions et l’historique', () => {
    const store = createMemoryStorage();
    saveActiveSession('qi', { seed: 42, currentIndex: 3 }, store);
    expect(loadActiveSession('qi', store)).toEqual({ seed: 42, currentIndex: 3 });
    clearActiveSession('qi', store);
    expect(loadActiveSession('qi', store)).toBeNull();

    saveResultRecord({ test: 'qe', seed: 99 }, store);
    expect(loadResultHistory(store)).toHaveLength(1);
    clearResultHistory(store);
    expect(loadResultHistory(store)).toHaveLength(0);
  });
});
