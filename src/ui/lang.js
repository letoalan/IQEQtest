import {
  applyDomTranslations,
  detectPreferredLang,
  loadLanguage,
  SUPPORTED_LANGS
} from '../utils/i18n.js';

function populateSelect(select, activeCode) {
  select.innerHTML = SUPPORTED_LANGS.map(
    (l) => `<option value="${l.code}" ${l.code === activeCode ? 'selected' : ''}>${l.label}</option>`
  ).join('');
}

export async function initLanguageControl(doc = document, win = globalThis) {
  const preferred = detectPreferredLang(win);
  await loadLanguage(preferred, { win });
  applyDomTranslations(doc);

  const select = doc.getElementById('lang-select');
  if (!select) return preferred;
  populateSelect(select, preferred);

  select.addEventListener('change', async () => {
    const next = select.value;
    await loadLanguage(next, { win });
    applyDomTranslations(doc);
    win.dispatchEvent?.(new CustomEvent('iqeq:langchange', { detail: { lang: next } }));
  });
  return preferred;
}
