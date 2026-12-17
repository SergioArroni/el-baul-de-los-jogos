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
    if (game.shelf?.name.trim() && !found.has(nameKey(game.shelf.name))) found.set(nameKey(game.shelf.name), game.shelf);
  }
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** Games grouped by where they are kept: each shelf and chest by name, then the ones not placed. */
export function arrangeBaul(games: Game[]): BaulContainer[] {
  const containers: BaulContainer[] = shelvesOf(games).map(shelf => ({
    key: 's:' + nameKey(shelf.name), name: shelf.name, kind: shelf.kind === 'chest' ? 'chest' : 'shelf',
    games: games.filter(game => game.shelf && nameKey(game.shelf.name) === nameKey(shelf.name)).sort(byName),
  }));
  const loose = games.filter(game => !game.shelf?.name.trim()).sort(byName);
  if (loose.length) containers.push({ key: 'loose', name: containers.length ? 'Sin colocar' : 'Tus juegos', kind: 'loose', games: loose });
  return containers;
}
