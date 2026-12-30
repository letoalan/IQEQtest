import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateQiItems } from '../src/items/qi-generator.js';
import { prepareQeItems } from '../src/items/qe-bank.js';

describe('Générateurs QI au format ICAR-16 et non-régression des graines', () => {
  it('génère exactement 16 items répartis en 4 blocs de 4 (VR, LN, MR, R3D)', () => {
    const items = generateQiItems(482913);
    expect(items).toHaveLength(16);
    expect(items.slice(0, 4).every((i) => i.family === 'verbal')).toBe(true);
    expect(items.slice(4, 8).every((i) => i.family === 'series')).toBe(true);
    expect(items.slice(8, 12).every((i) => i.family === 'matrices')).toBe(true);
    expect(items.slice(12, 16).every((i) => i.family === 'rotation')).toBe(true);
  });

  it('est strictement reproductible pour une même graine', () => {
    const runA = generateQiItems(123456);
    const runB = generateQiItems(123456);
    expect(runA).toEqual(runB);
  });

  it('produit des options valides (6 choix VR/LN/MR, 4 choix R3D) et des SVG accessibles', () => {
    const items = generateQiItems(987654);
    for (const item of items) {
      const expectedOpts = item.family === 'rotation' ? 4 : 6;
      expect(item.options).toHaveLength(expectedOpts);
      expect(item.correctIndex).toBeGreaterThanOrEqual(0);
      expect(item.correctIndex).toBeLessThan(item.options.length);
      if (item.stimulusSvg) {
        expect(item.stimulusSvg).toContain('role="img"');
        expect(item.stimulusSvg).toContain('stroke-width="2"');
        if (item.family === 'matrices') {
          expect(item.stimulusSvg).toContain('stroke="currentColor"');
        } else {
          expect(item.stimulusSvg).toContain('stroke-linejoin="round"');
        }
      }
    }
  });
});

describe('Banque QE francophone (200 scénarios, 10 par passage)', () => {
  const bankPath = resolve(process.cwd(), 'data/items-qe.json');
  const rawBank = JSON.parse(readFileSync(bankPath, 'utf8'));

  it('contient 100 items de compréhension et 100 items de gestion aux IDs uniques', () => {
    expect(rawBank.validated).toBe(false);
    expect(rawBank.cooldownPassages).toBe(10);
    expect(rawBank.items).toHaveLength(200);
    expect(new Set(rawBank.items.map((i) => i.id)).size).toBe(200);
    expect(rawBank.items.filter((i) => i.family === 'comprehension')).toHaveLength(100);
    expect(rawBank.items.filter((i) => i.family === 'gestion')).toHaveLength(100);
  });

  it('tire 10 items (5+5) de manière reproductible selon la graine', () => {
    const first = prepareQeItems(rawBank, 424242);
    const second = prepareQeItems(rawBank, 424242);
    expect(first).toEqual(second);
    expect(first).toHaveLength(10);
    expect(first.filter((i) => i.family === 'comprehension')).toHaveLength(5);
    expect(first.filter((i) => i.family === 'gestion')).toHaveLength(5);
  });
});
