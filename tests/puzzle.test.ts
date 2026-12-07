import { describe, expect, it } from 'vitest';
import {
  clampMissing,
  createPuzzle,
  defaultMissing,
  isComplete,
  placePiece,
  placedCount,
  selectMissing,
  type PuzzleConfig,
} from '../src/core/puzzle';
import { createRng } from '../src/core/random';

const base: PuzzleConfig = {
  imageId: 'b:trex',
  aspect: 4 / 3,
  levelId: 'medio',
  requestedPieces: 16,
  mode: 'full',
  missing: 3,
};

describe('modo de juego', () => {
  it('puzzle completo: todas las piezas por colocar', () => {
    const p = createPuzzle(base, 1);
    expect(p.placed.filter(Boolean)).toHaveLength(0);
    expect(Object.keys(p.loose)).toHaveLength(16);
    expect(p.toPlace).toBe(16);
  });

  it('faltan piezas: 16 piezas con 3 que faltan', () => {
    const p = createPuzzle({ ...base, mode: 'missing', missing: 3 }, 1);
    expect(p.placed.filter(Boolean)).toHaveLength(13);
    expect(Object.keys(p.loose)).toHaveLength(3);
    expect(p.toPlace).toBe(3);
  });

  it('colocar todas las piezas completa el puzzle', () => {
    let p = createPuzzle({ ...base, mode: 'missing', missing: 2 }, 5);
    for (const id of Object.keys(p.loose).map(Number)) p = placePiece(p, id);
    expect(placedCount(p)).toBe(2);
    expect(isComplete(p)).toBe(true);
  });

  it('la misma semilla reproduce el mismo puzzle', () => {
    const a = createPuzzle({ ...base, mode: 'missing', missing: 4 }, 99);
    const b = createPuzzle({ ...base, mode: 'missing', missing: 4 }, 99);
    expect(a).toEqual(b);
  });
});

describe('piezas que faltan', () => {
  it('rango entre 1 y total − 1', () => {
    expect(clampMissing(0, 9)).toBe(1);
    expect(clampMissing(10, 9)).toBe(8);
    expect(clampMissing(3, 9)).toBe(3);
  });

  it('valor por defecto dentro del rango', () => {
    const d = defaultMissing(9);
    expect(d).toBeGreaterThanOrEqual(1);
    expect(d).toBeLessThanOrEqual(8);
  });

  it('se eligen al azar, sin repetir', () => {
    const sel = selectMissing(16, 5, createRng(4));
    expect(new Set(sel).size).toBe(5);
    sel.forEach((i) => expect(i).toBeLessThan(16));
    expect(selectMissing(16, 5, createRng(5))).not.toEqual(sel);
  });
});
