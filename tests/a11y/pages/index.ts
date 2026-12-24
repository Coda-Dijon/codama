import { test as base } from '@playwright/test';
import { CardsPage } from './cards.ts';
import { CataloguePage } from './catalogue.ts';
import { ForestPage } from './forest.ts';
import { HideAndSeek } from './hide-and-seek.ts';
import { Music } from './music.ts';
import { MyTreePage } from './my-tree.ts';
import { GardenerPage, ProfileBadgePage } from './profile-badge.ts';
import { Site } from './site.ts';
import { Spores } from './spores.ts';
import { GuidedTour } from './tour.ts';
import { TreePage } from './tree.ts';

type Pages = {
  site: Site; forest: ForestPage; catalogue: CataloguePage; myTree: MyTreePage; cards: CardsPage; tree: TreePage;
  badge: ProfileBadgePage; gardener: GardenerPage; tour: GuidedTour; spores: Spores; game: HideAndSeek; music: Music;
};

/** `test` de Playwright, avec un objet par page : `test('…', async ({ tree }) => { await tree.open('ines'); … })`. */
export const test = base.extend<Pages>({
  site: async ({ page }, use) => use(new Site(page)),
  forest: async ({ page }, use) => use(new ForestPage(page)),
  catalogue: async ({ page }, use) => use(new CataloguePage(page)),
  myTree: async ({ page }, use) => use(new MyTreePage(page)),
  cards: async ({ page }, use) => use(new CardsPage(page)),
  tree: async ({ page }, use) => use(new TreePage(page)),
  badge: async ({ page }, use) => use(new ProfileBadgePage(page)),
  gardener: async ({ page }, use) => use(new GardenerPage(page)),
  tour: async ({ page }, use) => use(new GuidedTour(page)),
  spores: async ({ page }, use) => use(new Spores(page)),
  game: async ({ page }, use) => use(new HideAndSeek(page)),
  music: async ({ page }, use) => use(new Music(page)),
});
export { expect } from '@playwright/test';
export { ForestPage, HideAndSeek };
