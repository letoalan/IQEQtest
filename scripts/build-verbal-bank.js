import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRng, shuffle } from '../src/utils/rng.js';
import { generateVerbalPool } from '../src/items/qi-verbal.js';

const OUT_PATH = join(process.cwd(), 'data', 'banks', 'qi-verbal.json');
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const NAMES = ['Léna', 'Samy', 'Nora', 'Hugo', 'Inès', 'Léo', 'Maya', 'Karim', 'Zoé', 'Adam', 'Chloé', 'Yanis'];
const DIRS = ['Nord', 'Est', 'Sud', 'Ouest'];

function packItem(id, prompt, correct, distractors, explanation, rng) {
  const tagged = [correct, ...distractors.slice(0, 5)].map((label, i) => ({ label, ok: i === 0 }));
  const mixed = shuffle(rng, tagged);
  return {
    id,
    family: 'verbal',
    prompt,
    visualOptions: false,
    options: mixed.map((o) => ({ label: o.label })),
    correctIndex: mixed.findIndex((o) => o.ok),
    explanation
  };
}

function buildCalendarItems(startIdx) {
  const items = [];
  for (let i = 0; i < 60; i += 1) {
    const rng = createRng(510000 + i * 3571);
    const id = `vr-${String(startIdx + i).padStart(3, '0')}`;
    if (i < 30) {
      const refIdx = i % 7;
      const shiftFwd = (i % 3) + 1;
      const shiftBack = (Math.floor(i / 7) % 3) + 1;
      const ansIdx = (refIdx - shiftFwd - shiftBack + 14) % 7;
      const ans = DAYS[ansIdx];
      const dist = DAYS.filter((d) => d !== ans).slice(0, 5);
      const prompt = `Si dans ${shiftFwd} jour(s) nous sommes ${DAYS[refIdx].toLowerCase()}, quel jour étions-nous ${shiftBack} jour(s) avant aujourd'hui ?`;
      items.push(packItem(id, prompt, ans, dist, `Aujourd'hui = ${DAYS[(refIdx - shiftFwd + 7) % 7]}, donc ${shiftBack} jour(s) plus tôt : ${ans}.`, rng));
    } else {
      const m = i % 12;
      const step = (i % 4) + 2;
      const ans = MONTHS[(m + step) % 12];
      const dist = MONTHS.filter((x) => x !== ans).slice(0, 5);
      const prompt = `Quel mois arrive exactement ${step} mois après ${MONTHS[m].toLowerCase()} ?`;
      items.push(packItem(id, prompt, ans, dist, `En avançant de ${step} mois depuis ${MONTHS[m]}, on obtient ${ans}.`, rng));
    }
  }
  return items;
}

function buildOrderItems(startIdx) {
  const items = [];
  for (let i = 0; i < 60; i += 1) {
    const rng = createRng(520000 + i * 4093);
    const id = `vr-${String(startIdx + i).padStart(3, '0')}`;
    const [a, b, c, d] = shuffle(rng, NAMES).slice(0, 4);
    const askMax = i % 2 === 0;
    const prompt = `${a} arrive avant ${b}. ${c} arrive après ${b}, et ${d} arrive avant ${a}. Qui arrive en ${askMax ? 'première' : 'dernière'} position ?`;
    const ans = askMax ? d : c;
    const dist = [a, b, askMax ? c : d, `${a} et ${b} ex æquo`, 'Impossible à déterminer'];
    items.push(packItem(id, prompt, ans, dist, `Ordre complet : ${d} < ${a} < ${b} < ${c}.`, rng));
  }
  return items;
}

function buildArithmeticVerbalItems(startIdx) {
  const items = [];
  for (let i = 0; i < 60; i += 1) {
    const rng = createRng(530000 + i * 4999);
    const id = `vr-${String(startIdx + i).padStart(3, '0')}`;
    const n = 12 + (i % 15);
    const pos = 3 + (i % 8);
    const ans = String(n - pos + 1);
    const dist = [n - pos, n - pos + 2, pos, n - pos - 1, pos + 1].map(String);
    const prompt = `Dans une file de ${n} personnes, une candidate se trouve au rang ${pos} en partant du début. Quel est son rang en partant de la fin ?`;
    items.push(packItem(id, prompt, ans, dist, `Formule : ${n} − ${pos} + 1 = ${ans}.`, rng));
  }
  return items;
}

function buildDirectionItems(startIdx) {
  const items = [];
  for (let i = 0; i < 60; i += 1) {
    const rng = createRng(540000 + i * 5413);
    const id = `vr-${String(startIdx + i).padStart(3, '0')}`;
    const start = i % 4;
    const turns = (i % 3) + 1;
    const back = (Math.floor(i / 4) % 2) + 1;
    const finalIdx = (start + turns - back + 8) % 4;
    const ans = DIRS[finalIdx];
    const dist = [...DIRS.filter((x) => x !== ans), 'Nord-Est', 'Sud-Ouest'];
    const prompt = `Un marcheur fait face au ${DIRS[start]}. Il pivote de ${turns * 90}° à droite, puis de ${back * 90}° à gauche. Vers quelle direction regarde-t-il ?`;
    items.push(packItem(id, prompt, ans, dist, `Rotation nette de ${(turns - back) * 90}° depuis ${DIRS[start]} → ${ans}.`, rng));
  }
  return items;
}

function main() {
  mkdirSync(join(process.cwd(), 'data', 'banks'), { recursive: true });
  const base80 = generateVerbalPool();
  const extra = [
    ...buildCalendarItems(81),
    ...buildOrderItems(141),
    ...buildArithmeticVerbalItems(201),
    ...buildDirectionItems(261)
  ];
  const items = [...base80, ...extra];
  const bank = { schemaVersion: '2.0.0', type: 'qi-verbal', count: items.length, items };
  writeFileSync(OUT_PATH, JSON.stringify(bank, null, 2), 'utf8');
  console.log(`OK : qi-verbal (${items.length} items).`);
}

main();
