import type { Page } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { expectAccessible } from '../helpers.ts';

/**
 * Ce que toutes les pages ont en commun. Les autres objets de page en héritent.
 * Règle : un objet de page sait où sont les choses, agit et mesure ; ce sont les tests qui vérifient.
 */
export class Site {
  readonly page: Page;
  constructor(page: Page) { this.page = page; }

  /* ---------- Où sont les choses ---------- */

  /** `<html>`, qui porte le thème en cours dans `data-theme`. */
  get root() { return this.page.locator('html'); }
  get content() { return this.page.locator('#contenu'); }
  get skipLink() { return this.page.getByRole('link', { name: 'Aller au contenu' }); }
  get themePicker() { return this.page.getByRole('combobox', { name: 'Thème', exact: true }); }
  get themeOptions() { return this.themePicker.locator('option'); }

  /* ---------- Agir ---------- */

  async goto(path: string, options?: Parameters<Page['goto']>[1]) { await this.page.goto(path, options); }
  async resize(width: number, height = 800) { await this.page.setViewportSize({ width, height }); }
  async reduceMotion() { await this.page.emulateMedia({ reducedMotion: 'reduce' }); }

  /** Ce qu'une personne a déjà choisi sur son appareil (thème, arbre retenu) : posé avant chaque page à venir. */
  async remember(values: Record<string, string>) {
    await this.page.addInitScript((v) => Object.entries(v).forEach(([k, x]) => localStorage.setItem(k, x)), values);
  }

  /** Comme `remember`, mais une seule fois, depuis la page déjà ouverte. */
  async store(values: Record<string, string>) {
    await this.page.evaluate((v) => Object.entries(v).forEach(([k, x]) => localStorage.setItem(k, x)), values);
  }

  async blockStorage() {
    await this.page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('bloqué', 'SecurityError'); } }));
  }

  /** L'espacement que le RGAA 10.12 demande de supporter. */
  async spaceText() {
    await this.page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
  }

  /** Change de thème et attend la fin des fondus : au milieu, un bouton a des couleurs qui n'existent dans aucun thème. */
  async useTheme(theme: string) {
    await this.page.evaluate(async (t) => {
      document.documentElement.dataset.theme = t;
      await Promise.allSettled(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished));
    }, theme);
  }

  async expectAccessible(context: string) { await expectAccessible(this.page, context); }

  /* ---------- Écouter (à appeler avant d'ouvrir la page) ---------- */

  /** Les adresses demandées qui contiennent `part`, au fil de l'eau. */
  recordRequests(part: string): string[] {
    const asked: string[] = [];
    this.page.on('request', (r) => { if (r.url().includes(part)) asked.push(r.url()); });
    return asked;
  }

  recordErrors(): string[] {
    const errors: string[] = [];
    this.page.on('pageerror', (e) => errors.push(e.message));
    return errors;
  }

  /** Ouvre la page et rend tout ce qu'elle a chargé, avec son poids compressé. */
  async load(path: string) {
    const responses: Promise<{ url: string; bytes: number }>[] = [];
    this.page.on('response', (r) => {
      if (r.url().startsWith('data:') || r.status() >= 300) return;
      responses.push(r.body().then((b) => ({ url: r.url(), bytes: r.url().endsWith('.woff2') ? b.length : gzipSync(b).length })));
    });
    await this.goto(path, { waitUntil: 'networkidle' });
    return Promise.all(responses);
  }

  /* ---------- Mesurer ---------- */

  /** De combien de pixels la page déborde en largeur. */
  overflow() { return this.page.evaluate(() => document.documentElement.scrollWidth - innerWidth); }

  /** Comme EcoIndex : sans compter l'intérieur des dessins SVG. */
  elementCount() { return this.page.evaluate(() => document.querySelectorAll('*').length - document.querySelectorAll('svg *').length); }

  focusableCount() { return this.page.evaluate(() => document.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]').length); }

  /** L'élément qui a le focus et l'épaisseur de son contour, ou `null` en fin de page. */
  focused() {
    return this.page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      if (el === document.body) return null;
      const s = getComputedStyle(el);
      const list = [...document.querySelectorAll('*')];
      return { at: String(list.indexOf(el)), html: el.outerHTML.slice(0, 120), outline: s.outlineStyle === 'none' ? 0 : parseFloat(s.outlineWidth) };
    });
  }

  /** Les mots des titres et des tableaux coupés en deux par un retour à la ligne. */
  brokenWords() {
    return this.page.evaluate(() =>
      [...document.querySelectorAll('h1,h2,h3,th,td')].flatMap((el) => [...el.childNodes].filter((n) => n instanceof Text).flatMap((n) =>
        [...n.data.matchAll(/\p{L}+/gu)].filter((m) => {
          const range = document.createRange();
          range.setStart(n, m.index);
          range.setEnd(n, m.index + m[0].length);
          return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1;
        }).map((m) => m[0]))));
  }

  /** Les textes dont le bas est caché par leur propre cadre. */
  cutTexts() {
    return this.page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a,button,p,h1,h2,h3,li,span')]
        .filter((el) => el.offsetParent && !el.closest('.sr') && getComputedStyle(el).overflow === 'hidden' && el.scrollHeight > el.clientHeight + 1)
        .map((el) => el.outerHTML.slice(0, 120)));
  }

  /** Les dessins qui dépassent de leur cadre. */
  async cutDrawings() {
    const cut = await this.page.locator('main svg.px').evaluateAll((list) => (list as SVGSVGElement[]).filter((s) => s.checkVisibility()).flatMap((s) => {
      const use = s.querySelector('use')!;
      if (use.getAttribute('href')!.startsWith('#bg-')) return []; // un ciel, fait pour déborder
      const [a, b] = [use.getBBox(), s.viewBox.baseVal];
      const out = Math.max(b.x - a.x, b.y - a.y, a.x + a.width - b.x - b.width, a.y + a.height - b.y - b.height);
      return out > 0.01 ? [`${use.getAttribute('href')} dépasse de ${out.toFixed(1)}`] : [];
    }));
    return [...new Set(cut)];
  }
}
