import { expect, test } from '@playwright/test';
import { expectAccessible, remember, TEMPLATES, THEMES, useTheme } from './helpers.ts';

/* ---------- États qui n'apparaissent qu'après une action ---------- */

test('Cartes : tout se fait au clavier, et le focus suit (RGAA 7.3, 12.8)', async ({ page }) => {
  await page.goto('/katas/gilded-rose/');
  await page.getByRole('button', { name: 'Voir la réponse' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Je savais' })).toBeFocused();
  await expectAccessible(page, 'Réponse affichée');

  await page.keyboard.press('Enter');
  await expect(page.locator('[data-card]:visible h3')).toBeFocused();
  await expect(page.locator('[data-position]')).toHaveText(/^Carte 2 sur/);

  const score = page.locator('[data-score]');
  for (let i = 0; i < 50 && !(await score.isVisible()); i++) {
    await page.getByRole('button', { name: 'Voir la réponse' }).press('Enter');
    await page.getByRole('button', { name: 'À revoir' }).press('Enter');
  }
  await expect(score).toBeFocused();
  await expectAccessible(page, 'Fin du paquet');
});

test('Flashcards : chaque thématique se choisit au clavier et ne montre que ses cartes (RGAA 7.1, 7.3)', async ({ page }) => {
  await page.goto('/flashcards/#sql');
  await expect(page.locator('[data-topic-pick=sql]')).toHaveAttribute('aria-pressed', 'true');
  for (const button of await page.locator('[data-topic-pick]').all()) {
    const topic = await button.getAttribute('data-topic-pick');
    await button.press('Enter');
    await expect(page.locator('[data-topic-pick][aria-pressed=true]')).toHaveCount(1);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-card]:visible')).toHaveCount(1);
    await expect(page.locator(`[data-topic="${topic}"] [data-card]:visible`)).toHaveCount(1);
    const count = await page.locator(`[data-topic="${topic}"] [data-card]`).count();
    await expect(page.locator('[data-position]')).toHaveText(new RegExp(`^Carte 1 sur ${count}\\b`));
  }
  await page.getByRole('button', { name: 'Voir la réponse' }).press('Enter');
  await expectAccessible(page, 'Réponse affichée');
});

test("Flashcards : une thématique qui ne se charge pas le dit, et une autre reprend", async ({ page }) => {
  await page.route('**/flashcards/sql.json', (r) => r.abort());
  await page.goto('/flashcards/#sql');
  await expect(page.locator('[data-position]')).toContainText('Les cartes ne se chargent pas');
  await expect(page.getByRole('button', { name: 'Voir la réponse' })).toHaveCount(0);
  await expectAccessible(page, 'Cartes non chargées');
  await page.locator('[data-topic-pick=http]').press('Enter');
  await expect(page.locator('[data-topic=http] [data-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-position]')).toHaveText(/^Carte 1 sur/);
});

test('Cartes : aucun code ne fait défiler la page à 320 px (RGAA 10.11)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/flashcards/');
  const wide: string[] = [];
  for (const topic of await page.locator('[data-topic-pick]').all()) {
    const id = await topic.getAttribute('data-topic-pick');
    await topic.click();
    await expect(page.locator(`[data-topic="${id}"]`)).toHaveCount(1);
    wide.push(...await page.locator('[data-card]').evaluateAll((cards) => cards.filter((card) => {
      const all = [card, ...card.querySelectorAll('[data-answer]')] as HTMLElement[];
      const before = all.map((n) => n.hidden);
      all.forEach((n) => { n.hidden = false; });
      const over = document.documentElement.scrollWidth > innerWidth;
      all.forEach((n, i) => { n.hidden = before[i]!; });
      return over;
    }).map((card) => (card as HTMLElement).dataset.card!)));
  }
  expect(wide).toEqual([]);
});

for (const group of ['pousse', 'branche']) {
  test(`Arbre : les boutons « ${group} » annoncent leur état et changent le panneau (RGAA 7.1)`, async ({ page }) => {
    await page.goto('/arbre/ines/');
    for (const button of await page.locator(`[data-show][data-group="${group}"]`).all()) {
      await button.press('Enter');
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator(`[data-group="${group}"][aria-pressed=true]`)).toHaveCount(1);
      await expect(page.locator(`#${await button.getAttribute('data-show')}`)).toBeVisible();
      await expectAccessible(page, `Panneau « ${await button.innerText()} »`);
    }
  });
}

test('Arbre : nuage et bourgeon mènent à la page du kata, à la souris comme au clavier (RGAA 7.3)', async ({ page }) => {
  const open = async () => {
    await page.goto('/arbre/ines/');
    return page.locator('[data-panel=pousse]:visible .tree');
  };
  // Chaque zone cliquable est bien celle qui reçoit le clic, sans être recouverte par une autre.
  const tree = await open();
  const covered = await tree.locator('a > rect').evaluateAll((rects) => rects.filter((r) => {
    r.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const { x, y, width, height } = r.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2)?.closest('a') !== r.closest('a');
  }).map((r) => r.closest('a')!.textContent));
  expect(covered).toEqual([]);

  for (const zone of ['a.done > rect', 'a.todo > rect']) {
    const target = (await open()).locator(zone).first();
    const href = await target.evaluate((r) => r.closest('a')!.getAttribute('href')!);
    await target.click();
    await expect(page).toHaveURL(href);
  }
  const link = (await open()).getByRole('link', { name: /^Gilded Rose, / });
  await link.press('Enter');
  await expect(page).toHaveURL('/katas/gilded-rose/');
});

test("Arbre : à la souris, l'animal, la plaque et le nom d'une branche ouvrent son détail, sans nouvel arrêt au clavier", async ({ page }) => {
  await page.goto('/arbre/ines/');
  const tree = page.locator('[data-panel=pousse]:visible .tree');
  for (const branch of ['sql', 'algorithmique']) { // un animal posé sur le bois, un autre assis sur un nuage
    for (const zone of ['.animal', '.plaque', 'text >> nth=0']) {
      await page.locator('[data-show=branche-http]').click();
      await expect(page.locator(`#branche-${branch}`)).toBeHidden();
      await tree.locator(`[data-branch=${branch}]`).locator(zone).click();
      await expect(page.locator(`#branche-${branch}`)).toBeVisible();
    }
  }
  await expect(tree.locator('[data-branch] :is(a, button, [tabindex])')).toHaveCount(0);
});

test('Mon arbre retenu : visite d\'un autre arbre et catalogue personnel', async ({ page }) => {
  await remember(page, { 'codama:me': 'ines' });
  await page.goto('/arbre/aya/');
  await expect(page.getByText("Tu visites l'arbre de Aya")).toBeVisible();
  await expectAccessible(page, 'Visite');

  await page.goto('/katas/');
  // RGAA 3.1 : « déjà fait » ne passe pas seulement par la couleur ou l'icône.
  await expect(page.locator('[data-done="fruit"]').first()).toContainText('(Animé)');
  await expectAccessible(page, 'Catalogue personnel');
});

test('Le filtre de la forêt et le thème se choisissent au clavier (RGAA 7.3)', async ({ page }) => {
  await page.goto('/');
  const trees = page.locator('.forest li');
  const total = await trees.count();
  const active = await page.locator('.forest li:not([data-resting])').count();
  expect(active).toBeLessThan(total);
  await expect(page.locator('.forest li:visible')).toHaveCount(active);
  const everyone = page.getByRole('button', { name: 'Toute la forêt' });
  await everyone.press('Enter');
  await expect(everyone).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.forest li:visible')).toHaveCount(total);
  await page.getByRole('button', { name: 'Actifs' }).press('Enter');
  await expect(everyone).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.forest li:visible')).toHaveCount(active);
  const themes = page.getByRole('combobox', { name: 'Thème', exact: true });
  await expect(themes).toHaveValue('couchant');
  await themes.focus();
  await page.keyboard.type('Nuit');
  await expect(themes).toHaveValue('nuit');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nuit');
  await expectAccessible(page, 'Forêt filtrée, de nuit');
  await page.goto('/katas/');
  await expect(themes).toHaveValue('nuit');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'nuit');
});

test('Badge de profil : le code se copie au clavier, et la copie est annoncée (RGAA 7.3, 7.5)', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/arbre/ines/badges/');
  await page.getByRole('button', { name: 'Copier le code' }).press('Enter');
  await expect(page.getByRole('status')).toHaveText('Copié.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^\[!\[.+\]\(https:.+\/arbre\/ines\/badge-couchant\.svg\)\]\(https:.+\/arbre\/ines\/\)$/);
  await expectAccessible(page, 'Code copié');

  // Le badge suit le thème du site, ou celui de sa propre liste ; « Copié. » ne vaut alors plus.
  const pick = page.getByRole('combobox', { name: 'Thème du badge' });
  const site = page.getByRole('combobox', { name: 'Thème', exact: true });
  const image = page.getByRole('img', { name: /Aperçu du badge/ });
  await expect(pick).toHaveValue('couchant');
  await expect(pick.locator('option')).toHaveCount(3);
  for (const [list, theme, file] of [[pick, 'nuit', 'badge.svg'], [pick, 'sakura', 'badge-sakura.svg'], [site, 'nuit', 'badge.svg']] as const) {
    await list.selectOption(theme);
    await expect(pick).toHaveValue(theme);
    await expect(image).toHaveAttribute('src', new RegExp(`/arbre/ines/${file}$`));
    await expect.poll(() => image.evaluate((n) => (n as HTMLImageElement).complete && (n as HTMLImageElement).naturalWidth)).toBe(340);
    await expect(page.getByRole('status')).toHaveText('');
    await page.getByRole('button', { name: 'Copier le code' }).press('Enter');
    await expect(page.getByRole('status')).toHaveText('Copié.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`/arbre/ines/${file})](`);
  }
});

/* ---------- Ce qu'axe ne vérifie pas ---------- */

for (const path of TEMPLATES) {
  test(`Clavier : ${path}, lien d'évitement puis focus toujours visible (RGAA 10.7, 12.7, 12.8, 12.9)`, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Aller au contenu' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    const seen = await page.evaluate(() => document.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]').length);
    let last = '';
    for (let i = 0; i < seen; i++) {
      await page.keyboard.press('Tab');
      const now = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (el === document.body) return null;
        const s = getComputedStyle(el);
        const list = [...document.querySelectorAll('*')];
        return { at: String(list.indexOf(el)), html: el.outerHTML.slice(0, 120), outline: s.outlineStyle === 'none' ? 0 : parseFloat(s.outlineWidth) };
      });
      if (!now) break; // fin de page
      expect(now.outline, `Focus invisible sur ${now.html}`).toBeGreaterThanOrEqual(2);
      expect(now.at, `Piège au clavier sur ${now.html}`).not.toBe(last);
      last = now.at;
    }
    expect(last).not.toBe('');
  });

  test(`Zoom : ${path} tient dans 320 px, même avec un texte espacé (RGAA 10.11, 10.12)`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(await overflow(), 'Défilement horizontal à 320 px').toBeLessThanOrEqual(0);
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll('h1,h2,h3,th,td')].flatMap((el) => [...el.childNodes].filter((n) => n instanceof Text).flatMap((n) =>
        [...n.data.matchAll(/\p{L}+/gu)].filter((m) => {
          const range = document.createRange();
          range.setStart(n, m.index);
          range.setEnd(n, m.index + m[0].length);
          return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1;
        }).map((m) => m[0]))));
    expect(broken, 'Mots coupés en deux').toEqual([]);
    await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
    expect(await overflow(), 'Défilement horizontal avec le texte espacé').toBeLessThanOrEqual(0);
    const cut = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a,button,p,h1,h2,h3,li,span')]
        .filter((el) => el.offsetParent && !el.closest('.sr') && getComputedStyle(el).overflow === 'hidden' && el.scrollHeight > el.clientHeight + 1)
        .map((el) => el.outerHTML.slice(0, 120)));
    expect(cut, 'Texte coupé').toEqual([]);
    await expectAccessible(page, `${path} à 320 px`);
  });
}

test('RGAA 3.2, 3.3 : le texte et le focus se détachent des décors de l\'arbre', async ({ page }) => {
  await page.goto('/arbre/ines/');
  for (const theme of THEMES) {
    await useTheme(page, theme);
    // axe ne sait pas mesurer un texte SVG posé sur un dessin.
    const ratios = await page.evaluate(() => {
      const css = getComputedStyle(document.documentElement);
      const light = (name: string) => {
        const hex = css.getPropertyValue(name).trim().replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3');
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const ratio = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
      return {
        text: ['--s1', '--s2', '--s3', '--h1', '--h2', '--card'].map((bg) => [bg, ratio('--ink', bg)] as const),
        focus: ['--bg', '--card', '--soft'].map((bg) => [bg, ratio('--us', bg)] as const),
      };
    });
    expect(ratios.text.filter(([, r]) => r < 4.5), `Texte de l'arbre, ${theme}`).toEqual([]);
    expect(ratios.focus.filter(([, r]) => r < 3), `Contour du focus, ${theme}`).toEqual([]);
  }
});

test('Sans JavaScript, toute la forêt se voit, sans filtre inutile', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('[data-filter]')).toBeHidden();
  await expect(page.locator('.forest [data-resting]').first()).toBeVisible();
  await context.close();
});

for (const path of TEMPLATES) {
  test(`Aucun dessin n'est coupé par son cadre : ${path}`, async ({ page }) => {
    await page.goto(path);
    const cut = await page.locator('main svg.px').evaluateAll((list) => (list as SVGSVGElement[]).filter((s) => s.checkVisibility()).flatMap((s) => {
      const use = s.querySelector('use')!;
      if (use.getAttribute('href')!.startsWith('#bg-')) return []; // un ciel, fait pour déborder
      const [a, b] = [use.getBBox(), s.viewBox.baseVal];
      const out = Math.max(b.x - a.x, b.y - a.y, a.x + a.width - b.x - b.width, a.y + a.height - b.y - b.height);
      return out > 0.01 ? [`${use.getAttribute('href')} dépasse de ${out.toFixed(1)}`] : [];
    }));
    expect([...new Set(cut)]).toEqual([]);
  });
}
