import { getDB, type SavedSession } from './db';

const KEY = 'current';

export async function loadSession(): Promise<SavedSession | undefined> {
  return (await getDB()).get('session', KEY);
}

export async function saveSession(s: SavedSession): Promise<void> {
  await (await getDB()).put('session', s, KEY);
}

export async function clearSession(): Promise<void> {
  await (await getDB()).delete('session', KEY);
}
