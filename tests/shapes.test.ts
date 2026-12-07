import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/random';
import { generateEdges, piecePath, type PathOp } from '../src/core/shapes';

function points(ops: PathOp[]): { x: number; y: number }[] {
  return ops.flatMap((o) =>
    o.op === 'C'
      ? [
          { x: o.x1, y: o.y1 },
          { x: o.x2, y: o.y2 },
          { x: o.x, y: o.y },
        ]
      : [{ x: o.x, y: o.y }],
  );
}

describe('formas de las piezas', () => {
  const rows = 4;
  const cols = 5;
  const edges = generateEdges(rows, cols, createRng(123));
  const at = (r: number, c: number) => edges[r * cols + c];

  it('los bordes exteriores son rectos', () => {
    for (let c = 0; c < cols; c++) {
      expect(at(0, c).top.type).toBe(0);
      expect(at(rows - 1, c).bottom.type).toBe(0);
    }
    for (let r = 0; r < rows; r++) {
      expect(at(r, 0).left.type).toBe(0);
      expect(at(r, cols - 1).right.type).toBe(0);
    }
  });

  it('los bordes interiores son salientes o entrantes y complementarios con la vecina', () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (c < cols - 1) {
          expect(at(r, c).right.type).not.toBe(0);
          expect(at(r, c).right.type).toBe(-at(r, c + 1).left.type);
        }
        if (r < rows - 1) {
          expect(at(r, c).bottom.type).not.toBe(0);
          expect(at(r, c).bottom.type).toBe(-at(r + 1, c).top.type);
        }
      }
    }
  });

  it('el contorno de una pieza coincide exactamente con el de su vecina en el borde compartido', () => {
    const w = 100;
    const h = 80;
    const close = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      expect(a.x).toBeCloseTo(b.x, 6);
      expect(a.y).toBeCloseTo(b.y, 6);
    };
    // Borde derecho de (1,1) frente a borde izquierdo de (1,2), desplazado w.
    const right = piecePath(at(1, 1), w, h).slice(1);
    const left = piecePath(at(1, 2), w, h).slice(1);
    // Segmentos: top, right, bottom, left. Se localizan por número de operaciones.
    const segCount = (t: number) => (t === 0 ? 1 : 6);
    const e1 = at(1, 1);
    const startR = segCount(e1.top.type);
    const rightSeg = points(right.slice(startR, startR + segCount(e1.right.type)));
    const e2 = at(1, 2);
    const startL = segCount(e2.top.type) + segCount(e2.right.type) + segCount(e2.bottom.type);
    const leftSeg = points(left.slice(startL, startL + segCount(e2.left.type))).map((p) => ({
      x: p.x + w,
      y: p.y,
    }));
    // Recorridos en sentidos opuestos: se comparan los puntos de anclaje (fin de cada curva).
    const anchors = (ops: PathOp[]) => ops.map((o) => ({ x: o.x, y: o.y }));
    const aR = anchors(right.slice(startR, startR + segCount(e1.right.type)));
    const aL = anchors(left.slice(startL, startL + segCount(e2.left.type))).map((p) => ({
      x: p.x + w,
      y: p.y,
    }));
    expect(aR.length).toBe(aL.length);
    // Anclajes de R (sin el último) == anclajes de L invertidos (sin el último).
    const rIn = aR.slice(0, -1);
    const lIn = aL.slice(0, -1).reverse();
    rIn.forEach((p, i) => close(p, lIn[i]));
    expect(rightSeg.length).toBe(leftSeg.length);
  });

  it('las pestañas no sobresalen más del 30 % del lado menor', () => {
    const w = 120;
    const h = 90;
    for (const e of edges) {
      for (const p of points(piecePath(e, w, h))) {
        expect(p.x).toBeGreaterThanOrEqual(-0.3 * h - 1e-6);
        expect(p.x).toBeLessThanOrEqual(w + 0.3 * h + 1e-6);
        expect(p.y).toBeGreaterThanOrEqual(-0.3 * h - 1e-6);
        expect(p.y).toBeLessThanOrEqual(h + 0.3 * h + 1e-6);
      }
    }
  });

  it('dos partidas con distinta semilla pueden tener formas distintas', () => {
    const a = generateEdges(rows, cols, createRng(1)).map((e) => e.right.type);
    const b = generateEdges(rows, cols, createRng(2)).map((e) => e.right.type);
    expect(a).not.toEqual(b);
  });
});
