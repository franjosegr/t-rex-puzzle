import { computeGrid, type Grid } from './grid';
import { createRng, shuffle } from './random';
import { generateEdges, type PieceEdges } from './shapes';

export type GameMode = 'full' | 'missing';

export interface PuzzleConfig {
  imageId: string;
  /** Proporción ancho/alto de la imagen. */
  aspect: number;
  /** Nivel predefinido o 'custom'. */
  levelId: string;
  requestedPieces: number;
  mode: GameMode;
  /** Piezas que faltan (solo en modo 'missing'). */
  missing: number;
}

export type Area = 'board' | 'tray';

export interface LoosePos {
  area: Area;
  /** Centro de la pieza normalizado (0..1) dentro de su zona; undefined = aún sin colocar en la bandeja. */
  u?: number;
  v?: number;
}

export interface PuzzleState {
  config: PuzzleConfig;
  seed: number;
  grid: Grid;
  placed: boolean[];
  /** Posición de cada pieza suelta, por índice de pieza. */
  loose: Record<number, LoosePos>;
  /** Orden de dibujo de las piezas sueltas (la última, encima). */
  order: number[];
  /** Cuántas piezas había que colocar al empezar. */
  toPlace: number;
}

export function defaultMissing(total: number): number {
  return clampMissing(Math.round(total / 4), total);
}

/** Piezas que faltan: entre 1 y total − 1. */
export function clampMissing(k: number, total: number): number {
  return Math.min(Math.max(1, Math.round(k)), Math.max(1, total - 1));
}

/** Elige al azar k índices distintos de 0..total-1. */
export function selectMissing(total: number, k: number, rng: () => number): number[] {
  const all = Array.from({ length: total }, (_, i) => i);
  return shuffle(all, rng)
    .slice(0, clampMissing(k, total))
    .sort((a, b) => a - b);
}

export function createPuzzle(config: PuzzleConfig, seed: number): PuzzleState {
  const grid = computeGrid(config.requestedPieces, config.aspect);
  const total = grid.rows * grid.cols;
  const rng = createRng(seed ^ 0x9e3779b9);
  let looseIds: number[];
  if (config.mode === 'missing') {
    looseIds = selectMissing(total, config.missing, rng);
  } else {
    looseIds = Array.from({ length: total }, (_, i) => i);
  }
  const placed = Array.from({ length: total }, () => true);
  const loose: Record<number, LoosePos> = {};
  for (const id of looseIds) {
    placed[id] = false;
    loose[id] = { area: 'tray' };
  }
  return { config, seed, grid, placed, loose, order: shuffle(looseIds, rng), toPlace: looseIds.length };
}

/** Bordes de las piezas: se regeneran desde la semilla (no hace falta guardarlos). */
export function puzzleEdges(state: Pick<PuzzleState, 'grid' | 'seed'>): PieceEdges[] {
  return generateEdges(state.grid.rows, state.grid.cols, createRng(state.seed));
}

export function placedCount(state: PuzzleState): number {
  return state.toPlace - Object.keys(state.loose).length;
}

export function isComplete(state: PuzzleState): boolean {
  return state.placed.every(Boolean);
}

/** Marca una pieza como colocada (inmutable). */
export function placePiece(state: PuzzleState, id: number): PuzzleState {
  if (state.placed[id]) return state;
  const placed = state.placed.slice();
  placed[id] = true;
  const loose = { ...state.loose };
  delete loose[id];
  return { ...state, placed, loose, order: state.order.filter((x) => x !== id) };
}
