import { describe, expect, it } from 'vitest';
import { forestPage } from '../src/render/pages.ts';
import { isActive } from '../src/rules.ts';
import { data, issue, play } from './helpers.ts';

const kata = (author: string, date: string) => issue(date, { kata: 'Pricing' }, { author });
const forest = (issues: ReturnType<typeof issue>[], today: string, seeds: Parameters<typeof play>[1] = []) => {
  const { people, outside } = play(issues, seeds);
  return forestPage({ ...data, outside, people, forest: people, today });
};
const resting = (html: string) => [...html.matchAll(/<li data-resting><a href="[^"]*arbre\/([^/"]+)/g)].map((m) => m[1]);

describe('active : un kata dans les 4 derniers mois', () => {
  it.each([['2026-09-14', '2027-01-14', true], ['2026-09-13', '2027-01-14', false], ['2026-12-31', '2027-04-30', true], ['2026-08-31', '2026-12-31', true], ['2027-02-28', '2027-06-30', false], ['2027-03-01', '2027-06-30', true]] as const)(
    'kata le %s, vu le %s : %s', (date, today, active) => expect(isActive(play([kata('Alice', date)]).alice, today)).toBe(active));
  it('inscrite sans kata : pas active', () =>
    expect(isActive(play([], [{ login: 'Alice', active: true, since: '2027-01-10' }]).alice, '2027-01-14')).toBe(false));
});

describe('la forêt', () => {
  const both = [kata('Alice', '2026-06-01'), kata('bob', '2027-01-07')];
  it('range à part qui se repose, et propose le filtre', () => {
    const html = forest(both, '2027-01-14');
    expect(resting(html)).toEqual(['alice']);
    expect(html).toContain('data-filter');
  });
  it.each([['tout le monde est actif', '2026-07-01', both.slice(0, 1)], ['personne ne l\'est', '2028-01-01', both]] as const)('sans filtre quand %s', (_, today, issues) => {
    const html = forest([...issues], today);
    expect(html).not.toMatch(/data-filter|data-resting/);
    expect(html.match(/<li><a href="[^"]*arbre/g)).toHaveLength(issues.length);
  });
});
