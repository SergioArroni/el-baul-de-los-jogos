<script lang="ts">
  import Baul from '../components/Baul.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import { shelvesOf } from '../domain/baul';
  import { app, type Tab } from '../stores/app.svelte';

  let { navigate }: { navigate: (tab: Tab) => void } = $props();

  const shelves = $derived(shelvesOf(app.games));
  const withPhoto = $derived(app.games.filter(game => Object.keys(game.photos ?? {}).length).length);
</script>

<section class="panel active">
  <div class="sectionhead">
    <div><h2>Mi baúl</h2><p>Coloca tus juegos en las estanterías y baúles donde los guardas, de pie o tumbados en pila, y hazles fotos por delante, por detrás y del lateral.</p></div>
    <button class="btn ghost" onclick={() => navigate('catalog')}>Volver a la colección</button>
  </div>
  {#if app.games.length}
    <p class="details">
      {app.games.length === 1 ? '1 juego' : app.games.length + ' juegos'} ·
      {shelves.length === 1 ? '1 estantería o baúl' : shelves.length + ' estanterías y baúles'} ·
      {withPhoto === 1 ? '1 con foto' : withPhoto + ' con foto'}. Toca un juego para colocarlo, tumbarlo o hacerle fotos. Para moverlo, arrástralo (en el móvil, mantenlo pulsado un momento).
      {app.user ? 'Lo ve quien puede ver tu colección.' : ''}
    </p>
    <Baul games={app.games} />
  {:else}
    <EmptyState>Tu baúl está vacío. Añade juegos a tu colección y vuelve para colocarlos.</EmptyState>
  {/if}
</section>
