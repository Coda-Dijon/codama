import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fetchIssues } from '../src/github.ts';
import { animalsFile, cachettes } from '../src/render/jeu.ts';
import { badgesPage, flashcardsPage, forestPage, kataPage, katasPage, mePage, notebookPage, notFoundPage, treePage } from '../src/render/pages.ts';
import { rulesPage } from '../src/render/regles.ts';
import { classifyIssues, computePeople, enroll } from '../src/rules.ts';
import { data } from './helpers.ts';

const { requests, outside } = classifyIssues(await fetchIssues(), data);
const people = computePeople(enroll(data.participants, requests), requests, data.branches, [...data.katas, ...outside]);
const demo = { ...data, outside, people, forest: people.filter((p) => p.participant.active), today: '2027-01-14' };
const empty = { ...data, outside, people: [], forest: [], today: '2027-01-14' };
const ids = data.branches.map((b) => b.id).sort();
const spots = (...pages: string[]) => pages.flatMap((html) => [...html.matchAll(/data-cachette="([^"]+)"/g)].map((m) => m[1]!)).sort();
const shared = (ctx: typeof demo) => [
  rulesPage(readFileSync('regles.md', 'utf8')), flashcardsPage(ctx), forestPage(ctx), katasPage(ctx), notFoundPage(), mePage(ctx), ...ctx.katas.map((k) => kataPage(ctx, k)),
];

it('chaque branche a une cachette, un indice et une réplique, et aucune en trop', () => {
  expect(cachettes.map((c) => c.branche).sort()).toEqual(ids);
  expect(cachettes.filter((c) => !c.indice || !c.replique)).toEqual([]);
});
it('les cachettes communes existent une seule fois', () =>
  expect(spots(...shared(demo))).toEqual(ids.filter((id) => id !== 'sql' && id !== 'avance')));
it("chaque carnet cache l'écureuil, chaque page de badges le dragon, et l'arbre personne", () => {
  for (const p of people) {
    expect(spots(notebookPage(demo, p))).toEqual(['sql']);
    expect(spots(badgesPage(demo, p))).toEqual(['avance']);
    expect(spots(treePage(demo, p))).toEqual([]);
  }
});
it('sans aucun arbre, toutes les cachettes existent quand même, une fois', () => expect(spots(...shared(empty))).toEqual(ids));
it("sans le kata des chasseurs, le papillon se cache ailleurs", () =>
  expect(spots(mePage({ ...demo, katas: demo.katas.filter((k) => k.id !== 'refactoring-du-bouchonnois') }))).toEqual(['refactoring']));
it('le fichier des dessins contient tous les motifs', () =>
  expect([...animalsFile(data.branches).matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]).sort()).toEqual([...ids, 'fleur'].sort()));
