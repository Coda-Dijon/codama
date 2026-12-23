import { expect, it } from 'vitest';
import { badgesPage } from '../src/render/pages.ts';
import { data, issue, play } from './helpers.ts';

it('la page explique les deux sortes de badges', () => {
  const { people, alice } = play([issue('2026-09-01', { kata: 'CodaBuzz' })]);
  const html = badgesPage({ ...data, outside: [], people, forest: people, today: '2026-09-20' }, alice);
  const kinds = html.match(/<ul class="plain cases">(.*?)<\/ul>/s)![1]!;
  expect([...kinds.matchAll(/<b>(.*?)<\/b>/g)].map((m) => m[1])).toEqual(['Les ema', 'Les omamori']);
});
