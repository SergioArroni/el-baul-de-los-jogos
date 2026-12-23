import { nameKey } from './text';
import type { Game, Place } from './types';

/** The list of a friend who shares with you: you added each other and neither hides the collection. */
export interface FriendList {
  userId: string;
  /** The name you gave that friend. */
  name: string;
  games: Game[];
}

/** How a friend's list shows up among the places: "Ludoteca de Enzo", like each one's own place. */
export const houseOf = (name: string): string => 'Ludoteca de ' + name;

/**
 * Your games plus the ones in your friends' lists, to choose what to play together.
 * A game you both have is yours, also available at their house; a game only they have
 * comes marked with its owner (it can be read, not edited) and a prefixed id, because
 * two accounts can hold the same id.
 */
export function poolGames(own: Game[], lists: FriendList[]): Game[] {
  const pool = own.map(game => ({ ...game, locations: [...game.locations] }));
  const byName = new Map(pool.map(game => [nameKey(game.name), game]));
  for (const list of lists) {
    const house = houseOf(list.name);
    for (const theirs of list.games) {
      const key = nameKey(theirs.name);
      const known = byName.get(key);
      if (known) {
        if (!known.locations.includes(house)) known.locations.push(house);
        continue;
      }
      const game: Game = { ...theirs, id: list.userId + ':' + theirs.id, locations: [house], _ownerId: list.userId };
      pool.push(game);
      byName.set(key, game);
    }
  }
  return pool;
}

export interface KeptCollection {
  games: Game[];
  places: Place[];
  /** Games that were only in the places left out. */
  removed: Game[];
}

/**
 * Keeps only the places that are yours: the games that were only somewhere else leave the
 * list, and the rest forget the other places. Games with no place at all stay.
 */
export function keepPlaces(games: Game[], places: Place[], keepIds: string[]): KeptCollection {
  const kept = places.filter(place => keepIds.includes(place.id));
  const names = new Set(kept.map(place => place.name));
  const stays = (game: Game) => !game.locations.length || game.locations.some(name => names.has(name));
  return {
    places: kept,
    games: games.filter(stays).map(game => ({ ...game, locations: game.locations.filter(name => names.has(name)) })),
    removed: games.filter(game => !stays(game)),
  };
}
