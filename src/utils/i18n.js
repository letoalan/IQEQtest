export const SUPPORTED_LANGS = [
  { code: 'fr', label: 'FR — Français', dir: 'ltr' },
  { code: 'en', label: 'EN — English', dir: 'ltr' },
  { code: 'es', label: 'ES — Español', dir: 'ltr' },
  { code: 'de', label: 'DE — Deutsch', dir: 'ltr' },
  { code: 'it', label: 'IT — Italiano', dir: 'ltr' },
  { code: 'ar', label: 'AR — العربية', dir: 'rtl' },
  { code: 'ru', label: 'RU — Русский', dir: 'ltr' },
  { code: 'zh', label: 'ZH — 中文', dir: 'ltr' },
  { code: 'ja', label: 'JA — 日本語', dir: 'ltr' }
];

const LANG_KEY = 'iqeq_lang';
const VALID_CODES = new Set(SUPPORTED_LANGS.map((l) => l.code));

export const DOMAIN_LABELS = {
  matrices: 'Matrices logiques',
  series: 'Suites',
  verbal: 'Raisonnement verbal',
  rotation: 'Rotation mentale',
  comprehension: 'Compréhension des émotions',
  gestion: 'Gestion des émotions'
};

export const TEST_LABELS = {
  qi: 'Test de QI indicatif',
  qe: 'Test de QE indicatif'
};

export const DISCLAIMERS = {
  qi: 'Indicatif, non normé, non diagnostique. Ne remplace pas un bilan psychométrique.',
  qe: 'Indicatif, non normé, clé sociale provisoire, non diagnostique.'
};

const DOMAIN_KEYS = {
  matrices: 'domainMatrices',
  series: 'domainSeries',
  verbal: 'domainVerbal',
  rotation: 'domainRotation',
  comprehension: 'domainComprehension',
  gestion: 'domainGestion'
};

let activeLang = 'fr';
let activeDict = {};

export function detectPreferredLang(win = globalThis) {
  try {
    const saved = win.localStorage?.getItem(LANG_KEY);
    if (VALID_CODES.has(saved)) return saved;
  } catch {
    // Stockage indisponible
  }
  const nav = (win.navigator?.language || 'fr').slice(0, 2).toLowerCase();
  return VALID_CODES.has(nav) ? nav : 'fr';
}

export function getLang() {
  return activeLang;
}

export function setDictionary(lang, dict) {
  activeLang = VALID_CODES.has(lang) ? lang : 'fr';
  activeDict = dict && typeof dict === 'object' ? dict : {};
  return activeLang;
}

export async function loadLanguage(lang, { fetchJson, win = globalThis } = {}) {
  const code = VALID_CODES.has(lang) ? lang : 'fr';
  const loader =
    fetchJson ||
    (async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`i18n load failed (${res.status})`);
      return res.json();
    });
  try {
    const dict = await loader(`./data/i18n/${code}.json`);
    setDictionary(code, dict);
    win.localStorage?.setItem(LANG_KEY, code);
  } catch {
    activeLang = code;
  }
  return activeDict;
}

export function t(key, params = {}, fallback = null) {
  let text = activeDict[key] || fallback || key;
  for (const [k, v] of Object.entries(params)) {
    text = text.replaceAll(`{${k}}`, String(v));
  }
  return text;
}

export function applyDomTranslations(doc = document) {
  const meta = SUPPORTED_LANGS.find((l) => l.code === activeLang) || SUPPORTED_LANGS[0];
  doc.documentElement.setAttribute('lang', meta.code);
  doc.documentElement.setAttribute('dir', activeDict.dir || meta.dir);

  for (const el of doc.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (key && activeDict[key]) el.textContent = activeDict[key];
  }
  for (const el of doc.querySelectorAll('[data-i18n-aria]')) {
    const key = el.getAttribute('data-i18n-aria');
    if (key && activeDict[key]) el.setAttribute('aria-label', activeDict[key]);
  }
}

export function labelDomain(key) {
  const i18nKey = DOMAIN_KEYS[key];
  if (i18nKey && activeDict[i18nKey]) return activeDict[i18nKey];
  return DOMAIN_LABELS[key] || key;
}

export function getTestLabel(testType) {
  const i18nKey = testType === 'qe' ? 'testLabelQe' : 'testLabelQi';
  return activeDict[i18nKey] || TEST_LABELS[testType] || testType;
}

export function getDisclaimer(testType) {
  const i18nKey = testType === 'qe' ? 'disclaimerQe' : 'disclaimerQi';
  return activeDict[i18nKey] || DISCLAIMERS[testType] || '';
}

export function formatDuration(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const min = Math.floor(safe / 60);
  const sec = safe % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
