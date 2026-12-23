import { globSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('Jardinier·e : aucune page ne montre le chemin', () => {
  const leaks = globSync('**/*.html', { cwd: 'dist' }).filter((f) => !f.startsWith('jardinier') && /href="[^"]*\/jardinier\//.test(readFileSync(`dist/${f}`, 'utf8')));
  expect(leaks).toEqual([]);
  expect(readFileSync('dist/jardinier/index.html', 'utf8')).toContain('content="noindex"');
});

test('Jardinier·e : taper le mot ouvre la cabane, et le badge suit le thème choisi', async ({ page }) => {
  await page.goto('/katas/');
  await page.keyboard.type('jardinier');
  await expect(page).toHaveURL(/\/jardinier\/?$/);
  await page.getByLabel('Thème du badge').selectOption('nuit');
  await expect(page.locator('#code-badge')).toContainText('/jardinier/badge.svg');
  const badge = page.locator('[data-badge]');
  await expect(badge).toHaveAttribute('src', /\/jardinier\/badge\.svg$/);
  await expect.poll(() => badge.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(340);
});
