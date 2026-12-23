import { describe, expect, it } from 'vitest';
import { LABELS } from '../src/config.ts';
import { milestones, stageOf } from '../src/rules.ts';
import { issue, play } from './helpers.ts';

const P = 'Pricing';
describe('feuille, fleur, fruit', () => {
  it('première fois : une feuille', () => expect(play([issue('2026-09-10', { kata: P })]).kinds).toEqual(['leaf']));
  it('refait un autre jour : une fleur', () => {
    const { alice, kinds } = play([issue('2026-09-10', { kata: P }), issue('2026-09-11', { kata: P })]);
    expect(kinds).toEqual(['leaf', 'flower']);
    expect(alice.tree.katas['pricing']).toBe('flower');
  });
  it('chaque épisode est une feuille', () =>
    expect(play([issue('2026-09-10', { kata: 'Avengers: CDays', part: 'Épisode 1' }), issue('2026-09-17', { kata: 'Avengers: CDays', part: 'Épisode 2' })]).kinds).toEqual(['leaf', 'leaf']));
  it('animer donne un fruit', () => expect(play([issue('2026-09-17', { kata: P, hosted: 'Oui' })]).kinds).toEqual(['fruit']));
  it('un kata ne compte qu\'une fois par jour, et l\'animer l\'emporte', () => {
    expect(play([1, 2].map(() => issue('2026-09-17', { kata: P }))).kinds).toEqual(['leaf']);
    expect(play([issue('2026-09-17', { kata: P }), issue('2026-09-17', { kata: P, hosted: 'Oui' })]).kinds).toEqual(['fruit']);
  });
});

describe('degrés et niveaux', () => {
  const three = [issue('2026-09-10', { kata: P }), issue('2026-09-11', { kata: 'Prime numbers' }), issue('2026-09-12', { kata: 'Manhattan Distance' })];
  const degree = (p: ReturnType<typeof play>) => p.alice.tree.branches.find((b) => b.branch.id === 'baby-steps')!.degree;
  it('3 katas sans fleur restent à Découvrir', () => expect(degree(play(three))).toBe(1));
  it('3 katas dont une fleur : Pratiquer', () => expect(degree(play([...three, issue('2026-11-10', { kata: P })]))).toBe(2));
  it('un fruit seul ne suffit pas pour Transmettre', () => {
    const fruit = issue('2026-11-14', { kata: P, hosted: 'Oui' });
    expect(degree(play([fruit]))).toBe(1);
    expect(degree(play([...three, issue('2026-11-10', { kata: P }), fruit]))).toBe(3);
  });
  it.each([[0, [0], 'graine'], [1, [1], 'pousse'], [2, [1], 'jeune-plant'], [9, [2, 2], 'jeune-plant'], [3, [1, 1, 1], 'arbuste'], [9, [2, 2, 2], 'arbre'], [9, [2, 2, 3], 'grand-arbre'], [9, [3, 1, 1], 'arbuste-en-fleur'], [15, [3, 3, 2], 'grand-arbre'], [15, [3, 3, 3], 'arbre-ancien']] as const)(
    '%i katas, degrés %j : %s', (n, degrees, stage) => expect(stageOf(n, [...degrees])).toBe(stage));
});

describe('validation et vie privée', () => {
  it('seule une issue fermée et validée compte ; retirer ✅ annule', () => {
    expect(play([issue('2026-09-10', { kata: P }, { labels: [] })]).people).toEqual([]);
    expect(play([issue('2026-09-10', { kata: P }, { state: 'open' })]).people).toEqual([]);
  });
  it('la première demande validée inscrit, avec sa promo', () =>
    expect(play([issue('2026-09-10', { kata: P, promo: 'B1' })]).alice.participant).toMatchObject({ login: 'alice', promo: 'B1', active: true }));
  it('un badge caché demande le label du formateur', () => {
    const hidden = (labels: string[]) => play([issue('2026-09-10', { kata: 'Goat Numeral' }, { labels })]).alice.hidden.length;
    expect([hidden([LABELS.validated]), hidden([LABELS.validated, LABELS.hidden])]).toEqual([0, 1]);
  });
});

it('remonter le temps : au plus 4 étapes, sans doublon', () => {
  expect(milestones(13)).toEqual([1, 5, 9, 13]);
  expect(milestones(2)).toEqual([1, 2]);
  expect(milestones(0)).toEqual([]);
});
