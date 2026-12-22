import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FIELDS, LABELS } from '../src/config.ts';
import { readDay, readLogins } from '../src/parse/issue.ts';
import { issue, play } from './helpers.ts';

const { readGroup } = createRequire(import.meta.url)('../scripts/triage.cjs');
const labels = [LABELS.validated, LABELS.group];
const midi = (f: Parameters<typeof issue>[1], over = {}) => issue('2026-10-02', { kata: 'Pricing', ...f }, { author: 'Prof', labels, ...over });
const grown = (people: ReturnType<typeof play>['people']) => Object.fromEntries(people.map((p) => [p.key, p.growth.map((g) => `${g.date} ${g.kind}`)]));

describe('une déclaration pour tout un groupe', () => {
  it('fait pousser chaque arbre de la liste, à la date du kata, et pas celui du formateur', () =>
    expect(grown(play([midi({ group: 'Alice\n@bob\n- carl\nALICE', day: '1/10/2026' })]).people)).toEqual({ alice: ['2026-10-01 leaf'], bob: ['2026-10-01 leaf'], carl: ['2026-10-01 leaf'] }));
  it("sans date : le jour de l'issue ; la personne qui a animé reçoit un fruit, même absente de la liste", () =>
    expect(grown(play([midi({ group: 'alice', hosts: 'bob' })]).people)).toEqual({ alice: ['2026-10-02 leaf'], bob: ['2026-10-02 fruit'] }));
  it('inscrit les nouvelles personnes avec la promo du formulaire, sans toucher aux autres', () => {
    const { people } = play([midi({ group: 'alice\nbob', newcomers: 'B3' })], [{ login: 'Alice', name: 'Alice', promo: 'B1', active: true }]);
    expect(people.map((p) => [p.name, p.participant.promo])).toEqual([['Alice', 'B1'], ['bob', 'B3']]);
  });
  it('sans le label du bot, la liste est ignorée : un étudiant ne peut pas déclarer pour les autres', () =>
    expect(grown(play([midi({ group: 'bob\ncarl', hosts: 'alice' }, { author: 'Alice', labels: [LABELS.validated] })]).people)).toEqual({ alice: ['2026-10-02 leaf'] }));
  it("déclaré aussi par la personne : compte une fois, et sa phrase est gardée", () => {
    const { alice } = play([midi({ group: 'alice' }), issue('2026-10-02', { kata: 'Pricing', learned: 'Petit à petit', partners: 'bob', code: 'https://x.fr/a' })]);
    expect(alice.growth).toMatchObject([{ kind: 'leaf', learned: 'Petit à petit', partners: ['bob'], codeUrl: 'https://x.fr/a' }]);
  });
  it('retirer ✅ annule pour tout le monde', () => expect(play([midi({ group: 'alice\nbob' }, { labels: [LABELS.group] })]).people).toEqual([]));
  it.each([[{ group: 'alice', day: 'hier' }, 'date'], [{ group: 'alice', day: '03/10/2026' }, 'date'], [{ group: 'zoé dupont' }, 'personne']])('illisible %# : un avertissement', (f, why) => {
    const { people, warnings } = play([midi(f)]);
    expect(people).toEqual([]);
    expect(warnings[0]).toContain(why);
  });
});

describe('le bot et le site lisent la même chose', () => {
  it.each(['alice\nBob', '@alice, bob;carl', '- alice\n* bob\n\n', 'zoé dupont\nalice', 'alice\nAlice', '', '-x-\r\nalice'])('liste %j', (list) =>
    expect(readGroup(`### ${FIELDS.group}\n\n${list}`, '2026-10-02T12:00:00Z').people.map((p: string) => p.toLowerCase())).toEqual(readLogins(list.replace(/\r/g, ''))));
  it.each(['01/10/2026', '1/9/2026', '2026-10-02', '31/02/2026', '2026-13-01', '3/10/2026', 'jeudi', '01/10/26'])('date %j', (day) => {
    const bot = readGroup(`### ${FIELDS.group}\n\nalice\n\n### ${FIELDS.day}\n\n${day}`, '2026-10-02T12:00:00Z');
    expect(bot.problems.length ? undefined : bot.day).toBe(readDay(day, '2026-10-02'));
  });
  it('mêmes titres de champs que le formulaire', () => {
    const form = readFileSync('.github/ISSUE_TEMPLATE/groupe.yml', 'utf8');
    const bot = readFileSync('scripts/triage.cjs', 'utf8');
    for (const name of [FIELDS.group, FIELDS.day, FIELDS.hosts, FIELDS.newcomers]) {
      expect(form).toContain(`label: "${name}"`);
      expect(bot).toContain(name);
    }
  });
});
