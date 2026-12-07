import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { DB_NAME, getDB, resetDBConnection } from '../src/storage/db';
import { deleteUserImage, getUserImage, listUserImages, saveUserImage } from '../src/storage/images';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../src/storage/settings';
import { loadStats, recentHistory, recordEvent, resetStats } from '../src/storage/stats-repo';
import { clearSession, loadSession, saveSession } from '../src/storage/session';
import { createPuzzle } from '../src/core/puzzle';

async function freshDB() {
  await resetDBConnection();
  await new Promise<void>((res) => {
    const r = indexedDB.deleteDatabase(DB_NAME);
    r.onsuccess = r.onerror = r.onblocked = () => res();
  });
}

const blob = () => new Blob(['x'], { type: 'image/jpeg' });

describe('almacenamiento local', () => {
  beforeEach(freshDB);

  it('crea todos los almacenes', async () => {
    const db = await getDB();
    expect([...db.objectStoreNames].sort()).toEqual(['history', 'images', 'session', 'settings', 'stats']);
  });

  it('los ajustes persisten tras reabrir la base', async () => {
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
    await saveSettings({ sound: false, lastLevel: 'medio' });
    await resetDBConnection();
    const s = await loadSettings();
    expect(s.sound).toBe(false);
    expect(s.lastLevel).toBe('medio');
    expect(s.guideDefault).toBe(DEFAULT_SETTINGS.guideDefault);
  });

  it('guarda, lista y borra imágenes propias', async () => {
    const a = await saveUserImage({ blob: blob(), thumb: blob(), width: 2048, height: 1536 });
    await new Promise((r) => setTimeout(r, 2));
    const b = await saveUserImage({ blob: blob(), thumb: blob(), width: 800, height: 600 });
    await resetDBConnection();
    const list = await listUserImages();
    expect(list.map((i) => i.id)).toEqual([b.id, a.id]);
    expect((await getUserImage(a.id))?.width).toBe(2048);
    await deleteUserImage(a.id);
    expect((await listUserImages()).map((i) => i.id)).toEqual([b.id]);
  });

  it('no permite borrar imágenes incluidas', async () => {
    await expect(deleteUserImage('b:trex')).rejects.toThrow();
  });

  it('las estadísticas y el historial persisten', async () => {
    await recordEvent({ type: 'started' });
    await recordEvent({ type: 'piecePlaced' });
    await recordEvent(
      {
        type: 'completed',
        levelId: 'muy-facil',
        mode: 'full',
        totalPieces: 4,
        piecesToPlace: 4,
        timeMs: 30_000,
        hints: 0,
        playMs: 30_000,
        at: 5,
      },
      'b:trex',
    );
    await resetDBConnection();
    const s = await loadStats();
    expect(s.completed).toBe(1);
    expect(s.piecesPlaced).toBe(1);
    const h = await recentHistory();
    expect(h).toHaveLength(1);
    expect(h[0].imageId).toBe('b:trex');
  });

  it('el historial reciente devuelve las 10 últimas partidas, más nueva primero', async () => {
    for (let i = 0; i < 12; i++) {
      await recordEvent(
        {
          type: 'completed',
          levelId: 'facil',
          mode: 'full',
          totalPieces: 9,
          piecesToPlace: 9,
          timeMs: 1000 + i,
          hints: 0,
          playMs: 1,
          at: i,
        },
        'b:trex',
      );
    }
    const h = await recentHistory();
    expect(h).toHaveLength(10);
    expect(h[0].at).toBe(11);
  });

  it('reiniciar estadísticas no borra las imágenes', async () => {
    await saveUserImage({ blob: blob(), thumb: blob(), width: 1, height: 1 });
    await recordEvent({ type: 'started' });
    await resetStats();
    expect((await loadStats()).started).toBe(0);
    expect(await recentHistory()).toHaveLength(0);
    expect(await listUserImages()).toHaveLength(1);
  });

  it('guarda y recupera la partida en curso', async () => {
    const puzzle = createPuzzle(
      { imageId: 'b:trex', aspect: 4 / 3, levelId: 'facil', requestedPieces: 9, mode: 'full', missing: 2 },
      7,
    );
    await saveSession({ puzzle, elapsedMs: 1234, hints: 1, guide: true, savedAt: 1 });
    await resetDBConnection();
    expect((await loadSession())?.puzzle).toEqual(puzzle);
    await clearSession();
    expect(await loadSession()).toBeUndefined();
  });
});
