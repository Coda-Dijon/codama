import { expect, type Page, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { remember, TEMPLATES } from './helpers.ts';
import { CACHETTES, CODE, expectAccessible, hidden, panel, resume, saved, start, type, WHERE } from './jeu.ts';

const everyone = CACHETTES.map((c) => c.branche);

test('Sans le code : aucun fichier du jeu, trois thèmes, rien de visible', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/jeu/')) asked.push(r.url()); });
  for (const path of TEMPLATES) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('.themes option')).toHaveCount(3);
    await expect(page.locator('[data-cachette]:visible')).toHaveCount(0);
  }
  expect(asked).toEqual([]);
});

test('Le jeu entier pèse moins de 15 Ko compressés', () => {
  const files = readdirSync('dist/assets/jeu');
  expect(files.length).toBeGreaterThan(3);
  expect(files.reduce((n, f) => n + gzipSync(readFileSync(`dist/assets/jeu/${f}`)).length, 0) / 1024).toBeLessThan(15);
});

test('Rien ne se lance avec une séquence fausse, dans un champ ou avec Ctrl', async ({ page }) => {
  await page.goto('/moi/');
  await type(page, [...CODE.slice(0, 9), 'c']);
  await type(page, [...CODE.slice(0, 5), 'x', ...CODE.slice(5)]);
  await type(page, [...CODE.slice(0, 9), 'Control+a']);
  await page.evaluate(() => { document.querySelector('main')!.insertAdjacentHTML('beforeend', '<input id="champ">'); });
  await page.locator('#champ').focus();
  await type(page);
  await page.waitForTimeout(300);
  await expect(panel(page)).toHaveCount(0);
  expect(await page.locator('script[src*="/jeu/"]').count()).toBe(0);
});

test('Une flèche de trop au début, ou les majuscules, ne gênent pas', async ({ page }) => {
  await page.goto('/moi/');
  await type(page, ['ArrowUp', ...CODE.slice(0, 8), 'B', 'A']);
  await expect(panel(page).getByRole('status')).toHaveText('Ils se sont cachés dans tout le site. 0 sur 9');
});

for (const path of ['/', '/arbre/hugo/']) {
  test(`Au doigt : huit tapotements sur le kodama de ${path}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 }, baseURL: baseURL! });
    const page = await context.newPage();
    await page.goto(path);
    const kodama = page.locator('[data-kodama]:visible');
    for (let i = 0; i < 7; i++) await kodama.tap();
    await page.waitForTimeout(200);
    await expect(panel(page)).toHaveCount(0);
    await kodama.tap();
    await expect(panel(page)).toContainText('0 sur 9');
    await context.close();
  });
}

for (const { branche, replique } of CACHETTES) {
  test(`Cachette ${branche} : accessible, dégagée, trouvée au clavier`, async ({ page }) => {
    await resume(page, []);
    for (const width of [1280, 390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(WHERE[branche]!);
      await expect(hidden(page)).toHaveCount(1);
      await expectAccessible(page, `${branche} à ${width} px`);
      const report = await hidden(page).evaluate((b) => {
        const box = b.getBoundingClientRect();
        const cut = (r: DOMRect) => r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom;
        const over: string[] = [];
        const walk = document.createTreeWalker(document.querySelector('.wrap')!, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(walk.currentNode);
          if (walk.currentNode.textContent!.trim() && [...range.getClientRects()].some(cut)) over.push(walk.currentNode.textContent!);
        }
        document.querySelectorAll('.wrap a, .wrap button').forEach((n) => { if (n !== b && cut(n.getBoundingClientRect())) over.push(n.outerHTML.slice(0, 80)); });
        return { over, size: Math.min(box.width, box.height), inLink: Boolean(b.closest('a')), wide: document.documentElement.scrollWidth - innerWidth };
      });
      expect(report.over, `Recouvert à ${width} px`).toEqual([]);
      expect(report.size).toBeGreaterThanOrEqual(44);
      expect(report.inLink).toBe(false);
      expect(report.wide, `Défilement horizontal à ${width} px`).toBeLessThanOrEqual(0);
    }
    await hidden(page).press('Enter');
    await expect(panel(page).getByRole('status')).toHaveText(`${replique.replaceAll('`', '')} 1 sur 9`);
    await expect(hidden(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Un indice' })).toBeFocused();
    await expectAccessible(page, `${branche} trouvé`);
  });
}

test('Les indices ne parlent que des animaux encore cachés, un autre à chaque clic', async ({ page }) => {
  await resume(page, everyone.slice(0, 7));
  await page.goto('/moi/');
  await panel(page).getByRole('button', { name: /Cache-cache/ }).press('Enter');
  const texts: string[] = [];
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Un indice' }).press('Enter');
    texts.push((await panel(page).getByRole('status').textContent())!);
  }
  expect(texts).toEqual([CACHETTES[7]!.indice, CACHETTES[8]!.indice, CACHETTES[7]!.indice]);
});

test("Un animal caché quitte les grands arbres, un animal trouvé y revient", async ({ page }) => {
  await resume(page, ['sql']);
  await page.goto('/arbre/ines/');
  const tree = page.locator('[data-panel=pousse]:visible .tree');
  await expect(tree.locator('[data-animal]:visible')).toHaveCount(1);
  await expect(tree.locator('[data-animal=sql]')).toBeVisible();
  expect((await saved(page)).arbre).toBe('ines');
});

test('Échap met en pause, le code reprend, Arrêter efface', async ({ page }) => {
  await resume(page, ['sql']);
  await page.goto('/arbre/ines/');
  const animals = page.locator('[data-panel=pousse]:visible [data-animal]:visible');
  await expect(animals).toHaveCount(1);
  await panel(page).getByRole('button', { name: /Cache-cache/ }).focus();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator('#contenu')).toBeFocused();
  await expect(animals).not.toHaveCount(1);

  await page.goto('/regles/');
  await expect(hidden(page)).toHaveCount(0);
  await expect(page.locator('script[src*="/jeu/"]')).toHaveCount(0);
  await type(page);
  await expect(panel(page).getByRole('status')).toHaveText('La partie reprend. 1 sur 9');
  await expect(hidden(page)).toHaveCount(1);

  await page.getByRole('button', { name: 'Arrêter le jeu' }).press('Enter');
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator('#contenu')).toBeFocused();
  expect(await saved(page)).toBeNull();
  await type(page);
  await expect(panel(page)).toContainText('0 sur 9');
});

test('Le code tapé pendant que le jeu se charge compte quand même', async ({ page }) => {
  await page.goto('/moi/');
  await page.evaluate(() => localStorage.setItem('codama:jeu', '{"pause":false'));
  let load = () => {};
  const typed = new Promise<void>((done) => { load = done; });
  await page.route('**/cachettes.json', async (r) => { await typed; await r.continue(); });
  await page.goto('/regles/', { waitUntil: 'domcontentloaded' });
  await type(page);
  await expect(panel(page)).toHaveCount(0);
  load();
  await expect(panel(page)).toContainText('0 sur 9');
});

for (const broken of ['{"pause":false', 'null', '12', '{"pause":false,"trouves":"x","arbre":"../../"}', '{"trouves":["dahu","sql","sql"],"pause":true}']) {
  test(`État abîmé (${broken}) : la page marche et le code relance une partie`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/moi/');
    await page.evaluate((v) => localStorage.setItem('codama:jeu', v), broken);
    await page.goto('/regles/');
    await type(page);
    await expect(panel(page)).toContainText(/[01] sur 9/);
    await expect(hidden(page)).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test('Stockage bloqué : le panneau le dit, aucune partie ne commence', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('bloqué', 'SecurityError'); } }));
  await page.goto('/regles/');
  await type(page);
  await expect(panel(page).getByRole('status')).toContainText('bloque le stockage');
  await expect(hidden(page)).toHaveCount(0);
  await expectAccessible(page, 'Stockage bloqué');
  await page.getByRole('button', { name: 'Fermer' }).press('Enter');
  await expect(panel(page)).toHaveCount(0);
});

for (const width of [1280, 320]) {
  test(`Le panneau tient dans ${width} px, sans couvrir le pied de page ni le focus`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await start(page, '/katas/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.evaluate(() => { document.activeElement instanceof HTMLElement && document.activeElement.blur(); scrollTo(0, 0); });
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press('Tab');
      // Le défilement est doux : on attend qu'il se pose.
      await expect.poll(() => page.evaluate(() => {
        const f = document.activeElement!, p = document.querySelector('.jeu')!;
        const [a, b] = [f.getBoundingClientRect(), p.getBoundingClientRect()];
        return !p.contains(f) && a.bottom > b.top + 1 && a.top < b.bottom && a.right > b.left && a.left < b.right ? f.outerHTML.slice(0, 100) : '';
      })).toBe('');
    }
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' }));
    expect(await page.evaluate(() => document.querySelector('.jeu')!.getBoundingClientRect().top - document.querySelector('footer')!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(-1);
  });
}

/* ---------- La fête et le thème secret ---------- */

const theme = (page: Page) => page.getByRole('combobox', { name: 'Thème', exact: true });

/** Toute la partie, au clavier, de page en page. */
async function playAll(page: Page, where = WHERE) {
  for (const [i, { branche }] of CACHETTES.entries()) {
    await page.goto(where[branche]!);
    await hidden(page).press('Enter');
    await expect(panel(page)).toContainText(`${i + 1} sur 9`);
  }
  await expect(panel(page).getByRole('status')).toContainText('Tout le monde est rentré !');
  await expect(page.getByRole('button', { name: 'Voir la fête' })).toBeFocused();
  await page.keyboard.press('Enter');
}

for (const [who, me, home] of [['avec un arbre retenu', 'camille', '/arbre/camille/'], ['sans arbre retenu, chez le dernier visité', '', '/arbre/hugo/']] as const) {
  test(`Une partie complète au clavier, ${who}`, async ({ page }) => {
    test.slow();
    await page.goto('/moi/');
    await page.evaluate((v) => v && localStorage.setItem('codama:me', v), me);
    await start(page, '/arbre/ines/');
    await playAll(page);
    await expect(page).toHaveURL(home);
    await expect(panel(page).getByRole('status')).toContainText('Thème Cartouche débloqué');
    await expect(page.locator('.tree:visible .jeu-danse')).toHaveCount(9);
    await expectAccessible(page, 'Fête');

    // Rien ne change sans qu'on le demande.
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'cartouche');
    await page.getByRole('button', { name: "L'essayer" }).press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'cartouche');
    await expect(theme(page)).toHaveValue('cartouche');
    await page.getByRole('button', { name: 'Fermer' }).press('Enter');
    await expect(panel(page)).toHaveCount(0);

    // La partie est finie, le thème reste ; refaire le code en lance une nouvelle.
    expect(await saved(page)).toBeNull();
    await page.goto('/regles/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'cartouche');
    await expect(theme(page)).toHaveValue('cartouche');
    await expect(hidden(page)).toHaveCount(0);
    await type(page);
    await expect(panel(page)).toContainText('0 sur 9');
    await expect(theme(page)).toHaveValue('cartouche');
  });
}

for (const [why, state] of [['sans aucun arbre', {}], ["quand l'arbre retenu a disparu", { arbre: 'parti' }]] as const) {
  test(`La fête a lieu sur l'accueil ${why}`, async ({ page }) => {
    await resume(page, everyone.filter((b) => b !== 'tdd'), state);
    await page.goto('/');
    await hidden(page).press('Enter');
    await page.getByRole('button', { name: 'Voir la fête' }).press('Enter');
    await expect(panel(page).getByRole('status')).toContainText('Thème Cartouche débloqué');
    await expect(page).toHaveURL('/');
    await expect(page.locator('main .jeu-danse')).toHaveCount(9);
    await expectAccessible(page, "Fête à l'accueil");
  });
}

test('Le thème secret ne marche que débloqué', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('codama:theme', 'cartouche'));
  await page.goto('/regles/');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'cartouche');
  await expect(theme(page).locator('option')).toHaveCount(3);
});

test('Débloqué, le thème secret sert aussi au badge de profil', async ({ page }) => {
  const badge = page.getByRole('combobox', { name: 'Thème du badge' });
  const image = page.getByRole('img', { name: /Aperçu du badge/ });
  await remember(page, { 'codama:secret': '1', 'codama:theme': 'cartouche' });
  await page.goto('/arbre/ines/badges/');
  await expect(badge.locator('option')).toHaveCount(4);
  await expect(badge).toHaveValue('cartouche');
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((n) => (n as HTMLImageElement).naturalWidth)).toBe(340);
  await expect(page.locator('#code-badge')).toContainText('/arbre/ines/badge-cartouche.svg)');
  // Le site peut garder un autre thème.
  await theme(page).selectOption('sakura');
  await badge.selectOption('cartouche');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sakura');
  await expect(page.locator('#code-badge')).toContainText('/arbre/ines/badge-cartouche.svg)');
});

for (const path of TEMPLATES) {
  test(`Thème Cartouche, avec son filtre et son choix dans la liste : ${path}`, async ({ page }) => {
    await remember(page, { 'codama:secret': '1', 'codama:theme': 'cartouche' });
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(theme(page)).toHaveValue('cartouche');
      await expectAccessible(page, `${path} à ${width} px`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
}

/* ---------- Le mouvement ---------- */

const sky = (page: Page) => page.locator('.jeu-ciel');

for (const path of ['/regles/', '/arbre/hugo/']) {
  test(`Départ sur ${path} : tous traversent l'écran, puis tout se calme`, async ({ page }) => {
    await start(page, path);
    await expect(sky(page).locator('svg')).toHaveCount(9);
    // Leur petit saut sort du cadre du dessin : il ne doit pas leur couper la tête.
    expect(await sky(page).locator('svg').evaluateAll((list) => list.filter((n) => getComputedStyle(n).overflow !== 'visible').length)).toBe(0);
    await expect(page.locator('.jeu-tremble')).toHaveCount(path === '/regles/' ? 0 : 1);
    expect(await page.evaluate(() => Math.max(...document.getAnimations().filter((a) => a.effect!.getTiming().iterations !== Infinity).map((a) => Number(a.effect!.getComputedTiming().endTime))))).toBeLessThanOrEqual(5000);
    await expect(sky(page)).toHaveCount(0);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
}

test('La fête : tous les danseurs dans le cadre, une pluie de 5 secondes au plus', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await resume(page, everyone, { arbre: 'hugo', fete: true });
    await page.goto('/arbre/hugo/');
    await expect(sky(page).locator('svg')).toHaveCount(28);
    expect(await page.evaluate(() => Math.max(...document.getAnimations().map((a) => Number(a.effect!.getComputedTiming().endTime))))).toBeLessThanOrEqual(5000);
    await expect(sky(page)).toHaveCount(0, { timeout: 15_000 }); // la durée est vérifiée juste au-dessus ; une machine chargée retire le calque en retard
    // Ceux du sol sont tous visibles, panneau ouvert.
    const cut = await page.locator('.tree:visible > use.jeu-danse:not([data-animal])').evaluateAll((list) => list.map((n) => n.getBoundingClientRect())
      .filter((r) => r.left < 0 || r.right > innerWidth || r.bottom > document.querySelector('.jeu')!.getBoundingClientRect().top).length);
    expect(cut, `Danseurs coupés à ${width} px`).toBe(0);
  }
});

test('Mouvement réduit : la partie reste complète, sans aucune animation', async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    new MutationObserver(() => {
      if (document.querySelector('.jeu-ciel, .jeu-tremble') || document.getAnimations().some((a) => a.constructor.name === 'CSSAnimation')) sessionStorage.setItem('mouvement', 'oui');
    }).observe(document, { subtree: true, childList: true, attributes: true });
  });
  await start(page, '/arbre/hugo/');
  await playAll(page);
  await expect(page.locator('.tree:visible .jeu-danse')).toHaveCount(9);
  expect(await page.evaluate(() => sessionStorage.getItem('mouvement'))).toBeNull();
});

/** La musique s'entend-elle ? `undefined` : aucun son n'a été créé sur la page. */
const sound = (page: Page) => page.evaluate(() => (window as unknown as { codamaSon?: AudioContext }).codamaSon?.state);
const mute = (page: Page) => page.getByRole('button', { name: 'Couper le son' });

test("La musique part avec le code et tourne de page en page jusqu'au dernier animal", async ({ page }) => {
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      Object.assign(window, { air: { loop: this.loop, seconds: this.buffer!.duration, peak: this.buffer!.getChannelData(0).reduce((max, v) => Math.max(max, Math.abs(v)), 0) } });
      return start.apply(this, args);
    };
  });
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    Object.assign(window, { notes: 0 });
    OscillatorNode.prototype.start = function (...args) {
      if (this.context instanceof AudioContext) (window as unknown as { notes: number }).notes++;
      return start.apply(this, args);
    };
  });
  const notes = () => page.evaluate(() => (window as unknown as { notes: number }).notes);
  const air = () => page.evaluate(() => (window as unknown as { air?: { loop: boolean; seconds: number; peak: number } }).air);
  await start(page);
  await expect.poll(() => sound(page)).toBe('running');
  await expect.poll(async () => (await air())?.loop).toBe(true);
  const { seconds, peak } = (await air())!;
  expect(seconds).toBeGreaterThan(10);
  expect(peak).toBeGreaterThan(0.05);
  expect(peak).toBeLessThan(0.4);
  await expectAccessible(page, 'musique en cours');

  await page.evaluate((found) => localStorage.setItem('codama:jeu', JSON.stringify({ trouves: found, pause: false, arbre: null })), everyone.filter((b) => b !== 'algorithmique'));
  await page.goto('/katas/');
  await expect(mute(page)).toBeVisible();
  expect(await notes()).toBe(0);
  await page.keyboard.press('Tab'); // au pire, elle attend le premier geste
  await expect.poll(() => sound(page)).toBe('running');
  await hidden(page).press('Enter');
  expect(await notes(), 'La fanfare du dernier attrapé').toBe(9);
  await expect(panel(page)).toContainText('9 sur 9');
  await expect.poll(() => sound(page)).toBe('suspended');
  await expect(mute(page)).toHaveCount(0);
});

test('Le son se coupe, panneau replié compris, et le reste à la page suivante', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await start(page);
  await mute(page).press('Enter');
  await expect.poll(() => sound(page)).toBe('suspended');
  await page.goto('/katas/');
  const back = page.getByRole('button', { name: 'Remettre le son' });
  await expect(back).toBeVisible();
  await hidden(page).press('Enter');
  await expect(panel(page)).toContainText('1 sur 9');
  expect(await sound(page)).toBeUndefined();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expectAccessible(page, 'son coupé');
  await back.press('Enter');
  await expect.poll(() => sound(page)).toBe('running');
  await page.keyboard.press('Escape');
  await expect.poll(() => sound(page)).toBe('suspended');
});
