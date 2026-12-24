import { expect, it } from 'vitest';
import { loadReferenceData } from '../src/data.ts';
import { parseIssue } from '../src/parse/issue.ts';
import { issue } from './helpers.ts';

process.env.KATAS_README ??= 'tests/fixtures/coda-katas.md';
const data = await loadReferenceData();
const partsOf = (id: string) => data.katas.filter((k) => k.series?.id === id);
const read = (kata: string, part?: string) => {
  const r = parseIssue(issue('2027-01-14', { kata, ...(part ? { part } : {}) }), data).requests[0]!;
  return [r.kataId, r.part];
};

it.each([['algos-avengers', 17], ['algos-star-wars', 11]])('%s : 3 katas, chaque épisode une seule fois, avec ses cartes', (id, count) => {
  const parts = partsOf(id);
  expect(parts.map((k) => k.id)).toEqual([1, 2, 3].map((n) => `${id}-${n}`));
  expect(new Set(parts.flatMap((k) => k.parts)).size).toBe(count);
  expect(parts.flatMap((k) => k.parts)).toHaveLength(count);
  expect(parts.every((k) => data.decks.some((d) => d.kataId === k.id))).toBe(true);
  expect(data.katas.some((k) => k.id === id)).toBe(false);
  expect(data.warnings).toEqual([]);
});

it("l'adresse d'un épisode suit le nom de son dossier", () => {
  const urls = partsOf('algos-avengers').flatMap((k) => k.series!.episodes.map((e) => e.url));
  expect(urls[3]).toMatch(/\/26\.algos-avengers\/episode02bis\/README\.md$/);
  expect(urls.at(-1)).toMatch(/\/episode15\/README\.md$/);
});

it("l'épisode décide de la partie, même avec l'ancien titre ou une autre partie choisie", () => {
  expect(read('Avengers: CDays', 'Épisode 9')).toEqual(['algos-avengers-2', 'Épisode 9']);
  expect(read('Avengers: CDays', '02bis')).toEqual(['algos-avengers-1', 'Épisode 2 bis']);
  expect(read('Avengers 1 : premières boucles', 'episode 13')).toEqual(['algos-avengers-3', 'Épisode 13']);
  expect(read('Algorithmique Wars', '7')).toEqual(['algos-star-wars-3', 'Épisode 7']);
  expect(read('Avengers: CDays')).toEqual(['algos-avengers-1', undefined]);
  expect(read('Avengers 2 : tris et textes', 'Épisode 99')).toEqual(['algos-avengers-2', 'Épisode 99']);
});
