import { describe, expect, it } from 'vitest';
import { clampView, initialView, outputSize, sourceRect, zoomAt } from '../src/core/crop';

describe('encuadre de imagen', () => {
  it('la vista inicial cubre el marco y está centrada', () => {
    const v = initialView(4000, 3000, 300, 400);
    const s = sourceRect(v, 300, 400);
    expect(s.sh).toBeCloseTo(3000);
    expect(s.sx).toBeCloseTo((4000 - s.sw) / 2);
  });

  it('no deja huecos al desplazar ni al reducir', () => {
    const v = clampView({ scale: 0.01, x: 500, y: 500 }, 4000, 3000, 300, 400);
    const s = sourceRect(v, 300, 400);
    expect(s.sx).toBeGreaterThanOrEqual(-1e-9);
    expect(s.sy).toBeGreaterThanOrEqual(-1e-9);
    expect(s.sx + s.sw).toBeLessThanOrEqual(4000 + 1e-6);
    expect(s.sy + s.sh).toBeLessThanOrEqual(3000 + 1e-6);
  });

  it('ampliar alrededor de un punto lo mantiene fijo', () => {
    const v = { scale: 1, x: -10, y: -20 };
    const z = zoomAt(v, 2, 100, 100);
    // El punto de la imagen bajo (100,100) sigue bajo (100,100).
    expect((100 - v.x) / v.scale).toBeCloseTo((100 - z.x) / z.scale);
  });

  it('una foto de 4000 × 3000 se guarda como máximo a 2048 px', () => {
    const o = outputSize(4000, 3000);
    expect(Math.max(o.w, o.h)).toBe(2048);
    expect(o.h).toBe(1536);
  });

  it('una imagen pequeña no se amplía', () => {
    expect(outputSize(800, 600)).toEqual({ w: 800, h: 600 });
  });
});
