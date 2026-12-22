import { describe, expect, it } from 'vitest';
import { parseDeck } from '../src/parse/flashcards.ts';
import { parseIssue, sections } from '../src/parse/issue.ts';
import { typography } from '../src/render/layout.ts';
import { data, issue } from './helpers.ts';

describe('issues', () => {
  const ctx = data;
  it('binômes : @, virgules, doublons et soi-même', () =>
    expect(parseIssue(issue('2026-09-10', { kata: 'Pricing', partners: '@Bob, carl et bob alice' }), ctx).requests[0]!.partners).toEqual(['bob', 'carl']));
  it('un lien javascript: est ignoré', () =>
    expect(parseIssue(issue('2026-09-10', { kata: 'Pricing', code: 'javascript:alert(1)' }), ctx).requests[0]!.codeUrl).toBeUndefined());
  it('un « ### » dans le code collé n\'est pas un champ', () => {
    const f = sections('### Kata pratiqué\n\nPricing\n\n### Lien vers ton code\n\n```text\n### Kata pratiqué\nx\n```');
    expect(f['Kata pratiqué']).toBe('Pricing');
  });
  it('kata inconnu : un avertissement, pas une erreur', () => expect(parseIssue(issue('2026-09-10', { kata: 'Rien' }), ctx).warning).toContain('kata inconnu'));
});

describe('flashcards', () => {
  const ok = '# T\n\n### Q1 ?\nR1\n> 💡 A\n\n### Q2 ?\nR2\n';
  it('lit cartes et astuces', () => expect(parseDeck('t', ok).cards).toMatchObject([{ id: 't:q1', tip: 'A', answerMd: 'R1' }, { id: 't:q2', answerMd: 'R2' }]));
  it.each([[ok.replace('R2\n', ''), 'ligne 7'], [ok.replace('### Q2', '## Après\n\n### Q2'), 'ligne 7'], ['# T\n', 'vide'], [ok.replace('Q2', 'Q1'), 'double'], ['', 'titre']])(
    'erreur localisée %#', (md, message) => expect(() => parseDeck('t', md)).toThrow(message));
});

it('typographie : le texte seulement', () =>
  expect(typography('<p title="a : b">a : b</p><code>x : y</code>')).toBe('<p title="a : b">a\u00a0: b</p><code>x : y</code>'));
