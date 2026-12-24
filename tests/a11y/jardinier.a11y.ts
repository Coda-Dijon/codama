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
  await gardener.badgeThemePicker.selectOption('nuit');
  await expect(gardener.code).toContainText('/jardinier/badge.svg');
  await expect(gardener.image).toHaveAttribute('src', /\/jardinier\/badge\.svg$/);
  await expect.poll(() => gardener.imageWidth()).toBe(340);
});
