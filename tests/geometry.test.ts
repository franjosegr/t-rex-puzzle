import { describe, expect, it } from 'vitest';
import { computeLayout, hitTest, shouldSnap, targetCenter, traySlots } from '../src/core/geometry';

describe('disposición del tablero', () => {
  it('móvil en vertical: tablero arriba y bandeja debajo, todo dentro de la pantalla', () => {
    const l = computeLayout(360, 640, 4 / 3, 3, 3, 9);
    expect(l.portrait).toBe(true);
    expect(l.trayRegion.y).toBeGreaterThanOrEqual(l.board.y + l.board.h);
    expect(l.trayRegion.y + l.trayRegion.h).toBeLessThanOrEqual(640);
    expect(l.board.x).toBeGreaterThanOrEqual(0);
    expect(l.board.x + l.board.w).toBeLessThanOrEqual(360);
  });

  it('en horizontal: bandeja a la derecha', () => {
    const l = computeLayout(1024, 768, 4 / 3, 4, 4, 16);
    expect(l.portrait).toBe(false);
    expect(l.trayRegion.x).toBeGreaterThanOrEqual(l.board.x + l.board.w);
  });

  it('las casillas de la bandeja están dentro de la bandeja', () => {
    const l = computeLayout(360, 640, 4 / 3, 6, 6, 36);
    const slots = traySlots(l.trayRegion, l.pieceW + 2 * l.pad, l.pieceH + 2 * l.pad, 36);
    expect(slots).toHaveLength(36);
    for (const s of slots) {
      expect(s.x).toBeGreaterThan(l.trayRegion.x);
      expect(s.y).toBeGreaterThan(l.trayRegion.y);
      expect(s.x).toBeLessThan(l.trayRegion.x + l.trayRegion.w);
      expect(s.y).toBeLessThan(l.trayRegion.y + l.trayRegion.h);
    }
  });
});

describe('encaje', () => {
  const t = { x: 100, y: 100 };
  it('encaja si se suelta cerca de su sitio', () => {
    expect(shouldSnap(110, 105, t, 60, 50)).toBe(true);
  });
  it('umbral del 35 % del lado menor', () => {
    expect(shouldSnap(100 + 17, 100, t, 60, 50)).toBe(true);
    expect(shouldSnap(100 + 18, 100, t, 60, 50)).toBe(false);
  });
  it('no encaja lejos', () => {
    expect(shouldSnap(200, 200, t, 60, 50)).toBe(false);
  });
  it('centro objetivo según fila y columna', () => {
    const l = computeLayout(400, 800, 1, 2, 2, 4);
    const c = targetCenter(l, 1, 0);
    expect(c.x).toBeCloseTo(l.board.x + l.pieceW / 2);
    expect(c.y).toBeCloseTo(l.board.y + l.pieceH * 1.5);
  });
});

describe('pieza bajo el dedo', () => {
  const items = [
    { id: 1, rect: { x: 0, y: 0, w: 50, h: 50 } },
    { id: 2, rect: { x: 30, y: 30, w: 50, h: 50 } },
  ];
  it('devuelve la pieza de encima cuando se solapan', () => {
    expect(hitTest(items, 40, 40)).toBe(2);
  });
  it('área táctil ampliada', () => {
    expect(hitTest(items, -5, 10)).toBe(1);
    expect(hitTest(items, -20, 10)).toBeNull();
  });
});
