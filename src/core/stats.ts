import { LEVELS } from './levels';
import type { GameMode } from './puzzle';

export const PLAYER_NAME = 'T-Reneitor';

export interface Stats {
  version: 1;
  started: number;
  completed: number;
  abandoned: number;
  piecesPlaced: number;
  hintsUsed: number;
  totalPlayMs: number;
  /** Mejor tiempo (ms) por nivel predefinido, solo en modo "Puzzle completo". */
  bestTimes: Partial<Record<string, number>>;
  /** Medallas conseguidas, con la fecha (ms). */
  medals: Record<string, number>;
  /** Niveles terminados al menos una vez en modo completo. */
  levelsCompleted: string[];
}

export interface CompletedGame {
  levelId: string;
  mode: GameMode;
  totalPieces: number;
  /** Piezas que había que colocar. */
  piecesToPlace: number;
  timeMs: number;
  hints: number;
}

export type StatsEvent =
  | { type: 'started' }
  | { type: 'piecePlaced' }
  | { type: 'hint' }
  | { type: 'abandoned'; playMs: number }
  | ({ type: 'completed'; playMs: number; at: number } & CompletedGame);

export interface Medal {
  id: string;
  name: string;
  icon: string;
  description: string;
  earned: (s: Stats, last?: CompletedGame) => boolean;
}

export const MEDALS: readonly Medal[] = [
  {
    id: 'primer-puzzle',
    name: 'Primer puzzle',
    icon: '🥇',
    description: 'Termina tu primer puzzle',
    earned: (s) => s.completed >= 1,
  },
  {
    id: 'cinco-puzzles',
    name: '5 puzzles',
    icon: '🖐️',
    description: 'Termina 5 puzzles',
    earned: (s) => s.completed >= 5,
  },
  {
    id: 'diez-puzzles',
    name: '10 puzzles',
    icon: '🔟',
    description: 'Termina 10 puzzles',
    earned: (s) => s.completed >= 10,
  },
  {
    id: 'cincuenta-puzzles',
    name: '50 puzzles',
    icon: '🏆',
    description: 'Termina 50 puzzles',
    earned: (s) => s.completed >= 50,
  },
  {
    id: 'cien-piezas',
    name: '100 piezas',
    icon: '🧩',
    description: 'Coloca 100 piezas',
    earned: (s) => s.piecesPlaced >= 100,
  },
  {
    id: 'mil-piezas',
    name: '1000 piezas',
    icon: '💎',
    description: 'Coloca 1000 piezas',
    earned: (s) => s.piecesPlaced >= 1000,
  },
  {
    id: 'nivel-medio',
    name: 'Nivel medio',
    icon: '🦖',
    description: 'Termina un puzzle Medio completo',
    earned: (s) => s.levelsCompleted.includes('medio'),
  },
  {
    id: 'nivel-dificil',
    name: 'Nivel difícil',
    icon: '🌋',
    description: 'Termina un puzzle Difícil completo',
    earned: (s) => s.levelsCompleted.includes('dificil'),
  },
  {
    id: 'nivel-experto',
    name: 'Experta',
    icon: '👑',
    description: 'Termina un puzzle Experto completo',
    earned: (s) => s.levelsCompleted.includes('experto'),
  },
  {
    id: 'sin-pistas',
    name: 'Sin pistas',
    icon: '🦉',
    description: 'Termina un puzzle de 9 piezas o más sin pistas',
    earned: (_s, last) => !!last && last.hints === 0 && last.piecesToPlace >= 9,
  },
  {
    id: 'rapida',
    name: 'Rapidísima',
    icon: '⚡',
    description: 'Termina un puzzle Fácil completo en menos de 1 minuto',
    earned: (_s, last) => !!last && last.mode === 'full' && last.levelId === 'facil' && last.timeMs < 60_000,
  },
];

export function emptyStats(): Stats {
  return {
    version: 1,
    started: 0,
    completed: 0,
    abandoned: 0,
    piecesPlaced: 0,
    hintsUsed: 0,
    totalPlayMs: 0,
    bestTimes: {},
    medals: {},
    levelsCompleted: [],
  };
}

export interface StatsResult {
  stats: Stats;
  newMedals: Medal[];
  newRecord: boolean;
}

function isPresetLevel(id: string): boolean {
  return LEVELS.some((l) => l.id === id);
}

/** Aplica un evento a las estadísticas (función pura). */
export function applyEvent(prev: Stats, ev: StatsEvent): StatsResult {
  const s: Stats = {
    ...prev,
    bestTimes: { ...prev.bestTimes },
    medals: { ...prev.medals },
    levelsCompleted: [...prev.levelsCompleted],
  };
  let newRecord = false;
  let last: CompletedGame | undefined;
  let now = Date.now();
  switch (ev.type) {
    case 'started':
      s.started++;
      break;
    case 'piecePlaced':
      s.piecesPlaced++;
      break;
    case 'hint':
      s.hintsUsed++;
      break;
    case 'abandoned':
      s.abandoned++;
      s.totalPlayMs += Math.max(0, ev.playMs);
      break;
    case 'completed': {
      now = ev.at;
      s.completed++;
      s.totalPlayMs += Math.max(0, ev.playMs);
      last = ev;
      if (ev.mode === 'full' && isPresetLevel(ev.levelId)) {
        const prevBest = s.bestTimes[ev.levelId];
        if (prevBest !== undefined && ev.timeMs < prevBest) newRecord = true;
        if (prevBest === undefined || ev.timeMs < prevBest) s.bestTimes[ev.levelId] = ev.timeMs;
        if (!s.levelsCompleted.includes(ev.levelId)) s.levelsCompleted.push(ev.levelId);
      }
      break;
    }
  }
  const newMedals: Medal[] = [];
  for (const m of MEDALS) {
    if (!s.medals[m.id] && m.earned(s, last)) {
      s.medals[m.id] = now;
      newMedals.push(m);
    }
  }
  return { stats: s, newMedals, newRecord };
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  if (h > 0) return `${h} h ${m} min`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}
