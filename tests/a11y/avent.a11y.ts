import { expect, test } from './pages/index.ts';

/** Le thème Codadvent débloqué, et le thème choisi. */
const unlocked = (theme = 'codadvent') => ({ 'codama:codadvent': '1', 'codama:theme': theme });

test("Codadvent : l'arbre retenu d'une personne finisher le débloque, au clavier, et il reste", async ({ tree, spores, catalogue }) => {
  await tree.open('zoe');
  await expect(tree.codadventButton).toBeHidden(); // visiter ne suffit pas
  await expect(tree.themeOptions).toHaveCount(3);
  await tree.mineButton.press('Enter');
  await tree.codadventButton.press('Enter');
  await expect(tree.root).toHaveAttribute('data-theme', 'codadvent');
  await expect(tree.themePicker).toHaveValue('codadvent');
  await spores.stopButton.press('Enter');
  await tree.expectAccessible('Arbre à l\'envers');
  await catalogue.open();
  await expect(catalogue.root).toHaveAttribute('data-theme', 'codadvent');
  await expect(catalogue.themePicker).toHaveValue('codadvent');
});

test('Codadvent : sans avoir fini, le thème reste fermé', async ({ forest, tree }) => {
  await forest.open();
  await forest.store({ 'codama:me': 'elias', 'codama:theme': 'codadvent' });
  await tree.open('elias');
  await expect(tree.root).not.toHaveAttribute('data-theme', 'codadvent');
  await expect(tree.themeOptions).toHaveCount(3);
});

for (const name of ['couchant', 'codadvent']) {
  test(`Arbre, thème ${name} : la bulle d'un kata contient son texte, à la souris (RGAA 10.13)`, async ({ page, tree }) => {
    await tree.remember(unlocked(name));
    await tree.open('ines');
    for (const [kind, n] of [['done', 0], ['todo', 0], ['done', 3], ['todo', 5]] as const) {
      await tree.kata(kind, n).hover();
      await expect(tree.visibleTip).toHaveCount(1);
      expect((await tree.tipSpill(tree.visibleTip)).text).toBeLessThanOrEqual(0);
      await page.keyboard.press('Escape');
      await expect(tree.visibleTip).toHaveCount(0);
      await page.mouse.move(0, 0);
    }
  });
}

test("Codadvent : à l'envers, le nom, le degré et le compte d'une branche restent dans l'ordre, sans se toucher", async ({ tree }) => {
  await tree.remember(unlocked());
  await tree.open('ines');
  expect(await tree.misorderedBranches()).toEqual([]);
});

test('Badge finisher : proposé aux finishers, et remplacé par Nuit chez les autres', async ({ badge }) => {
  await badge.remember({ 'codama:me': 'zoe', ...unlocked() });
  await badge.open('zoe');
  await expect(badge.finisherTitle).toBeVisible();
  await expect(badge.code).toContainText('/arbre/zoe/badge-codadvent.svg)');
  await expect.poll(() => badge.imageWidth()).toBe(340);
  await badge.open('ines');
  await expect(badge.code).toContainText('/arbre/ines/badge.svg)');
});

for (const path of ['/', '/arbre/zoe/', '/arbre/zoe/badges/', '/arbre/zoe/carnet/']) {
  test(`Codadvent : ${path} tient dans 320 px, même avec un texte espacé`, async ({ site }) => {
    await site.remember({ 'codama:me': 'zoe', ...unlocked() });
    await site.resize(320, 640);
    await site.goto(path);
    expect(await site.overflow()).toBeLessThanOrEqual(0);
    await site.spaceText();
    expect(await site.overflow()).toBeLessThanOrEqual(0);
  });
}

for (const name of ['couchant', 'codadvent']) {
  test(`Guirlande, thème ${name} : cliquer sur une ampoule ouvre son chapitre`, async ({ page, tree }) => {
    await tree.remember(unlocked(name));
    await tree.stubCalendar();
    for (const n of [0, 12, 24]) {
      await tree.open('zoe');
      await tree.bulbs.nth(n).click();
      await expect(page).toHaveURL(`https://codadvent.fr/?day=${n}`);
    }
  });
}

for (const name of ['couchant', 'codadvent']) {
  test(`Guirlande, thème ${name} : la bulle nomme le jour, à la souris et au clavier, et Échap la ferme (RGAA 10.13)`, async ({ page, tree }) => {
    await tree.remember(unlocked(name));
    await tree.open('zoe');
    for (const n of [0, 5, 14, 24]) {
      const bulb = tree.bulbs.nth(n);
      await bulb.hover();
      await expect(tree.tipOf(bulb)).toBeVisible();
      await expect(tree.tipOf(bulb)).toContainText(`Jour ${n} : `);
      const spill = await tree.tipSpill(tree.tipOf(bulb));
      expect(spill.text).toBeLessThanOrEqual(0);
      expect(spill.bubble).toBeLessThanOrEqual(0);
      await page.keyboard.press('Escape');
      await expect(tree.tipOf(bulb)).toBeHidden();
    }
    await page.mouse.move(0, 0);
    await tree.bulbs.nth(3).focus();
    await page.keyboard.press('Tab');
    await expect(tree.tipOf(tree.bulbs.nth(4))).toBeVisible();
    await expect(tree.visibleTips).toHaveCount(1);
  });
}

test('Spores : elles flottent sans gêner les clics, et le bouton les arrête pour de bon (RGAA 13.8)', async ({ page, forest, catalogue, spores }) => {
  await forest.open();
  await expect(spores.layer).toHaveCount(0);
  await expect(spores.button).toHaveCount(0);
  await forest.store(unlocked());
  await page.reload();
  await expect(spores.layer).toBeVisible();
  expect(await spores.movingCount()).toBe(3);
  await spores.stopButton.click();
  await expect(spores.layer).toHaveCount(0);
  expect(await spores.movingCount()).toBe(0);
  await catalogue.open();
  await expect(spores.layer).toHaveCount(0);
  await spores.restartButton.click();
  await expect(spores.layer).toBeVisible();
  await catalogue.themePicker.selectOption('nuit');
  await expect(spores.layer).toBeHidden();
  await expect(spores.button).toBeHidden();
});

test('Spores : aucune si le système demande moins d\'animations (RGAA 13.8)', async ({ forest, spores }) => {
  await forest.reduceMotion();
  await forest.remember(unlocked());
  await forest.open();
  await expect(spores.layer).toBeHidden();
  await expect(spores.button).toBeHidden();
});

test("Changer d'arbre : proposé dès qu'un arbre est retenu, jusqu'à celui d'une autre personne", async ({ page, tree, myTree }) => {
  await tree.open('elias');
  await expect(tree.changeTree).toBeHidden(); // aucun arbre retenu : le bouton « C'est mon arbre » suffit
  await tree.store({ 'codama:me': 'elias' });
  for (const path of ['/arbre/elias/', '/arbre/elias/badges/', '/arbre/elias/carnet/', '/arbre/zoe/']) {
    await tree.goto(path);
    await expect(tree.changeTree).toBeVisible();
  }
  await tree.changeTree.press('Enter');
  await expect(page).toHaveURL(/\/moi\/$/);
  await myTree.person('Zoé').click();
  await expect(page).toHaveURL(/\/arbre\/zoe\/$/);
  await expect(tree.notYou).toBeVisible();
  await expect(tree.codadventButton).toBeVisible();
});
