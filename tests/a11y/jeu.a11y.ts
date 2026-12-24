import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { TEMPLATES } from './helpers.ts';
import { CODE, HIDEOUTS, WHERE } from './pages/hide-and-seek.ts';
import { expect, HideAndSeek, test } from './pages/index.ts';

const everyone = HIDEOUTS.map((c) => c.branche);
/** Le thème secret, débloqué et choisi. */
const SECRET_THEME = { 'codama:secret': '1', 'codama:theme': 'cartouche' };

test('Sans le code : aucun fichier du jeu, trois thèmes, rien de visible', async ({ game }) => {
  const asked = game.recordRequests('/jeu/');
  for (const path of TEMPLATES) {
    await game.goto(path, { waitUntil: 'networkidle' });
    await expect(game.themeOptions).toHaveCount(3);
    await expect(game.visibleHideouts).toHaveCount(0);
  }
  expect(asked).toEqual([]);
});

test('Le jeu entier pèse moins de 15 Ko compressés', () => {
  const files = readdirSync('dist/assets/jeu');
  expect(files.length).toBeGreaterThan(3);
  expect(files.reduce((n, f) => n + gzipSync(readFileSync(`dist/assets/jeu/${f}`)).length, 0) / 1024).toBeLessThan(15);
});

test('Rien ne se lance avec une séquence fausse, dans un champ ou avec Ctrl', async ({ page, game }) => {
  await game.goto('/moi/');
  await game.type([...CODE.slice(0, 9), 'c']);
  await game.type([...CODE.slice(0, 5), 'x', ...CODE.slice(5)]);
  await game.type([...CODE.slice(0, 9), 'Control+a']);
  await game.focusNewField();
  await game.type();
  await page.waitForTimeout(300);
  await expect(game.panel).toHaveCount(0);
  expect(await game.scripts.count()).toBe(0);
});

test('Une flèche de trop au début, ou les majuscules, ne gênent pas', async ({ game }) => {
  await game.goto('/moi/');
  await game.type(['ArrowUp', ...CODE.slice(0, 8), 'B', 'A']);
  await expect(game.status).toHaveText('Ils se sont cachés dans tout le site. 0 sur 9');
});

for (const path of ['/', '/arbre/hugo/']) {
  test(`Au doigt : huit tapotements sur le kodama de ${path}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 }, baseURL: baseURL! });
    const page = await context.newPage();
    const game = new HideAndSeek(page);
    await game.goto(path);
    for (let i = 0; i < 7; i++) await game.kodama.tap();
    await page.waitForTimeout(200);
    await expect(game.panel).toHaveCount(0);
    await game.kodama.tap();
    await expect(game.panel).toContainText('0 sur 9');
    await context.close();
  });
}

for (const { branche, replique } of HIDEOUTS) {
  test(`Cachette ${branche} : accessible, dégagée, trouvée au clavier`, async ({ game }) => {
    await game.resume([]);
    for (const width of [1280, 390, 320]) {
      await game.resize(width);
      await game.goto(WHERE[branche]!);
      await expect(game.hidden).toHaveCount(1);
      await game.expectAccessible(`${branche} à ${width} px`);
      const report = await game.hideoutReport();
      expect(report.over, `Recouvert à ${width} px`).toEqual([]);
      expect(report.size).toBeGreaterThanOrEqual(44);
      expect(report.inLink).toBe(false);
      expect(await game.overflow(), `Défilement horizontal à ${width} px`).toBeLessThanOrEqual(0);
    }
    await game.hidden.press('Enter');
    await expect(game.status).toHaveText(`${replique.replaceAll('`', '')} 1 sur 9`);
    await expect(game.hidden).toHaveCount(0);
    await expect(game.hintButton).toBeFocused();
    await game.expectAccessible(`${branche} trouvé`);
  });
}

test('Les indices ne parlent que des animaux encore cachés, un autre à chaque clic', async ({ game }) => {
  await game.resume(everyone.slice(0, 7));
  await game.goto('/moi/');
  await game.toggle.press('Enter');
  const texts: string[] = [];
  for (let i = 0; i < 3; i++) {
    await game.hintButton.press('Enter');
    texts.push((await game.status.textContent())!);
  }
  expect(texts).toEqual([HIDEOUTS[7]!.indice, HIDEOUTS[8]!.indice, HIDEOUTS[7]!.indice]);
});

test("Un animal caché quitte les grands arbres, un animal trouvé y revient", async ({ game, tree }) => {
  await game.resume(['sql']);
  await tree.open('ines');
  await expect(tree.visibleAnimals).toHaveCount(1);
  await expect(tree.animal('sql')).toBeVisible();
  expect((await game.saved()).arbre).toBe('ines');
});

test('Échap met en pause, le code reprend, Arrêter efface', async ({ page, game, tree }) => {
  await game.resume(['sql']);
  await tree.open('ines');
  await expect(tree.visibleAnimals).toHaveCount(1);
  await game.toggle.focus();
  await page.keyboard.press('Escape');
  await expect(game.panel).toHaveCount(0);
  await expect(game.content).toBeFocused();
  await expect(tree.visibleAnimals).not.toHaveCount(1);

  await game.goto('/regles/');
  await expect(game.hidden).toHaveCount(0);
  await expect(game.scripts).toHaveCount(0);
  await game.type();
  await expect(game.status).toHaveText('La partie reprend. 1 sur 9');
  await expect(game.hidden).toHaveCount(1);

  await game.stopButton.press('Enter');
  await expect(game.panel).toHaveCount(0);
  await expect(game.content).toBeFocused();
  expect(await game.saved()).toBeNull();
  await game.type();
  await expect(game.panel).toContainText('0 sur 9');
});

test('Le code tapé pendant que le jeu se charge compte quand même', async ({ game }) => {
  await game.goto('/moi/');
  await game.setRawSaved('{"pause":false');
  const release = await game.holdLoading();
  await game.goto('/regles/', { waitUntil: 'domcontentloaded' });
  await game.type();
  await expect(game.panel).toHaveCount(0);
  release();
  await expect(game.panel).toContainText('0 sur 9');
});

for (const broken of ['{"pause":false', 'null', '12', '{"pause":false,"trouves":"x","arbre":"../../"}', '{"trouves":["dahu","sql","sql"],"pause":true}']) {
  test(`État abîmé (${broken}) : la page marche et le code relance une partie`, async ({ game }) => {
    const errors = game.recordErrors();
    await game.goto('/moi/');
    await game.setRawSaved(broken);
    await game.goto('/regles/');
    await game.type();
    await expect(game.panel).toContainText(/[01] sur 9/);
    await expect(game.hidden).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test('Stockage bloqué : le panneau le dit, aucune partie ne commence', async ({ game }) => {
  await game.blockStorage();
  await game.goto('/regles/');
  await game.type();
  await expect(game.status).toContainText('bloque le stockage');
  await expect(game.hidden).toHaveCount(0);
  await game.expectAccessible('Stockage bloqué');
  await game.closeButton.press('Enter');
  await expect(game.panel).toHaveCount(0);
});

for (const width of [1280, 320]) {
  test(`Le panneau tient dans ${width} px, sans couvrir le pied de page ni le focus`, async ({ page, game }) => {
    await game.resize(width, 640);
    await game.start('/katas/');
    expect(await game.overflow()).toBeLessThanOrEqual(0);
    await game.blurAndScrollToTop();
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press('Tab');
      // Le défilement est doux : on attend qu'il se pose.
      await expect.poll(() => game.focusUnderPanel()).toBe('');
    }
    await game.scrollToBottom();
    expect(await game.footerGap()).toBeGreaterThanOrEqual(-1);
  });
}

/* ---------- La fête et le thème secret ---------- */

/** Toute la partie, au clavier, de page en page. */
async function playAll(game: HideAndSeek) {
  for (const [i, { branche }] of HIDEOUTS.entries()) {
    await game.goto(WHERE[branche]!);
    await game.hidden.press('Enter');
    await expect(game.panel).toContainText(`${i + 1} sur 9`);
  }
  await expect(game.status).toContainText('Tout le monde est rentré !');
  await expect(game.partyButton).toBeFocused();
  await game.page.keyboard.press('Enter');
}

for (const [who, me, home] of [['avec un arbre retenu', 'camille', '/arbre/camille/'], ['sans arbre retenu, chez le dernier visité', '', '/arbre/hugo/']] as const) {
  test(`Une partie complète au clavier, ${who}`, async ({ page, game }) => {
    test.slow();
    await game.goto('/moi/');
    if (me) await game.store({ 'codama:me': me });
    await game.start('/arbre/ines/');
    await playAll(game);
    await expect(page).toHaveURL(home);
    await expect(game.status).toContainText('Thème Cartouche débloqué');
    await expect(game.treeDancers).toHaveCount(9);
    await game.expectAccessible('Fête');

    // Rien ne change sans qu'on le demande.
    await expect(game.root).not.toHaveAttribute('data-theme', 'cartouche');
    await game.tryThemeButton.press('Enter');
    await expect(game.root).toHaveAttribute('data-theme', 'cartouche');
    await expect(game.themePicker).toHaveValue('cartouche');
    await game.closeButton.press('Enter');
    await expect(game.panel).toHaveCount(0);

    // La partie est finie, le thème reste ; refaire le code en lance une nouvelle.
    expect(await game.saved()).toBeNull();
    await game.goto('/regles/');
    await expect(game.root).toHaveAttribute('data-theme', 'cartouche');
    await expect(game.themePicker).toHaveValue('cartouche');
    await expect(game.hidden).toHaveCount(0);
    await game.type();
    await expect(game.panel).toContainText('0 sur 9');
    await expect(game.themePicker).toHaveValue('cartouche');
  });
}

for (const [why, state] of [['sans aucun arbre', {}], ["quand l'arbre retenu a disparu", { arbre: 'parti' }]] as const) {
  test(`La fête a lieu sur l'accueil ${why}`, async ({ page, game }) => {
    await game.resume(everyone.filter((b) => b !== 'tdd'), state);
    await game.goto('/');
    await game.hidden.press('Enter');
    await game.partyButton.press('Enter');
    await expect(game.status).toContainText('Thème Cartouche débloqué');
    await expect(page).toHaveURL('/');
    await expect(game.dancers).toHaveCount(9);
    await game.expectAccessible("Fête à l'accueil");
  });
}

test('Le thème secret ne marche que débloqué', async ({ site }) => {
  await site.goto('/');
  await site.store({ 'codama:theme': 'cartouche' });
  await site.goto('/regles/');
  await expect(site.root).not.toHaveAttribute('data-theme', 'cartouche');
  await expect(site.themeOptions).toHaveCount(3);
});

test('Débloqué, le thème secret sert aussi au badge de profil', async ({ badge }) => {
  await badge.remember(SECRET_THEME);
  await badge.open('ines');
  await expect(badge.badgeThemeOptions).toHaveCount(4);
  await expect(badge.badgeThemePicker).toHaveValue('cartouche');
  await badge.image.scrollIntoViewIfNeeded();
  await expect.poll(() => badge.imageWidth()).toBe(340);
  await expect(badge.code).toContainText('/arbre/ines/badge-cartouche.svg)');
  // Le site peut garder un autre thème.
  await badge.themePicker.selectOption('sakura');
  await badge.badgeThemePicker.selectOption('cartouche');
  await expect(badge.root).toHaveAttribute('data-theme', 'sakura');
  await expect(badge.code).toContainText('/arbre/ines/badge-cartouche.svg)');
});

for (const path of TEMPLATES) {
  test(`Thème Cartouche, avec son filtre et son choix dans la liste : ${path}`, async ({ game }) => {
    await game.remember(SECRET_THEME);
    for (const width of [1280, 320]) {
      await game.resize(width);
      await game.goto(path);
      await expect(game.themePicker).toHaveValue('cartouche');
      await game.expectAccessible(`${path} à ${width} px`);
      expect(await game.overflow()).toBeLessThanOrEqual(0);
    }
  });
}

/* ---------- Le mouvement ---------- */

for (const path of ['/regles/', '/arbre/hugo/']) {
  test(`Départ sur ${path} : tous traversent l'écran, puis tout se calme`, async ({ game }) => {
    await game.start(path);
    await expect(game.flyers).toHaveCount(9);
    expect(await game.clippedFlyers()).toBe(0);
    await expect(game.shakingTree).toHaveCount(path === '/regles/' ? 0 : 1);
    expect(await game.longestFiniteAnimation()).toBeLessThanOrEqual(5000);
    await expect(game.sky).toHaveCount(0);
    expect(await game.animationCount()).toBe(0);
  });
}

test('La fête : tous les danseurs dans le cadre, une pluie de 5 secondes au plus', async ({ game }) => {
  for (const width of [1280, 390]) {
    await game.resize(width);
    await game.resume(everyone, { arbre: 'hugo', fete: true });
    await game.goto('/arbre/hugo/');
    await expect(game.flyers).toHaveCount(28);
    expect(await game.longestAnimation()).toBeLessThanOrEqual(5000);
    await expect(game.sky).toHaveCount(0, { timeout: 15_000 }); // la durée est vérifiée juste au-dessus ; une machine chargée retire le calque en retard
    // Ceux du sol sont tous visibles, panneau ouvert.
    expect(await game.cutDancers(), `Danseurs coupés à ${width} px`).toBe(0);
  }
});

test('Mouvement réduit : la partie reste complète, sans aucune animation', async ({ game }) => {
  test.slow();
  await game.reduceMotion();
  await game.watchMotion();
  await game.start('/arbre/hugo/');
  await playAll(game);
  await expect(game.treeDancers).toHaveCount(9);
  expect(await game.hasMoved()).toBe(false);
});

test("La musique part avec le code et tourne de page en page jusqu'au dernier animal", async ({ page, game, music }) => {
  await music.spy();
  await game.start();
  await expect.poll(() => music.state()).toBe('running');
  await expect.poll(async () => (await music.air())?.loop).toBe(true);
  const { seconds, peak } = (await music.air())!;
  expect(seconds).toBeGreaterThan(10);
  expect(peak).toBeGreaterThan(0.05);
  expect(peak).toBeLessThan(0.4);
  await game.expectAccessible('musique en cours');

  await game.setSaved(everyone.filter((b) => b !== 'algorithmique'));
  await game.goto('/katas/');
  await expect(music.muteButton).toBeVisible();
  expect(await music.notes()).toBe(0);
  await page.keyboard.press('Tab'); // au pire, elle attend le premier geste
  await expect.poll(() => music.state()).toBe('running');
  await game.hidden.press('Enter');
  expect(await music.notes(), 'La fanfare du dernier attrapé').toBe(9);
  await expect(game.panel).toContainText('9 sur 9');
  await expect.poll(() => music.state()).toBe('suspended');
  await expect(music.muteButton).toHaveCount(0);
});

test('Le son se coupe, panneau replié compris, et le reste à la page suivante', async ({ page, game, music }) => {
  await game.resize(320, 700);
  await game.start();
  await music.muteButton.press('Enter');
  await expect.poll(() => music.state()).toBe('suspended');
  await game.goto('/katas/');
  await expect(music.unmuteButton).toBeVisible();
  await game.hidden.press('Enter');
  await expect(game.panel).toContainText('1 sur 9');
  expect(await music.state()).toBeUndefined();
  expect(await game.overflow()).toBeLessThanOrEqual(0);
  await game.expectAccessible('son coupé');
  await music.unmuteButton.press('Enter');
  await expect.poll(() => music.state()).toBe('running');
  await page.keyboard.press('Escape');
  await expect.poll(() => music.state()).toBe('suspended');
});
