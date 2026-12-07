import { describe, expect, it } from 'vitest';
import { applyEvent, emptyStats, formatDuration, type StatsEvent } from '../src/core/stats';

const completed = (over: Partial<Extract<StatsEvent, { type: 'completed' }>> = {}): StatsEvent => ({
  type: 'completed',
  levelId: 'facil',
  mode: 'full',
  totalPieces: 9,
  piecesToPlace: 9,
  timeMs: 120_000,
  hints: 1,
  playMs: 120_000,
  at: 1000,
  ...over,
});

function run(events: StatsEvent[]) {
  let s = emptyStats();
  let last;
  for (const e of events) {
    last = applyEvent(s, e);
    s = last.stats;
  }
  return { stats: s, last: last! };
}

describe('estadísticas de T-Reneitor', () => {
  it('puzzle de 9 piezas terminado en 2 minutos', () => {
    const evs: StatsEvent[] = [
      { type: 'started' },
      ...Array.from({ length: 9 }, () => ({ type: 'piecePlaced' }) as StatsEvent),
      completed(),
    ];
    const { stats } = run(evs);
    expect(stats.started).toBe(1);
    expect(stats.completed).toBe(1);
    expect(stats.piecesPlaced).toBe(9);
    expect(stats.totalPlayMs).toBe(120_000);
    expect(stats.bestTimes.facil).toBe(120_000);
  });

  it('faltan 3 de 16: solo suma 3 piezas colocadas', () => {
    const evs: StatsEvent[] = [
      { type: 'started' },
      ...Array.from({ length: 3 }, () => ({ type: 'piecePlaced' }) as StatsEvent),
      completed({ levelId: 'medio', mode: 'missing', totalPieces: 16, piecesToPlace: 3 }),
    ];
    const { stats } = run(evs);
    expect(stats.piecesPlaced).toBe(3);
    expect(stats.bestTimes.medio).toBeUndefined();
  });

  it('nuevo récord al mejorar el tiempo en el mismo nivel', () => {
    const { stats, last } = run([completed({ timeMs: 90_000 }), completed({ timeMs: 70_000 })]);
    expect(last.newRecord).toBe(true);
    expect(stats.bestTimes.facil).toBe(70_000);
    const slower = applyEvent(stats, completed({ timeMs: 80_000 }));
    expect(slower.newRecord).toBe(false);
    expect(slower.stats.bestTimes.facil).toBe(70_000);
  });

  it('el primer puzzle no es "récord" pero sí da la medalla', () => {
    const { last } = run([{ type: 'started' }, completed()]);
    expect(last.newRecord).toBe(false);
    expect(last.newMedals.map((m) => m.id)).toContain('primer-puzzle');
    expect(last.stats.medals['primer-puzzle']).toBe(1000);
  });

  it('las medallas no se repiten', () => {
    const { last } = run([completed(), completed()]);
    expect(last.newMedals.map((m) => m.id)).not.toContain('primer-puzzle');
  });

  it('medalla sin pistas y nivel difícil', () => {
    const { last } = run([completed({ levelId: 'dificil', totalPieces: 25, piecesToPlace: 25, hints: 0 })]);
    const ids = last.newMedals.map((m) => m.id);
    expect(ids).toContain('sin-pistas');
    expect(ids).toContain('nivel-dificil');
  });

  it('abandonar cuenta como empezado pero no terminado', () => {
    const { stats } = run([{ type: 'started' }, { type: 'abandoned', playMs: 5000 }]);
    expect(stats.started).toBe(1);
    expect(stats.completed).toBe(0);
    expect(stats.abandoned).toBe(1);
    expect(stats.totalPlayMs).toBe(5000);
  });

  it('pistas usadas', () => {
    expect(run([{ type: 'hint' }, { type: 'hint' }]).stats.hintsUsed).toBe(2);
  });

  it('formato de duración', () => {
    expect(formatDuration(120_000)).toBe('2:00');
    expect(formatDuration(65_400)).toBe('1:05');
    expect(formatDuration(3_900_000)).toBe('1 h 5 min');
  });
});
