import { byName } from './catalog';
import { nameKey } from './text';
import type { Game, Shelf, ShelfKind } from './types';

/** A shelf or chest with what is on it; `loose` holds the games not placed anywhere yet. */
export interface BaulContainer {
  key: string;
  name: string;
  kind: ShelfKind | 'loose';
  games: Game[];
}

/** The shelves and chests in use, by name. A shelf exists while some game is on it. */
export function shelvesOf(games: Game[]): Shelf[] {
  const found = new Map<string, Shelf>();
  for (const game of games) {
    if (game.shelf?.name.trim() && !found.has(nameKey(game.shelf.name))) found.set(nameKey(game.shelf.name), { name: game.shelf.name, kind: game.shelf.kind });
  }
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** In the order they were put on the shelf; the ones never moved go after, by name. */
function byPlace(a: Game, b: Game): number {
  const pa = a.shelf?.pos ?? Infinity;
  const pb = b.shelf?.pos ?? Infinity;
  return pa === pb ? byName(a, b) : pa - pb;
}

/** Games lying flat, in piles of at most `height` from the bottom up. */
export function stacksOf(games: Game[], height = 5): Game[][] {
  const lying = games.filter(game => game.shelf?.lying);
  return Array.from({ length: Math.ceil(lying.length / height) }, (_, i) => lying.slice(i * height, (i + 1) * height));
}

/**
 * Moves a game into a container, before another game (or at the end), and numbers the row
 * again. Returns only the games that changed. Into "Sin colocar" it just leaves its shelf.
 */
export function moveInBaul(games: Game[], id: string, target: BaulContainer, beforeId: string | null): Game[] {
  const moving = games.find(game => game.id === id);
  if (!moving) return [];
  if (target.kind === 'loose') {
    if (!moving.shelf) return [];
    const { shelf: _gone, ...rest } = moving;
    return [rest];
  }
  const row = target.games.filter(game => game.id !== id);
  const at = beforeId ? row.findIndex(game => game.id === beforeId) : -1;
  row.splice(at < 0 ? row.length : at, 0, moving);
  return row.flatMap((game, pos) => {
    const lying = game.shelf?.lying;
    const shelf = { name: target.name, kind: target.kind as ShelfKind, pos, ...(lying ? { lying } : {}) };
    const same = game.shelf && nameKey(game.shelf.name) === nameKey(shelf.name) && game.shelf.kind === shelf.kind && game.shelf.pos === pos;
    return same ? [] : [{ ...game, shelf }];
  });
}

/** Games grouped by where they are kept: each shelf and chest by name, then the ones not placed. */
export function arrangeBaul(games: Game[]): BaulContainer[] {
  const containers: BaulContainer[] = shelvesOf(games).map(shelf => ({
    key: 's:' + nameKey(shelf.name), name: shelf.name, kind: shelf.kind === 'chest' ? 'chest' : 'shelf',
    games: games.filter(game => game.shelf && nameKey(game.shelf.name) === nameKey(shelf.name)).sort(byPlace),
  }));
  const loose = games.filter(game => !game.shelf?.name.trim()).sort(byName);
  if (loose.length) containers.push({ key: 'loose', name: containers.length ? 'Sin colocar' : 'Tus juegos', kind: 'loose', games: loose });
  return containers;
}
