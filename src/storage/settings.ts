import { getDB, type Settings } from './db';

const KEY = 'main';

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  guideDefault: true,
  lastLevel: 'facil',
  lastMode: 'full',
  lastMissing: 2,
  lastCustom: 12,
};

export async function loadSettings(): Promise<Settings> {
  const db = await getDB();
  return { ...DEFAULT_SETTINGS, ...((await db.get('settings', KEY)) ?? {}) };
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const db = await getDB();
  const next = { ...(await loadSettings()), ...patch };
  await db.put('settings', next, KEY);
  return next;
}
