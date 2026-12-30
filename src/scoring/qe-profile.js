import { labelDomain } from '../utils/i18n.js';
import { computeQeCredit, creditForResponse, MAX_CREDIT_PER_ITEM } from './qe-credit.js';
import { computeQeFlags } from './qe-flags.js';
import { computeQeGap } from './qe-gap.js';
import { findPairs } from '../items/qe/pairing.js';

function standardDeviation(values) {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  return Number(Math.sqrt(variance).toFixed(3));
}

export function computeQeProfile(responses) {
  const byDomain = {};
  const credits = [];

  for (const r of responses) {
    const credit = creditForResponse(r);
    credits.push(credit);
    const key = r.family || r.domain || 'inconnu';
    if (!byDomain[key]) {
      byDomain[key] = { key, label: labelDomain(key), credit: 0, maxCredit: 0, count: 0 };
    }
    byDomain[key].credit += credit;
    byDomain[key].maxCredit += MAX_CREDIT_PER_ITEM;
    byDomain[key].count += 1;
  }

  const domains = Object.values(byDomain).map((d) => ({
    ...d,
    percent: d.maxCredit > 0 ? Number(((d.credit / d.maxCredit) * 100).toFixed(1)) : 0
  }));

  return { domains, dispersion: standardDeviation(credits) };
}

export function enrichQePayload(payload, items) {
  const credit = computeQeCredit(payload.responses, items.length);
  const profile = computeQeProfile(payload.responses);
  const flags = computeQeFlags(payload.responses, items.length);
  const gap = computeQeGap(payload.responses, findPairs(items));
  return {
    ...payload,
    scores: {
      raw: credit.totalCredit,
      max: credit.maxCredit,
      percent: credit.percent,
      byDomain: Object.fromEntries(profile.domains.map((d) => [d.key, d.credit]))
    },
    qeDetails: { credit, profile, flags, gap }
  };
}
