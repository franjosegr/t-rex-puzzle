import { describe, expect, it } from 'vitest';
import { createRng, shuffle } from '../src/core/random';

describe('generador con semilla', () => {
  it('la misma semilla produce la misma secuencia', () => {
    const a = createRng(42);
    const b = createRng(42);
    const sa = Array.from({ length: 20 }, a);
    const sb = Array.from({ length: 20 }, b);
    expect(sa).toEqual(sb);
  });

  it('semillas distintas producen secuencias distintas', () => {
    expect(createRng(1)()).not.toBe(createRng(2)());
  });

  it('los valores están en [0, 1)', () => {
    const r = createRng(7);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('shuffle conserva los elementos', () => {
    const out = shuffle([1, 2, 3, 4, 5, 6], createRng(3));
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
