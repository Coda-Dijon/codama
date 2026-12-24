import { expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { Site } from './site.ts';

export const HIDEOUTS = JSON.parse(readFileSync('data/cache-cache.json', 'utf8')) as { branche: string; indice: string; replique: string }[];
/** Où se cache chacun, dans la démo. */
export const WHERE: Record<string, string> = {
  'baby-steps': '/regles/', basics: '/flashcards/', tdd: '/', algorithmique: '/katas/', sql: '/arbre/hugo/carnet/', http: '/cette-page-n-existe-pas', refactoring: '/katas/refactoring-du-bouchonnois/', avance: '/arbre/hugo/badges/', langages: '/katas/csharp-101-1/',
};
export const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

const KEY = 'codama:jeu';

/** Le cache-cache : un jeu secret, par-dessus n'importe quelle page. */
export class HideAndSeek extends Site {
  /* ---------- Où sont les choses ---------- */

  get panel() { return this.page.getByRole('region', { name: 'Cache-cache' }); }
  get status() { return this.panel.getByRole('status'); }
  get toggle() { return this.panel.getByRole('button', { name: /Cache-cache/ }); }
  get hintButton() { return this.page.getByRole('button', { name: 'Un indice' }); }
  get stopButton() { return this.page.getByRole('button', { name: 'Arrêter le jeu' }); }
  get closeButton() { return this.page.getByRole('button', { name: 'Fermer' }); }
  get partyButton() { return this.page.getByRole('button', { name: 'Voir la fête' }); }
  get tryThemeButton() { return this.page.getByRole('button', { name: "L'essayer" }); }

  /** L'animal caché dans la page. */
  get hidden() { return this.page.getByRole('button', { name: 'Un animal est caché ici' }); }
  /** Les cachettes visibles alors que personne ne joue : il ne doit pas y en avoir. */
  get visibleHideouts() { return this.page.locator('[data-cachette]:visible'); }
  get scripts() { return this.page.locator('script[src*="/jeu/"]'); }
  /** Le kodama à tapoter huit fois, au doigt. */
  get kodama() { return this.page.locator('[data-kodama]:visible'); }

  /** Le calque où les animaux traversent l'écran. */
  get sky() { return this.page.locator('.jeu-ciel'); }
  get flyers() { return this.sky.locator('svg'); }
  get shakingTree() { return this.page.locator('.jeu-tremble'); }
  get treeDancers() { return this.page.locator('.tree:visible .jeu-danse'); }
  get dancers() { return this.page.locator('main .jeu-danse'); }

  /* ---------- Agir ---------- */

  async type(keys = CODE) { for (const k of keys) await this.page.keyboard.press(k); }

  async start(path = '/moi/') {
    await this.goto(path);
    await this.type();
    await expect(this.panel).toContainText('0 sur 9');
  }

  /** Une partie déjà commencée, posée avant la première page seulement. */
  async resume(found: string[], more: Record<string, unknown> = {}) {
    await this.goto('/moi/');
    await this.setSaved(found, more);
  }

  async setSaved(found: string[], more: Record<string, unknown> = {}) {
    await this.setRawSaved(JSON.stringify({ trouves: found, pause: false, arbre: null, ...more }));
  }

  async setRawSaved(value: string) { await this.store({ [KEY]: value }); }
  saved() { return this.page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY); }

  /** Ajoute un champ de saisie à la page et y place le curseur. */
  async focusNewField() {
    await this.page.evaluate(() => { document.querySelector('main')!.insertAdjacentHTML('beforeend', '<input id="champ">'); });
    await this.page.locator('#champ').focus();
  }

  /** Retient le chargement des cachettes jusqu'à l'appel de la fonction rendue. */
  async holdLoading() {
    let release = () => {};
    const released = new Promise<void>((done) => { release = done; });
    await this.page.route('**/cachettes.json', async (r) => { await released; await r.continue(); });
    return release;
  }

  async blurAndScrollToTop() {
    await this.page.evaluate(() => { document.activeElement instanceof HTMLElement && document.activeElement.blur(); scrollTo(0, 0); });
  }

  async scrollToBottom() { await this.page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); }

  /** Le panneau flotte au-dessus des textes : axe ne saurait plus mesurer leur contraste. On le pose en bas de page le temps de l'analyse. */
  override async expectAccessible(context: string) {
    const style = await this.page.addStyleTag({ content: '.jeu{position:static!important}' });
    await super.expectAccessible(context);
    await style.evaluate((s) => (s as HTMLElement).remove());
  }

  /* ---------- Mesurer ---------- */

  /** L'animal caché : ce qu'il recouvre, sa taille, et s'il est dans un lien. */
  hideoutReport() {
    return this.hidden.evaluate((b) => {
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
      return { over, size: Math.min(box.width, box.height), inLink: Boolean(b.closest('a')) };
    });
  }

  /** L'élément qui a le focus, si le panneau le recouvre ; sinon une chaîne vide. */
  focusUnderPanel() {
    return this.page.evaluate(() => {
      const f = document.activeElement!, p = document.querySelector('.jeu')!;
      const [a, b] = [f.getBoundingClientRect(), p.getBoundingClientRect()];
      return !p.contains(f) && a.bottom > b.top + 1 && a.top < b.bottom && a.right > b.left && a.left < b.right ? f.outerHTML.slice(0, 100) : '';
    });
  }

  /** L'espace entre le bas du pied de page et le haut du panneau. */
  footerGap() {
    return this.page.evaluate(() => document.querySelector('.jeu')!.getBoundingClientRect().top - document.querySelector('footer')!.getBoundingClientRect().bottom);
  }

  /** Les animaux dont le petit saut serait coupé par le cadre de leur dessin. */
  clippedFlyers() { return this.flyers.evaluateAll((list) => list.filter((n) => getComputedStyle(n).overflow !== 'visible').length); }

  /** Les danseurs posés au sol qui sortent de l'écran ou passent sous le panneau. */
  cutDancers() {
    return this.page.locator('.tree:visible > use.jeu-danse:not([data-animal])').evaluateAll((list) => list.map((n) => n.getBoundingClientRect())
      .filter((r) => r.left < 0 || r.right > innerWidth || r.bottom > document.querySelector('.jeu')!.getBoundingClientRect().top).length);
  }

  animationCount() { return this.page.evaluate(() => document.getAnimations().length); }

  /** La fin de la dernière animation, en millisecondes. */
  longestAnimation() { return this.page.evaluate(() => Math.max(...document.getAnimations().map((a) => Number(a.effect!.getComputedTiming().endTime)))); }

  /** Comme `longestAnimation`, sans celles qui tournent sans fin. */
  longestFiniteAnimation() {
    return this.page.evaluate(() => Math.max(...document.getAnimations().filter((a) => a.effect!.getTiming().iterations !== Infinity).map((a) => Number(a.effect!.getComputedTiming().endTime))));
  }

  /** À appeler avant d'ouvrir la page ; `hasMoved` dit ensuite si quelque chose a bougé, d'une page à l'autre. */
  async watchMotion() {
    await this.page.addInitScript(() => {
      new MutationObserver(() => {
        if (document.querySelector('.jeu-ciel, .jeu-tremble') || document.getAnimations().some((a) => a.constructor.name === 'CSSAnimation')) sessionStorage.setItem('mouvement', 'oui');
      }).observe(document, { subtree: true, childList: true, attributes: true });
    });
  }

  hasMoved() { return this.page.evaluate(() => sessionStorage.getItem('mouvement') !== null); }
}
