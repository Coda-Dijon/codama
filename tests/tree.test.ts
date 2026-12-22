import { describe, expect, it } from 'vitest';
import { fetchIssues } from '../src/github.ts';
import { bigTree, smallTree } from '../src/render/tree.ts';
import { classifyIssues, computePeople, enroll, milestones, treeOf } from '../src/rules.ts';
import type { Growth, Tree } from '../src/types.ts';
import { data, issue, play } from './helpers.ts';

const { requests } = classifyIssues(await fetchIssues(), data);
const people = computePeople(enroll(data.participants, requests), requests, data.branches, data.katas);
const grown = (growth: Growth[]) => treeOf(growth, data.branches, data.katas);

/** Tout le catalogue pratiqué, un kata par jour, un sur quatre animé. */
const full = play(data.katas.map((k, i) => issue(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), { kata: k.title, hosted: i % 4 ? 'Non' : 'Oui' }))).alice;

const trees: [string, Tree][] = [
  ...people.flatMap((p) => [0, ...milestones(p.growth.length)].map((n): [string, Tree] => [`${p.key}, ${n} katas`, grown(p.growth.slice(0, n))])),
  // Chaque branche passe ici par tous ses remplissages.
  ...full.growth.map((_, i): [string, Tree] => [`catalogue, ${i + 1} katas`, grown(full.growth.slice(0, i + 1))]),
];

const draw = (tree: Tree) => bigTree(tree, data.katas, 'Arbre');
const tagsOf = (svg: string) =>
  [...svg.match(/<g class="tags">(.*?)<\/g>/)![1]!.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
    .map((m) => m.slice(1).map(Number) as [number, number, number, number]);

it('le catalogue entier est bien pratiqué', () => expect(Object.keys(full.tree.katas)).toHaveLength(32));

describe.each(trees)('%s', (_, tree) => {
  const svg = draw(tree);
  const tags = tagsOf(svg);

  it('chaque kata pratiqué a exactement une étiquette', () => {
    const outside = svg.match(/<g class="words">(.*)<\/g>/)![1]!.replace(/<g data-branch.*?<\/g>/g, '');
    const names = [...outside.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => m[1]!.replace(/&#39;/g, "'"));
    expect(names.sort()).toEqual(Object.keys(tree.katas).map((id) => data.katas.find((k) => k.id === id)!.short).sort());
    expect(tags).toHaveLength(names.length);
  });
  it('les étiquettes restent entre x = 48 et x = 292, et ne se chevauchent pas', () => {
    expect(tags.filter(([x, , w]) => x < 48 || x + w > 292)).toEqual([]);
    const overlaps = tags.flatMap((a, i) => tags.slice(i + 1).filter((b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]).map((b) => [a, b]));
    expect(overlaps).toEqual([]);
  });
  it('chaque kata pratiqué, et chaque bourgeon dessiné, mène une seule fois à sa page', () => {
    const drawn = tree.branches.filter((b) => b.degree || tree.branches.filter((o) => o.degree).length >= 3);
    const links = [...svg.matchAll(/<a href="[^"]*?katas\/([^/"]+)\/"/g)].map((m) => m[1]!);
    expect(links.sort()).toEqual(drawn.flatMap((b) => [...b.done, ...b.todo]).sort());
  });
  it('les 8 branches sont nommées', () =>
    expect([...svg.matchAll(/data-branch="([^"]+)"/g)].map((m) => m[1])).toEqual(data.branches.map((b) => b.id)));
  it('deux dessins du même arbre sont identiques', () => {
    expect(draw(tree)).toBe(svg);
    expect(smallTree(tree, 'alice')).toBe(smallTree(tree, 'alice'));
  });
});
