import type { GameDraft } from '../../catalog/bgg';
import { libraryKey } from '../content/library';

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

/** Games whose name or alias contains the text; names that start with it come first. */
export function searchOwnCatalog(games: OwnGame[], text: string, limit = 8): OwnGame[] {
  const wanted = libraryKey(text);
  if (wanted.length < 3) return [];
  const starts: OwnGame[] = [];
  const contains: OwnGame[] = [];
  for (const game of games) {
    const names = [libraryKey(game.n), libraryKey(game.a ?? '')];
    if (names.some(name => name.startsWith(wanted))) starts.push(game);
    else if (names.some(name => name.includes(wanted))) contains.push(game);
  }
  return [...starts, ...contains].slice(0, limit);
}

/** What the form can be filled with. Styles and weight aren't in the open data. */
export const ownDraft = (game: OwnGame): GameDraft =>
  ({ bggId: game.b ?? 0, name: game.n, players: game.p ?? '', duration: game.m ?? null, weight: null, types: [] });
