<script lang="ts">
  import { coverUrl, findInLibrary } from '../content/library';
  import { photoPaths, photoUrls, removePhotos, toPhoto, uploadPhoto } from '../data/photos';
  import { gameArt } from '../domain/art';
  import { arrangeBaul, shelvesOf } from '../domain/baul';
  import { nameKey } from '../domain/text';
  import type { Game, PhotoSide, ShelfKind } from '../domain/types';
  import { app } from '../stores/app.svelte';
  import Icon from './Icon.svelte';
  import Modal from './Modal.svelte';

  /** Someone's games arranged on their shelves and chests. Read-only for other people's. */
  let { games, readonly = false }: { games: Game[]; readonly?: boolean } = $props();

  const containers = $derived(arrangeBaul(games));
  const shelves = $derived(shelvesOf(games));

  // Addresses of the photos; they are signed by Supabase, so they have to be asked for.
  let urls = $state(new Map<string, string>());
  $effect(() => {
    const paths = photoPaths(games);
    if (!paths.length || !app.user) return;
    let current = true;
    photoUrls(paths).then(found => { if (current) urls = found; }).catch(error => console.warn('No se pudieron cargar las fotos:', error));
    return () => { current = false; };
  });
  const photo = (game: Game, side: PhotoSide) => urls.get(game.photos?.[side] ?? '');
  const drawn = (game: Game) => {
    const entry = findInLibrary(game.name);
    return entry ? coverUrl(entry) : undefined;
  };

  let openId = $state<string | null>(null);
  const open = $derived(games.find(game => game.id === openId) ?? null);
  let side = $state<PhotoSide>('front');
  let status = $state('');
  let busy = $state(false);
  let place = $state('');
  let fresh = $state({ name: '', kind: 'shelf' as ShelfKind });
  const NEW = '\u0000new';

  function show(game: Game) {
    openId = game.id;
    side = 'front';
    status = '';
    place = game.shelf ? nameKey(game.shelf.name) : '';
    fresh = { name: '', kind: 'shelf' };
  }

  /** Puts the game on the chosen shelf (or takes it off all of them). */
  function arrange() {
    if (!open || place === NEW) return;
    const shelf = shelves.find(option => nameKey(option.name) === place);
    const { shelf: _old, ...rest } = open;
    app.upsertGame(shelf ? { ...rest, shelf: { ...shelf } } : rest);
  }

  function create(event: SubmitEvent) {
    event.preventDefault();
    if (!open) return;
    const name = fresh.name.trim();
    if (!name) return void (status = 'Ponle un nombre.');
    // A name that already exists means that shelf, whatever kind was picked now.
    const shelf = shelves.find(option => nameKey(option.name) === nameKey(name)) ?? { name, kind: fresh.kind };
    app.upsertGame({ ...open, shelf: { ...shelf } });
    place = nameKey(shelf.name);
    status = '';
  }

  async function addPhoto(which: PhotoSide, input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || !open || !app.user || busy) return;
    const game = open;
    busy = true;
    status = 'Subiendo la foto…';
    try {
      const path = await uploadPhoto(app.user.id, game.id, which, await toPhoto(file));
      // The upload takes a moment: save onto the game as it is now, not as it was.
      const now = app.games.find(other => other.id === game.id);
      if (!now) return void (await removePhotos([path]).catch(error => console.warn(error)));
      const old = now.photos?.[which];
      app.upsertGame({ ...now, photos: { ...now.photos, [which]: path } });
      side = which;
      status = '';
      if (old) await removePhotos([old]).catch(error => console.warn(error));
    } catch (error) {
      status = 'No se pudo guardar la foto: ' + (error as Error).message;
    } finally {
      busy = false;
    }
  }

  async function dropPhoto(which: PhotoSide) {
    const path = open?.photos?.[which];
    if (!open || !path || busy) return;
    const { [which]: _gone, ...left } = open.photos ?? {};
    const { photos: _old, ...rest } = open;
    app.upsertGame(Object.keys(left).length ? { ...rest, photos: left } : rest);
    await removePhotos([path]).catch(error => console.warn(error));
  }

  const sides: [PhotoSide, string][] = [['front', 'Portada'], ['back', 'Reverso']];
</script>

{#each containers as container (container.key)}
  <section class="baul-container {container.kind}" aria-label={container.name}>
    <h3><Icon name={container.kind === 'chest' ? 'box' : 'layers'} /> {container.name} <span>{container.games.length}</span></h3>
    <div class="baul-row">
      {#each container.games as game (game.id)}
        {@const art = gameArt(game)}
        {@const picture = photo(game, 'front') ?? drawn(game)}
        <button type="button" class="baul-box" style:--c1={art.from} style:--c2={art.to} onclick={() => show(game)} aria-label="{game.name}{game.photos?.front ? ', con foto' : ''}">
          {#if picture}<img src={picture} alt="" loading="lazy" />{:else}<span class="baul-icon" aria-hidden="true"><Icon name={art.icon} size="1.6em" /></span>{/if}
          <span class="baul-name">{game.name}</span>
        </button>
      {/each}
    </div>
  </section>
{/each}

<Modal open={!!open} title={open?.name ?? ''} onclose={() => (openId = null)}>
  {#if open}
    {@const shown = photo(open, side)}
    <div class="baul-sides" role="group" aria-label="Lado de la caja">
      {#each sides as [which, label] (which)}
        <button type="button" class="type-chip" aria-pressed={side === which} onclick={() => (side = which)}>{label}</button>
      {/each}
    </div>
    <div class="baul-photo">
      {#if shown}
        <img src={shown} alt="{side === 'front' ? 'Portada' : 'Reverso'} de {open.name}" />
      {:else}
        <p class="details">{open.photos?.[side] ? 'Cargando la foto…' : `Sin foto ${side === 'front' ? 'de la portada' : 'del reverso'}.`}</p>
      {/if}
    </div>

    {#if !readonly}
      {#if app.user}
        <div class="baul-actions">
          <label class="btn secondary small">
            {open.photos?.[side] ? 'Cambiar la foto' : 'Hacer o elegir foto'}
            <input class="visually-hidden" type="file" accept="image/*" disabled={busy} onchange={event => addPhoto(side, event.currentTarget)} />
          </label>
          {#if open.photos?.[side]}<button type="button" class="btn ghost small" disabled={busy} onclick={() => dropPhoto(side)}>Quitar la foto</button>{/if}
        </div>
      {:else}
        <p class="details">Inicia sesión para guardar fotos de tus juegos.</p>
      {/if}

      <div class="field">
        <label for="baulPlace">¿Dónde lo guardas?</label>
        <select id="baulPlace" bind:value={place} onchange={arrange}>
          <option value="">Sin colocar</option>
          {#each shelves as shelf (nameKey(shelf.name))}<option value={nameKey(shelf.name)}>{shelf.kind === 'chest' ? 'Baúl' : 'Estantería'}: {shelf.name}</option>{/each}
          <option value={NEW}>＋ Nueva estantería o baúl…</option>
        </select>
      </div>
      {#if place === NEW}
        <form class="baul-new" onsubmit={create}>
          <div class="field"><label for="baulName">Nombre</label><input id="baulName" maxlength="40" placeholder="Ej. Salón, Baúl de las fiestas" bind:value={fresh.name} /></div>
          <div class="field">
            <label for="baulKind">Tipo</label>
            <select id="baulKind" bind:value={fresh.kind}><option value="shelf">Estantería</option><option value="chest">Baúl</option></select>
          </div>
          <button class="btn small" type="submit">Crear y colocar</button>
        </form>
      {/if}
    {/if}
    <p class="notice" role="status">{status}</p>
  {/if}
</Modal>

<style>
  .baul-container { margin-top: 18px; }
  .baul-container h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 8px; }
  .baul-container h3 span { font-size: .8em; font-weight: 500; opacity: .6; }
  .baul-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; min-height: 96px; padding: 12px 12px 0; }
  /* A shelf is a plank the boxes stand on; a chest is a box they sit inside. */
  .shelf .baul-row { border-bottom: 12px solid #8a5a33; border-radius: 0 0 4px 4px; box-shadow: 0 6px 10px -6px #0006; padding-bottom: 2px; }
  .chest .baul-row { padding-bottom: 12px; border: 3px solid #6f4424; border-top-width: 14px; border-radius: 16px 16px 10px 10px; background: linear-gradient(#8a5a3322, #8a5a3344); }
  .loose .baul-row { padding-bottom: 12px; border: 2px dashed var(--line); border-radius: 12px; }
  .baul-box { position: relative; display: flex; align-items: flex-end; width: 84px; height: 112px; padding: 0; overflow: hidden; border: 0; border-radius: 6px; background: linear-gradient(160deg, var(--c1), var(--c2)); color: #fff; cursor: pointer; box-shadow: 0 2px 5px #0005; transition: transform .15s; }
  .baul-box:hover, .baul-box:focus-visible { transform: translateY(-4px); }
  .baul-box img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .baul-icon { position: absolute; inset: 0 0 26px; display: grid; place-items: center; opacity: .9; }
  .baul-name { position: relative; width: 100%; padding: 14px 5px 5px; background: linear-gradient(transparent, #000b); font-size: 11px; font-weight: 600; line-height: 1.15; text-align: left; overflow-wrap: anywhere; }
  .baul-sides { display: flex; gap: 8px; margin-bottom: 10px; }
  .baul-photo { display: grid; place-items: center; min-height: 140px; margin-bottom: 12px; border-radius: 12px; background: var(--line); overflow: hidden; }
  .baul-photo img { display: block; max-width: 100%; max-height: 52vh; }
  .baul-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
  .baul-actions label { cursor: pointer; }
  .baul-new { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 10px; }
  .baul-new .field { flex: 1 1 140px; margin: 0; }
  @media (prefers-reduced-motion: reduce) { .baul-box { transition: none; } }
</style>
