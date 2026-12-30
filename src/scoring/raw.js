export function computeRawScores(responses, totalItems) {
  const raw = responses.filter((r) => r.correct).length;
  const max = Math.max(1, totalItems || responses.length);
  const percent = Number(((raw / max) * 100).toFixed(1));
  const byDomain = {};

  for (const r of responses) {
    if (!(r.family in byDomain)) byDomain[r.family] = 0;
    if (r.correct) byDomain[r.family] += 1;
  }

  return { raw, max, percent, byDomain };
}

export function computeDomainMax(items) {
  const maxByDomain = {};
  for (const item of items) {
    maxByDomain[item.family] = (maxByDomain[item.family] || 0) + 1;
  }
  return maxByDomain;
}
