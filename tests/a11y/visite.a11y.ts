import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, THEMES, useTheme } from './helpers.ts';

const STEPS = JSON.parse(readFileSync('data/visite.json', 'utf8')) as { cible?: string; titre: string }[];
const popover = (page: Page) => page.getByRole('dialog');
const launch = (page: Page) => page.getByRole('button', { name: 'Faire la visite guidée' });

test('Visite : rien n\'est chargé avant le clic', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/visite/')) asked.push(r.url()); });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(asked).toEqual([]);
  await launch(page).click();
  await expect(popover(page)).toBeVisible();
  expect(asked).toHaveLength(2);
});

for (const width of [1280, 320]) {
  test(`Visite : chaque étape montre son élément, tient à l'écran et reste accessible (${width} px)`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 720 });
    await page.goto('/');
    await launch(page).press('Enter');
    for (const [i, step] of STEPS.entries()) {
      await expect(popover(page)).toHaveAccessibleName(step.titre.replace(/ \?/, '\u00a0?'));
      await expect(popover(page)).toContainText(`${i + 1} sur ${STEPS.length}`);
      await expect(popover(page).getByRole('button', { name: i === STEPS.length - 1 ? 'Terminer' : 'Suivant' })).toBeFocused();
      await expect(popover(page)).toBeInViewport({ ratio: 1 });
      if (step.cible) await expect(page.locator(step.cible).first()).toBeInViewport({ ratio: 0.5 });
      await expectAccessible(page, step.titre);
      await page.keyboard.press('Enter');
    }
    await expect(popover(page)).toHaveCount(0);
    await expect(launch(page)).toBeFocused();
  });
}

test('Visite : Échap la ferme, rend le focus, et elle se relance', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 2; i++) {
    await launch(page).press('Enter');
    await expect(popover(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(popover(page)).toHaveCount(0);
    await expect(launch(page)).toBeFocused();
  }
});

test('Visite : lisible dans tous les thèmes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await launch(page).click();
  await popover(page).getByRole('button', { name: 'Suivant' }).click();
  for (const theme of THEMES) {
    await useTheme(page, theme);
    await expectAccessible(page, `Visite, ${theme}`);
  }
});
