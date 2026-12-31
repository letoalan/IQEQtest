function resolveStatus(item, response) {
  if (!response || response.answer < 0) return 'skipped';
  if (item.sjt) {
    const credit = typeof response.credit === 'number' ? response.credit : 0;
    if (credit >= 2) return 'correct';
    if (credit === 1) return 'partial';
    return 'incorrect';
  }
  return response.correct ? 'correct' : 'incorrect';
}

function resolveExpectedLabel(item) {
  if (item.sjt) {
    return item.options
      .filter((o) => o.key === 2)
      .map((o) => o.label)
      .join(' / ');
  }
  return item.options[item.correctIndex]?.label || '';
}

function resolveCredit(item, response) {
  if (!response || response.answer < 0) return 0;
  if (item.sjt) return typeof response.credit === 'number' ? response.credit : 0;
  return response.correct ? 1 : 0;
}

function buildRotationVisuals(item, response) {
  if (item.family !== 'rotation' || !item.visualOptions) return null;
  const chosenIdx = response && response.answer >= 0 ? response.answer : -1;
  return {
    stimulusSvg: item.stimulusSvg || null,
    options: item.options.map((opt, idx) => ({
      label: opt.label,
      svg: opt.svg || '',
      isExpected: idx === item.correctIndex,
      isChosen: idx === chosenIdx
    }))
  };
}

function buildItemEntry(item, response) {
  const chosenOpt = response && response.answer >= 0 ? item.options[response.answer] : null;
  return {
    itemId: item.id,
    family: item.family,
    prompt: item.prompt,
    stimulusText: item.stimulusText || null,
    chosenLabel: chosenOpt ? chosenOpt.label : 'Je ne sais pas / Passé',
    expectedLabel: resolveExpectedLabel(item),
    status: resolveStatus(item, response),
    credit: resolveCredit(item, response),
    maxCredit: item.sjt ? 2 : 1,
    explanation: item.explanation || '',
    optionLevels: item.sjt ? item.options.map((o) => ({ label: o.label, key: o.key })) : null,
    visuals: buildRotationVisuals(item, response)
  };
}

export function buildCorrige(items, responses) {
  const byId = new Map((responses || []).map((r) => [r.itemId, r]));
  return (items || []).map((item) => buildItemEntry(item, byId.get(item.id)));
}

export function filterCorrige(entries, mode = 'all') {
  if (mode === 'review') return entries.filter((e) => e.status !== 'correct');
  if (mode === 'correct') return entries.filter((e) => e.status === 'correct');
  return entries;
}
