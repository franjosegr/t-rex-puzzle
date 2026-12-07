import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Stats } from '../core/stats';
import type { GameMode, PuzzleState } from '../core/puzzle';

export interface StoredImage {
  id: string;
  createdAt: number;
  blob: Blob;
  thumb: Blob;
  width: number;
  height: number;
}

export interface HistoryEntry {
  id: string;
  at: number;
  imageId: string;
  levelId: string;
  mode: GameMode;
  totalPieces: number;
  piecesToPlace: number;
  timeMs: number;
  hints: number;
}

export interface Settings {
  sound: boolean;
  guideDefault: boolean;
  lastLevel: string;
  lastMode: GameMode;
  lastMissing: number;
  lastCustom: number;
}

export interface SavedSession {
  puzzle: PuzzleState;
  elapsedMs: number;
  hints: number;
  guide: boolean;
  savedAt: number;
}

interface TRexDB extends DBSchema {
  images: { key: string; value: StoredImage; indexes: { byDate: number } };
  history: { key: string; value: HistoryEntry; indexes: { byDate: number } };
  stats: { key: string; value: Stats };
  session: { key: string; value: SavedSession };
  settings: { key: string; value: Settings };
}

export const DB_NAME = 't-rex-puzzle';
export const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<TRexDB>> | null = null;

/**
 * Abre la base de datos. Las migraciones van por versión: cada bloque `if (oldVersion < N)` añade lo nuevo
 * sin tocar los datos existentes, para que actualizar la app no borre estadísticas ni imágenes.
 */
export function getDB(): Promise<IDBPDatabase<TRexDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TRexDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('images', { keyPath: 'id' }).createIndex('byDate', 'createdAt');
          db.createObjectStore('history', { keyPath: 'id' }).createIndex('byDate', 'at');
          db.createObjectStore('stats');
          db.createObjectStore('session');
          db.createObjectStore('settings');
        }
      },
    });
  }
  return dbPromise;
}

/** Solo para tests: cierra y olvida la conexión. */
export async function resetDBConnection(): Promise<void> {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}

/** Pide al navegador que no borre los datos de la app por falta de espacio o inactividad. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // Sin soporte: no pasa nada.
  }
  return false;
}
