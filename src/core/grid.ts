export interface Grid {
  rows: number;
  cols: number;
}

/** Proporción máxima admitida entre lados de una pieza (2 = una pieza puede ser el doble de ancha que alta). */
const MAX_PIECE_RATIO = 2;

/**
 * Calcula filas × columnas para unas N piezas pedidas y una imagen de proporción ancho/alto.
 * Prioridad: piezas razonablemente cuadradas; total más cercano a N; a igualdad, no quedarse corto;
 * después, piezas más cuadradas.
 */
export function computeGrid(requested: number, imageAspect: number): Grid {
  const n = Math.max(1, Math.round(requested));
  const maxSide = n + 1;
  let best: { grid: Grid; score: [number, number, number, number] } | null = null;

  for (let rows = 1; rows <= maxSide; rows++) {
    for (let cols = 1; cols <= maxSide; cols++) {
      const total = rows * cols;
      if (total < 2 || total > n * 2 + 2) continue;
      const pieceAspect = (imageAspect * rows) / cols;
      const squareness = Math.abs(Math.log(pieceAspect));
      const ugly = squareness > Math.log(MAX_PIECE_RATIO) + 1e-9 ? 1 : 0;
      const score: [number, number, number, number] = [
        ugly,
        Math.abs(total - n),
        total >= n ? 0 : 1,
        squareness,
      ];
      if (!best || compare(score, best.score) < 0) best = { grid: { rows, cols }, score };
    }
  }
  return best!.grid;
}

function compare(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i] - b[i]) > 1e-9) return a[i] - b[i];
  }
  return 0;
}

export function gridTotal(g: Grid): number {
  return g.rows * g.cols;
}
