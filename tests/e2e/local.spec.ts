import { expect, test, type Page } from '@playwright/test';

// Local mode keeps everything in the browser, so these tests need no backend.
test.beforeEach(async ({ page }) => {
  // The app must never fall back to the browser's alert/confirm/prompt.
  page.on('dialog', dialog => {
    throw new Error('Native dialog shown: ' + dialog.message());
  });
  await page.goto('/?local=1');
  // Most tests look at the covers; Mi baúl opens on the shelves unless you chose the covers.
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('baul-vista', 'portadas'); });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mi baúl' })).toBeVisible();
});

const covers = (page: Page) => page.locator('.cover-grid .cover');
const shelvesView = (page: Page) => page.getByRole('group', { name: 'Cómo ver tus juegos' }).getByRole('button', { name: 'Estanterías' });

test('Mi baúl opens on the shelves the first time, and remembers the covers view', async ({ page }) => {
  await page.evaluate(() => localStorage.removeItem('baul-vista'));
  await page.reload();
  await expect(shelvesView(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Tus juegos' }).getByRole('button')).toHaveCount(42);
  await page.getByRole('group', { name: 'Cómo ver tus juegos' }).getByRole('button', { name: 'Portadas' }).click();
  await expect(covers(page)).toHaveCount(42);
  await page.reload();
  await expect(covers(page)).toHaveCount(42);
});

test('catalog shows themed shelves and the whole collection', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Para una partida rápida' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Para cuando sois muchos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Toda la colección' })).toBeVisible();
  await expect(covers(page)).toHaveCount(42);
});

test('style chips and search filter the catalog', async ({ page }) => {
  await page.getByRole('button', { name: /Cooperativo/ }).click();
  await expect(page.getByRole('heading', { name: /\d+ juegos/ })).toBeVisible();
  for (const text of await covers(page).allInnerTexts()) expect(text).not.toBe('');
  await page.getByRole('button', { name: 'Quitar filtros' }).click();
  await page.getByLabel('Buscar en la colección').fill('carcassonne');
  await expect(page.getByRole('heading', { name: '1 juego' })).toBeVisible();
  await expect(covers(page)).toHaveCount(1);
  // A typo shows the closest games instead of nothing.
  await page.getByLabel('Buscar en la colección').fill('carcasone');
  await expect(page.getByText('No hay ninguno que se llame «carcasone». Lo más parecido:')).toBeVisible();
  await expect(covers(page).first()).toContainText('Carcassonne');
});

test('the add form suggests the closest game when the name has a typo', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  await page.getByLabel('Nombre *').fill('rooot');
  await expect(page.getByRole('listbox', { name: 'Juegos del catálogo' }).getByRole('option').first()).toContainText('Root');
});

test('a game can be added, edited and deleted from its sheet', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  await page.getByLabel('Nombre *').fill('carcassonne');
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await expect(page.getByText('Ya hay un juego con ese nombre en tu colección.')).toBeVisible();
  await page.getByLabel('Nombre *').fill('Azul');
  await page.getByLabel('Jugadores (mín.–máx.)').fill('2–4');
  await page.getByText('Más detalles').click();
  await page.getByLabel('Estilos (separados por comas)').fill('Abstracto, Familiar');
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await expect(covers(page)).toHaveCount(43);

  await page.getByLabel('Buscar en la colección').fill('azul');
  await covers(page).first().click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('heading', { name: 'Azul' })).toBeVisible();
  await sheet.getByRole('button', { name: 'Editar' }).click();
  await page.getByLabel('Duración en minutos').fill('45');
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await expect(covers(page).first()).toContainText('45′');

  await covers(page).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Quitar de mi colección' }).click();
  const confirm = page.getByRole('dialog', { name: '¿Eliminar «Azul»?' });
  await confirm.getByRole('button', { name: 'Cancelar' }).click();
  await expect(covers(page)).toHaveCount(1);
  await covers(page).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Quitar de mi colección' }).click();
  await page.getByRole('dialog', { name: '¿Eliminar «Azul»?' }).getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByText('No hay juegos con esos filtros.')).toBeVisible();
});

test('changes survive a reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  await page.getByLabel('Nombre *').fill('Juego persistente');
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await page.reload();
  await page.getByLabel('Buscar en la colección').fill('persistente');
  await expect(covers(page)).toHaveCount(1);
});

test('places can be added once', async ({ page }) => {
  await page.getByRole('button', { name: 'Gestionar lugares' }).click();
  await page.getByRole('button', { name: 'Añadir lugar' }).click();
  await page.getByLabel('Nombre del lugar *').fill('casa lu');
  await page.getByRole('button', { name: 'Guardar lugar' }).click();
  await expect(page.getByText('Ya existe un lugar con ese nombre.')).toBeVisible();
  await page.getByLabel('Nombre del lugar *').fill('Bar Tablero');
  await page.getByRole('button', { name: 'Guardar lugar' }).click();
  await expect(page.getByRole('cell', { name: 'Bar Tablero', exact: true })).toBeVisible();
});

test('a place can be deleted: its games move to another place, and it does not come back', async ({ page }) => {
  await page.getByRole('button', { name: 'Gestionar lugares' }).click();
  await page.getByRole('button', { name: 'Eliminar Casa Sergio' }).click();
  const confirm = page.locator('.confirm-dialog');
  // A game always has to be somewhere: the ones only kept there move, and it says where.
  await expect(confirm).toContainText(/solo están? ahí pasan? a «/);
  await expect(confirm).toContainText('No se borra ningún juego');
  await confirm.getByRole('button', { name: 'Eliminar y moverlos' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'ahora en «' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Casa Sergio', exact: true })).toHaveCount(0);
  await page.reload();
  await expect(covers(page)).toHaveCount(42);
  await page.getByRole('button', { name: 'Gestionar lugares' }).click();
  await expect(page.getByRole('cell', { name: 'Casa Enzo', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Casa Sergio', exact: true })).toHaveCount(0);
});

test('recommendations fit the number of players and the plan', async ({ page }) => {
  await page.getByRole('button', { name: 'Qué jugamos' }).click();
  await page.getByLabel('¿Cuántas personas?').fill('8');
  await page.getByLabel('Tipo de plan').selectOption('Fiesta');
  await page.getByRole('button', { name: 'Encontrar juegos' }).click();
  await expect(page.getByRole('heading', { name: 'Mis sugerencias para 8 personas' })).toBeVisible();
  const picks = page.locator('.reco-pick');
  expect(await picks.count()).toBeGreaterThan(0);
  // Same covers as the catalog: tapping one opens its sheet, which shows the plan's style.
  await picks.first().locator('.cover').click();
  await expect(page.getByRole('dialog')).toContainText('Fiesta');
});

test('friends and groups work together', async ({ page }) => {
  await page.getByRole('button', { name: 'Comunidad' }).click();
  await page.getByRole('button', { name: 'Añadir amigo' }).click();
  await page.getByLabel('Nombre o apodo *').fill('Pepe');
  await page.getByRole('button', { name: 'Guardar amigo' }).click();
  await expect(page.locator('.groupcard', { hasText: 'Pepe' })).toBeVisible();

  await page.getByRole('button', { name: 'Añadir grupo' }).click();
  await page.getByLabel('Nombre del grupo *').fill('Los Balcánicos');
  await page.getByRole('dialog').getByText('Pepe').click();
  await page.getByRole('button', { name: 'Guardar grupo' }).click();
  const group = page.locator('.groupcard', { hasText: 'Los Balcánicos' });
  await expect(group.locator('.member')).toHaveText(['PPepe']);

  await page.locator('.groupcard', { hasText: 'En 1 grupo' }).getByRole('button', { name: 'Eliminar' }).click();
  await page.getByRole('dialog', { name: '¿Eliminar a Pepe?' }).getByRole('button', { name: 'Eliminar' }).click();
  await expect(group).toContainText('Sin amigos añadidos');
});

test('theme choice is applied and remembered', async ({ page }) => {
  await page.getByRole('button', { name: /Abrir opciones/ }).click();
  await page.getByRole('button', { name: 'Oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('simple games have drawn covers and explain how to play', async ({ page }) => {
  await page.getByLabel('Buscar en la colección').fill('time');
  await expect(covers(page).locator('img.cover-art')).toHaveAttribute('src', '/covers/times-up.svg');
  await covers(page).first().click();
  await expect(page.getByRole('heading', { name: 'Cómo se juega' })).toBeVisible();
  await expect(page.getByText('Ronda 2: solo una palabra por carta.', { exact: false })).toBeVisible();
});

test('a game can be in several places at once', async ({ page }) => {
  await page.getByLabel('Buscar en la colección').fill('carcassonne');
  await covers(page).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
  const places = page.getByRole('group', { name: 'Lugares donde está el juego' });
  await expect(places.getByRole('checkbox', { name: 'Casa Sergio' })).toBeChecked();
  await places.getByRole('checkbox', { name: 'Casa Lu' }).check();
  await page.getByRole('button', { name: 'Guardar juego' }).click();

  await covers(page).first().click();
  await expect(page.getByRole('dialog')).toContainText('Casa Sergio · Casa Lu');
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click();
  await page.getByLabel('Buscar en la colección').fill('');
  await page.getByLabel('Filtrar lugar').selectOption('Casa Lu');
  await expect(covers(page).filter({ hasText: 'Carcassonne' })).toHaveCount(1);
});

test('the dice picks a random game that fits, without repeating', async ({ page }) => {
  await page.getByRole('navigation').getByRole('button', { name: /Qué jugamos/ }).click();
  await page.getByLabel('¿Dónde vais a jugar?').selectOption('Casa Sergio');
  await page.getByRole('button', { name: 'Tirar el dado' }).click();
  const first = await page.locator('.random-pick .cover-title').innerText();
  await page.getByRole('button', { name: 'Otro' }).click();
  await expect(page.locator('.random-pick .cover-title')).not.toHaveText(first);
});

test('Jogiño sits on his shelf, explains how to connect an assistant and can be repainted or hidden', async ({ page }) => {
  const jogino = page.getByRole('button', { name: 'Jogiño: conectar Claude o ChatGPT' });
  await jogino.click();
  await expect(page.getByRole('dialog', { name: 'Jogiño' })).toContainText('Claude o ChatGPT');
  await page.getByRole('button', { name: 'Cómo conectarlo' }).click();
  await expect(page.getByRole('heading', { name: 'Conectar con Claude o ChatGPT' })).toBeVisible();
  await expect(page.getByLabel('Dirección del conector')).toHaveValue('https://el-baul-de-los-jogos.vercel.app/api/mcp');

  await page.getByRole('button', { name: 'Negro' }).click();
  await expect(page.getByRole('button', { name: 'Negro' })).toHaveAttribute('aria-pressed', 'true');
  // His costume follows the calendar unless you pick one.
  await expect(page.getByRole('button', { name: /^Según la fecha/ })).toHaveAttribute('aria-pressed', 'true');
  // Exact: in December the automatic option reads "Según la fecha (Navidad)" too.
  await page.getByRole('button', { name: 'Navidad', exact: true }).click();
  await expect(jogino.locator('svg')).toHaveAttribute('data-costume', 'navidad');
  await page.getByLabel(/Mostrar a Jogiño/).uncheck();
  await expect(jogino).toHaveCount(0);
  // The choice is kept on this device.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mi baúl' })).toBeVisible();
  await expect(jogino).toHaveCount(0);
});

test('Jogiño can be thrown and walks back to his shelf', async ({ page }) => {
  // In costume he scatters the season (confetti at Carnaval) when thrown.
  await page.evaluate(() => localStorage.setItem('el-baul-jogino', JSON.stringify({ costume: 'carnaval' })));
  await page.reload();
  const jogino = page.locator('.jogino-buddy');
  await expect(jogino).toHaveAttribute('data-mode', 'home', { timeout: 5000 });
  const home = (await jogino.boundingBox())!;
  await page.mouse.move(home.x + 34, home.y + 30);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(home.x + 34 - i * 40, home.y + 30 - i * 30);
  await page.mouse.up();
  await expect(jogino).not.toHaveAttribute('data-mode', 'home');
  expect(await page.locator('.jogino-spark').count()).toBeGreaterThan(0);
  await expect(jogino).toHaveAttribute('data-mode', 'home', { timeout: 15000 });
  const back = (await jogino.boundingBox())!;
  expect(Math.abs(back.x - home.x)).toBeLessThan(2);
  expect(Math.abs(back.y - home.y)).toBeLessThan(2);
});

test('expansions saved as games move inside their base game, and show in colour when owned', async ({ page }) => {
  const offer = page.locator('.merge-offer');
  await expect(offer).toContainText('Scythe: El auge de Fenris');
  await expect(offer).toContainText('Dominion: Terramar');
  await offer.getByText('Revisar').click();
  await offer.locator('li', { hasText: 'Scythe: El auge de Fenris' }).getByRole('button', { name: 'Meterla dentro' }).click();
  await page.locator('.confirm-dialog').getByRole('button', { name: 'Meterla dentro' }).click();
  await expect(offer).not.toContainText('Scythe: El auge de Fenris');
  await expect(covers(page)).toHaveCount(41);

  // Inside Scythe: Fenris in colour (owned), the rest in black and white until tapped.
  await covers(page).filter({ hasText: /^.*Scythe.*$/ }).first().click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('button', { name: 'El auge de Fenris: la tienes' })).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByRole('button', { name: 'Encuentros: no la tienes' }).click();
  await expect(sheet.getByRole('button', { name: 'Encuentros: la tienes' })).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByLabel('Añadir otra expansión').fill('Mapa modular');
  await sheet.getByRole('button', { name: 'Añadir', exact: true }).click();
  await expect(sheet.getByRole('button', { name: 'Mapa modular: la tienes' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(covers(page).filter({ hasText: 'Scythe' }).first()).toContainText('+3');
});

test('typing an expansion of a game you have offers to put it inside', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  await page.getByLabel('Nombre *').fill('Scythe: Encuentros');
  await page.getByRole('button', { name: 'Meterla dentro de Scythe' }).click();
  await covers(page).filter({ hasText: 'Scythe' }).first().click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Encuentros: la tienes' })).toBeVisible();
});

test('dialogs hold the keyboard, stop the page behind and give focus back', async ({ page }) => {
  const add = page.getByRole('button', { name: 'Añadir juego' });
  await add.click();
  const form = page.getByRole('dialog', { name: 'Añadir juego' });
  await expect(form).toBeFocused();
  // The page behind doesn't scroll while a dialog is open.
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  // Shift+Tab from the top wraps to the last button instead of leaving the dialog.
  await page.keyboard.press('Shift+Tab');
  await expect(form.getByRole('button', { name: 'Guardar juego' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(form).toBeHidden();
  await expect(add).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('the random game opens its sheet, where it can be read but not deleted by mistake', async ({ page }) => {
  await page.getByRole('button', { name: 'Qué jugamos' }).click();
  await page.getByRole('button', { name: 'Tirar el dado' }).click();
  await page.locator('.random-pick .cover').click();
  const sheet = page.locator('.detail-dialog');
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Editar' })).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Quitar de mi colección' })).toHaveCount(0);
});

test('a group needs a real name, and only one with each name', async ({ page }) => {
  await page.getByRole('button', { name: 'Comunidad' }).click();
  await page.getByRole('button', { name: 'Añadir grupo' }).click();
  const form = page.getByRole('dialog', { name: 'Añadir grupo' });
  await form.getByLabel('Nombre del grupo *').fill('   ');
  await form.getByRole('button', { name: 'Guardar grupo' }).click();
  await expect(form.getByText('Escribe el nombre del grupo.')).toBeVisible();
  await form.getByLabel('Nombre del grupo *').fill('Los viernes');
  await form.getByRole('button', { name: 'Guardar grupo' }).click();
  await expect(form).toBeHidden();
  await page.getByRole('button', { name: 'Añadir grupo' }).click();
  await form.getByLabel('Nombre del grupo *').fill('los viernes');
  await form.getByRole('button', { name: 'Guardar grupo' }).click();
  await expect(form.getByText('Ya tienes un grupo con ese nombre.')).toBeVisible();
});

test('editing a game from its sheet keeps the expansions just ticked there', async ({ page }) => {
  await covers(page).filter({ hasText: /^.*Scythe.*$/ }).first().click();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('button', { name: 'Encuentros: no la tienes' }).click();
  await expect(sheet.getByRole('button', { name: 'Encuentros: la tienes' })).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByRole('button', { name: 'Editar' }).click();
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await covers(page).filter({ hasText: /^.*Scythe.*$/ }).first().click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Encuentros: la tienes' })).toHaveAttribute('aria-pressed', 'true');
});

test('an emptied "how many people" field asks for any number, with a clean heading', async ({ page }) => {
  await page.getByRole('button', { name: 'Qué jugamos' }).click();
  await page.getByLabel('¿Cuántas personas?').fill('');
  await page.getByRole('button', { name: 'Encontrar juegos' }).click();
  await expect(page.getByRole('heading', { name: 'Mis sugerencias', exact: true })).toBeVisible();
});

test('selecting text and letting go outside a dialog does not close it; a click outside does', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  const form = page.getByRole('dialog', { name: 'Añadir juego' });
  const box = (await page.getByLabel('Nombre *').boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(4, 4, { steps: 4 });
  await page.mouse.up();
  await expect(form).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(form).toBeHidden();
});

test('keeping only your own places takes the other houses\' games out, after downloading a copy', async ({ page }) => {
  // One game lives only at Enzo's and another at both houses.
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  await page.getByLabel('Nombre *').fill('Juego de Enzo');
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await page.evaluate(() => {
    const games = JSON.parse(localStorage.getItem('ludoteca_games')!);
    games.find((g: { name: string }) => g.name === 'Juego de Enzo').locations = ['Casa Enzo'];
    games.find((g: { name: string }) => g.name === 'Scythe').locations = ['Casa Sergio', 'Casa Enzo'];
    localStorage.setItem('ludoteca_games', JSON.stringify(games));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Gestionar lugares' }).click();
  await page.getByLabel('Casa Sergio', { exact: true }).check();
  await expect(page.getByText(/Saldría 1 juego de tu lista: Juego de Enzo/)).toBeVisible();
  await page.getByRole('button', { name: 'Quedarme solo con mis juegos' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('dialog', { name: '¿Quedarte solo con tus juegos?' }).getByRole('button', { name: 'Quedarme con los míos' }).click();
  expect((await download).suggestedFilename()).toBe('el-baul-antes-de-listas-personales.json');
  await expect(page.getByRole('status').filter({ hasText: 'ha salido 1 juego' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Casa Enzo' })).toHaveCount(0);
  await page.getByRole('navigation').getByRole('button', { name: 'Mi baúl' }).click();
  await expect(covers(page)).toHaveCount(42);
  await covers(page).filter({ hasText: /^.*Scythe.*$/ }).first().click();
  await expect(page.getByRole('dialog')).toContainText('Casa Sergio');
  await expect(page.getByRole('dialog')).not.toContainText('Casa Enzo');
});

test('Mi baúl: games go on shelves and chests you name, and stay there', async ({ page }) => {
  await shelvesView(page).click();
  const loose = page.getByRole('region', { name: 'Tus juegos' });
  await expect(loose.getByRole('button')).toHaveCount(42);

  await loose.getByRole('button', { name: 'Scythe', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Scythe' });
  // Photos need an account: they are stored with it.
  await expect(sheet).toContainText('Inicia sesión para guardar fotos');
  await sheet.getByLabel('¿Dónde lo guardas?').selectOption({ label: '＋ Nueva estantería o baúl…' });
  await sheet.getByLabel('Nombre').fill('Baúl de las fiestas');
  await sheet.getByLabel('Tipo').selectOption({ label: 'Baúl' });
  await sheet.getByRole('button', { name: 'Crear y colocar' }).click();
  await page.keyboard.press('Escape');

  const chest = page.getByRole('region', { name: 'Baúl de las fiestas' });
  await expect(chest.getByRole('button', { name: 'Scythe', exact: true })).toBeVisible();
  // A second game joins the same chest from the list.
  await page.getByRole('region', { name: 'Sin colocar' }).getByRole('button', { name: 'Throw Throw Burrito', exact: true }).click();
  await page.getByRole('dialog', { name: 'Throw Throw Burrito' }).getByLabel('¿Dónde lo guardas?').selectOption({ label: 'Baúl: Baúl de las fiestas' });
  await page.keyboard.press('Escape');
  await expect(chest.getByRole('button')).toHaveCount(2);

  // Editing the game from the covers leaves it where it was.
  await page.getByRole('group', { name: 'Cómo ver tus juegos' }).getByRole('button', { name: 'Portadas' }).click();
  await covers(page).filter({ hasText: /^.*Scythe.*$/ }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
  await page.getByLabel('Notas / expansiones / grupo ideal').fill('Editado');
  await page.getByRole('button', { name: 'Guardar juego' }).click();

  await page.reload();
  await shelvesView(page).click();
  await expect(page.getByRole('region', { name: 'Baúl de las fiestas' }).getByRole('button')).toHaveCount(2);
  await expect(page.getByRole('region', { name: 'Sin colocar' }).getByRole('button')).toHaveCount(40);
});

test('typing a well-known game suggests it from our own catalog and fills in what is known', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  await page.getByLabel('Nombre *').fill('wingsp');
  await page.getByRole('listbox', { name: 'Juegos del catálogo' }).getByRole('option', { name: /Wingspan/ }).click();
  await expect(page.getByLabel('Nombre *')).toHaveValue('Wingspan');
  await expect(page.getByLabel('Jugadores (mín.–máx.)')).toHaveValue('1–7');
  await expect(page.getByRole('listbox', { name: 'Juegos del catálogo' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await expect(covers(page)).toHaveCount(43);
});

test('the add form says what a game has and lets you tick the expansions you own', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir juego' }).click();
  await page.getByLabel('Nombre *').fill('scyth');
  const option = page.getByRole('listbox', { name: 'Juegos del catálogo' }).getByRole('option', { name: /^Scythe/ }).first();
  await expect(option).toContainText('Cómo se juega');
  await expect(option).toContainText('expansiones');
  await page.keyboard.press('Escape');

  // Editing a game you have: its known expansions can be ticked there too.
  await covers(page).filter({ hasText: /^.*Scythe.*$/ }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Editar' }).click();
  await expect(page.getByText('Tiene explicación de cómo se juega')).toBeVisible();
  await page.getByRole('group', { name: 'Expansiones que tienes' }).getByText('Encuentros').click();
  await page.getByRole('button', { name: 'Guardar juego' }).click();
  await covers(page).filter({ hasText: /^.*Scythe.*$/ }).first().click();
  await expect(page.getByRole('dialog')).toContainText('Encuentros');
});

test('Mi baúl: boxes can be dragged to another shelf, and laid down in a pile', async ({ page }) => {
  await shelvesView(page).click();
  const loose = page.getByRole('region', { name: 'Tus juegos' });
  await loose.getByRole('button', { name: 'Scythe', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Scythe' });
  await sheet.getByLabel('¿Dónde lo guardas?').selectOption({ label: '＋ Nueva estantería o baúl…' });
  await sheet.getByLabel('Nombre').fill('Salón');
  await sheet.getByRole('button', { name: 'Crear y colocar' }).click();
  // Lying down: it goes into a pile, and the side photo is the one that shows there.
  await sheet.getByRole('button', { name: 'Tumbado, en pila' }).click();
  await expect(sheet.getByRole('button', { name: 'Lateral' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  const shelf = page.getByRole('region', { name: 'Salón' });
  await expect(shelf.getByRole('button', { name: 'Scythe, tumbado' })).toBeVisible();

  // Drag a game from the loose ones onto the shelf, before Scythe.
  const azul = page.getByRole('region', { name: 'Sin colocar' }).getByRole('button', { name: 'Carcassonne', exact: true });
  const from = (await azul.boundingBox())!;
  const to = (await shelf.getByRole('button', { name: 'Scythe, tumbado' }).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  for (let step = 1; step <= 10; step++) {
    await page.mouse.move(from.x + (to.x - from.x) * step / 10 + 10, from.y + (to.y - from.y) * step / 10 + 10);
  }
  await page.mouse.up();
  await expect(shelf.getByRole('button')).toHaveCount(2);
  // Letting go doesn't open the game.
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.reload();
  await shelvesView(page).click();
  await expect(page.getByRole('region', { name: 'Salón' }).getByRole('button', { name: 'Carcassonne', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Salón' }).getByRole('button', { name: 'Scythe, tumbado' })).toBeVisible();
});
