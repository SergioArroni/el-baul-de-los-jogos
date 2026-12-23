import { expect, test } from '@playwright/test';
// @ts-expect-error plain JS helper shared with the Node scripts
import { resetData, sql } from '../stack/stack.mjs';
import { go, openAs, users } from './helpers';

// Personal lists: a friend's games count as "Ludoteca de …" only while both added each other
// and neither hides the collection. Each step depends on the previous one.
test.describe.configure({ mode: 'serial' });
test.beforeAll(() => {
  resetData();
  const { a, b } = users;
  sql(`
    insert into public.games(user_id, app_id, data) values
      ('${a.id}', 'a1', '{"id":"a1","name":"Catan","players":"3–4","types":["Estrategia"],"weight":2,"duration":90,"locations":["Mi casa"],"notes":""}'),
      ('${b.id}', 'a1', '{"id":"a1","name":"Azul","players":"2–4","types":["Familiar"],"weight":2,"duration":40,"locations":[],"notes":""}'),
      ('${b.id}', 'b2', '{"id":"b2","name":"catan","players":"3–4","types":["Estrategia"],"weight":2,"duration":90,"locations":[],"notes":""}');
    insert into public.places(user_id, app_id, data) values ('${a.id}', 'p1', '{"id":"p1","name":"Mi casa"}');
    insert into public.friends(user_id, app_id, data) values ('${a.id}', 'f1', '{"id":"f1","name":"Berta","userId":"${b.id}","nickname":"${b.nickname}"}');
    insert into public.friend_links(owner_id, friend_id) values ('${a.id}', '${b.id}');`, { admin: true });
});

const placeFilter = 'Filtrar lugar';

test('an account with nothing saved starts with an empty list', async ({ browser }) => {
  const page = await openAs(browser, 'd');
  await expect(page.getByText('Tu baúl está vacío.')).toBeVisible();
  await expect(page.locator('.cover')).toHaveCount(0);
  // Its only place is its own ludoteca, named after the nickname, and it is saved.
  await page.getByRole('button', { name: 'Gestionar lugares' }).click();
  await expect(page.getByRole('cell', { name: 'Ludoteca de usuario_d' })).toBeVisible();
  await expect.poll(() => sql(`select data->>'name' from public.places where user_id = '${users.d.id}'`, { admin: true }).trim()).toBe('Ludoteca de usuario_d');
});

test('adding a friend is not enough: until they add you back, their list is not yours to use', async ({ browser }) => {
  const page = await openAs(browser, 'a');
  await expect(page.getByLabel(placeFilter).getByRole('option', { name: 'Ludoteca de Berta' })).toHaveCount(0);
  await go(page, 'Comunidad');
  await expect(page.locator('.groupcard', { hasText: 'Berta' })).toContainText('Aún no compartís listas');
});

test('once both added each other, their games show up as "Ludoteca de …", read-only', async ({ browser }) => {
  sql(`insert into public.friend_links(owner_id, friend_id) values ('${users.b.id}', '${users.a.id}');`, { admin: true });
  const page = await openAs(browser, 'a');
  // Your own collection is still only yours.
  await expect(page.locator('.cover-grid .cover')).toHaveCount(1);
  await page.getByLabel(placeFilter).selectOption('Ludoteca de Berta');
  // Catan (both have it) and Azul (only hers, with the same id as your Catan).
  await expect(page.locator('.cover-grid .cover')).toHaveCount(2);
  await page.locator('.cover-grid .cover', { hasText: 'Azul' }).click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('heading', { name: 'Azul' })).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Editar' })).toHaveCount(0);
  await expect(sheet.getByRole('button', { name: 'Quitar de mi colección' })).toHaveCount(0);
  await page.keyboard.press('Escape');

  // The recommender chooses among both lists.
  await go(page, 'Qué jugamos');
  await page.getByLabel('¿Dónde vais a jugar?').selectOption('Ludoteca de Berta');
  await page.getByLabel('¿Cuántas personas?').fill('3');
  await page.getByRole('button', { name: 'Encontrar juegos' }).click();
  await expect(page.locator('.reco-pick', { hasText: 'Azul' })).toBeVisible();

  await go(page, 'Comunidad');
  await expect(page.locator('.groupcard', { hasText: 'Berta' })).toContainText('Compartís listas');
  // Nothing of hers was copied into your account.
  expect(sql(`select count(*) from public.games where user_id = '${users.a.id}'`, { admin: true }).trim()).toBe('1');
});

test('a friend who makes the collection private stops sharing', async ({ browser }) => {
  sql(`update public.profiles set collection_visibility = 'private' where user_id = '${users.b.id}';`, { admin: true });
  const page = await openAs(browser, 'a');
  await expect(page.getByLabel(placeFilter).getByRole('option', { name: 'Ludoteca de Berta' })).toHaveCount(0);
  await go(page, 'Comunidad');
  await expect(page.locator('.groupcard', { hasText: 'Berta' })).toContainText('Aún no compartís listas');
});
