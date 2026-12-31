import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  detectPreferredLang,
  getDisclaimer,
  getTestLabel,
  labelDomain,
  loadLanguage,
  setDictionary,
  SUPPORTED_LANGS,
  t
} from '../src/utils/i18n.js';

const EXPECTED_CODES = ['fr', 'en', 'es', 'de', 'it', 'ar', 'ru', 'zh', 'ja'];

function readLocale(code) {
  return JSON.parse(readFileSync(resolve(process.cwd(), `data/i18n/${code}.json`), 'utf8'));
}

afterEach(() => {
  setDictionary('fr', {});
});

describe('Localisation complète (9 langues + RTL)', () => {
  it('expose exactement les 9 langues attendues avec ar en RTL', () => {
    expect(SUPPORTED_LANGS.map((l) => l.code)).toEqual(EXPECTED_CODES);
    expect(SUPPORTED_LANGS.find((l) => l.code === 'ar')?.dir).toBe('rtl');
    for (const lang of SUPPORTED_LANGS.filter((l) => l.code !== 'ar')) {
      expect(lang.dir).toBe('ltr');
    }
  });

  it('garantit 100 % de parité des clés entre les 9 dictionnaires JSON', () => {
    const fr = readLocale('fr');
    const frKeys = Object.keys(fr).sort();

    for (const code of EXPECTED_CODES) {
      const dict = readLocale(code);
      expect(dict.lang).toBe(code);
      expect(dict.dir).toBe(code === 'ar' ? 'rtl' : 'ltr');
      expect(Object.keys(dict).sort()).toEqual(frKeys);
      for (const key of frKeys) {
        if (code === 'fr' && key === 'itcBankNotice') continue;
        expect(typeof dict[key]).toBe('string');
        expect(dict[key].length).toBeGreaterThan(0);
      }
    }
  });
});

describe('Moteur i18n : chargement, interpolation et détection', () => {
  it('charge une langue, interpole les paramètres et traduit domaines/labels', async () => {
    const fetchJson = async (url) => {
      const code = url.match(/([a-z]{2})\.json$/)[1];
      return readLocale(code);
    };

    await loadLanguage('ja', { fetchJson, win: {} });
    expect(labelDomain('rotation')).toBe('3D心的回転');
    expect(getTestLabel('qi')).toBe('参考用IQテスト');
    expect(getDisclaimer('qe')).toContain('非診断');
    expect(t('questionCounter', { current: 3, total: 16 })).toBe('質問 3 / 16');

    await loadLanguage('ar', { fetchJson, win: {} });
    expect(t('dir')).toBe('rtl');
    expect(labelDomain('matrices')).toBe('المصفوفات المنطقية');
  });

  it('détecte la langue préférée depuis le stockage ou navigator.language', () => {
    expect(detectPreferredLang({ navigator: { language: 'de-DE' } })).toBe('de');
    expect(detectPreferredLang({ navigator: { language: 'zh-CN' } })).toBe('zh');
    expect(detectPreferredLang({ navigator: { language: 'pt-BR' } })).toBe('fr');
  });
});
