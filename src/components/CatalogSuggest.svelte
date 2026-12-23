<script lang="ts">
  import { catalogDraft, searchCatalog, type CatalogHit, type GameDraft } from '../data/catalog';
  import { completeDraft, filledIn, hasRules, knownDraft, knownExpansions, sameGame, searchKnown } from '../domain/game-info';
  import { matcher } from '../domain/fuzzy';
  import { ownDraft, searchOwnCatalog, type OwnGame } from '../domain/own-catalog';
  import { seedGames } from '../domain/seed';
  import { nameKey } from '../domain/text';
  import type { Game } from '../domain/types';
  import { app } from '../stores/app.svelte';

  /**
   * Suggestions under a name field; picking one fills the form. They come from what the app
   * already knows (the group's games and friends' lists, typed by people), our own catalog
   * (about 1,000 well-known games) and, with an account and a BGG token on the server,
   * BoardGameGeek. Each one says whether it has a "cómo se juega" and known expansions.
   */
  let { query, onpick }: { query: string; onpick: (draft: GameDraft) => void } = $props();

  type Hit = CatalogHit & { own?: OwnGame; known?: Game };
  const SEED = seedGames();
  const knownGames = $derived([...app.friendLists.flatMap(list => list.games), ...SEED]);
  let hits = $state<Hit[]>([]);
  let status = $state('');
  let picked = '';
  let timer: ReturnType<typeof setTimeout> | undefined;

  // Loaded the first time someone types a name, so it doesn't weigh on opening the app.
  let own: Promise<OwnGame[]> | undefined;
  const ownCatalog = () => (own ??= import('../content/catalog.json').then(file => file.default as OwnGame[]).catch(() => []));

  $effect(() => {
    const text = query.trim();
    clearTimeout(timer);
    if (text.length < 3 || text === picked) return void (hits = []);
    timer = setTimeout(async () => {
      const [mine, bgg] = await Promise.all([ownCatalog(), app.user ? searchCatalog(text) : []]);
      if (text !== query.trim()) return;
      // Two entries can share a BGG id (editions): the first one stands for both.
      const known = knownGames;
      const ours: Hit[] = searchOwnCatalog(mine, text)
        .map((game, i) => ({ bggId: game.b ?? -1 - i, name: game.n, year: game.y ?? null, own: game, known: filledIn(known, game.n) ?? filledIn(known, game.a ?? '') }))
        .filter((hit, i, all) => all.findIndex(other => other.bggId === hit.bggId) === i);
      // Games people typed that the catalog doesn't have (or has by another name).
      const typed: Hit[] = searchKnown(known, text)
        .filter(game => !ours.some(hit => sameGame(hit.name, game.name) || (hit.own?.a && sameGame(hit.own.a, game.name))))
        .map((game, i) => ({ bggId: game.bggId ?? -1000 - i, name: game.name, year: null, known: game }));
      // Best match first, wherever it comes from: an exact name before one with a typo.
      const score = matcher(text);
      const rank = (hit: Hit) => Math.min(score(hit.name) ?? 9, score(hit.own?.a) ?? 9);
      const local = [...typed, ...ours].sort((a, b) => rank(a) - rank(b));
      // BGG lists editions apart: one we already show, by id or by name, isn't repeated.
      hits = [...local, ...bgg.filter(hit => !local.some(o => o.bggId === hit.bggId || nameKey(o.name) === nameKey(hit.name)))].slice(0, 10);
    }, 300);
    return () => clearTimeout(timer);
  });

  async function pick(hit: Hit) {
    status = 'Rellenando la ficha…';
    // BoardGameGeek knows more (styles, weight); our own data is the fallback.
    const full = app.user && hit.bggId > 0 ? await catalogDraft(hit.bggId) : null;
    // Picked by its name in our catalog (often the Spanish one): keep that name, take the rest from BGG.
    const base = full && (hit.own || hit.known) ? { ...full, name: hit.known?.name ?? hit.own!.n } : full ?? (hit.own ? ownDraft(hit.own) : hit.known ? knownDraft(hit.known) : null);
    // What people already typed for the game fills what the catalogs don't know (weight, styles…).
    const draft = base && completeDraft(base, hit.known ?? filledIn(knownGames, base.name));
    status = draft ? '' : 'No se pudo traer la ficha de ese juego. Rellénala a mano.';
    hits = [];
    if (draft) {
      picked = draft.name;
      onpick(draft);
    }
  }
</script>

{#if hits.length}
  <div class="catalog-suggest">
    <ul role="listbox" aria-label="Juegos del catálogo">
      {#each hits as hit (hit.bggId)}
        {@const extras = knownExpansions(hit.name).length}
        <li><button type="button" role="option" aria-selected="false" onclick={() => pick(hit)}>
          <strong>{hit.name}</strong>
          <span class="suggest-tags">
            {#if hasRules(hit.name)}<small class="suggest-tag">Cómo se juega</small>{/if}
            {#if extras}<small class="suggest-tag">{extras === 1 ? '1 expansión' : `${extras} expansiones`}</small>{/if}
            {#if hit.known}<small class="suggest-tag">Ficha completa</small>{/if}
            {#if hit.year}<span>{hit.year}</span>{/if}
          </span>
        </button></li>
      {/each}
    </ul>
    {#if hits.some(hit => !hit.own)}
      <a class="bgg-credit" href="https://boardgamegeek.com" target="_blank" rel="noopener noreferrer">Datos de BoardGameGeek · Powered by BGG</a>
    {:else if hits.some(hit => hit.own)}
      <a class="bgg-credit" href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Datos abiertos de Wikidata</a>
    {/if}
  </div>
{/if}
{#if status}<small class="catalog-status" role="status">{status}</small>{/if}
