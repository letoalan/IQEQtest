import { describe, expect, it } from 'vitest';

const THEMES = {
  nuit: {
    bg: '#0B1020',
    text: '#E6EDF7',
    muted: '#9AA8C7',
    accent: '#4DE3FF',
    accent2: '#B388FF',
    onAccent: '#04121A'
  },
  aube: {
    bg: '#F5F8FF',
    text: '#101828',
    muted: '#475569',
    accent: '#0050C8',
    accent2: '#6A2FD6',
    onAccent: '#FFFFFF'
  },
  neon: {
    bg: '#2A0A5E',
    text: '#FFFFFF',
    muted: '#CDBBFF',
    accent: '#FFD84D',
    accent2: '#5CFFB0',
    onAccent: '#2A0A5E'
  },
  sw80: {
    bg: '#1B1330',
    text: '#FDF4FF',
    muted: '#D8B4FE',
    accent: '#FF9CEE',
    accent2: '#8BE9FD',
    onAccent: '#1B1330'
  }
};

function relativeLuminance(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const [bright, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

describe('Accessibilité WCAG AA des trois thèmes', () => {
  for (const [name, t] of Object.entries(THEMES)) {
    it(`respecte le seuil WCAG AA (>= 4.5:1) pour le thème ${name}`, () => {
      expect(contrastRatio(t.text, t.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.muted, t.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.accent, t.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.accent2, t.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.onAccent, t.accent)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
