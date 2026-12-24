import { expect, it } from 'vitest';
import { fetchIssues } from '../src/github.ts';
import { classifyIssues, computePeople, enroll } from '../src/rules.ts';
import { data } from './helpers.ts';

const { requests, warnings, outside } = classifyIssues(await fetchIssues(), data);
const people = computePeople(enroll(data.participants, requests), requests, data.branches, [...data.katas, ...outside]);
const camille = people.find((p) => p.key === 'camille')!;

it('catalogue : 36 katas, 8 branches', () => expect([data.katas.length, data.branches.length]).toEqual([36, 8]));
it('aucune issue de démo ignorée', () => expect(warnings).toEqual([]));
it("retrouve l'arbre de Camille de la maquette", () => {
  expect(camille.tree).toMatchObject({ stage: 'arbuste-en-fleur', practices: 13 });
  expect(camille.tree.branches.filter((b) => b.degree)).toHaveLength(6);
  expect(camille.tree.emas).toHaveLength(9);
  expect(camille.charms.map((c) => c.id)).toEqual(['passeur']);
  expect(camille.requests.map((r) => r.status)).toEqual(['to-review', 'pending']);
});
it('chaque kata a une description succincte', () =>
  expect(data.katas.filter((k) => !k.description || k.description.length > 200).map((k) => k.id)).toEqual([]));
