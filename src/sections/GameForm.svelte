<script lang="ts">
  import CatalogSuggest from '../components/CatalogSuggest.svelte';
  import Modal from '../components/Modal.svelte';
  import type { GameDraft } from '../data/catalog';
  import { findInLibrary } from '../content/library';
  import { expansionNamed, expansionsOf, mergeInto } from '../domain/expansions';
  import { hasRules, knownExpansions } from '../domain/game-info';
  import { nameKey } from '../domain/text';
  import type { Game } from '../domain/types';
  import { untrack } from 'svelte';
  import { app, uid } from '../stores/app.svelte';

  /** `game` undefined → new game. */
  let { open, game, onclose }: { open: boolean; game?: Game; onclose: () => void } = $props();

  let form = $state({ name: '', players: '', types: '', weight: '', duration: '', locations: [] as string[], notes: '' });
  /** The user's places, plus any the game already had that no longer exists (so it can be unticked). */
  const placeNames = $derived([...new Set([...app.places.map(place => place.name), ...(game?.locations ?? [])])]);
  let status = $state('');
  let bggId = $state<number | undefined>();
  /** Known expansions ticked as owned; the ones added by hand in the sheet are kept apart. */
  let owned = $state<string[]>([]);
  let handAdded: string[] = [];
  const rules = $derived(hasRules(form.name.trim()));
  const extras = $derived(knownExpansions(form.name.trim()));
  /** Styles, weight, time and notes fold away: the catalog usually fills them, and they're optional. */
  let more = $state(false);
  const moreSummary = $derived([form.types.trim(), form.duration && `${form.duration} min`, form.weight && `dureza ${form.weight}`].filter(Boolean).join(' · '));

  // Typing an expansion of a game you already have: it can go inside that game instead.
  const inside = $derived.by(() => {
    if (game) return null;
    const entry = expansionNamed(form.name.trim());
    const base = entry && app.games.find(g => findInLibrary(g.name)?.slug === entry.base);
    return entry && base ? { base, name: entry.names[0] } : null;
  });

  function putInside() {
    if (!inside) return;
    const chosen = placeNames.filter(name => form.locations.includes(name));
    app.upsertGame(mergeInto(inside.base, { ...inside.base, locations: chosen }, inside.name));
    onclose();
  }

  /** A game picked from the catalog fills the form; anything can still be edited. */
  function fill(draft: GameDraft) {
    bggId = draft.bggId || undefined;
    form = { ...form, name: draft.name, players: draft.players || form.players, types: draft.types.join(', ') || form.types,
      weight: draft.weight ? String(draft.weight) : form.weight, duration: draft.duration ? String(draft.duration) : form.duration };
  }

  $effect(() => {
    if (open) untrack(reset);
  });

  function reset() {
    status = '';
    more = !!game;
    bggId = game?.bggId;
    const views = game ? expansionsOf(game) : [];
    owned = views.filter(view => view.slug && view.owned).map(view => view.name);
    handAdded = views.filter(view => !view.slug).map(view => view.name);
    form = game
      ? { name: game.name, players: game.players ?? '', types: game.types.join(', '), weight: String(game.weight ?? ''),
          duration: String(game.duration ?? ''), locations: [...game.locations], notes: game.notes ?? '' }
      : { name: '', players: '', types: '', weight: '', duration: '', locations: app.places.slice(0, 1).map(place => place.name), notes: '' };
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const expansions = [...extras.filter(name => owned.includes(name)), ...handAdded];
    const saved: Game = {
      id: game?.id ?? uid(),
      name: form.name.trim(),
      players: form.players.trim(),
      types: form.types.split(',').map(type => type.trim()).filter(Boolean),
      weight: Number(form.weight) || null,
      duration: Number(form.duration) || null,
      locations: placeNames.filter(name => form.locations.includes(name)),
      notes: form.notes.trim(),
      ...(bggId ? { bggId } : {}),
      ...(expansions.length ? { expansions } : {}),
      // So are its place in Mi baúl and its photos.
      ...(game?.shelf ? { shelf: game.shelf } : {}),
      ...(game?.photos ? { photos: game.photos } : {}),
    };
    if (!saved.name) return void (status = 'Escribe el nombre del juego.');
    // Every game is somewhere (at least in your own ludoteca).
    if (!saved.locations.length && placeNames.length) return void (status = 'Marca al menos un lugar donde está.');
    if (app.games.some(g => g.id !== saved.id && nameKey(g.name) === nameKey(saved.name))) {
      status = 'Ya hay un juego con ese nombre en tu colección.';
      return;
    }
    app.upsertGame(saved);
    onclose();
  }
</script>

<Modal {open} title={game ? 'Editar juego' : 'Añadir juego'} {onclose}>
  <form onsubmit={submit}>
    <div class="formgrid">
      <div class="field"><label for="gName">Nombre *</label><input id="gName" required maxlength="100" autocomplete="off" placeholder="Escribe y elige de la lista" bind:value={form.name} /><CatalogSuggest query={form.name} onpick={fill} />
        {#if rules || extras.length}
          <div class="known-info">
            {#if rules}<p class="details">Tiene explicación de cómo se juega: la verás en su ficha.</p>{/if}
            {#if extras.length}
              <span class="field-label">¿Qué expansiones tienes?</span>
              <div class="expansion-picks" role="group" aria-label="Expansiones que tienes">
                {#each extras as name (name)}<label class="type-chip expansion-pick"><input type="checkbox" value={name} bind:group={owned} />{name}</label>{/each}
              </div>
            {/if}
          </div>
        {/if}
        {#if inside}
          <p class="notice expansion-inside">Es una expansión de <strong>{inside.base.name}</strong>, que ya tienes. <button type="button" class="linkbutton" onclick={putInside}>Meterla dentro de {inside.base.name}</button></p>
        {/if}
      </div>
      <div class="field"><label for="gPlayers">Jugadores (mín.–máx.)</label><input id="gPlayers" placeholder="Ej. 2–6" bind:value={form.players} /></div>
      <div class="field full">
        <span class="field-label">Lugares (puede estar en varios)</span>
        <div class="friend-picker" role="group" aria-label="Lugares donde está el juego">
          {#each placeNames as place (place)}
            <label class="friend-option"><input type="checkbox" value={place} bind:group={form.locations} /><span>{place}</span></label>
          {:else}
            <p class="notice">Añade lugares en «Gestionar lugares» para elegirlos aquí.</p>
          {/each}
        </div>
      </div>
    </div>
    <details class="more-details" bind:open={more}>
      <summary>Más detalles <small>{moreSummary || 'estilos, dureza, duración y notas'}</small></summary>
      <div class="formgrid">
        <div class="field"><label for="gTypes">Estilos (separados por comas)</label><input id="gTypes" placeholder="Fiesta, Cartas, Humor" bind:value={form.types} /></div>
        <div class="field">
          <label for="gWeight">Dureza (1–5)</label>
          <select id="gWeight" bind:value={form.weight}>
            <option value="">Sin indicar</option>
            {#each ['Muy ligero', 'Ligero', 'Medio', 'Duro', 'Muy duro'] as label, i (label)}<option value={String(i + 1)}>{i + 1} · {label}</option>{/each}
          </select>
        </div>
        <div class="field"><label for="gDuration">Duración en minutos</label><input id="gDuration" type="number" min="1" max="600" placeholder="Ej. 30" bind:value={form.duration} /></div>
        <div class="field full"><label for="gNotes">Notas / expansiones / grupo ideal</label><textarea id="gNotes" placeholder="Ej. expansión de…, ideal para…" bind:value={form.notes}></textarea></div>
      </div>
    </details>
    <p class="notice" role="status">{status}</p>
    <div class="formactions"><button type="button" class="btn ghost" onclick={onclose}>Cancelar</button><button class="btn" type="submit">Guardar juego</button></div>
  </form>
</Modal>
