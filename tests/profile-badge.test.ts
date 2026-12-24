import { expect, it } from 'vitest';
import { BADGE_COLORS, badgeFile, BULBS, GARDENER_THEMES, gardenerBadge, gardenerMarkdown, profileBadge, profileMarkdown } from '../src/render/profile-badge.ts';
import { issue, play } from './helpers.ts';

const alice = play([issue('2026-10-01', { kata: 'Gilded Rose' })]).alice;

it('résume la progression', () => {
  const svg = profileBadge(alice);
  expect(svg).toContain('>Pousse</text>');
  expect(svg).toContain('>1 kata, 1 branche sur 9</text>');
});
it('se lit aussi avant le premier kata', () => {
  const seed = play([], [{ login: 'Alice', active: true }]).alice;
  expect(profileBadge(seed)).toContain('Premier kata à venir');
});
it('tient dans une image isolée : ni variable de thème, ni ressource externe', () => {
  for (const theme of Object.keys(BADGE_COLORS)) expect(profileBadge(alice, theme)).not.toMatch(/var\(|href|url\(|<script|class=/);
});
it("échappe le prénom", () => {
  const p = play([], [{ login: 'Alice', name: '<b>"A&B"', active: true }]).alice;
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

it('le badge des jardinier·es compte la forêt, même vide, et tient dans une image isolée', () => {
  expect(gardenerBadge(1, 12)).toContain('>1 arbre, 12 katas</text>');
  expect(gardenerBadge(0, 0)).toContain('attend sa première graine');
  expect(GARDENER_THEMES).toEqual(expect.arrayContaining(['cartouche', 'codadvent']));
  for (const theme of GARDENER_THEMES) expect(gardenerBadge(3, 12, theme)).not.toMatch(/var\(|href|url\(|<script|class=|undefined/);
  expect(gardenerMarkdown()).toBe('[![Jardinier·e de la forêt Codama](https://coda-dijon.github.io/codama/jardinier/badge.svg)](https://coda-dijon.github.io/codama/)');
});
it('le badge des jardinier·es passe à l\'envers, guirlande allumée, dans le thème Codadvent seulement', () => {
  for (const theme of GARDENER_THEMES) {
    const svg = gardenerBadge(3, 12, theme);
    expect(svg).toContain('>Jardinier·e</text>');
    expect(svg.includes('matrix(1 0 0 -1')).toBe(theme === 'codadvent');
    expect(BULBS.every((color) => svg.includes(color))).toBe(theme === 'codadvent');
  }
});
