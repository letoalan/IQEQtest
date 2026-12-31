import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadQeFromBanks, loadQiFromBanks } from '../src/items/bank-loader.js';
import { auditQeItemsV2 } from '../scripts/check-items.js';
import { simulateCheaters } from '../scripts/simulate-cheaters.js';

async function localFetchJson(relPath) {
  const full = resolve(process.cwd(), relPath.replace(/^\.\//, ''));
  return JSON.parse(readFileSync(full, 'utf8'));
}

describe('Banques JSON dédiées par type (×4 : 1 280 QI + 184 QE v2)', () => {
  it('contient 320 items uniques dans chacune des 4 banques QI (1 280 au total)', async () => {
    const manifest = await localFetchJson('./data/banks/manifest.json');
    let total = 0;
    const allIds = new Set();
    for (const entry of manifest.qi.banks) {
      const bank = await localFetchJson(entry.path);
      expect(bank.items).toHaveLength(320);
      for (const item of bank.items) allIds.add(item.id);
      total += bank.items.length;
    }
    expect(total).toBe(1280);
    expect(allIds.size).toBe(1280);
  });

  it('constitue des parcours QI différents selon la graine et hydrate les SVG', async () => {
    const pathA = await loadQiFromBanks({ seed: 101010, fetchJson: localFetchJson });
    const pathB = await loadQiFromBanks({ seed: 202020, fetchJson: localFetchJson });
    const pathARepeat = await loadQiFromBanks({ seed: 101010, fetchJson: localFetchJson });

    expect(pathA).toHaveLength(16);
    expect(pathA).toEqual(pathARepeat);
    expect(pathA.map((i) => i.id)).not.toEqual(pathB.map((i) => i.id));
    expect(pathA.filter((i) => i.family === 'matrices').every((i) => i.stimulusSvg.includes('<svg'))).toBe(true);
    expect(pathA.filter((i) => i.family === 'rotation').every((i) => i.stimulusSvg.includes('<svg'))).toBe(true);
  });
});

describe('Banques JSON QE v2 dédiées (184 items : 92+92)', () => {
  it('contient 184 items QE v2 (92+92) conformes aux contrôles qualité et tricheurs', async () => {
    const comp = (await localFetchJson('./data/banks/qe-comprehension.json')).items;
    const gest = (await localFetchJson('./data/banks/qe-gestion.json')).items;
    expect(comp).toHaveLength(92);
    expect(gest).toHaveLength(92);
    const all = [...comp, ...gest];
    expect(new Set(all.map((i) => i.id)).size).toBe(184);
    expect(auditQeItemsV2(all, 10000).ok).toBe(true);
    expect(simulateCheaters(all, 100).ok).toBe(true);
  });

  it('constitue des parcours QE différents selon la graine (28 items : 14+14)', async () => {
    const pathA = await loadQeFromBanks({ seed: 303030, fetchJson: localFetchJson });
    const pathB = await loadQeFromBanks({ seed: 404040, fetchJson: localFetchJson });
    expect(pathA).toHaveLength(28);
    expect(pathA.filter((i) => i.domain === 'comprehension')).toHaveLength(14);
    expect(pathA.filter((i) => i.domain === 'gestion')).toHaveLength(14);
    expect(pathA.map((i) => i.id)).not.toEqual(pathB.map((i) => i.id));
  });
});
