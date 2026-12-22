import { describe, expect, it } from 'vitest';
import { LABELS, OTHER_KATA } from '../src/config.ts';
import { notebookPage, treePage, type SiteContext } from '../src/render/pages.ts';
import type { Issue } from '../src/types.ts';
import { data, issue, play } from './helpers.ts';

const tennis = (date: string, f = {}, over: Partial<Issue> = {}) => issue(date, { kata: OTHER_KATA, outside: 'Tennis <b>', category: 'Refactoring', ...f }, over);
const site = (issues: Issue[]) => {
  const { people, outside, alice } = play(issues);
  const ctx: SiteContext = { ...data, outside, people, forest: people, today: '2026-10-01' };
  return { alice, notebook: notebookPage(ctx, alice), tree: treePage(ctx, alice) };
};

describe('kata hors catalogue', () => {
  it('pousse sur la branche de sa catégorie, et fleurit quand il est refait', () => {
    const { alice, kinds } = play([tennis('2026-09-10'), tennis('2026-09-17', { outside: 'tennis b' })]);
    expect(kinds).toEqual(['leaf', 'flower']);
    expect(alice.tree.branches.find((b) => b.branch.id === 'refactoring')).toMatchObject({ degree: 1, practices: 2, done: ['autre-refactoring-tennis-b'] });
  });
  it("n'est proposé à personne d'autre", () => {
    const { people } = play([tennis('2026-09-10'), issue('2026-09-10', { kata: 'Pricing' }, { author: 'Bob' })]);
    expect(people.find((p) => p.key === 'bob')!.tree.branches.flatMap((b) => b.todo).filter((id) => id.startsWith('autre-'))).toEqual([]);
  });
  it('un nom du catalogue désigne le kata du catalogue', () =>
    expect(play([tennis('2026-09-10', { outside: 'gilded  rose' })]).alice.growth[0]!.kataId).toBe('gilded-rose'));
  it('compte aussi pour un groupe', () => {
    const { people } = play([tennis('2026-09-10', { group: 'alice\nbob' }, { labels: [LABELS.validated, LABELS.group] })]);
    expect(people.map((p) => p.growth.length)).toEqual([1, 1]);
  });
  it('est nommé sans lien, son nom échappé', () => {
    const { notebook, tree } = site([tennis('2026-09-10')]);
    expect(notebook).toContain('<span class="kata-name">Tennis &lt;b&gt;</span>');
    expect(notebook + tree).not.toMatch(/Tennis <b>|katas\/autre-/);
  });
});

describe('le lien vers le code, dans le carnet', () => {
  const pricing = (date: string, code: string, over = {}) => issue(date, { kata: 'Pricing', code }, over);
  it('chaque kata validé montre le sien, y compris refait', () => {
    const { notebook } = site([pricing('2026-09-10', 'https://github.com/a/un.git'), pricing('2026-09-17', 'github.com/a/deux')]);
    expect(notebook).toContain('<a href="https://github.com/a/deux">Voir le code : github.com/a/deux</a>');
    expect(notebook).toContain(`<a href="https://github.com/a/un.git">Voir le code d'avant : github.com/a/un</a>`);
  });
  it('rien avant la validation', () => {
    const { notebook } = site([pricing('2026-09-10', 'https://x.fr/ok'), pricing('2026-09-17', 'https://x.fr/attente', { state: 'open', labels: [LABELS.pending] })]);
    expect(notebook).toContain('x.fr/ok');
    expect(notebook).not.toContain('x.fr/attente');
  });
});
