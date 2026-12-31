import { describe, expect, it } from 'vitest';
import { createRng } from '../src/utils/rng.js';
import { generateRotationItem, generateRotationPool } from '../src/items/qi-rotation.js';
import { visualDistance } from '../src/items/rotation/project.js';
import {
  canonicalSignature,
  generateAsymmetricChain,
  hasSymmetryPlane,
  isAsymmetric,
  reflectHorizontal,
  reflectLeftRight
} from '../src/items/rotation/geometry.js';
import {
  contrastRatio,
  getRenderPalette,
  toGrayscaleHex,
  VALID_RENDER_MODES
} from '../src/items/rotation/render-modes.js';

function convertSvgToGrayscale(svg) {
  return svg.replace(/#[0-9a-fA-F]{6}/g, (hex) => toGrayscaleHex(hex));
}

describe('Module qi-rotation : géométrie, asymétrie et réflexion', () => {
  it('génère des chaînes de 8 à 10 cubes strictement asymétriques', () => {
    const rng = createRng(777777);
    for (let i = 0; i < 12; i += 1) {
      const chain = generateAsymmetricChain(rng);
      expect(chain.length).toBeGreaterThanOrEqual(8);
      expect(chain.length).toBeLessThanOrEqual(10);
      expect(isAsymmetric(chain)).toBe(true);
      expect(hasSymmetryPlane(chain)).toBe(false);
    }
  });

  it('conserve exactement les positions x-y lors de la réflexion horizontale z -> -z', () => {
    const rng = createRng(202612);
    const base = generateAsymmetricChain(rng);
    const reflected = reflectHorizontal(base);
    expect(reflected).toHaveLength(base.length);
    for (let i = 0; i < base.length; i += 1) {
      expect(reflected[i][0]).toBe(base[i][0]);
      expect(reflected[i][1]).toBe(base[i][1]);
      expect(reflected[i][2]).toBe(-base[i][2]);
    }
  });
});

describe('Module qi-rotation : items, reproductibilité et distracteurs', () => {
  it('est strictement reproductible avec la même graine', () => {
    const params = { seed: 482913, angle: 40, axis: 'vertical', taskType: 'symmetry-horizontal' };
    expect(generateRotationItem(params)).toEqual(generateRotationItem(params));
  });

  it('produit 4 choix tous distincts, une seule bonne réponse et aucun miroir gauche-droite', () => {
    const item = generateRotationItem({ seed: 314159, angle: 20, axis: 'horizontal' });
    expect(item.options).toHaveLength(4);
    expect(item.correctIndex).toBeGreaterThanOrEqual(0);
    expect(item.correctIndex).toBeLessThan(4);

    const signatures = item.options.map((o) => canonicalSignature(o.voxels));
    expect(new Set(signatures).size).toBe(4);

    const correctCount = item.options.filter((o) => o.kind === 'correct').length;
    expect(correctCount).toBe(1);

    const lrMirrorBase = canonicalSignature(reflectLeftRight(item.baseShape));
    const distractorSigs = item.options
      .filter((_, idx) => idx !== item.correctIndex)
      .map((o) => canonicalSignature(o.voxels));
    expect(distractorSigs).not.toContain(lrMirrorBase);
  });

  it('inclut role="img" et aria-label neutre sans révéler la réponse', () => {
    const item = generateRotationItem({ seed: 555111 });
    expect(item.stimulusSvg).toContain('role="img"');
    expect(item.stimulusSvg).toContain('aria-label="');
    for (const opt of item.options) {
      expect(opt.svg).toContain('role="img"');
      expect(opt.svg).not.toContain('correcte');
    }
  });
});

describe('Module qi-rotation : contrastes des 3 modes et invariance en niveaux de gris', () => {
  for (const mode of VALID_RENDER_MODES) {
    it(`respecte les seuils de contraste (>= 1,8:1 entre faces, >= 3:1 contre le fond) en mode ${mode}`, () => {
      const p = getRenderPalette(mode, 215);
      expect(p.saturation).toBeLessThanOrEqual(8);
      expect(contrastRatio(p.faces.top, p.faces.right)).toBeGreaterThanOrEqual(1.8);
      expect(contrastRatio(p.faces.right, p.faces.left)).toBeGreaterThanOrEqual(1.8);
      expect(contrastRatio(p.faces.top, p.faces.left)).toBeGreaterThanOrEqual(1.8);
      expect(contrastRatio(p.faces.top, p.background)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.faces.right, p.background)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.faces.left, p.background)).toBeGreaterThanOrEqual(3);
    });
  }

  it('conserve la même réponse et des choix visuellement distincts après conversion en niveaux de gris', () => {
    const medianItem = generateRotationItem({ seed: 808080, angle: 60, renderMode: 'median' });
    const standardItem = generateRotationItem({ seed: 808080, angle: 60, renderMode: 'standard' });

    expect(medianItem.correctIndex).toBe(standardItem.correctIndex);

    const graySvgs = medianItem.options.map((o) => convertSvgToGrayscale(o.svg));
    expect(new Set(graySvgs).size).toBe(4);
    expect(graySvgs[medianItem.correctIndex]).toBeTruthy();
  });
});

describe('Module qi-rotation : lisibilité 3 faces et anti-occlusion', () => {
  it('garantit 3 faces visibles et un écart visuel >= 10 px entre les 4 choix du pool', () => {
    const pool = generateRotationPool(20);
    const palette = getRenderPalette('median', 215);
    for (const item of pool) {
      expect(item.stimulusSvg).toContain(palette.faces.top);
      expect(item.stimulusSvg).toContain(palette.faces.right);
      expect(item.stimulusSvg).toContain(palette.faces.left);
      for (let i = 0; i < 4; i += 1) {
        for (let j = i + 1; j < 4; j += 1) {
          const dist = visualDistance(item.options[i].voxels, item.options[j].voxels, {
            angle: item.angle,
            axis: item.axis
          });
          expect(dist).toBeGreaterThanOrEqual(10);
        }
      }
    }
  });
});
