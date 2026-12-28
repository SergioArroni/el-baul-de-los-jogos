<script lang="ts">
  import Icon from '../components/Icon.svelte';
  import Modal from '../components/Modal.svelte';
  import { downloadBackup } from '../data/backup-file';
  import { keepPlaces } from '../domain/lists';
  import { HOME_ID, placeOnly } from '../domain/seed';
  import { nameKey } from '../domain/text';
  import type { Place } from '../domain/types';
  import { app, uid } from '../stores/app.svelte';
  import { askConfirm } from '../stores/confirm.svelte';

  let open = $state(false);
  let name = $state('');
  let status = $state('');
  let removed = $state('');

  function start() {
    name = '';
    status = '';
    open = true;
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return void (status = 'Escribe el nombre del lugar.');
    if (app.places.some(place => nameKey(place.name) === nameKey(trimmed))) {
      status = 'Ya existe un lugar con ese nombre.';
      return;
    }
    app.addPlace({ id: uid(), name: trimmed });
    open = false;
  }

  const gamesAt = (place: Place) => app.games.filter(game => game.locations.includes(place.name)).length;

  async function remove(place: Place) {
    const count = gamesAt(place);
    // A game always has to be somewhere: the ones only kept here move to your ludoteca.
    const only = placeOnly(app.places, app.games, place.id);
    const also = count - only.count;
    const ok = await askConfirm({
      title: `¿Eliminar «${place.name}»?`,
      text: !count ? 'No hay juegos guardados en este lugar.'
        : [only.count ? `${only.count === 1 ? 'El juego que solo está ahí pasa' : `Los ${only.count} juegos que solo están ahí pasan`} a «${only.to}».` : '',
          also ? `${also === 1 ? 'El que también está' : `Los ${also} que también están`} en otro sitio se ${also === 1 ? 'queda' : 'quedan'} solo allí.` : '',
          'No se borra ningún juego, y las partidas jugadas ahí lo conservan.'].filter(Boolean).join(' '),
      confirmLabel: only.count ? `Eliminar y moverlos` : 'Eliminar', danger: true,
    });
    if (!ok) return;
    app.deletePlace(place.id);
    removed = only.count ? `«${place.name}» eliminado. ${only.count === 1 ? '1 juego está' : `${only.count} juegos están`} ahora en «${only.to}».` : `«${place.name}» eliminado.`;
  }

  // Each person's list is their own now: the games kept in other people's houses belong in
  // those people's lists. This takes them out of yours, after saving a copy.
  let mine = $state<string[]>([]);
  let keepStatus = $state('');
  // Your own ludoteca always stays.
  const keep = $derived([HOME_ID, ...mine]);
  const leaving = $derived(keepPlaces(app.games, app.places, keep).removed);

  async function keepMine() {
    keepStatus = '';
    const others = app.places.filter(place => !keep.includes(place.id)).map(place => place.name);
    const ok = await askConfirm({
      title: '¿Quedarte solo con tus juegos?',
      text: `${leaving.length === 1 ? 'Sale 1 juego' : `Salen ${leaving.length} juegos`} de tu lista y se ${others.length === 1 ? 'quita el lugar' : 'quitan los lugares'} ${others.join(', ')}. Antes se descarga una copia de seguridad con todo, por si quieres recuperarlo. Las partidas jugadas no se tocan.`,
      confirmLabel: 'Quedarme con los míos', danger: true,
    });
    if (!ok) return;
    downloadBackup(app.collection, 'el-baul-antes-de-listas-personales.json');
    const count = leaving.length;
    app.keepOnlyPlaces(keep);
    mine = [];
    keepStatus = `Hecho: ${count === 1 ? 'ha salido 1 juego' : `han salido ${count} juegos`} de tu lista. La copia está en tus descargas.`;
  }
</script>

<section class="panel active">
  <div class="sectionhead">
    <div><h2>Lugares</h2><p>Organiza tu colección por lugar y añade nuevos sitios cuando quieras.</p></div>
    <button class="btn" onclick={start}>＋ Añadir lugar</button>
  </div>
  <p class="notice" role="status">{removed}</p>
  <div class="card" style="margin-top:16px;overflow-x:auto">
    <table class="placetable">
      <thead><tr><th>Lugar</th><th>Juegos guardados</th><th><span class="visually-hidden">Acciones</span></th></tr></thead>
      <tbody>
        {#each app.places as place (place.id)}
          <tr><td><strong><Icon name="pin" /> {place.name}</strong></td><td>{gamesAt(place)}</td>
            <td class="place-actions">
              <!-- Your own ludoteca stays: it is where your games are unless you say otherwise. -->
              {#if place.id !== HOME_ID && app.places.length > 1}<button type="button" class="btn ghost small" aria-label="Eliminar {place.name}" onclick={() => remove(place)}>Eliminar</button>{/if}
            </td></tr>
        {:else}
          <tr><td colspan="3">Todavía no hay lugares.</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if app.places.length > 1 || keepStatus}
    <div class="card" style="margin-top:16px">
      <h3>Listas personales</h3>
      <p class="details">Ahora cada persona tiene su propia lista, y los juegos de un amigo aparecen como «Casa de…» cuando os añadís el uno al otro. Si aquí guardabas juegos que están en casas de otras personas, marca los lugares que son tuyos y quédate solo con esos.</p>
      {#if app.places.length > 1}
        <fieldset class="mine-places">
          <legend>¿Qué lugares son tuyos?</legend>
          {#each app.places as place (place.id)}
            {#if place.id === HOME_ID}<label><input type="checkbox" checked disabled /> {place.name}</label>
            {:else}<label><input type="checkbox" value={place.id} bind:group={mine} /> {place.name}</label>{/if}
          {/each}
        </fieldset>
        {#if keep.length}<p class="details">{leaving.length === 1 ? 'Saldría 1 juego' : `Saldrían ${leaving.length} juegos`} de tu lista{leaving.length ? ': ' + leaving.slice(0, 6).map(game => game.name).join(', ') + (leaving.length > 6 ? '…' : '') : ''}.</p>{/if}
        <button type="button" class="btn secondary" onclick={keepMine}>Quedarme solo con mis juegos</button>
      {/if}
      <p class="notice" role="status">{keepStatus}</p>
    </div>
  {/if}
</section>

<Modal {open} title="Añadir lugar" onclose={() => (open = false)}>
  <form onsubmit={submit}>
    <div class="field"><label for="placeName">Nombre del lugar *</label><input id="placeName" required maxlength="80" placeholder="Ej. Casa de Laura" bind:value={name} /></div>
    <p class="notice" role="status">{status}</p>
    <div class="formactions"><button type="button" class="btn ghost" onclick={() => (open = false)}>Cancelar</button><button class="btn" type="submit">Guardar lugar</button></div>
  </form>
</Modal>

<style>
  .place-actions { width: 1%; text-align: right; white-space: nowrap; }
  .mine-places { display: flex; flex-wrap: wrap; gap: 8px 18px; margin: 10px 0; padding: 0; border: 0; }
  .mine-places legend { margin-bottom: 6px; font-weight: 600; }
  .mine-places label { display: inline-flex; align-items: center; gap: 6px; }
</style>
