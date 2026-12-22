import { describe, expect, it } from 'vitest';
import { LABELS } from '../src/config.ts';
import { milestones, stageOf } from '../src/rules.ts';
import { issue, play } from './helpers.ts';

const P = 'Pricing';
describe('feuille, fleur, fruit', () => {
  it('première fois : une feuille', () => expect(play([issue('2026-09-10', { kata: P, language: 'C' })]).kinds).toEqual(['leaf']));
  it('refait dans un autre langage : une fleur', () =>
    expect(play([issue('2026-09-10', { kata: P, language: 'C' }), issue('2026-09-17', { kata: P, language: 'PHP' })]).kinds).toEqual(['leaf', 'flower']));
  it('refait à l\'identique : une séance, sans rien de nouveau', () => {
    const { alice, kinds } = play([issue('2026-09-10', { kata: P, language: 'C' }), issue('2026-09-17', { kata: P, language: 'c' })]);
    expect(kinds).toEqual(['leaf', 'again']);
    expect(alice.tree.sessions).toBe(2);
    expect(alice.tree.katas['pricing']).toBe('leaf');
  });
  it.each([['2026-11-09', 'again'], ['2026-11-10', 'flower']])('deux mois après le 10 septembre, le %s : %s', (date, kind) =>
    expect(play([issue('2026-09-10', { kata: P }), issue(date, { kata: P })]).kinds).toEqual(['leaf', kind]));
  it('31 décembre + 2 mois : fin février', () =>
    expect(play([issue('2026-12-31', { kata: P }), issue('2027-02-28', { kata: P })]).kinds).toEqual(['leaf', 'flower']));
  it('nouvelle contrainte de séance ou de geste : une fleur', () => {
    const s = [{ date: '2026-09-17', kata: 'pricing', constraint: 'sans boucle' }];
    expect(play([issue('2026-09-10', { kata: P }), issue('2026-09-17', { kata: P, session: '2026-09-17' })], s).kinds).toEqual(['leaf', 'flower']);
    expect(play([issue('2026-09-10', { kata: P }), issue('2026-09-17', { kata: P, gestures: 'Sans else' })]).kinds).toEqual(['leaf', 'flower']);
    expect(play([issue('2026-09-10', { kata: P }), issue('2026-09-17', { kata: P, gestures: 'Ping-pong' })]).kinds).toEqual(['leaf', 'again']);
  });
  it('chaque épisode est une feuille', () =>
    expect(play([issue('2026-09-10', { kata: 'Avengers: CDays', part: 'Épisode 1' }), issue('2026-09-17', { kata: 'Avengers: CDays', part: 'Épisode 2' })]).kinds).toEqual(['leaf', 'leaf']));
  it('animer donne un fruit, sauf si le kata déclaré est un autre', () => {
    const s = [{ date: '2026-09-17', kata: 'pricing', host: 'ALICE' }];
    expect(play([issue('2026-09-17', { kata: P, session: '2026-09-17' })], s).kinds).toEqual(['fruit']);
    expect(play([issue('2026-09-17', { kata: 'Prime numbers', session: '2026-09-17' })], s).kinds).toEqual(['leaf']);
  });
  it('deux déclarations pour un même midi : une seule séance', () => {
    const s = [{ date: '2026-09-17', kata: 'pricing' }];
    expect(play([1, 2].map(() => issue('2026-09-17', { kata: P, session: '2026-09-17' })), s).kinds).toEqual(['leaf']);
  });
});

describe('degrés et stades', () => {
  const three = [issue('2026-09-10', { kata: P, language: 'C' }), issue('2026-09-11', { kata: 'Prime numbers' }), issue('2026-09-12', { kata: 'Manhattan Distance' })];
  const degree = (p: ReturnType<typeof play>) => p.alice.tree.branches.find((b) => b.branch.id === 'baby-steps')!.degree;
  it('3 séances sans fleur restent à Découvrir', () => expect(degree(play(three))).toBe(1));
  it('3 séances dont une fleur : Pratiquer', () => expect(degree(play([...three, issue('2026-09-13', { kata: P, language: 'PHP' })]))).toBe(2));
  it('un fruit seul ne suffit pas pour Transmettre', () => {
    const s = [{ date: '2026-09-14', kata: 'pricing', host: 'alice' }];
    const fruit = issue('2026-09-14', { kata: P, session: '2026-09-14' });
    expect(degree(play([fruit], s))).toBe(1);
    expect(degree(play([...three, issue('2026-09-13', { kata: P, language: 'PHP' }), fruit], s))).toBe(3);
  });
  it.each([[0, [0], 'graine'], [1, [1], 'pousse'], [3, [1, 1, 1], 'arbuste'], [9, [2, 2, 2], 'arbre'], [9, [2, 2, 3], 'grand-arbre'], [9, [3, 1, 1], 'arbuste']] as const)(
    '%i séances, degrés %j : %s', (n, degrees, stage) => expect(stageOf(n, [...degrees])).toBe(stage));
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
