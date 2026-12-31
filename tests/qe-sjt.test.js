import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { prepareQeV2Items, validateQeItemV2 } from '../src/items/qe/bank.js';
import { findPairs } from '../src/items/qe/pairing.js';
import { computeQeCredit } from '../src/scoring/qe-credit.js';
import { computeQeProfile } from '../src/scoring/qe-profile.js';
import { computeQeGap } from '../src/scoring/qe-gap.js';
import { computeQeFlags } from '../src/scoring/qe-flags.js';
import { auditQeItemsV2 } from '../scripts/check-items.js';
import { simulateCheaters } from '../scripts/simulate-cheaters.js';
import { isAsymmetric, reflectHorizontal, voxelKey } from '../src/items/rotation/geometry.js';

const rawV2 = JSON.parse(readFileSync(resolve(process.cwd(), 'data/qe/items-v2.json'), 'utf8'));
const itemsV2 = rawV2.items;
const qiSample = JSON.parse(readFileSync(resolve(process.cwd(), 'data/sample/qi-sample.json'), 'utf8'));
const qeSample = JSON.parse(readFileSync(resolve(process.cwd(), 'data/sample/qe-sample.json'), 'utf8'));

function countBends(voxels) {
  let bends = 0;
  let prev = null;
  for (let i = 1; i < voxels.length; i += 1) {
    const dir = `${voxels[i][0] - voxels[i - 1][0]},${voxels[i][1] - voxels[i - 1][1]},${voxels[i][2] - voxels[i - 1][2]}`;
    if (prev && prev !== dir) bends += 1;
    prev = dir;
  }
  return bends;
}

describe('QE v2 SJT : banque, schéma, appariement et contrôles CI', () => {
  it('valide les 46 items v2 et passe tous les contrôles de check-items.js', () => {
    expect(itemsV2.length).toBeGreaterThanOrEqual(40);
    for (const item of itemsV2) {
      expect(validateQeItemV2(item).valid).toBe(true);
    }
    const audit = auditQeItemsV2(itemsV2, 10000);
    expect(audit.ok).toBe(true);
    expect(audit.errors).toEqual([]);
  });

  it('empêche les tricheurs simulés de dépasser 10 points d’écart par rapport au hasard', () => {
    const sim = simulateCheaters(itemsV2, 100);
    expect(sim.ok).toBe(true);
    expect(sim.diffs.longest).toBeLessThanOrEqual(10);
    expect(sim.diffs.shortest).toBeLessThanOrEqual(10);
    expect(sim.diffs.first).toBeLessThanOrEqual(10);
  });

  it('identifie les paires devrait/feriez et prépare des items SJT reproductibles', () => {
    const pairs = findPairs(itemsV2);
    expect(pairs.length).toBeGreaterThanOrEqual(6);
    const runA = prepareQeV2Items(itemsV2, 202612, { count: 28 });
    const runB = prepareQeV2Items(itemsV2, 202612, { count: 28 });
    expect(runA).toEqual(runB);
    expect(runA).toHaveLength(28);
  });
});

describe('QE v2 SJT : crédit partiel, profil, écart et flags', () => {
  it('calcule le crédit partiel (0/1/2), le profil par domaine et la dispersion', () => {
    const responses = [
      { itemId: 'qe-c-001', family: 'comprehension', answer: 0, credit: 2, rtMs: 12000 },
      { itemId: 'qe-c-001b', family: 'comprehension', answer: 1, credit: 1, rtMs: 11000 },
      { itemId: 'qe-g-001', family: 'gestion', answer: 2, credit: 0, rtMs: 9000 }
    ];
    const credit = computeQeCredit(responses, 3);
    expect(credit).toEqual({ totalCredit: 3, maxCredit: 6, percent: 50, itemCount: 3 });

    const profile = computeQeProfile(responses);
    expect(profile.domains.find((d) => d.key === 'comprehension')?.percent).toBe(75);
    expect(profile.dispersion).toBeGreaterThan(0);

    const gap = computeQeGap(responses, [{ devraitId: 'qe-c-001', feriezId: 'qe-c-001b', domain: 'comprehension' }]);
    expect(gap.pairCount).toBe(1);
    expect(gap.meanGap).toBe(1);
  });

  it('détecte plafond, réponses rapides et schéma répétitif', () => {
    const ceilingResponses = Array.from({ length: 10 }, (_, i) => ({
      itemId: `q-${i}`,
      family: 'gestion',
      answer: 1,
      credit: 2,
      rtMs: 1500
    }));
    const flags = computeQeFlags(ceilingResponses, 10);
    expect(flags.plafond).toBe(true);
    expect(flags.plancher).toBe(false);
    expect(flags.reponsesRapides).toBe(true);
    expect(flags.schemaRepetitif).toBe(true);
    expect(flags.warnings.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Conformité des échantillons data/sample/qi-sample.json et qe-sample.json', () => {
  it('vérifie la chiralité, les 3 coudes exacts et l’absence de collision sur qi-sample', () => {
    expect([0, 1, 2, 3].map((p) => qiSample.filter((i) => i.answerIndex === p).length)).toEqual([3, 3, 3, 3]);
    for (const item of qiSample.filter((i) => i.family === 'rotation')) {
      expect(countBends(item.assets.voxels)).toBe(3);
      expect(isAsymmetric(item.assets.voxels)).toBe(true);
      const refSet = new Set(reflectHorizontal(item.assets.voxels).map(voxelKey));
      expect(refSet.has(voxelKey(item.assets.detailShift.from))).toBe(true);
      expect(refSet.has(voxelKey(item.assets.detailShift.to))).toBe(false);
    }
  });

  it('vérifie l’audit qualité, les tricheurs, author-draft et les paires identiques sur qe-sample', () => {
    const audit = auditQeItemsV2(qeSample, 10000);
    expect(audit.ok).toBe(true);
    for (const ratio of audit.positionDistribution) {
      expect(ratio).toBeGreaterThanOrEqual(0.2);
      expect(ratio).toBeLessThanOrEqual(0.3);
    }
    expect(simulateCheaters(qeSample, 200).ok).toBe(true);
    for (const item of qeSample) {
      expect(item.keySource.method).toBe('author-draft');
      expect(item.options.filter((o) => o.key === 2)).toHaveLength(1);
    }
    const c1 = qeSample.find((i) => i.id === 'smp-qe-c1');
    const c1b = qeSample.find((i) => i.id === 'smp-qe-c1b');
    expect(c1.stem).toBe(c1b.stem);
    expect(c1.options).toEqual(c1b.options);
  });
});
