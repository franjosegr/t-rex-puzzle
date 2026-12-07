export type LevelId = 'muy-facil' | 'facil' | 'medio' | 'dificil' | 'experto';

export interface Level {
  id: LevelId;
  name: string;
  pieces: number;
  icon: string;
}

export const LEVELS: readonly Level[] = [
  { id: 'muy-facil', name: 'Muy fácil', pieces: 4, icon: '🥚' },
  { id: 'facil', name: 'Fácil', pieces: 9, icon: '🦕' },
  { id: 'medio', name: 'Medio', pieces: 16, icon: '🦖' },
  { id: 'dificil', name: 'Difícil', pieces: 25, icon: '🌋' },
  { id: 'experto', name: 'Experto', pieces: 36, icon: '👑' },
];

export const CUSTOM_MIN = 2;
export const CUSTOM_MAX = 100;

export function getLevel(id: string): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function clampCustomPieces(n: number): number {
  if (!Number.isFinite(n)) return CUSTOM_MIN;
  return Math.min(CUSTOM_MAX, Math.max(CUSTOM_MIN, Math.round(n)));
}
