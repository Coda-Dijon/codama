import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { globSync } from 'node:fs';

export const THEMES = ['couchant', 'sakura', 'nuit', 'cartouche', 'codadvent'] as const;

/** Toutes les pages construites : « katas/index.html » → « /katas/ ». */
export const PAGES = globSync('**/*.html', { cwd: 'dist' })
  .map((f) => `/${f.replaceAll('\\', '/').replace(/index\.html$/, '')}`)
  .sort();
if (PAGES.length < 10) throw new Error('dist/ est vide ou incomplet : lancer « npm run test:a11y », qui construit la démo.');

/** Une page par gabarit, pour les vérifications qui ne dépendent pas des données. */
export const TEMPLATES = ['/', '/moi/', '/katas/', '/flashcards/', '/regles/', '/404.html', '/jardinier/', '/katas/gilded-rose/', '/katas/algos-star-wars-1/', '/katas/csharp-101-1/', '/katas/avent-2026/', '/arbre/ines/', '/arbre/ines/badges/', '/arbre/ines/carnet/', '/arbre/zoe/', '/arbre/zoe/badges/', '/arbre/zoe/carnet/'];

/** Ce qu'une personne a déjà choisi sur son appareil : thème, arbre retenu. */
export const remember = (page: Page, values: Record<string, string>) =>
  page.addInitScript((v) => Object.entries(v).forEach(([k, x]) => localStorage.setItem(k, x)), values);

/** Change de thème et attend la fin des fondus : au milieu, un bouton a des couleurs qui n'existent dans aucun thème. */
export const useTheme = (page: Page, theme: string) => page.evaluate(async (t) => {
  document.documentElement.dataset.theme = t;
  await Promise.allSettled(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished));
}, theme);

/** Passe les règles RGAA 4 et WCAG 2.1 A/AA d'axe, et cite les critères RGAA en cas d'échec. */
export async function expectAccessible(page: Page, context: string) {
  // Le ciel des arbres déborde sous les textes voisins, et axe ne sait plus mesurer leur contraste : on le masque.
  await page.addStyleTag({ content: 'svg use{display:none}' });
  const { violations, incomplete } = await new AxeBuilder({ page })
    .withTags(['RGAAv4', 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  const report = violations.flatMap((v) => {
    const criteria = v.tags.filter((t) => t.startsWith('RGAA-')).map((t) => t.replace('RGAA-', '')).join(', ');
    return v.nodes.map((n) => `${criteria ? `RGAA ${criteria}` : 'Bonne pratique'} · ${v.id} · ${n.target.join(' ')}\n    ${n.failureSummary?.replace(/\s*\n\s*/g, ' ')}`);
  });
  // Un contraste qu'axe n'a pas su mesurer n'est pas un contraste validé. Deux exceptions : les textes de l'arbre,
  // mesurés dans parcours.a11y.ts, et les liens du menu à moitié sortis de l'écran sur mobile.
  for (const n of incomplete.filter((i) => i.id === 'color-contrast').flatMap((i) => i.nodes)) {
    if (n.html.startsWith('<text') || n.any[0]?.data?.messageKey === 'elmPartiallyObscured') continue;
    report.push(`RGAA 3.2.1 · contraste non mesuré · ${n.target.join(' ')} (${n.any[0]?.data?.messageKey})`);
  }
  expect(report, `${context}\n${report.join('\n')}`).toEqual([]);
}
