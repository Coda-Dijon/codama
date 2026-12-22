import { describe, expect, it } from 'vitest';
import { parseDeck } from '../src/parse/flashcards.ts';
import { parseIssue, sections } from '../src/parse/issue.ts';
import { typography } from '../src/render/layout.ts';
import { data, issue } from './helpers.ts';

describe('issues', () => {
  const ctx = { ...data, sessions: [{ date: '2026-10-15', kata: 'stringcalculator', mirror: true }] };
  it('binômes : @, virgules, doublons et soi-même', () =>
    expect(parseIssue(issue('2026-09-10', { kata: 'Pricing', partners: '@Bob, carl et bob alice' }), ctx).request!.partners).toEqual(['bob', 'carl']));
  it('un lien javascript: est ignoré', () =>
    expect(parseIssue(issue('2026-09-10', { kata: 'Pricing', code: 'javascript:alert(1)' }), ctx).request!.codeUrl).toBeUndefined());
  it('un « ### » dans le code collé n\'est pas un champ', () => {
    const f = sections('### Kata pratiqué\n\nPricing\n\n### Ton code\n\n```text\n### Kata pratiqué\nx\n```');
    expect(f['Kata pratiqué']).toBe('Pricing');
  });
  it('miroir : édition, chiffres bornés et code', () =>
    expect(parseIssue(issue('2026-10-15', { kata: 'String Calculator', session: '2026-10-15', rules: '9', tests: '4', source: '```text\na\n```' }), ctx).request!.mirror)
      .toMatchObject({ edition: 1, rulesReached: 5, tests: 4, code: 'a' }));
  it('kata inconnu : un avertissement, pas une erreur', () => expect(parseIssue(issue('2026-09-10', { kata: 'Rien' }), ctx).warning).toContain('kata inconnu'));
  it('séance inconnue : comptée hors séance, avec avertissement', () => {
    const r = parseIssue(issue('2026-09-10', { kata: 'Pricing', session: '2026-01-01' }), ctx);
    expect(r.request!.session).toBeUndefined();
    expect(r.warning).toContain('2026-01-01');
  });
});

describe('flashcards', () => {
  const ok = '# T\n\n## Avant\n\n### Q1 ?\nR1\n> 💡 A\n\n## Après\n\n### Q2 ?\nR2\n';
  it('lit cartes et astuces', () => expect(parseDeck('t', ok).cards).toMatchObject([{ id: 't:q1', tip: 'A', answerMd: 'R1' }, { section: 'apres' }]));
  it.each([[ok.replace('R2\n', ''), 'ligne 11'], [ok.replace('## Après', '## Autre'), 'ligne 9'], [ok.replace('Q2', 'Q1'), 'double'], ['', 'titre']])(
    'erreur localisée %#', (md, message) => expect(() => parseDeck('t', md)).toThrow(message));
});

it('typographie : le texte seulement', () =>
  expect(typography('<p title="a : b">a : b</p><code>x : y</code>')).toBe('<p title="a : b">a\u00a0: b</p><code>x : y</code>'));
