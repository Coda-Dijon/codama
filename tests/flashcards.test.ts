import { expect, it } from 'vitest';
import { flashcardsPage, katasPage, topicFiles } from '../src/render/pages.ts';
import { data } from './helpers.ts';

const ctx = { ...data, outside: [], people: [], forest: [], today: '2027-01-14' };

it('chaque carte est rangée une seule fois, dans la thématique de son kata', () => {
  const found = topicFiles(ctx).flatMap(({ id, html }) => [...html.matchAll(/data-card="([^"]+)"/g)].map((m) => `${id} ${m[1]}`));
  const expected = data.decks.flatMap((d) => d.cards.map((c) => `${data.katas.find((k) => k.id === d.kataId)?.branchId ?? data.editions.find((e) => e.id === d.kataId)!.id} ${c.id}`));
  expect(found.sort()).toEqual(expected.sort());
});

it('le catalogue ne propose plus de réviser les cartes', () => expect(katasPage(ctx)).not.toMatch(/#cartes|Réviser/));

it('la page Flashcards propose chaque thématique, et sans JavaScript chaque paquet', () => {
  const html = flashcardsPage(ctx);
  expect([...html.matchAll(/data-topic-pick="([^"]+)"/g)].map((m) => m[1])).toEqual(topicFiles(ctx).map((t) => t.id));
  const links = [...html.match(/<noscript>.*<\/noscript>/s)![0].matchAll(/katas\/([^/]+)\/#cartes/g)].map((m) => m[1]);
  expect(links.sort()).toEqual(data.decks.map((d) => d.kataId).sort());
});
