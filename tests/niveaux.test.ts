import { expect, it } from 'vitest';
import { fetchIssues } from '../src/github.ts';
import { notebookPage, treePage } from '../src/render/pages.ts';
import { classifyIssues, computePeople, enroll } from '../src/rules.ts';
import { data } from './helpers.ts';

const { requests, outside } = classifyIssues(await fetchIssues(), data);
const people = computePeople(enroll(data.participants, requests), requests, data.branches, [...data.katas, ...outside]);
const demo = { ...data, outside, people, forest: people.filter((p) => p.participant.active), today: '2027-01-14' };

it.each([['malo', 1, 'Graine'], ['hugo', 2, 'Pousse'], ['noe', 3, 'Jeune plant'], ['camille', 5, 'Arbuste en fleur'], ['ines', 7, 'Grand arbre']] as const)(
  'la carte de %s montre un seul niveau actuel : %i, %s', (key, level, name) => {
    const html = treePage(demo, people.find((p) => p.key === key)!);
    const steps = [...html.match(/<ol class="plain stages">(.*?)<\/ol>/s)![1]!.matchAll(/<li([^>]*)>.*?<b>(.*?)<\/b>/gs)].map((m) => ({ attributes: m[1]!, name: m[2]! }));
    expect(steps).toHaveLength(8);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(steps.findIndex((s) => s.attributes.includes('aria-current="step"')) + 1).toBe(level);
    expect(steps[level - 1]!.name).toBe(name);
    expect(html).toContain(`Niveau ${level} sur 8.`);
    // Seuls les niveaux à venir sont estompés.
    expect(steps.map((s) => s.attributes.includes('later'))).toEqual(steps.map((_, i) => i >= level));
  });

const levelsIn = (key: string) => {
  const html = notebookPage(demo, people.find((p) => p.key === key)!);
  const entries = [...html.matchAll(/<li>.*?<\/li>/gs)].map((m) => m[0]).reverse(); // du premier kata au dernier
  return { html, levels: entries.flatMap((e, i) => [...e.matchAll(/<p class="level">.*?#kodama-([\w-]+)".*?<b>Niveau (\d)<\/b>/gs)].map((m) => [i + 1, m[1], +m[2]!])) };
};

it('le carnet montre chaque évolution, avec son dessin, sur le kata qui l\'a provoquée', () => {
  expect(levelsIn('malo').levels).toEqual([]);
  expect(levelsIn('hugo').levels).toEqual([[1, 'pousse', 2]]);
  expect(levelsIn('noe').levels).toEqual([[1, 'pousse', 2], [2, 'jeune-plant', 3]]);
});
it.each(people.map((p) => [p.key, p] as const))('carnet de %s : les niveaux montent, jusqu\'au niveau actuel', (key, p) => {
  const { html, levels } = levelsIn(key);
  const numbers = levels.map((l) => l[2] as number);
  expect(numbers).toEqual([...new Set(numbers)].sort());
  expect(levels.at(-1)?.[1] ?? 'graine').toBe(p.tree.stage);
  const folded = levels.filter(([n]) => (n as number) <= p.growth.length - 4).length;
  expect(html.match(/, dont (\d+) évolutions?\b.*?<\/summary>/)?.[1]).toBe(folded ? String(folded) : undefined);
});

it.each(people.map((p) => [p.key, p] as const))('carnet de %s : ce qui a été appris est nommé, seulement là où une réponse existe', (key, p) => {
  const { html } = levelsIn(key);
  expect(html.match(/<p class="learned"><b>Ce que j'ai appris<\/b>/g) ?? []).toHaveLength(p.growth.filter((g) => g.learned).length);
  const lessons = p.growth.slice(0, -4).filter((g) => g.learned).length;
  expect(html.match(/<summary.*?(\d+) choses? apprises?<\/summary>/)?.[1]).toBe(lessons ? String(lessons) : undefined);
});
