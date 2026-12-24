import { expect, it } from 'vitest';
import { flashcardsPage, katasPage } from '../src/render/pages.ts';
import { data } from './helpers.ts';

const ctx = { ...data, outside: [], people: [], forest: [], today: '2027-01-14' };

it('la page Flashcards range chaque carte une seule fois, sous la thématique de son kata', () => {
  const found = flashcardsPage(ctx).split('data-topic="').slice(1).flatMap((part) => {
    const topic = part.slice(0, part.indexOf('"'));
    return [...part.matchAll(/data-card="([^"]+)"/g)].map((m) => `${topic} ${m[1]}`);
  });
  const expected = data.decks.flatMap((d) => d.cards.map((c) => `${data.katas.find((k) => k.id === d.kataId)?.branchId ?? data.editions.find((e) => e.id === d.kataId)!.id} ${c.id}`));
  expect(found.sort()).toEqual(expected.sort());
});

it('le catalogue ne propose plus de réviser les cartes', () => expect(katasPage(ctx)).not.toMatch(/#cartes|Réviser/));
