// Photos of your own copies (front and back of the box), for "Mi baúl". They live in the
// private bucket of sql/game-photos.sql: Supabase only hands them to whoever can see the
// collection they belong to.
import type { Game, PhotoSide } from '../domain/types';
import { requireClient } from './client';

const BUCKET = 'game-photos';
/** Longest side, in pixels: enough to read a box on a phone, and around 100 KB. */
const SIZE = 1000;

/** Shrinks a camera picture before uploading it. Browsers that can't write WebP give PNG or JPEG. */
export async function toPhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, SIZE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No se pudo preparar la foto.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string, quality: number) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, quality));
  let blob = await encode('image/webp', 0.8);
  // Where WebP isn't supported the canvas answers with a PNG, far too big for a photo.
  if (!blob || blob.type !== 'image/webp') blob = await encode('image/jpeg', 0.78);
  if (!blob) throw new Error('No se pudo procesar la foto.');
  return blob;
}

/** Uploads one side and returns its path. Each upload gets a new name, so an old address never shows a new photo. */
export async function uploadPhoto(userId: string, gameId: string, side: PhotoSide, blob: Blob): Promise<string> {
  const type = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
  const path = `${userId}/${gameId.replace(/[^\w-]/g, '')}-${side}-${Date.now().toString(36)}.${type}`;
  const { error } = await requireClient().storage.from(BUCKET).upload(path, blob, { contentType: blob.type });
  if (error) throw error;
  return path;
}

export async function removePhotos(paths: string[]): Promise<void> {
  if (!paths.length) return;
  for (const path of paths) signed.delete(path);
  const { error } = await requireClient().storage.from(BUCKET).remove(paths);
  if (error) throw error;
}

export const photoPaths = (games: Pick<Game, 'photos'>[]): string[] =>
  games.flatMap(game => [game.photos?.front, game.photos?.back]).filter((path): path is string => !!path);

// Signed addresses last an hour; they are asked for again a few minutes before that.
const LIFE = 3600;
const signed = new Map<string, { url: string; until: number }>();

/** Addresses to show these photos. Paths the viewer may not see simply don't come back. */
export async function photoUrls(paths: string[]): Promise<Map<string, string>> {
  const now = Date.now();
  const stale = [...new Set(paths)].filter(path => (signed.get(path)?.until ?? 0) < now);
  if (stale.length) {
    const { data, error } = await requireClient().storage.from(BUCKET).createSignedUrls(stale, LIFE);
    if (error) throw error;
    for (const row of data) if (row.path && row.signedUrl) signed.set(row.path, { url: row.signedUrl, until: now + (LIFE - 300) * 1000 });
  }
  return new Map(paths.flatMap(path => (signed.has(path) ? [[path, signed.get(path)!.url] as const] : [])));
}
