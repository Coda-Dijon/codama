import { expect, test } from '@playwright/test';
import { expectAccessible, PAGES, THEMES, useTheme } from './helpers.ts';

for (const path of PAGES) {
  test(`axe : ${path}`, async ({ page }) => {
    await page.goto(path);
    for (const theme of THEMES) {
      await useTheme(page, theme);
      await expectAccessible(page, `${path}, thème ${theme}`);
    }
  });
}

test('RGAA 8.6 : chaque page a un titre qui lui est propre', async ({ request }) => {
  const titles = await Promise.all(PAGES.map(async (p) => (await (await request.get(p)).text()).match(/<title>(.*?)<\/title>/)?.[1]));
  expect(titles.filter((t, i) => !t || titles.indexOf(t) !== i)).toEqual([]);
});
