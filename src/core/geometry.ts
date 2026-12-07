import type { Area } from './puzzle';
import { TAB_EXTENT } from './shapes';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BoardLayout {
  /** Zona del tablero (incluye margen alrededor del puzzle). */
  boardRegion: Rect;
  /** Rectángulo exacto del puzzle montado. */
  board: Rect;
  trayRegion: Rect;
  pieceW: number;
  pieceH: number;
  /** Margen alrededor de la celda para las pestañas. */
  pad: number;
  /** Escala con la que se muestran las piezas en la bandeja. */
  trayScale: number;
  portrait: boolean;
}

export function computeLayout(
  viewW: number,
  viewH: number,
  aspect: number,
  rows: number,
  cols: number,
  trayCount: number,
): BoardLayout {
  const portrait = viewH >= viewW;
  const split = 0.62;
  const margin = 12;
  // La zona del tablero ocupa como mucho el 62 %, pero no más de lo que necesita el puzzle:
  // el espacio sobrante pasa a la bandeja de piezas.
  const boardRegion: Rect = portrait
    ? { x: 0, y: 0, w: viewW, h: Math.min(viewH * split, (viewW - margin * 2) / aspect + margin * 4) }
    : { x: 0, y: 0, w: Math.min(viewW * split, (viewH - margin * 2) * aspect + margin * 4), h: viewH };
  const trayRegion: Rect = portrait
    ? { x: 0, y: boardRegion.h, w: viewW, h: viewH - boardRegion.h }
    : { x: boardRegion.w, y: 0, w: viewW - boardRegion.w, h: viewH };

  // El puzzle cabe en su zona dejando sitio para las pestañas de los bordes.
  const availW = boardRegion.w - margin * 2;
  const availH = boardRegion.h - margin * 2;
  let bw = availW;
  let bh = bw / aspect;
  if (bh > availH) {
    bh = availH;
    bw = bh * aspect;
  }
  const board: Rect = {
    x: boardRegion.x + (boardRegion.w - bw) / 2,
    y: boardRegion.y + (boardRegion.h - bh) / 2,
    w: bw,
    h: bh,
  };
  const pieceW = bw / cols;
  const pieceH = bh / rows;
  const pad = Math.ceil(Math.min(pieceW, pieceH) * TAB_EXTENT) + 2;
  return {
    boardRegion,
    board,
    trayRegion,
    pieceW,
    pieceH,
    pad,
    trayScale: computeTrayScale(trayRegion, pieceW + pad * 2, pieceH + pad * 2, trayCount),
    portrait,
  };
}

/** Escala para que `count` piezas quepan en la bandeja en una cuadrícula (con algo de solape permitido). */
export function computeTrayScale(tray: Rect, boxW: number, boxH: number, count: number): number {
  if (count <= 0) return 1;
  let best = 0;
  for (let k = 1; k <= count; k++) {
    const rowsT = Math.ceil(count / k);
    const s = Math.min(tray.w / k / boxW, tray.h / rowsT / boxH);
    if (s > best) best = s;
  }
  return Math.min(1, best * 1.15);
}

/** Centros de las casillas de la bandeja para `count` piezas (en orden), dentro del rectángulo. */
export function traySlots(tray: Rect, boxW: number, boxH: number, count: number): { x: number; y: number }[] {
  if (count <= 0) return [];
  let bestK = 1;
  let best = 0;
  for (let k = 1; k <= count; k++) {
    const rowsT = Math.ceil(count / k);
    const s = Math.min(tray.w / k / boxW, tray.h / rowsT / boxH);
    if (s > best) {
      best = s;
      bestK = k;
    }
  }
  const rowsT = Math.ceil(count / bestK);
  const cw = tray.w / bestK;
  const ch = tray.h / rowsT;
  return Array.from({ length: count }, (_, i) => ({
    x: tray.x + cw * ((i % bestK) + 0.5),
    y: tray.y + ch * (Math.floor(i / bestK) + 0.5),
  }));
}

export function regionOf(layout: BoardLayout, area: Area): Rect {
  return area === 'board' ? layout.boardRegion : layout.trayRegion;
}

export function contains(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** Centro correcto de una pieza en el tablero. */
export function targetCenter(layout: BoardLayout, row: number, col: number): { x: number; y: number } {
  return {
    x: layout.board.x + (col + 0.5) * layout.pieceW,
    y: layout.board.y + (row + 0.5) * layout.pieceH,
  };
}

/** Umbral de encaje: fracción del lado menor de la pieza. */
export const SNAP_FRACTION = 0.35;

export function shouldSnap(
  cx: number,
  cy: number,
  target: { x: number; y: number },
  pieceW: number,
  pieceH: number,
): boolean {
  return Math.hypot(cx - target.x, cy - target.y) < SNAP_FRACTION * Math.min(pieceW, pieceH);
}

export interface HitItem {
  id: number;
  /** Rectángulo mostrado de la pieza incluyendo pestañas. */
  rect: Rect;
}

/**
 * Devuelve la pieza bajo el dedo. `items` va en orden de dibujo (la última encima), así que se recorre al revés.
 * El área táctil se amplía con `slop` píxeles alrededor para dedos pequeños.
 */
export function hitTest(items: readonly HitItem[], x: number, y: number, slop = 8): number | null {
  for (let i = items.length - 1; i >= 0; i--) {
    const r = items[i].rect;
    if (x >= r.x - slop && x <= r.x + r.w + slop && y >= r.y - slop && y <= r.y + r.h + slop)
      return items[i].id;
  }
  return null;
}

export function clampToRect(r: Rect, x: number, y: number): { x: number; y: number } {
  return { x: Math.min(r.x + r.w, Math.max(r.x, x)), y: Math.min(r.y + r.h, Math.max(r.y, y)) };
}
