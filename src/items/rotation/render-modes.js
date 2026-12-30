export const VALID_RENDER_MODES = ['standard', 'median', 'hc'];
export const DEFAULT_HUE = 215;

// Luminances HSL constantes entre les 3 modes (top ≈ 95 %, right ≈ 72 %, left ≈ 48 %)
// choisies pour garantir >= 1.8:1 entre faces adjacentes et >= 3:1 contre le fond.
export const FACE_LIGHTNESS = {
  top: 96,
  right: 71,
  left: 47
};

export function hslToRgb(h, sPercent, lPercent) {
  const s = sPercent / 100;
  const l = lPercent / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r1, g1, b1] = sectorRgb(h, c, x);
  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255)
  ];
}

function sectorRgb(h, c, x) {
  const hue = ((h % 360) + 360) % 360;
  if (hue < 60) return [c, x, 0];
  if (hue < 120) return [x, c, 0];
  if (hue < 180) return [0, c, x];
  if (hue < 240) return [0, x, c];
  if (hue < 300) return [x, 0, c];
  return [c, 0, x];
}

export function rgbToHex([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function relativeLuminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const [bright, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

export function toGrayscaleHex(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const gray = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
  return rgbToHex([gray, gray, gray]);
}

export function getRenderPalette(renderMode = 'median', hue = DEFAULT_HUE) {
  const mode = VALID_RENDER_MODES.includes(renderMode) ? renderMode : 'median';
  const saturation = mode === 'median' ? 6 : 0;
  const strokeWidth = mode === 'hc' ? 3 : 2;
  const shadow = mode !== 'hc';
  const background = mode === 'hc' ? '#000000' : mode === 'median' ? '#12161f' : '#141414';

  const faces = {
    top: rgbToHex(hslToRgb(hue, saturation, FACE_LIGHTNESS.top)),
    right: rgbToHex(hslToRgb(hue, saturation, FACE_LIGHTNESS.right)),
    left: rgbToHex(hslToRgb(hue, saturation, FACE_LIGHTNESS.left))
  };

  return { mode, hue, saturation, strokeWidth, shadow, background, stroke: '#000000', faces };
}
