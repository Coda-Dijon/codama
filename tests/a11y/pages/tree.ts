import type { Locator } from '@playwright/test';
import { Site } from './site.ts';

/** L'arbre d'une personne. */
export class TreePage extends Site {
  async open(who: string) { await this.goto(`/arbre/${who}/`); }

  /** Le dessin montré : celui de la pousse choisie. */
  get panel() { return this.page.locator('[data-panel=pousse]:visible'); }
  get tree() { return this.panel.locator('.tree'); }

  /* ---------- Les boutons autour de l'arbre ---------- */

  showButtons(group: string) { return this.page.locator(`[data-show][data-group="${group}"]`); }
  pressedButtons(group: string) { return this.page.locator(`[data-group="${group}"][aria-pressed=true]`); }
  async shownBy(button: Locator) { return this.page.locator(`#${await button.getAttribute('data-show')}`); }
  get mineButton() { return this.page.getByRole('button', { name: "C'est mon arbre" }); }
  get changeTree() { return this.page.getByRole('link', { name: "Changer d'arbre" }); }
  get notYou() { return this.page.getByText("Ce n'est pas toi ?"); }
  get codadventButton() { return this.page.getByRole('button', { name: 'Activer le thème Codadvent' }); }
  visiting(name: string) { return this.page.getByText(`Tu visites l'arbre de ${name}`); }

  /* ---------- Les branches ---------- */

  get branches() { return this.panel.locator('[data-branch]'); }
  get branchTabStops() { return this.tree.locator('[data-branch] :is(a, button, [tabindex])'); }
  branchButton(branch: string) { return this.page.locator(`[data-show=branche-${branch}]`); }
  branchDetail(branch: string) { return this.page.locator(`#branche-${branch}`); }
  /** Ce qui se clique à la souris dans une branche : l'animal, la plaque et le nom. */
  branchZones(branch: string) {
    const group = this.tree.locator(`[data-branch=${branch}]`);
    return [group.locator('.animal'), group.locator('.plaque'), group.locator('text').nth(0)];
  }

  /** Les branches dont le nom, le degré et le compte ne se lisent pas de haut en bas, ou se touchent. */
  misorderedBranches() {
    return this.branches.evaluateAll((groups) => groups.flatMap((g) => {
      const [name, degree, count] = [...g.querySelectorAll('text')].map((t) => { const b = t.getBoundingClientRect(); return b.top + b.height / 2; });
      return degree! - name! > 10 && count! - degree! > 10 ? [] : [g.textContent];
    }));
  }

  /* ---------- Les katas, les ampoules et leurs bulles ---------- */

  /** La zone cliquable du n-ième kata, nuage (`done`) ou bourgeon (`todo`). */
  kata(kind: 'done' | 'todo', n = 0) { return this.tree.locator(`a.${kind}`).nth(n).locator('> rect'); }
  kataLink(name: string) { return this.tree.getByRole('link', { name: new RegExp(`^${name}, `) }); }
  hrefOf(zone: Locator) { return zone.evaluate((r) => r.closest('a')!.getAttribute('href')!); }
  /** Les ampoules de la guirlande de l'Avent, une par chapitre. */
  get bulbs() { return this.panel.locator('a.chapter'); }
  get visibleTip() { return this.tree.locator('.tip:visible'); }
  get visibleTips() { return this.page.locator('.tip:visible'); }
  tipOf(bulb: Locator) { return bulb.locator('.tip'); }

  /** De combien le texte sort de sa bulle, et la bulle de l'arbre (en largeur). */
  tipSpill(tip: Locator) {
    return tip.evaluate((g) => {
      const [box, words, tree] = [g.querySelector('rect')!, g.querySelector('text')!, g.closest('svg')!].map((e) => e.getBoundingClientRect());
      return {
        text: Math.max(box!.left - words!.left, words!.right - box!.right, box!.top - words!.top, words!.bottom - box!.bottom),
        bubble: Math.max(tree!.left - box!.left, box!.right - tree!.right),
      };
    });
  }

  /** Les katas dont la zone cliquable est recouverte par une autre. */
  coveredKatas() {
    return this.tree.locator('a > rect').evaluateAll((rects) => rects.filter((r) => {
      r.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const { x, y, width, height } = r.getBoundingClientRect();
      return document.elementFromPoint(x + width / 2, y + height / 2)?.closest('a') !== r.closest('a');
    }).map((r) => r.closest('a')!.textContent));
  }

  /** Le calendrier de l'Avent, remplacé par une page vide : aucun test ne sort du site. */
  async stubCalendar() {
    await this.page.route('https://codadvent.fr/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>Calendrier</title>' }));
  }

  /* ---------- Les animaux ---------- */

  get visibleAnimals() { return this.tree.locator('[data-animal]:visible'); }
  animal(branch: string) { return this.tree.locator(`[data-animal=${branch}]`); }

  /** Les contrastes qu'axe ne sait pas mesurer : un texte SVG posé sur un dessin, et le contour du focus. */
  contrasts() {
    return this.page.evaluate(() => {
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
  }
}
