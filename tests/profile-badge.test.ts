import { expect, it } from 'vitest';
import { profileBadge, profileMarkdown } from '../src/render/profile-badge.ts';
import { issue, play } from './helpers.ts';

const alice = play([issue('2026-10-01', { kata: 'Gilded Rose' })]).alice;

it('résume la progression', () => {
  const svg = profileBadge(alice);
  expect(svg).toContain('>Pousse</text>');
  expect(svg).toContain('>1 kata, 1 branche sur 8</text>');
});
it('se lit aussi avant le premier kata', () => {
  const seed = play([], [{ login: 'Alice', promo: 'B1', active: true }]).alice;
  expect(profileBadge(seed)).toContain('Premier kata à venir');
});
it('tient dans une image isolée : ni variable de thème, ni ressource externe', () =>
  expect(profileBadge(alice)).not.toMatch(/var\(|href|url\(|<script|class=/));
it("échappe le prénom", () => {
  const p = play([], [{ login: 'Alice', name: '<b>"A&B"', promo: 'B1', active: true }]).alice;
  expect(profileBadge(p)).not.toContain('<b>');
});
it("le Markdown mène à l'arbre, en adresses absolues", () =>
  expect(profileMarkdown(alice)).toBe('[![Mon arbre de katas sur Codama](https://coda-dijon.github.io/codama/arbre/alice/badge.svg)](https://coda-dijon.github.io/codama/arbre/alice/)'));
