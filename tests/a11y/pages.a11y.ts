import { PAGES, THEMES } from './helpers.ts';
import { expect, test } from './pages/index.ts';

for (const path of PAGES) {
  test(`axe : ${path}`, async ({ site }) => {
    await site.goto(path);
    for (const theme of THEMES) {
      await site.useTheme(theme);
      await site.expectAccessible(`${path}, thème ${theme}`);
    }
  });
}

test('RGAA 8.6 : chaque page a un titre qui lui est propre', async ({ request }) => {
  const titles = await Promise.all(PAGES.map(async (p) => (await (await request.get(p)).text()).match(/<title>(.*?)<\/title>/)?.[1]));
  expect(titles.filter((t, i) => !t || titles.indexOf(t) !== i)).toEqual([]);
});
