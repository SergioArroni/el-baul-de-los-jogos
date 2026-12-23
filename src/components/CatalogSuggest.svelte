<script lang="ts">
  import { catalogDraft, searchCatalog, type CatalogHit, type GameDraft } from '../data/catalog';
  import { ownDraft, searchOwnCatalog, type OwnGame } from '../domain/own-catalog';
  import { nameKey } from '../domain/text';
  import { app } from '../stores/app.svelte';

  /**
   * Suggestions under a name field; picking one fills the form. They come from our own
   * catalog (about 1,000 well-known games, in the app itself) and, with an account and a
   * BGG token on the server, from BoardGameGeek too.
   */
  let { query, onpick }: { query: string; onpick: (draft: GameDraft) => void } = $props();

  type Hit = CatalogHit & { own?: OwnGame };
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
      const ours: Hit[] = searchOwnCatalog(mine, text).map((game, i) => ({ bggId: game.b ?? -1 - i, name: game.n, year: game.y ?? null, own: game }))
        .filter((hit, i, all) => all.findIndex(other => other.bggId === hit.bggId) === i);
      // BGG lists editions apart: one we already show, by id or by name, isn't repeated.
      hits = [...ours, ...bgg.filter(hit => !ours.some(o => o.bggId === hit.bggId || nameKey(o.name) === nameKey(hit.name)))].slice(0, 10);
    }, 300);
    return () => clearTimeout(timer);
  });

  async function pick(hit: Hit) {
    status = 'Rellenando la ficha…';
    // BoardGameGeek knows more (styles, weight); our own data is the fallback.
    const full = app.user && hit.bggId > 0 ? await catalogDraft(hit.bggId) : null;
    // Picked by its name in our catalog (often the Spanish one): keep that name, take the rest from BGG.
    const draft = full && hit.own ? { ...full, name: hit.own.n } : full ?? (hit.own ? ownDraft(hit.own) : null);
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
        <li><button type="button" role="option" aria-selected="false" onclick={() => pick(hit)}>{hit.name}{#if hit.year}<span>{hit.year}</span>{/if}</button></li>
      {/each}
    </ul>
    {#if hits.some(hit => !hit.own)}
      <a class="bgg-credit" href="https://boardgamegeek.com" target="_blank" rel="noopener noreferrer">Datos de BoardGameGeek · Powered by BGG</a>
    {:else}
      <a class="bgg-credit" href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Datos abiertos de Wikidata</a>
    {/if}
  </div>
{/if}
{#if status}<small class="catalog-status" role="status">{status}</small>{/if}
