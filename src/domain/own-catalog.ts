import type { GameDraft } from '../../catalog/bgg';
import { fuzzySearch } from './fuzzy';

/**
 * One game of our own catalog (src/content/catalog.json, built from Wikidata's open data).
 * Short keys keep the file small: name, alias (the English name when it differs), players,
 * minutes, year and BoardGameGeek id. What Wikidata doesn't know is simply missing.
 */
export interface OwnGame {
  n: string;
  a?: string;
  p?: string;
  m?: number;
  y?: number;
  b?: number;
}

/** Games whose name or alias answers the text, typos forgiven; names that start with it come first. */
export const searchOwnCatalog = (games: OwnGame[], text: string, limit = 8): OwnGame[] =>
  fuzzySearch(games, text, game => [game.n, game.a], limit);

/** What the form can be filled with. Styles and weight aren't in the open data. */
export const ownDraft = (game: OwnGame): GameDraft =>
  ({ bggId: game.b ?? 0, name: game.n, players: game.p ?? '', duration: game.m ?? null, weight: null, types: [] });
