import { Site } from './site.ts';

/** La liste des katas. */
export class CataloguePage extends Site {
  async open() { await this.goto('/katas/'); }

  /** Les katas déjà animés par la personne dont l'arbre est retenu. */
  get facilitated() { return this.page.locator('[data-done="fruit"]'); }
}
