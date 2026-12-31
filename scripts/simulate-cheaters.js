import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRng } from '../src/utils/rng.js';
import { shuffleOptions } from '../src/items/qe/shuffle.js';
import { MAX_CREDIT_PER_ITEM } from '../src/scoring/qe-credit.js';

function pickOption(options, strategy, rng) {
  if (strategy === 'first') return options[0];
  if (strategy === 'longest') {
    return options.reduce((best, o) => (o.text.length > best.text.length ? o : best), options[0]);
  }
  if (strategy === 'shortest') {
    return options.reduce((best, o) => (o.text.length < best.text.length ? o : best), options[0]);
  }
  return options[Math.floor(rng() * options.length)];
}

export function simulateCheaters(items, runs = 200) {
  const strategies = ['random', 'longest', 'shortest', 'first'];
  const totals = { random: 0, longest: 0, shortest: 0, first: 0 };
  const maxPerRun = items.length * MAX_CREDIT_PER_ITEM;

  for (let run = 1; run <= runs; run += 1) {
    const rng = createRng(900000 + run * 97);
    for (const strategy of strategies) {
      let score = 0;
      for (const item of items) {
        const shuffled = shuffleOptions(item.options, run * 131, item.id);
        score += pickOption(shuffled, strategy, rng).key;
      }
      totals[strategy] += (score / maxPerRun) * 100;
    }
  }

  const averages = {};
  for (const s of strategies) {
    averages[s] = Number((totals[s] / runs).toFixed(2));
  }

  const diffs = {
    longest: Number(Math.abs(averages.longest - averages.random).toFixed(2)),
    shortest: Number(Math.abs(averages.shortest - averages.random).toFixed(2)),
    first: Number(Math.abs(averages.first - averages.random).toFixed(2))
  };

  const ok = diffs.longest <= 10 && diffs.shortest <= 10 && diffs.first <= 10;
  return { ok, averages, diffs };
}

function main() {
  const cwd = process.cwd();
  const comp = JSON.parse(readFileSync(resolve(cwd, 'data/banks/qe-comprehension.json'), 'utf8')).items;
  const gest = JSON.parse(readFileSync(resolve(cwd, 'data/banks/qe-gestion.json'), 'utf8')).items;
  const items = [...comp, ...gest];
  const res = simulateCheaters(items, 200);
  console.log('Simulation tricheurs (% crédit moyen) :', res.averages, '| écarts vs hasard :', res.diffs);
  if (!res.ok) {
    console.error('Échec : au moins un tricheur dépasse 10 points d’écart par rapport au hasard.');
    process.exit(1);
  }
  console.log('OK : aucun tricheur ne dépasse 10 points d’écart par rapport au hasard.');
}

if (process.argv[1]?.endsWith('simulate-cheaters.js')) {
  main();
}
