import { expect, it } from 'vitest';
import { BADGE_COLORS, badgeFile, profileBadge, profileMarkdown } from '../src/render/profile-badge.ts';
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
it('tient dans une image isolée : ni variable de thème, ni ressource externe', () => {
  for (const theme of Object.keys(BADGE_COLORS)) expect(profileBadge(alice, theme)).not.toMatch(/var\(|href|url\(|<script|class=/);
});
it("échappe le prénom", () => {
  const p = play([], [{ login: 'Alice', name: '<b>"A&B"', promo: 'B1', active: true }]).alice;
  expect(profileBadge(p)).not.toContain('<b>');
});
it("le Markdown mène à l'arbre, en adresses absolues", () =>
  expect(profileMarkdown(alice)).toBe('[![Mon arbre de katas sur Codama](https://coda-dijon.github.io/codama/arbre/alice/badge.svg)](https://coda-dijon.github.io/codama/arbre/alice/)'));

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
it.each(Object.entries(BADGE_COLORS))('se lit dans le thème %s', (theme, { back, ink, soft }) => {
  for (const text of [ink, soft]) {
    expect(profileBadge(alice, theme)).toContain(text);
    const [light, dark] = [luminance(back), luminance(text)].sort((a, b) => b - a) as [number, number];
    expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});
it('garde les badges déjà collés : badge.svg reste la version Nuit', () => {
  expect(badgeFile('nuit')).toBe('badge.svg');
  expect(profileBadge(alice)).toBe(profileBadge(alice, 'nuit'));
});
