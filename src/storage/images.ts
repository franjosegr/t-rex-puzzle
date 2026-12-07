import { getDB, type StoredImage } from './db';

export async function listUserImages(): Promise<StoredImage[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex('images', 'byDate');
  return all.reverse();
}

export async function getUserImage(id: string): Promise<StoredImage | undefined> {
  return (await getDB()).get('images', id);
}

export async function saveUserImage(img: Omit<StoredImage, 'id' | 'createdAt'>): Promise<StoredImage> {
  const stored: StoredImage = {
    ...img,
    id: `u:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    createdAt: Date.now(),
  };
  await (await getDB()).put('images', stored);
  return stored;
}

export async function deleteUserImage(id: string): Promise<void> {
  if (!id.startsWith('u:')) throw new Error('Las imágenes incluidas no se pueden borrar');
  await (await getDB()).delete('images', id);
}
