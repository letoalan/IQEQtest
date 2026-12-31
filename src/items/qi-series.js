import { createRng, pick, randInt, shuffle } from '../utils/rng.js';

function uniqueNumDistractors(rng, answer, offsets) {
  const set = new Set([answer]);
  for (const off of shuffle(rng, offsets)) {
    const val = answer + off;
    if (!set.has(val) && set.size < 6) set.add(val);
  }
  let bump = 1;
  while (set.size < 6) {
    set.add(answer + bump);
    bump += 1;
  }
  return [...set];
}

function buildArithmetic(rng, id, idx) {
  const start = randInt(rng, 2, 24);
  const step = randInt(rng, 2, 11);
  const growth = idx % 2 === 0 ? 0 : randInt(rng, 1, 3);
  const seq = [start];
  for (let i = 1; i < 6; i += 1) seq.push(seq[i - 1] + step + growth * (i - 1));
  const answer = seq.pop();
  const choices = shuffle(rng, uniqueNumDistractors(rng, answer, [-step, -3, -1, 1, 3, step, 5]));
  const note = growth
    ? `Suite à pas croissant : +${step} au départ, augmentant de +${growth} par terme, d'où ${answer}.`
    : `Suite arithmétique de raison constante +${step}, d'où ${answer}.`;
  return formatSeriesItem(id, seq.join(', ') + ', ?', choices.map(String), choices.indexOf(answer), note);
}

function buildGeometric(rng, id) {
  const start = randInt(rng, 1, 5);
  const ratio = pick(rng, [2, 3]);
  const seq = [start];
  for (let i = 1; i < 5; i += 1) seq.push(seq[i - 1] * ratio);
  const answer = seq.pop();
  const choices = shuffle(
    rng,
    uniqueNumDistractors(rng, answer, [-ratio * 2, -ratio, ratio, ratio * 2, ratio * 4, -6, 6])
  );
  return formatSeriesItem(
    id,
    seq.join(', ') + ', ?',
    choices.map(String),
    choices.indexOf(answer),
    `Suite géométrique de raison ×${ratio}, d'où ${answer}.`
  );
}

function buildAlternating(rng, id) {
  const a0 = randInt(rng, 3, 18);
  const b0 = randInt(rng, 22, 46);
  const da = randInt(rng, 2, 6);
  const db = randInt(rng, 2, 5);
  const seq = [a0, b0, a0 + da, b0 - db, a0 + 2 * da, b0 - 2 * db];
  const answer = a0 + 3 * da;
  const choices = shuffle(rng, uniqueNumDistractors(rng, answer, [-da, -2, -1, 1, 2, da, -db]));
  return formatSeriesItem(
    id,
    seq.join(', ') + ', ?',
    choices.map(String),
    choices.indexOf(answer),
    `Deux sous-suites alternées : les rangs impairs augmentent de +${da}, d'où ${answer}.`
  );
}

function buildLetterSkip(rng, id) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const start = randInt(rng, 0, 10);
  const step = randInt(rng, 2, 4);
  const seq = [];
  for (let i = 0; i < 6; i += 1) seq.push(alphabet[(start + i * step) % 26]);
  const answer = seq.pop();
  const pos = alphabet.indexOf(answer);
  const opts = new Set([answer]);
  for (const shift of [-3, -2, -1, 1, 2, 3, 4]) {
    if (opts.size < 6) opts.add(alphabet[(pos + shift + 26) % 26]);
  }
  const choices = shuffle(rng, [...opts]);
  return formatSeriesItem(
    id,
    seq.join(', ') + ', ?',
    choices,
    choices.indexOf(answer),
    `Suite alphabétique avançant de +${step} lettres à chaque rang (modulo 26), d'où ${answer}.`
  );
}

function buildReverseLetters(rng, id) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const start = randInt(rng, 18, 25);
  const step = randInt(rng, 2, 3);
  const seq = [];
  for (let i = 0; i < 6; i += 1) seq.push(alphabet[(start - i * step + 52) % 26]);
  const answer = seq.pop();
  const pos = alphabet.indexOf(answer);
  const opts = new Set([answer]);
  for (const shift of [-2, -1, 1, 2, 3, -3, 4]) {
    if (opts.size < 6) opts.add(alphabet[(pos + shift + 26) % 26]);
  }
  const choices = shuffle(rng, [...opts]);
  return formatSeriesItem(
    id,
    seq.join(', ') + ', ?',
    choices,
    choices.indexOf(answer),
    `Suite alphabétique reculant de −${step} lettres à chaque rang (modulo 26), d'où ${answer}.`
  );
}

function formatSeriesItem(id, sequenceText, options, correctIndex, explanation = '') {
  return {
    id,
    family: 'series',
    prompt: 'Dans cette suite de lettres ou de nombres, quel élément complète logiquement le point d’interrogation ?',
    stimulusText: sequenceText,
    visualOptions: false,
    options: options.map((text) => ({ label: text })),
    correctIndex,
    explanation
  };
}

export function generateSeriesPool(poolSize = 80) {
  const builders = [buildArithmetic, buildGeometric, buildAlternating, buildLetterSkip, buildReverseLetters];
  const pool = [];
  for (let i = 0; i < poolSize; i += 1) {
    const taskRng = createRng(220000 + i * 6151);
    const id = `ln-${String(i + 1).padStart(3, '0')}`;
    pool.push(builders[i % builders.length](taskRng, id, i));
  }
  return pool;
}

export function generateSeriesItems(rng, count = 4) {
  return shuffle(rng, generateSeriesPool(80)).slice(0, count);
}
