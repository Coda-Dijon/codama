import { expect, it } from 'vitest';
import { badgesPage } from '../src/render/pages.ts';
import { data, issue, play } from './helpers.ts';
import { LABELS } from '../src/config.ts';

const page = (...goat: string[][]) => {
  const { people, alice } = play([issue('2026-09-01', { kata: 'CodaBuzz' }), ...goat.map((labels, i) => issue(`2026-09-1${i}`, { kata: 'Goat Numeral' }, { labels }))]);
  return badgesPage({ ...data, outside: [], people, forest: people, today: '2026-09-20' }, alice);
};
const total = data.katas.filter((k) => k.hidden).length;
const unknown = (html: string) => html.match(/<b>\?\?\?<\/b><small>Personne ne l'a encore trouvé<\/small>/g)?.length;

it('la page explique les trois sortes de badges', () => {
  const kinds = page().match(/<ul class="plain cases">(.*?)<\/ul>/s)![1]!;
  expect([...kinds.matchAll(/<b>(.*?)<\/b>/g)].map((m) => m[1])).toEqual(['Les ema', 'Les omamori', 'Les badges cachés']);
});
it("un défi que personne n'a relevé ne dévoile ni son kata ni sa condition", () => {
  const html = page([LABELS.validated]);
  expect(unknown(html)).toBe(total);
  expect(html).not.toContain("Chèvre d'or");
  expect(html).toContain(`0 badge caché sur ${total}`);
});
it("un défi relevé s'affiche, et compte une seule fois même si le kata est refait", () => {
  const found = [LABELS.validated, LABELS.hidden];
  const html = page(found, found);
  expect(unknown(html)).toBe(total - 1);
  expect(html).toContain('Réussir les nombres au-delà de 1 000');
  expect(html).toContain(`1 badge caché sur ${total}`);
});
