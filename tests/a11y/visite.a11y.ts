import { readFileSync } from 'node:fs';
import { THEMES } from './helpers.ts';
import { expect, test } from './pages/index.ts';

const STEPS = JSON.parse(readFileSync('data/visite.json', 'utf8')) as { cible?: string; titre: string }[];

test('Visite : rien n\'est chargé avant le clic', async ({ tour }) => {
  const asked = tour.recordRequests('/visite/');
  await tour.goto('/', { waitUntil: 'networkidle' });
  expect(asked).toEqual([]);
  await tour.launchButton.click();
  await expect(tour.step).toBeVisible();
  expect(asked).toHaveLength(2);
});

for (const width of [1280, 320]) {
  test(`Visite : chaque étape montre son élément, tient à l'écran et reste accessible (${width} px)`, async ({ page, tour }) => {
    test.slow();
    await tour.reduceMotion();
    await tour.resize(width, 720);
    await tour.open();
    await tour.launchButton.press('Enter');
    for (const [i, step] of STEPS.entries()) {
      await expect(tour.step).toHaveAccessibleName(step.titre.replace(/ \?/, '\u00a0?'));
      await expect(tour.step).toContainText(`${i + 1} sur ${STEPS.length}`);
      await expect(tour.stepButton(i === STEPS.length - 1 ? 'Terminer' : 'Suivant')).toBeFocused();
      await expect(tour.step).toBeInViewport({ ratio: 1 });
      if (step.cible) await expect(tour.target(step.cible)).toBeInViewport({ ratio: 0.5 });
      await tour.expectAccessible(step.titre);
      await page.keyboard.press('Enter');
    }
    await expect(tour.step).toHaveCount(0);
    await expect(tour.launchButton).toBeFocused();
  });
}

test('Visite : Échap la ferme, rend le focus, et elle se relance', async ({ page, tour }) => {
  await tour.open();
  for (let i = 0; i < 2; i++) {
    await tour.launchButton.press('Enter');
    await expect(tour.step).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tour.step).toHaveCount(0);
    await expect(tour.launchButton).toBeFocused();
  }
});

test('Visite : lisible dans tous les thèmes', async ({ tour }) => {
  await tour.reduceMotion();
  await tour.open();
  await tour.launchButton.click();
  await tour.stepButton('Suivant').click();
  for (const theme of THEMES) {
    await tour.useTheme(theme);
    await tour.expectAccessible(`Visite, ${theme}`);
  }
});
