import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { expectAccessible as check } from './helpers.ts';

export const CACHETTES = JSON.parse(readFileSync('data/cache-cache.json', 'utf8')) as { branche: string; indice: string; replique: string }[];
/** Où se cache chacun, dans la démo. */
export const WHERE: Record<string, string> = {
  'baby-steps': '/regles/', basics: '/flashcards/', tdd: '/', algorithmique: '/katas/', sql: '/arbre/hugo/carnet/', http: '/cette-page-n-existe-pas', refactoring: '/katas/refactoring-du-bouchonnois/', avance: '/arbre/hugo/badges/', langages: '/katas/csharp-101-1/',
};
export const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
export const type = async (page: Page, keys = CODE) => { for (const k of keys) await page.keyboard.press(k); };

/** Le panneau flotte au-dessus des textes : axe ne saurait plus mesurer leur contraste. On le pose en bas de page le temps de l'analyse. */
export async function expectAccessible(page: Page, context: string) {
  const style = await page.addStyleTag({ content: '.jeu{position:static!important}' });
  await check(page, context);
  await style.evaluate((s) => (s as HTMLElement).remove());
}

export const panel = (page: Page) => page.getByRole('region', { name: 'Cache-cache' });
export const hidden = (page: Page) => page.getByRole('button', { name: 'Un animal est caché ici' });
export const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('codama:jeu') ?? 'null'));
/** Une partie déjà commencée, posée avant la première page seulement. */
export async function resume(page: Page, found: string[], more: Record<string, unknown> = {}) {
  await page.goto('/moi/');
  await page.evaluate((s) => localStorage.setItem('codama:jeu', JSON.stringify(s)), { trouves: found, pause: false, arbre: null, ...more });
}
export async function start(page: Page, path = '/moi/') {
  await page.goto(path);
  await type(page);
  await expect(panel(page)).toContainText('0 sur 9');
}
