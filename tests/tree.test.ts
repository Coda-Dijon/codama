import { describe, expect, it } from 'vitest';
import { fetchIssues } from '../src/github.ts';
import { OTHER_KATA } from '../src/config.ts';
import { bigTree } from '../src/render/tree.ts';
import { classifyIssues, computePeople, enroll, milestones, treeOf } from '../src/rules.ts';
import type { Growth, Tree } from '../src/types.ts';
import { data, issue, play } from './helpers.ts';

const { requests, outside } = classifyIssues(await fetchIssues(), data);
/** Une branche pleine de katas hors catalogue, aux noms longs. */
const crowd = play(Array.from({ length: 8 }, (_, i) => issue(`2026-03-${10 + i}`, { kata: OTHER_KATA, outside: `Un kata vraiment très long ${i}`.slice(i), category: 'SQL', hosted: i % 3 ? 'Non' : 'Oui' })));
const katas = [...data.katas, ...outside, ...crowd.outside];
const people = computePeople(enroll(data.participants, requests), requests, data.branches, katas);
const grown = (growth: Growth[]) => treeOf(growth, data.branches, katas);

/** Tout le catalogue pratiqué, un kata par jour, un sur quatre animé. */
const full = play(data.katas.map((k, i) => issue(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), { kata: k.title, hosted: i % 4 ? 'Non' : 'Oui' }))).alice;

const trees: [string, Tree][] = [
  ...people.flatMap((p) => [0, ...milestones(p.growth.length)].map((n): [string, Tree] => [`${p.key}, ${n} katas`, grown(p.growth.slice(0, n))])),
  // Chaque branche passe ici par tous ses remplissages.
  ...crowd.alice.growth.map((_, i): [string, Tree] => [`hors catalogue, ${i + 1} katas`, grown(crowd.alice.growth.slice(0, i + 1))]),
  ...full.growth.map((_, i): [string, Tree] => [`catalogue, ${i + 1} katas`, grown(full.growth.slice(0, i + 1))]),
];

const draw = (tree: Tree) => bigTree(tree, katas, 'Arbre');
it('le catalogue entier est bien pratiqué', () => expect(Object.keys(full.tree.katas)).toHaveLength(42));

describe.each(trees)('%s', (_, tree) => {
  const svg = draw(tree);

  it("la guirlande de l'Avent passe au-dessus de tout, dans le ciel dessiné", () => {
    const lit = bigTree(tree, katas, 'Arbre', { edition: data.editions[0]!, chapters: [1], entries: [] });
    const top = Number(lit.match(/viewBox="0 (-?\d+)/)![1]);
    const bulbs = [...lit.matchAll(/class="chapter"[^>]*><rect x="[^"]+" y="([^"]+)" width="[^"]+" height="([^"]+)"/g)];
    expect(bulbs).toHaveLength(25);
    const bottom = Math.max(...bulbs.map((m) => Number(m[1]) + Number(m[2])));
    expect(top).toBeGreaterThanOrEqual(-60); // au-delà, le ciel n'est plus peint
    expect(Math.min(...bulbs.map((m) => Number(m[1])))).toBe(top);
    // Le même arbre sans guirlande : son dessin, ses animaux et ses textes commencent tous plus bas.
    // Les bulles, elles, peuvent passer devant.
    const art = lit.replace(/<g class="tip">.*?<\/g>/g, '').replace(/<g class="garland".*?<\/g>/s, '').replace(/<a [^>]*class="chapter".*?<\/a>/gs, '');
    const heights = [...art.matchAll(/ y="(-?[\d.]+)"/g), ...art.matchAll(/M-?[\d.]+[ ,]?(-?[\d.]+)h/g)].map((m) => Number(m[1]));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(bottom);
  });
  it('chaque kata a une seule bulle, à son nom, dans le cadre ; aucun nom de kata ne reste écrit', () => {
    const drawn = tree.branches.filter((b) => b.degree || tree.branches.filter((o) => o.degree).length >= 3);
    const tips = [...svg.matchAll(/<g class="tip"><rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"\/><text[^>]*>(.*?), (?:pratiqué|refait|animé|à explorer)<\/text>/g)];
    const title = (id: string) => katas.find((k) => k.id === id)!.title;
    expect(tips.map((m) => m[5]!.replace(/&#39;/g, "'")).sort()).toEqual(drawn.flatMap((b) => [...b.done, ...b.todo]).map(title).sort());
    const top = Number(svg.match(/viewBox="0 (-?\d+)/)![1]);
    expect(tips.map((m) => m.slice(1, 5).map(Number)).filter(([x, y, w, h]) => x! < 0 || x! + w! > 340 || y! < top || y! + h! > 204)).toEqual([]);
    // Hors des bulles, il ne reste que les trois lignes de chaque branche.
    expect(svg.replace(/<g class="tip">.*?<\/g>/g, '').match(/<text/g)).toHaveLength(3 * data.branches.length);
  });
  it('chaque kata pratiqué, et chaque bourgeon dessiné, mène une seule fois à sa page', () => {
    const drawn = tree.branches.filter((b) => b.degree || tree.branches.filter((o) => o.degree).length >= 3);
    const links = [...svg.matchAll(/<a href="[^"]*?katas\/([^/"]+)\/"/g)].map((m) => m[1]!);
    expect(links.sort()).toEqual(drawn.flatMap((b) => [...b.done, ...b.todo]).filter((id) => !id.startsWith('autre-')).sort());
  });
  it('toutes les branches sont nommées', () =>
    expect([...svg.matchAll(/data-branch="([^"]+)"/g)].map((m) => m[1])).toEqual(data.branches.map((b) => b.id)));
  it('deux dessins du même arbre sont identiques', () => expect(draw(tree)).toBe(svg));
});

/* ---------- Les animaux ---------- */

type Box = [x: number, y: number, width: number, height: number];
const overlap = (a: Box, b: Box) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
/** Zones cliquables des animaux, par branche : elles épousent leur dessin. */
const animalsOf = (svg: string) =>
  [...svg.matchAll(/<g data-branch="([^"]+)">(.*?)<\/g>/g)].flatMap(([, id, body]) =>
    [...body!.matchAll(/<rect class="animal" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => ({ id: id!, box: m.slice(1).map(Number) as Box })));
/** Textes des branches (largeur estimée, par excès), affichés de chaque côté. */
const namesOf = (svg: string) =>
  [...svg.matchAll(/<g data-branch="[^"]+">(.*?)<\/g>/g)].flatMap(([, body]) =>
    [...body!.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" font-size="([\d.]+)"[^>]*text-anchor="(\w+)">(.*?)<\/text>/g)].map(([, x, y, size, anchor, name]): Box => {
      const width = name!.length * +size! * 0.62;
      return [anchor === 'end' ? +x! - width : +x!, +y! - +size!, width, +size! * 1.2];
    }));
/** Rectangles peints d'une couleur : celles des fleurs et des fruits ne servent qu'à eux. */
const rects = (svg: string, color: string) =>
  [...(svg.match(new RegExp(`<path fill="${color}" d="([^"]*)"`))?.[1] ?? '').matchAll(/M(-?\d+) (-?\d+)h(\d+)v(\d+)/g)].map((m) => m.slice(1).map(Number) as Box);
const motifsOf = (svg: string) => [...svg.matchAll(/<use href="#motif-([^"]+)"/g)].map((m) => m[1]!);
const withMotif = (tree: Tree, motif: string, only?: string): Tree =>
  ({ ...tree, branches: tree.branches.map((b) => (only && b.branch.id !== only ? b : { ...b, branch: { ...b.branch, motif } })) });

describe.each(trees)('animaux : %s', (_, tree) => {
  const svg = draw(tree);
  const animals = animalsOf(svg);
  const boxes = animals.map((a) => a.box);

  it('un animal par branche ouverte, aucun ailleurs', () =>
    expect(animals.map((a) => a.id)).toEqual(tree.branches.filter((b) => b.degree).map((b) => b.branch.id)));
  it('ils restent entre x = 48 et x = 292, et dans le cadre', () => {
    const top = Number(svg.match(/viewBox="0 (-?\d+)/)![1]);
    expect(boxes.filter(([x, y, w]) => x < 48 || x + w > 292 || y < top + 2)).toEqual([]);
  });
  it('ils ne couvrent ni nom de branche, ni plaque, ni autre animal', () => {
    const plaques = [...svg.matchAll(/<rect class="plaque" x="([-\d]+)" y="([-\d]+)"/g)].map((m): Box => [+m[1]!, +m[2]!, 7, 7]);
    expect(plaques).toHaveLength(boxes.length);
    const obstacles = [...namesOf(svg), ...plaques];
    expect(boxes.flatMap((a, i) => [...obstacles, ...boxes.slice(i + 1)].filter((b) => overlap(a, b)).map((b) => [a, b]))).toEqual([]);
  });
  it('ils ne couvrent ni fleur ni fruit', () => {
    const parts = [...rects(svg, '#ff5c93'), ...rects(svg, '#e8301f')];
    expect(parts.length > 0).toBe(Object.values(tree.katas).some((k) => k !== 'leaf'));
    expect(boxes.flatMap((a) => parts.filter((b) => overlap(a, b)))).toEqual([]);
  });
  it('chaque animal est le motif de sa branche', () =>
    expect(motifsOf(svg)).toEqual(tree.branches.filter((b) => b.degree).map((b) => b.branch.motif)));
});

it('changer le motif d\'une branche change son animal, et lui seul', () => {
  const before = draw(full.tree);
  const after = draw(withMotif(full.tree, 'grenouille', 'sql'));
  const motifs = data.branches.map((b) => b.motif);
  expect(motifsOf(before)).toEqual(motifs);
  expect(motifsOf(after)).toEqual(data.branches.map((b) => (b.id === 'sql' ? 'grenouille' : b.motif)));
});

/* ---------- Le kodama, au pied de l'arbre ---------- */

const basics = data.katas.filter((k) => k.branchId === 'basics');
const others = data.katas.filter((k) => k.branchId !== 'basics');
const boxesIn = (html: string) =>
  [...html.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number) as Box);
const kodamaOf = (svg: string) =>
  svg.match(/<rect data-kodama="" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/)!.slice(1).map(Number) as Box;

describe.each([['presque vide', []], ['complet', others]] as const)('le plus grand kodama, arbre %s', (_, around) => {
  it.each([1, 2, 3])('%i kata(s) sur Basics : il ne couvre ni lien, ni nom de branche', (n) => {
    const done = [...around, ...basics.slice(0, n)];
    const { tree } = play(done.map((k, i) => issue(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), { kata: k.title }))).alice;
    expect(tree.branches.find((b) => b.branch.id === 'basics')!.done).toHaveLength(n);
    const svg = draw({ ...tree, stage: 'arbre-ancien' });
    const links = boxesIn(svg.replace(/<g class="tip">.*?<\/g>/g, '').match(/<g class="links">(.*?)<\/g>/)![1]!);
    expect(links.length).toBeGreaterThanOrEqual(done.length);
    const kodama = kodamaOf(svg);
    expect([...links, ...namesOf(svg)].filter((b) => overlap(kodama, b))).toEqual([]);
  });
});
