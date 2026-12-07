import { describe, expect, it } from 'vitest';
import { computeGrid, gridTotal } from '../src/core/grid';
import { CUSTOM_MAX, CUSTOM_MIN, LEVELS, clampCustomPieces, getLevel } from '../src/core/levels';

const H = 4 / 3; // imagen horizontal
const V = 3 / 4; // imagen vertical

describe('rejilla', () => {
  it('9 piezas → 3 × 3', () => {
    expect(computeGrid(9, H)).toEqual({ rows: 3, cols: 3 });
  });

  it('7 piezas en imagen horizontal → 8 = 2 × 4', () => {
    expect(computeGrid(7, H)).toEqual({ rows: 2, cols: 4 });
  });

  it('6 piezas en imagen vertical → 3 filas × 2 columnas', () => {
    expect(computeGrid(6, V)).toEqual({ rows: 3, cols: 2 });
  });

  it('los niveles predefinidos dan su número exacto en horizontal, vertical y cuadrada', () => {
    for (const aspect of [H, V, 1]) {
      for (const level of LEVELS) {
        expect(gridTotal(computeGrid(level.pieces, aspect))).toBe(level.pieces);
      }
    }
  });

  it('límites 2 y 100', () => {
    expect(gridTotal(computeGrid(2, H))).toBe(2);
    expect(gridTotal(computeGrid(100, H))).toBe(100);
  });

  it('las piezas nunca son más del doble de anchas que altas (o al revés)', () => {
    for (const aspect of [H, V, 1, 16 / 9]) {
      for (let n = CUSTOM_MIN; n <= CUSTOM_MAX; n++) {
        const g = computeGrid(n, aspect);
        const pa = (aspect * g.rows) / g.cols;
        expect(pa).toBeGreaterThanOrEqual(0.5 - 1e-9);
        expect(pa).toBeLessThanOrEqual(2 + 1e-9);
        expect(Math.abs(gridTotal(g) - n)).toBeLessThanOrEqual(Math.ceil(n * 0.25));
      }
    }
  });
});

describe('niveles', () => {
  it('cinco niveles con 4, 9, 16, 25 y 36 piezas', () => {
    expect(LEVELS.map((l) => l.pieces)).toEqual([4, 9, 16, 25, 36]);
    expect(getLevel('facil')?.pieces).toBe(9);
  });

  it('el número personalizado se limita a 2–100', () => {
    expect(clampCustomPieces(1)).toBe(2);
    expect(clampCustomPieces(12)).toBe(12);
    expect(clampCustomPieces(250)).toBe(100);
    expect(clampCustomPieces(Number.NaN)).toBe(2);
  });
});
