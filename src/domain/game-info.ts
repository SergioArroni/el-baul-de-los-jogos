// What the app already knows about a game by its name, to fill the "Añadir juego" form:
// the data someone already typed for it (the group's games, friends' lists), whether it
// has a "cómo se juega" in the library, and its known expansions.
import type { GameDraft } from '../../catalog/bgg';
import { EXPANSIONS } from '../content/expansions';
import { findInLibrary, libraryKey } from '../content/library';
import { expansionNamed } from './expansions';
import { fuzzySearch } from './fuzzy';
import type { Game } from './types';

/** Same game: same name once accents and notes are ignored, or the same library entry. */
export function sameGame(a: string, b: string): boolean {
  if (libraryKey(a) === libraryKey(b)) return true;
  const slug = findInLibrary(a)?.slug;
  return !!slug && slug === findInLibrary(b)?.slug;
}

export const hasRules = (name: string): boolean => !!findInLibrary(name)?.rules;

/** The expansions the library knows for this game, by the name shown. */
export function knownExpansions(name: string): string[] {
  const slug = findInLibrary(name)?.slug;
  return slug ? EXPANSIONS.filter(entry => entry.base === slug).map(entry => entry.names[0]) : [];
}

/** How much of the sheet a game has filled in. */
const filled = (game: Game) => [game.players, game.duration, game.weight, game.types.length].filter(Boolean).length;

/** Among games someone already filled in, the most complete one with this name. */
export function filledIn(games: Game[], name: string): Game | undefined {
  return games.filter(game => sameGame(game.name, name) && filled(game)).sort((a, b) => filled(b) - filled(a))[0];
}

/** Known games whose name answers the text (typos forgiven), one per game, the most complete of each. */
export function searchKnown(games: Game[], text: string, limit = 5): Game[] {
  const found: Game[] = [];
  // Expansions are added inside their game, not as a game of their own.
  const candidates = games.filter(game => filled(game) && !expansionNamed(game.name));
  for (const game of fuzzySearch(candidates, text, game => [game.name])) {
    if (found.length >= limit) break;
    if (!found.some(other => sameGame(other.name, game.name))) found.push(filledIn(games, game.name) ?? game);
  }
  return found;
}

/** Fills what the draft lacks with what someone already typed for the same game. */
export function completeDraft(draft: GameDraft, known?: Game): GameDraft {
  if (!known) return draft;
  return {
    ...draft,
    players: draft.players || known.players,
    duration: draft.duration ?? known.duration,
    weight: draft.weight ?? known.weight,
    types: draft.types.length ? draft.types : [...known.types],
  };
}

export const knownDraft = (game: Game): GameDraft =>
  ({ bggId: game.bggId ?? 0, name: game.name, players: game.players, duration: game.duration, weight: game.weight, types: [...game.types] });
