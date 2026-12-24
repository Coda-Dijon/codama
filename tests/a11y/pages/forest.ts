import { Site } from './site.ts';

/** L'accueil : la forêt et son filtre. */
export class ForestPage extends Site {
  async open() { await this.goto('/'); }

  get trees() { return this.page.locator('.forest li'); }
  get activeTrees() { return this.page.locator('.forest li:not([data-resting])'); }
  get restingTrees() { return this.page.locator('.forest [data-resting]'); }
  get visibleTrees() { return this.page.locator('.forest li:visible'); }
  get filter() { return this.page.locator('[data-filter]'); }
  get everyoneButton() { return this.page.getByRole('button', { name: 'Toute la forêt' }); }
  get activeButton() { return this.page.getByRole('button', { name: 'Actifs' }); }
}
