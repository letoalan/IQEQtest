const THEME_KEY = 'iqeq_theme';
const FONT_KEY = 'iqeq_font_size';

export const VALID_THEMES = ['nuit', 'aube', 'neon', 'sw80'];
export const FONT_SIZES = { sm: '14px', md: '16px', lg: '18px', xl: '20px' };

export function detectPreferredTheme(win = globalThis) {
  try {
    const saved = win.localStorage?.getItem(THEME_KEY);
    if (VALID_THEMES.includes(saved)) return saved;
  } catch {
    // Stockage indisponible
  }
  const prefersLight = win.matchMedia?.('(prefers-color-scheme: light)').matches;
  return prefersLight ? 'aube' : 'nuit';
}

export function applyTheme(theme, doc = document, win = globalThis) {
  const chosen = VALID_THEMES.includes(theme) ? theme : 'nuit';
  doc.documentElement.setAttribute('data-theme', chosen);
  try {
    win.localStorage?.setItem(THEME_KEY, chosen);
  } catch {
    // Stockage indisponible
  }
  updateThemeButtons(chosen, doc);
  return chosen;
}

export function applyFontSize(sizeKey, doc = document, win = globalThis) {
  const key = FONT_SIZES[sizeKey] ? sizeKey : 'md';
  doc.documentElement.style.setProperty('--base-font-size', FONT_SIZES[key]);
  try {
    win.localStorage?.setItem(FONT_KEY, key);
  } catch {
    // Stockage indisponible
  }
  updateFontButtons(key, doc);
  return key;
}

export function getSavedFontSize(win = globalThis) {
  try {
    const saved = win.localStorage?.getItem(FONT_KEY);
    if (FONT_SIZES[saved]) return saved;
  } catch {
    // Stockage indisponible
  }
  return 'md';
}

function updateThemeButtons(activeTheme, doc) {
  for (const btn of doc.querySelectorAll('[data-set-theme]')) {
    const isCurrent = btn.getAttribute('data-set-theme') === activeTheme;
    btn.setAttribute('aria-pressed', String(isCurrent));
  }
}

function updateFontButtons(activeSize, doc) {
  for (const btn of doc.querySelectorAll('[data-set-font]')) {
    const isCurrent = btn.getAttribute('data-set-font') === activeSize;
    btn.setAttribute('aria-pressed', String(isCurrent));
  }
}

export function initThemeControls(doc = document, win = globalThis) {
  applyTheme(detectPreferredTheme(win), doc, win);
  applyFontSize(getSavedFontSize(win), doc, win);

  for (const btn of doc.querySelectorAll('[data-set-theme]')) {
    btn.addEventListener('click', () => {
      applyTheme(btn.getAttribute('data-set-theme'), doc, win);
    });
  }
  for (const btn of doc.querySelectorAll('[data-set-font]')) {
    btn.addEventListener('click', () => {
      applyFontSize(btn.getAttribute('data-set-font'), doc, win);
    });
  }
}
