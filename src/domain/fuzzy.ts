// Search that forgives typos: "rooot" finds Root, "carcasone" finds Carcassonne,
// "catan" finds "Los Colonos de Catán". Exact matches always come before close ones.

/** Lowercase, without accents, with anything that isn't a letter or digit as a single space. */
export const plain = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim();

/** Typos forgiven in a text this long: none in very short ones, where almost anything would match. */
export const typosAllowed = (length: number): number => (length < 4 ? 0 : length < 7 ? 1 : length < 10 ? 2 : 3);

/**
 * Fewest edits (change, add or drop a letter, or swap two neighbours) that turn `text`
 * into the beginning of `name`, so a half-typed name with a typo still counts.
 */
export const prefixDistance = (text: string, name: string, max = text.length): number =>
  // Only the first letters of the name can take part.
  Math.min(...lastRow(text, name.slice(0, text.length + max)));

/** Fewest edits that turn `text` into the whole of `name`. */
export const distance = (text: string, name: string): number => lastRow(text, name)[name.length];

/** Last row of the edit table between the two texts: entry j is the distance to name's first j letters. */
function lastRow(text: string, target: string): number[] {
  let before: number[] = [];
  let previous = Array.from({ length: target.length + 1 }, (_, j) => j);
  for (let i = 1; i <= text.length; i++) {
    const row = [i];
    for (let j = 1; j <= target.length; j++) {
      const change = text[i - 1] === target[j - 1] ? 0 : 1;
      let best = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + change);
      if (i > 1 && j > 1 && text[i - 1] === target[j - 2] && text[i - 2] === target[j - 1]) best = Math.min(best, before[j - 2] + 1);
      row[j] = best;
    }
    before = previous;
    previous = row;
  }
  return previous;
}

/**
 * How well a name answers a search, lower is better: 0 starts with it, 1 a word starts with it,
 * 2 contains it, 3 or more is close with that many typos minus 3. Undefined: not close.
 */
export function matcher(text: string): (name: string | undefined) => number | undefined {
  const wanted = plain(text);
  const max = typosAllowed(wanted.length);
  return name => {
    const key = plain(name ?? '');
    if (!wanted || !key) return undefined;
    if (key.startsWith(wanted)) return 0;
    if (key.includes(' ' + wanted)) return 1;
    if (key.includes(wanted)) return 2;
    if (!max) return undefined;
    // Typed from the start of the name or of any word in it.
    let best = Infinity;
    for (let i = 0; i < key.length && best > 0; i++) {
      if (i === 0 || key[i - 1] === ' ') best = Math.min(best, prefixDistance(wanted, key.slice(i), max));
    }
    return best <= max ? 3 + best : undefined;
  };
}

/** The items whose names answer the search, best first; equally good ones keep their order. */
export function fuzzySearch<T>(items: T[], text: string, names: (item: T) => (string | undefined)[], limit = Infinity): T[] {
  if (plain(text).length < 3) return [];
  const score = matcher(text);
  const wanted = plain(text);
  const found: { item: T; score: number; whole: number; at: number }[] = [];
  items.forEach((item, at) => {
    let best: { score: number; whole: number } | undefined;
    for (const name of names(item)) {
      const s = score(name);
      if (s === undefined || (best && s > best.score)) continue;
      // Between two equally close names, the one nearest as a whole ("rooot": Root before Rooter).
      const whole = s >= 3 ? distance(wanted, plain(name ?? '')) : 0;
      if (!best || s < best.score || whole < best.whole) best = { score: s, whole };
    }
    if (best) found.push({ item, ...best, at });
  });
  return found.sort((a, b) => a.score - b.score || a.whole - b.whole || a.at - b.at).slice(0, limit).map(hit => hit.item);
}
