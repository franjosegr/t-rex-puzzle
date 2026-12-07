import type { Rng } from './random';

/** 0 = borde recto, 1 = saliente hacia fuera, -1 = entrante. */
export type EdgeType = -1 | 0 | 1;

export interface EdgeShape {
  type: EdgeType;
  /** Desplazamiento del centro de la pestaña respecto al centro del borde (fracción de su longitud). */
  offset: number;
  /** Escala del tamaño de la pestaña. */
  size: number;
}

export interface PieceEdges {
  top: EdgeShape;
  right: EdgeShape;
  bottom: EdgeShape;
  left: EdgeShape;
}

const FLAT: EdgeShape = { type: 0, offset: 0, size: 1 };

/** Altura máxima de una pestaña como fracción del lado menor de la pieza. */
export const TAB_EXTENT = 0.3;

/**
 * Genera los bordes de todas las piezas (índice = fila * cols + col).
 * Cada borde interior se comparte: la pieza vecina recibe el tipo opuesto y el desplazamiento reflejado
 * (porque lo recorre en sentido contrario), de modo que encajan exactamente.
 */
export function generateEdges(rows: number, cols: number, rng: Rng): PieceEdges[] {
  const randomEdge = (): EdgeShape => ({
    type: rng() < 0.5 ? 1 : -1,
    offset: (rng() - 0.5) * 0.12,
    size: 0.9 + rng() * 0.2,
  });
  // Bordes horizontales interiores: debajo de la fila r (r = 0..rows-2), en la columna c.
  const horizontal: EdgeShape[][] = [];
  for (let r = 0; r < rows - 1; r++) horizontal.push(Array.from({ length: cols }, randomEdge));
  // Bordes verticales interiores: a la derecha de la columna c (c = 0..cols-2), en la fila r.
  const vertical: EdgeShape[][] = [];
  for (let r = 0; r < rows; r++) vertical.push(Array.from({ length: cols - 1 }, randomEdge));

  const invert = (e: EdgeShape): EdgeShape => ({
    type: (-e.type || 0) as EdgeType,
    offset: -e.offset,
    size: e.size,
  });

  const pieces: PieceEdges[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      pieces.push({
        // El borde superior lo recorre de izquierda a derecha (sentido "global"): forma tal cual, tipo opuesto.
        top:
          r === 0 ? FLAT : { ...horizontal[r - 1][c], type: (-horizontal[r - 1][c].type || 0) as EdgeType },
        // El derecho lo recorre de arriba abajo (sentido global).
        right: c === cols - 1 ? FLAT : vertical[r][c],
        // El inferior lo recorre de derecha a izquierda: desplazamiento reflejado.
        bottom: r === rows - 1 ? FLAT : { ...horizontal[r][c], offset: -horizontal[r][c].offset },
        // El izquierdo lo recorre de abajo arriba: desplazamiento reflejado y tipo opuesto.
        left: c === 0 ? FLAT : invert(vertical[r][c - 1]),
      });
    }
  }
  return pieces;
}

export type PathOp =
  | { op: 'M'; x: number; y: number }
  | { op: 'L'; x: number; y: number }
  | { op: 'C'; x1: number; y1: number; x2: number; y2: number; x: number; y: number };

/**
 * Contorno de una pieza en coordenadas locales (0,0)-(w,h), recorrido en sentido horario.
 * Las pestañas sobresalen hasta TAB_EXTENT * min(w, h) fuera de la celda.
 */
export function piecePath(edges: PieceEdges, w: number, h: number): PathOp[] {
  const u = Math.min(w, h);
  const ops: PathOp[] = [{ op: 'M', x: 0, y: 0 }];
  edgeOps(ops, 0, 0, w, 0, edges.top, u);
  edgeOps(ops, w, 0, w, h, edges.right, u);
  edgeOps(ops, w, h, 0, h, edges.bottom, u);
  edgeOps(ops, 0, h, 0, 0, edges.left, u);
  return ops;
}

function edgeOps(ops: PathOp[], ax: number, ay: number, bx: number, by: number, e: EdgeShape, u: number) {
  if (e.type === 0) {
    ops.push({ op: 'L', x: bx, y: by });
    return;
  }
  const len = Math.hypot(bx - ax, by - ay);
  const dx = (bx - ax) / len;
  const dy = (by - ay) / len;
  // Normal exterior para un recorrido horario en coordenadas de pantalla (y hacia abajo).
  const nx = dy;
  const ny = -dx;
  const s = u * e.size;
  const sign = e.type;
  const c = len * (0.5 + e.offset);
  const P = (x: number, y: number) => ({ x: ax + dx * x + nx * y * sign, y: ay + dy * x + ny * y * sign });
  const L = (x: number, y: number) => ops.push({ op: 'L', ...P(x, y) });
  const C = (x1: number, y1: number, x2: number, y2: number, x: number, y: number) => {
    const p1 = P(x1, y1);
    const p2 = P(x2, y2);
    const p = P(x, y);
    ops.push({ op: 'C', x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, x: p.x, y: p.y });
  };
  L(c - 0.2 * s, 0);
  C(c - 0.07 * s, 0, c - 0.12 * s, 0.1 * s, c - 0.13 * s, 0.15 * s);
  C(c - 0.15 * s, 0.22 * s, c - 0.1 * s, 0.27 * s, c, 0.27 * s);
  C(c + 0.1 * s, 0.27 * s, c + 0.15 * s, 0.22 * s, c + 0.13 * s, 0.15 * s);
  C(c + 0.12 * s, 0.1 * s, c + 0.07 * s, 0, c + 0.2 * s, 0);
  L(len, 0);
}
