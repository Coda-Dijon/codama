import { TEMPLATES, THEMES } from './helpers.ts';
import { expect, ForestPage, test } from './pages/index.ts';

/* ---------- États qui n'apparaissent qu'après une action ---------- */

test('Cartes : tout se fait au clavier, et le focus suit (RGAA 7.3, 12.8)', async ({ page, cards }) => {
  await cards.openKata('gilded-rose');
  await cards.answerButton.focus();
  await page.keyboard.press('Enter');
  await expect(cards.knewButton).toBeFocused();
  await cards.expectAccessible('Réponse affichée');

  await page.keyboard.press('Enter');
  await expect(cards.visibleQuestion).toBeFocused();
  await expect(cards.position).toHaveText(/^Carte 2 sur/);

  for (let i = 0; i < 50 && !(await cards.score.isVisible()); i++) {
    await cards.answerButton.press('Enter');
    await cards.againButton.press('Enter');
  }
  await expect(cards.score).toBeFocused();
  await cards.expectAccessible('Fin du paquet');
});

test('Flashcards : chaque thématique se choisit au clavier et ne montre que ses cartes (RGAA 7.1, 7.3)', async ({ cards }) => {
  await cards.openTopics('sql');
  await expect(cards.topicButton('sql')).toHaveAttribute('aria-pressed', 'true');
  for (const button of await cards.topicButtons.all()) {
    const topic = await cards.topicOf(button);
    await button.press('Enter');
    await expect(cards.pressedTopics).toHaveCount(1);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(cards.visibleCard).toHaveCount(1);
    await expect(cards.visibleCardOf(topic)).toHaveCount(1);
    const count = await cards.cardsOf(topic).count();
    await expect(cards.position).toHaveText(new RegExp(`^Carte 1 sur ${count}\\b`));
  }
  await cards.answerButton.press('Enter');
  await cards.expectAccessible('Réponse affichée');
});

test("Flashcards : une thématique qui ne se charge pas le dit, et une autre reprend", async ({ cards }) => {
  await cards.failTopic('sql');
  await cards.openTopics('sql');
  await expect(cards.position).toContainText('Les cartes ne se chargent pas');
  await expect(cards.answerButton).toHaveCount(0);
  await cards.expectAccessible('Cartes non chargées');
  await cards.topicButton('http').press('Enter');
  await expect(cards.visibleCardOf('http')).toHaveCount(1);
  await expect(cards.position).toHaveText(/^Carte 1 sur/);
});

test('Cartes : aucun code ne fait défiler la page à 320 px (RGAA 10.11)', async ({ cards }) => {
  await cards.resize(320);
  await cards.openTopics();
  const wide: string[] = [];
  for (const button of await cards.topicButtons.all()) {
    const topic = await cards.topicOf(button);
    await button.click();
    await expect(cards.topic(topic)).toHaveCount(1);
    wide.push(...await cards.wideCards());
  }
  expect(wide).toEqual([]);
});

for (const group of ['pousse', 'branche']) {
  test(`Arbre : les boutons « ${group} » annoncent leur état et changent le panneau (RGAA 7.1)`, async ({ tree }) => {
    await tree.open('ines');
    for (const button of await tree.showButtons(group).all()) {
      await button.press('Enter');
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(tree.pressedButtons(group)).toHaveCount(1);
      await expect(await tree.shownBy(button)).toBeVisible();
      await tree.expectAccessible(`Panneau « ${await button.innerText()} »`);
    }
  });
}

test('Arbre : nuage et bourgeon mènent à la page du kata, à la souris comme au clavier (RGAA 7.3)', async ({ page, tree }) => {
  // Chaque zone cliquable est bien celle qui reçoit le clic, sans être recouverte par une autre.
  await tree.open('ines');
  expect(await tree.coveredKatas()).toEqual([]);

  for (const kind of ['done', 'todo'] as const) {
    await tree.open('ines');
    const href = await tree.hrefOf(tree.kata(kind));
    await tree.kata(kind).click();
    await expect(page).toHaveURL(href);
  }
  await tree.open('ines');
  await tree.kataLink('Gilded Rose').press('Enter');
  await expect(page).toHaveURL('/katas/gilded-rose/');
});

test("Arbre : à la souris, l'animal, la plaque et le nom d'une branche ouvrent son détail, sans nouvel arrêt au clavier", async ({ tree }) => {
  await tree.open('ines');
  for (const branch of ['sql', 'algorithmique']) { // un animal posé sur le bois, un autre assis sur un nuage
    for (const zone of tree.branchZones(branch)) {
      await tree.branchButton('http').click();
      await expect(tree.branchDetail(branch)).toBeHidden();
      await zone.click();
      await expect(tree.branchDetail(branch)).toBeVisible();
    }
  }
  await expect(tree.branchTabStops).toHaveCount(0);
});

test('Mon arbre retenu : visite d\'un autre arbre et catalogue personnel', async ({ tree, catalogue }) => {
  await tree.remember({ 'codama:me': 'ines' });
  await tree.open('aya');
  await expect(tree.visiting('Aya')).toBeVisible();
  await tree.expectAccessible('Visite');

  await catalogue.open();
  // RGAA 3.1 : « déjà fait » ne passe pas seulement par la couleur ou l'icône.
  await expect(catalogue.facilitated.first()).toContainText('(Animé)');
  await catalogue.expectAccessible('Catalogue personnel');
});

test('Le filtre de la forêt et le thème se choisissent au clavier (RGAA 7.3)', async ({ page, forest, catalogue }) => {
  await forest.open();
  const total = await forest.trees.count();
  const active = await forest.activeTrees.count();
  expect(active).toBeLessThan(total);
  await expect(forest.visibleTrees).toHaveCount(active);
  await forest.everyoneButton.press('Enter');
  await expect(forest.everyoneButton).toHaveAttribute('aria-pressed', 'true');
  await expect(forest.visibleTrees).toHaveCount(total);
  await forest.activeButton.press('Enter');
  await expect(forest.everyoneButton).toHaveAttribute('aria-pressed', 'false');
  await expect(forest.visibleTrees).toHaveCount(active);
  await expect(forest.themePicker).toHaveValue('couchant');
  await forest.themePicker.focus();
  await page.keyboard.type('Nuit');
  await expect(forest.themePicker).toHaveValue('nuit');
  await expect(forest.root).toHaveAttribute('data-theme', 'nuit');
  await forest.expectAccessible('Forêt filtrée, de nuit');
  await catalogue.open();
  await expect(catalogue.themePicker).toHaveValue('nuit');
  await expect(catalogue.root).toHaveAttribute('data-theme', 'nuit');
});

test('Badge de profil : le code se copie au clavier, et la copie est annoncée (RGAA 7.3, 7.5)', async ({ badge }) => {
  await badge.allowClipboard();
  await badge.open('ines');
  await badge.copyButton.press('Enter');
  await expect(badge.status).toHaveText('Copié.');
  expect(await badge.clipboard()).toMatch(/^\[!\[.+\]\(https:.+\/arbre\/ines\/badge-couchant\.svg\)\]\(https:.+\/arbre\/ines\/\)$/);
  await badge.expectAccessible('Code copié');

  // Le badge suit le thème du site, ou celui de sa propre liste ; « Copié. » ne vaut alors plus.
  await expect(badge.badgeThemePicker).toHaveValue('couchant');
  await expect(badge.badgeThemeOptions).toHaveCount(3);
  for (const [list, theme, file] of [[badge.badgeThemePicker, 'nuit', 'badge.svg'], [badge.badgeThemePicker, 'sakura', 'badge-sakura.svg'], [badge.themePicker, 'nuit', 'badge.svg']] as const) {
    await list.selectOption(theme);
    await expect(badge.badgeThemePicker).toHaveValue(theme);
    await expect(badge.image).toHaveAttribute('src', new RegExp(`/arbre/ines/${file}$`));
    await expect.poll(() => badge.imageWidth()).toBe(340);
    await expect(badge.status).toHaveText('');
    await badge.copyButton.press('Enter');
    await expect(badge.status).toHaveText('Copié.');
    expect(await badge.clipboard()).toContain(`/arbre/ines/${file})](`);
  }
});

/* ---------- Ce qu'axe ne vérifie pas ---------- */

for (const path of TEMPLATES) {
  test(`Clavier : ${path}, lien d'évitement puis focus toujours visible (RGAA 10.7, 12.7, 12.8, 12.9)`, async ({ page, site }) => {
    await site.goto(path);
    await page.keyboard.press('Tab');
    await expect(site.skipLink).toBeFocused();
    await expect(site.skipLink).toBeInViewport();

    const seen = await site.focusableCount();
    let last = '';
    for (let i = 0; i < seen; i++) {
      await page.keyboard.press('Tab');
      const now = await site.focused();
      if (!now) break; // fin de page
      expect(now.outline, `Focus invisible sur ${now.html}`).toBeGreaterThanOrEqual(2);
      expect(now.at, `Piège au clavier sur ${now.html}`).not.toBe(last);
      last = now.at;
    }
    expect(last).not.toBe('');
  });

  test(`Zoom : ${path} tient dans 320 px, même avec un texte espacé (RGAA 10.11, 10.12)`, async ({ site }) => {
    await site.resize(320, 640);
    await site.goto(path);
    expect(await site.overflow(), 'Défilement horizontal à 320 px').toBeLessThanOrEqual(0);
    expect(await site.brokenWords(), 'Mots coupés en deux').toEqual([]);
    await site.spaceText();
    expect(await site.overflow(), 'Défilement horizontal avec le texte espacé').toBeLessThanOrEqual(0);
    expect(await site.cutTexts(), 'Texte coupé').toEqual([]);
    await site.expectAccessible(`${path} à 320 px`);
  });
}

test('RGAA 3.2, 3.3 : le texte et le focus se détachent des décors de l\'arbre', async ({ tree }) => {
  await tree.open('ines');
  for (const theme of THEMES) {
    await tree.useTheme(theme);
    const ratios = await tree.contrasts();
    expect(ratios.text.filter(([, r]) => r < 4.5), `Texte de l'arbre, ${theme}`).toEqual([]);
    expect(ratios.focus.filter(([, r]) => r < 3), `Contour du focus, ${theme}`).toEqual([]);
  }
});

test('Sans JavaScript, toute la forêt se voit, sans filtre inutile', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  const forest = new ForestPage(await context.newPage());
  await forest.open();
  await expect(forest.filter).toBeHidden();
  await expect(forest.restingTrees.first()).toBeVisible();
  await context.close();
});

for (const path of TEMPLATES) {
  test(`Aucun dessin n'est coupé par son cadre : ${path}`, async ({ site }) => {
    await site.goto(path);
    expect(await site.cutDrawings()).toEqual([]);
  });
}
