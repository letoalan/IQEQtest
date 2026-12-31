import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateQiItems } from '../src/items/qi-generator.js';
import { prepareQeV2Items } from '../src/items/qe/bank.js';
import { buildCorrige, filterCorrige } from '../src/scoring/corrige.js';
import { renderCorrigeSection } from '../src/ui/corrige.js';

describe('Corrigé QI (4 familles)', () => {
  it('construit un corrigé complet avec explication pour les 16 items QI', () => {
    const items = generateQiItems(482913);
    const responses = items.map((item, idx) => ({
      itemId: item.id,
      family: item.family,
      answer: idx === 0 ? -1 : idx % 2 === 0 ? item.correctIndex : (item.correctIndex + 1) % item.options.length,
      correct: idx !== 0 && idx % 2 === 0,
      rtMs: 12000
    }));

    const corrige = buildCorrige(items, responses);
    expect(corrige).toHaveLength(16);
    expect(corrige[0].status).toBe('skipped');
    for (const entry of corrige) {
      expect(entry.explanation.length).toBeGreaterThan(15);
      expect(entry.expectedLabel.length).toBeGreaterThan(0);
    }
    expect(filterCorrige(corrige, 'review').length + filterCorrige(corrige, 'correct').length).toBe(16);

    const rotEntry = corrige.find((e) => e.family === 'rotation');
    expect(rotEntry.visuals.stimulusSvg).toContain('<svg');
    expect(rotEntry.visuals.options).toHaveLength(4);
    expect(rotEntry.visuals.options.filter((o) => o.isExpected)).toHaveLength(1);

    const html = renderCorrigeSection([rotEntry], 'all');
    expect(html).toContain('Figure de référence');
    expect(html).toContain('✓ Attendue');
    expect(html).toContain('<svg');
  });
});

describe('Corrigé QE v2 SJT (crédit partiel 0/1/2)', () => {
  it('génère le barème 0/1/2 et rend un HTML accessible', () => {
    const raw = JSON.parse(readFileSync(resolve(process.cwd(), 'data/qe/items-v2.json'), 'utf8'));
    const items = prepareQeV2Items(raw.items, 202612, { count: 4 });
    const responses = items.map((item, idx) => {
      const targetKey = idx === 0 ? 2 : idx === 1 ? 1 : 0;
      const chosen = Math.max(0, item.options.findIndex((o) => o.key === targetKey));
      return {
        itemId: item.id,
        family: item.family,
        answer: chosen,
        credit: item.options[chosen].key,
        correct: item.options[chosen].key === 2,
        rtMs: 15000
      };
    });

    const corrige = buildCorrige(items, responses);
    expect(corrige[0].status).toBe('correct');
    expect(corrige[1].status).toBe('partial');
    expect(corrige[2].status).toBe('incorrect');
    const html = renderCorrigeSection(corrige, 'all');
    expect(html).toContain('[2/2]');
    expect(html).toContain('✓ Réussi');
    expect(html).toContain('≈ Acceptable');
  });
});
