import { expect, test } from '@playwright/test';
import { expectAccessible, remember } from './helpers.ts';

const theme = (page: import('@playwright/test').Page) => page.getByRole('combobox', { name: 'Thème', exact: true });

test("Codadvent : l'arbre retenu d'une personne finisher le débloque, au clavier, et il reste", async ({ page }) => {
  await page.goto('/arbre/zoe/');
  const enter = page.getByRole('button', { name: "Activer le thème Codadvent" });
  await expect(enter).toBeHidden(); // visiter ne suffit pas
  await expect(theme(page).locator('option')).toHaveCount(3);
  await page.getByRole('button', { name: "C'est mon arbre" }).press('Enter');
  await enter.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'codadvent');
  await expect(theme(page)).toHaveValue('codadvent');
  await page.getByRole('button', { name: 'Arrêter les spores' }).press('Enter');
  await expectAccessible(page, 'Arbre à l\'envers');
  await page.goto('/katas/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'codadvent');
  await expect(theme(page)).toHaveValue('codadvent');
});

test('Codadvent : sans avoir fini, le thème reste fermé', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { localStorage.setItem('codama:me', 'elias'); localStorage.setItem('codama:theme', 'codadvent'); });
  await page.goto('/arbre/elias/');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'codadvent');
  await expect(theme(page).locator('option')).toHaveCount(3);
});

for (const name of ['couchant', 'codadvent']) {
  test(`Arbre, thème ${name} : la bulle d'un kata contient son texte, à la souris (RGAA 10.13)`, async ({ page }) => {
    await remember(page, { 'codama:codadvent': '1', 'codama:theme': name });
    await page.goto('/arbre/ines/');
    const tree = page.locator('[data-panel=pousse]:visible .tree');
    for (const target of ['a.done >> nth=0', 'a.todo >> nth=0', 'a.done >> nth=3', 'a.todo >> nth=5']) {
      await tree.locator(target).locator('> rect').hover();
      const tip = tree.locator('.tip:visible');
      await expect(tip).toHaveCount(1);
      const spill = await tip.evaluate((g) => {
        const [box, words] = [g.querySelector('rect')!, g.querySelector('text')!].map((e) => e.getBoundingClientRect());
        return Math.max(box!.left - words!.left, words!.right - box!.right, box!.top - words!.top, words!.bottom - box!.bottom);
      });
      expect(spill).toBeLessThanOrEqual(0);
      await page.keyboard.press('Escape');
      await expect(tip).toHaveCount(0);
      await page.mouse.move(0, 0);
    }
  });
}

test("Codadvent : à l'envers, le nom, le degré et le compte d'une branche restent dans l'ordre, sans se toucher", async ({ page }) => {
  await remember(page, { 'codama:codadvent': '1', 'codama:theme': 'codadvent' });
  await page.goto('/arbre/ines/');
  const wrong = await page.locator('[data-panel=pousse]:visible [data-branch]').evaluateAll((groups) => groups.flatMap((g) => {
    const [name, degree, count] = [...g.querySelectorAll('text')].map((t) => { const b = t.getBoundingClientRect(); return b.top + b.height / 2; });
    return degree! - name! > 10 && count! - degree! > 10 ? [] : [g.textContent];
  }));
  expect(wrong).toEqual([]);
});

test('Badge finisher : proposé aux finishers, et remplacé par Nuit chez les autres', async ({ page }) => {
  await remember(page, { 'codama:me': 'zoe', 'codama:codadvent': '1', 'codama:theme': 'codadvent' });
  await page.goto('/arbre/zoe/badges/');
  await expect(page.getByRole('heading', { name: 'Finisher' })).toBeVisible();
  await expect(page.locator('#code-badge')).toContainText('/arbre/zoe/badge-codadvent.svg)');
  await expect.poll(() => page.getByRole('img', { name: /Aperçu du badge/ }).evaluate((n) => (n as HTMLImageElement).naturalWidth)).toBe(340);
  await page.goto('/arbre/ines/badges/');
  await expect(page.locator('#code-badge')).toContainText('/arbre/ines/badge.svg)');
});

for (const path of ['/', '/arbre/zoe/', '/arbre/zoe/badges/', '/arbre/zoe/carnet/']) {
  test(`Codadvent : ${path} tient dans 320 px, même avec un texte espacé`, async ({ page }) => {
    await remember(page, { 'codama:me': 'zoe', 'codama:codadvent': '1', 'codama:theme': 'codadvent' });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(await overflow()).toBeLessThanOrEqual(0);
    await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
    expect(await overflow()).toBeLessThanOrEqual(0);
  });
}

for (const name of ['couchant', 'codadvent']) {
  test(`Guirlande, thème ${name} : cliquer sur une ampoule ouvre son chapitre`, async ({ page }) => {
    await remember(page, { 'codama:codadvent': '1', 'codama:theme': name });
    await page.route('https://codadvent.fr/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>Calendrier</title>' }));
    for (const n of [0, 12, 24]) {
      await page.goto('/arbre/zoe/');
      await page.locator('[data-panel=pousse]:visible a.chapter').nth(n).click();
      await expect(page).toHaveURL(`https://codadvent.fr/?day=${n}`);
    }
  });
}

for (const name of ['couchant', 'codadvent']) {
  test(`Guirlande, thème ${name} : la bulle nomme le jour, à la souris et au clavier, et Échap la ferme (RGAA 10.13)`, async ({ page }) => {
    await remember(page, { 'codama:codadvent': '1', 'codama:theme': name });
    await page.goto('/arbre/zoe/');
    const bulbs = page.locator('[data-panel=pousse]:visible a.chapter');
    for (const n of [0, 5, 14, 24]) {
      await bulbs.nth(n).hover();
      const tip = bulbs.nth(n).locator('.tip');
      await expect(tip).toBeVisible();
      await expect(tip).toContainText(`Jour ${n} : `);
      const spill = await tip.evaluate((g) => {
        const [box, words, tree] = [g.querySelector('rect')!, g.querySelector('text')!, g.closest('svg')!].map((e) => e.getBoundingClientRect());
        return Math.max(box!.left - words!.left, words!.right - box!.right, box!.top - words!.top, words!.bottom - box!.bottom, tree!.left - box!.left, box!.right - tree!.right);
      });
      expect(spill).toBeLessThanOrEqual(0);
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
    }
    await page.mouse.move(0, 0);
    await bulbs.nth(3).focus();
    await page.keyboard.press('Tab');
    await expect(bulbs.nth(4).locator('.tip')).toBeVisible();
    await expect(page.locator('.tip:visible')).toHaveCount(1);
  });
}

test('Spores : elles flottent sans gêner les clics, et le bouton les arrête pour de bon (RGAA 13.8)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.spores')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /les spores/ })).toHaveCount(0);
  await page.evaluate(() => { localStorage.setItem('codama:codadvent', '1'); localStorage.setItem('codama:theme', 'codadvent'); });
  await page.reload();
  await expect(page.locator('.spores')).toBeVisible();
  const moving = () => page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && /spores|derive/.test(a.animationName)).length);
  expect(await moving()).toBe(3);
  await page.getByRole('button', { name: 'Arrêter les spores' }).click();
  await expect(page.locator('.spores')).toHaveCount(0);
  expect(await moving()).toBe(0);
  await page.goto('/katas/');
  await expect(page.locator('.spores')).toHaveCount(0);
  await page.getByRole('button', { name: 'Relancer les spores' }).click();
  await expect(page.locator('.spores')).toBeVisible();
  await theme(page).selectOption('nuit');
  await expect(page.locator('.spores')).toBeHidden();
  await expect(page.getByRole('button', { name: /les spores/ })).toBeHidden();
});

test('Spores : aucune si le système demande moins d\'animations (RGAA 13.8)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await remember(page, { 'codama:codadvent': '1', 'codama:theme': 'codadvent' });
  await page.goto('/');
  await expect(page.locator('.spores')).toBeHidden();
  await expect(page.getByRole('button', { name: /les spores/ })).toBeHidden();
});

test("Changer d'arbre : proposé dès qu'un arbre est retenu, jusqu'à celui d'une autre personne", async ({ page }) => {
  await page.goto('/arbre/elias/');
  const change = page.getByRole('link', { name: "Changer d'arbre" });
  await expect(change).toBeHidden(); // aucun arbre retenu : le bouton « C'est mon arbre » suffit
  await page.evaluate(() => localStorage.setItem('codama:me', 'elias'));
  for (const path of ['/arbre/elias/', '/arbre/elias/badges/', '/arbre/elias/carnet/', '/arbre/zoe/']) {
    await page.goto(path);
    await expect(change).toBeVisible();
  }
  await change.press('Enter');
  await expect(page).toHaveURL(/\/moi\/$/);
  await page.getByRole('button', { name: /^Zoé/ }).click();
  await expect(page).toHaveURL(/\/arbre\/zoe\/$/);
  await expect(page.getByText("Ce n'est pas toi ?")).toBeVisible();
  await expect(page.getByRole('button', { name: 'Activer le thème Codadvent' })).toBeVisible();
});
