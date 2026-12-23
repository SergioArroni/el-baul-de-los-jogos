// What the app already knows about a game by its name, to fill the "Añadir juego" form:
// the data someone already typed for it (the group's games, friends' lists), whether it
// has a "cómo se juega" in the library, and its known expansions.
import type { GameDraft } from '../../catalog/bgg';
import { EXPANSIONS } from '../content/expansions';
import { findInLibrary, libraryKey } from '../content/library';
import { expansionNamed } from './expansions';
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

/** Known games whose name contains the text, one per game, the most complete first. */
export function searchKnown(games: Game[], text: string, limit = 5): Game[] {
  const wanted = libraryKey(text);
  if (wanted.length < 3) return [];
  const found: Game[] = [];
  for (const game of games) {
    const key = libraryKey(game.name);
    // Expansions are added inside their game, not as a game of their own.
    if (!key.includes(wanted) || !filled(game) || expansionNamed(game.name) || found.some(other => sameGame(other.name, game.name))) continue;
    found.push(filledIn(games, game.name) ?? game);
  }
  const starts = (game: Game) => (libraryKey(game.name).startsWith(wanted) ? 0 : 1);
  return found.sort((a, b) => starts(a) - starts(b)).slice(0, limit);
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
