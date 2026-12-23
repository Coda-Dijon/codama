import { expect, it } from 'vitest';
import { fetchIssues } from '../src/github.ts';
import { treePage } from '../src/render/pages.ts';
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
