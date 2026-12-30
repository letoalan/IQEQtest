export function findPairs(items) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const pairs = [];
  const visited = new Set();

  for (const item of items) {
    if (!item.pairedWith || visited.has(item.id)) continue;
    const partner = byId.get(item.pairedWith);
    if (!partner) continue;
    visited.add(item.id);
    visited.add(partner.id);
    const devrait = item.instruction === 'devrait' ? item : partner;
    const feriez = item.instruction === 'feriez' ? item : partner;
    if (devrait.instruction === 'devrait' && feriez.instruction === 'feriez') {
      pairs.push({ devraitId: devrait.id, feriezId: feriez.id, domain: devrait.domain });
    }
  }
  return pairs;
}

export function instructionPrompt(instruction) {
  if (instruction === 'feriez') {
    return 'Dans cette situation, que feriez-vous réellement ?';
  }
  return 'Dans cette situation, que devrait-on faire ?';
}
