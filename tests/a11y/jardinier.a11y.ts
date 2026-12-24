import { globSync, readFileSync } from 'node:fs';
import { expect, test } from './pages/index.ts';

test('Jardinier·e : aucune page ne montre le chemin', () => {
  const leaks = globSync('**/*.html', { cwd: 'dist' }).filter((f) => !f.startsWith('jardinier') && /href="[^"]*\/jardinier\//.test(readFileSync(`dist/${f}`, 'utf8')));
  expect(leaks).toEqual([]);
  expect(readFileSync('dist/jardinier/index.html', 'utf8')).toContain('content="noindex"');
});

test('Jardinier·e : taper le mot ouvre la cabane, et le badge suit le thème choisi', async ({ page, catalogue, gardener }) => {
  await catalogue.open();
  await gardener.typeSecretWord();
  await expect(page).toHaveURL(/\/jardinier\/?$/);
  for (const [theme, file] of [['nuit', 'badge.svg'], ['cartouche', 'badge-cartouche.svg'], ['codadvent', 'badge-codadvent.svg']] as const) {
    await gardener.badgeThemePicker.selectOption(theme);
    await expect(gardener.code).toContainText(`/jardinier/${file})`);
    await expect(gardener.image).toHaveAttribute('src', new RegExp(`/jardinier/${file}$`));
    await expect.poll(() => gardener.imageWidth()).toBe(340);
  }
});

for (const theme of ['cartouche', 'codadvent']) {
  test(`Jardinier·e : le thème ${theme}, débloqué sur le site, n'est proposé qu'une fois et choisi d'office`, async ({ gardener }) => {
    await gardener.remember({ 'codama:secret': '1', 'codama:codadvent': '1', 'codama:theme': theme });
    await gardener.open();
    await expect(gardener.themeOptions).toHaveCount(5);
    await expect(gardener.badgeThemeOptions).toHaveText(['Sakura', 'Couchant', 'Nuit', 'Cartouche', 'Codadvent']);
    await expect(gardener.badgeThemePicker).toHaveValue(theme);
    await expect(gardener.code).toContainText(`/jardinier/badge-${theme}.svg)`);
  });
}
