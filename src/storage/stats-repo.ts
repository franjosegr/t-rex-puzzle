import { applyEvent, emptyStats, type Stats, type StatsEvent, type StatsResult } from '../core/stats';
import { getDB, type HistoryEntry } from './db';

const KEY = 'T-Reneitor';

export async function loadStats(): Promise<Stats> {
  const db = await getDB();
  return { ...emptyStats(), ...((await db.get('stats', KEY)) ?? {}) };
}

/** Aplica un evento y lo guarda. Si es una partida terminada, la añade al historial. */
export async function recordEvent(ev: StatsEvent, imageId?: string): Promise<StatsResult> {
  const db = await getDB();
  const tx = db.transaction(['stats', 'history'], 'readwrite');
  const prev = { ...emptyStats(), ...((await tx.objectStore('stats').get(KEY)) ?? {}) };
  const result = applyEvent(prev, ev);
  await tx.objectStore('stats').put(result.stats, KEY);
  if (ev.type === 'completed') {
    const entry: HistoryEntry = {
      id: `${ev.at}-${Math.random().toString(36).slice(2, 6)}`,
      at: ev.at,
      imageId: imageId ?? '',
      levelId: ev.levelId,
      mode: ev.mode,
      totalPieces: ev.totalPieces,
      piecesToPlace: ev.piecesToPlace,
      timeMs: ev.timeMs,
      hints: ev.hints,
    };
    await tx.objectStore('history').put(entry);
  }
  await tx.done;
  return result;
}

export async function recentHistory(limit = 10): Promise<HistoryEntry[]> {
  const db = await getDB();
  const out: HistoryEntry[] = [];
  let cursor = await db.transaction('history').store.index('byDate').openCursor(null, 'prev');
  while (cursor && out.length < limit) {
    out.push(cursor.value);
    cursor = await cursor.continue();
  }
  return out;
}

/** Borra estadísticas, historial, récords y medallas (no toca las imágenes). */
export async function resetStats(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['stats', 'history'], 'readwrite');
  await tx.objectStore('stats').clear();
  await tx.objectStore('history').clear();
  await tx.done;
}
