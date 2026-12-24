import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FIELDS, LABELS } from '../src/config.ts';
import { finisherBadge, profileBadge } from '../src/render/profile-badge.ts';
import { adventPage, badgesPage, forestPage, katasPage, notebookPage, treePage, type SiteContext } from '../src/render/pages.ts';
import { isActive, lifted, STAGES } from '../src/rules.ts';
import type { Person, Stage } from '../src/types.ts';
import { advent, data, issue, play } from './helpers.ts';

const upTo = (n: number, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => from + i);
const level = (p: Person) => STAGES.indexOf(p.tree.stage) + 1;
const site = (people: Person[], today = '2027-01-14'): SiteContext => ({ ...data, outside: [], people, forest: people, today });

it('édition 2026 : 25 chapitres, de 0 à 24, et un formulaire', () => {
  expect(data.editions[0]!.chapters).toHaveLength(25);
  expect(existsSync('.github/ISSUE_TEMPLATE/avent-2026.yml')).toBe(true);
});

describe('le kodama grandit avec les chapitres', () => {
  it.each([[1, 1], [3, 1], [4, 2], [8, 3], [12, 4], [16, 5], [20, 6], [23, 6], [24, 7]])('%i chapitres, sans aucun kata : niveau %i', (n, expected) =>
    expect(level(play([advent('2026-12-24', upTo(n))]).alice)).toBe(expected));

  it("s'ajoute au niveau des branches, sans toucher à l'arbre", () => {
    const katas = ['Pricing', 'CodaBuzz', 'Goat Numeral'].map((kata, i) => issue(`2026-11-0${i + 1}`, { kata }));
    const [before, after] = [play(katas).alice, play([...katas, advent('2026-12-24', upTo(8))]).alice];
    expect([level(before), level(after)]).toEqual([4, 6]);
    expect(after.tree.branches).toEqual(before.tree.branches);
    expect(after.tree.practices).toBe(3);
  });

  it("le dernier niveau demande toujours de transmettre, et rien ne fait reculer", () => {
    for (const base of STAGES) {
      const reached = [0, 1, 6, 20].map((n) => STAGES.indexOf(lifted(base as Stage, n)));
      expect(reached).toEqual([...reached].sort((a, b) => a - b));
      expect(reached[0]).toBe(STAGES.indexOf(base));
      expect(STAGES[reached[3]!]).toBe(base === 'arbre-ancien' ? base : 'grand-arbre');
    }
  });

  it('le chapitre 0 s\'allume sans compter', () => {
    const { alice } = play([advent('2026-12-24', [0, 1, 2, 3])]);
    expect(alice.advent[0]!.chapters).toEqual([0, 1, 2, 3]);
    expect(level(alice)).toBe(1);
  });
});

describe('déclarer', () => {
  it('plusieurs déclarations s\'additionnent, sans doublon', () => {
    const { alice } = play([advent('2026-12-20', upTo(5)), advent('2027-01-08', [4, 5, 6, 10])]);
    expect(alice.advent[0]!.chapters).toEqual([1, 2, 3, 4, 5, 6, 10]);
    expect(alice.advent[0]!.finished).toBeUndefined();
  });
  it('finisher : le jour où le dernier des 24 est déclaré, même sans le chapitre 0', () => {
    expect(play([advent('2026-12-20', upTo(20)), advent('2027-01-08', upTo(24, 21)), advent('2027-02-01', [0])]).alice.advent[0]!.finished).toBe('2027-01-08');
    expect(play([advent('2026-12-24', upTo(23, 0))]).alice.advent[0]!.finished).toBeUndefined();
  });
  it('une première déclaration validée inscrit et rend la personne active', () => {
    const { alice } = play([advent('2026-12-24', [1])]);
    expect(alice.participant.since).toBe('2026-12-24');
    expect(isActive(alice, '2027-01-14')).toBe(true);
  });
  it('en attente, elle ne compte pas encore', () => {
    const { people } = play([advent('2026-12-24', upTo(24), { state: 'open', labels: [LABELS.pending] })], [{ login: 'alice', active: true }]);
    expect(people[0]!.advent).toEqual([]);
    expect(level(people[0]!)).toBe(1);
    expect(treePage(site(people), people[0]!)).toContain('Calendrier de l&#39;Avent 2026, en attente');
  });
  it.each([
    ['après la date limite', advent('2027-04-01', [1]), 'clos'],
    ['sans case cochée', advent('2026-12-24', []), 'aucun chapitre'],
    ['pour une année inconnue', { ...advent('2026-12-24', [1]), body: '### Chapitres terminés (1999)\n\n- [x] Chapitre 1 : …' }, 'inconnu'],
  ])('ignorée %s', (_, late, why) => {
    const { people, warnings } = play([late]);
    expect(people).toEqual([]);
    expect(warnings[0]).toContain(why);
  });
  it('jusqu\'au dernier jour, à l\'heure de Paris', () => expect(play([advent('2027-03-31', [1])]).alice.advent).toHaveLength(1));
});

describe('ce qui se voit', () => {
  const all = play([
    issue('2026-11-05', { kata: 'Pricing' }),
    advent('2026-12-26', upTo(24, 0), {}, `\n\n### ${FIELDS.learned}\n\nLire <b>deux fois</b>\n\n### ${FIELDS.code}\n\nhttps://github.com/alice/avent`),
  ]).alice;

  it("l'arbre porte une ampoule par chapitre, seulement après la déclaration", () => {
    expect(treePage(site([all]), all).match(/class="garland"/g)).toHaveLength(1);
    const { alice } = play([issue('2026-11-05', { kata: 'Pricing' })]);
    expect(treePage(site([alice]), alice)).not.toContain('garland');
  });
  it('chaque ampoule de la guirlande, allumée ou non, mène à son chapitre', () => {
    const { alice } = play([issue('2026-11-05', { kata: 'Pricing' }), advent('2026-12-05', [1, 2])]);
    const links = [...treePage(site([alice]), alice).matchAll(/<a href="([^"]+)" class="chapter" aria-label="([^"]+)"/g)];
    expect(links.map((m) => m[1])).toEqual(Array.from({ length: 25 }, (_, n) => `https://codadvent.fr/?day=${n}`));
    expect(links.filter((m) => m[2]!.endsWith(', fait')).map((m) => m[2]!.split(' :')[0])).toEqual(['Jour 1', 'Jour 2']);
  });
  it('le carnet mêle katas et calendrier dans un seul fil, du plus récent au plus ancien', () => {
    const { alice } = play([
      issue('2026-11-05', { kata: 'Pricing' }),
      advent('2026-12-05', [1, 2]),
      issue('2026-12-10', { kata: 'CodaBuzz' }),
      advent('2026-12-12', [2, 3]),
      advent('2026-12-13', [3]),
    ]);
    const html = notebookPage(site([alice]), alice);
    expect(html.match(/<section class="card/g)).toHaveLength(1);
    expect(html).toContain("Tes 2 katas et 3 chapitres de l&#39;Avent".replace('&#39;', "'"));
    expect([...html.matchAll(/class="kata-name"><a [^>]*>([^<]+)/g)].map((m) => m[1]!.replace('&#39;', "'"))).toEqual(["Calendrier de l'Avent 2026", "Calendrier de l'Avent 2026", 'CodaBuzz', "Calendrier de l'Avent 2026", 'Pricing']);
    // Un chapitre redéclaré ne se répète pas.
    expect(html.match(/\?day=2"/g)).toHaveLength(1);
    expect(html).toContain('chapitres déjà déclarés');
    // Les chapitres se déplient toujours, quel que soit leur nombre.
    expect([...html.matchAll(/<summary class="btn2">(Voir [^<]*chapitres?)</g)].map((m) => m[1])).toEqual(['Voir le chapitre', 'Voir les 2 chapitres']);
    expect(html.match(/id="avent-2026"/g)).toHaveLength(1);
  });
  it('sur la page des katas, le calendrier vient après les branches', () => {
    const html = katasPage(site([]));
    expect(html.indexOf('id="avent-2026"')).toBeGreaterThan(html.indexOf('id="avance"'));
  });
  it('le carnet mène à chaque chapitre, et montre ce qui a été appris', () => {
    const html = notebookPage(site([all]), all);
    for (const n of upTo(24, 0)) expect(html).toContain(`href="https://codadvent.fr/?day=${n}"`);
    expect(html).toContain('« Lire &lt;b&gt;deux fois&lt;/b&gt; »');
    expect(html).toContain('https://github.com/alice/avent');
    expect(html).toContain('Niveau 7');
  });
  it("l'accueil invite à déclarer, jusqu'à la date limite", () => {
    expect(forestPage(site([], '2027-03-31'))).toContain('template=avent-2026.yml');
    expect(forestPage(site([], '2027-04-01'))).not.toContain('template=avent-2026.yml');
  });
  it("le calendrier est au catalogue, avec la catégorie de chaque chapitre, sans compter parmi les katas", () => {
    const [ctx, e] = [site([]), data.editions[0]!];
    for (const html of [katasPage(ctx), adventPage(ctx, e)]) for (const [n, c] of e.chapters.entries()) {
      expect(html).toContain(`data-kata="avent-2026-${n}"`);
      expect(html).toContain(`<small>${c.theme}</small>`);
    }
    expect(katasPage(ctx)).toContain('36 katas, 8 branches');
    expect(adventPage(ctx, e)).toContain('data-card="avent-2026:');
    expect(adventPage(site([], '2027-04-01'), e)).not.toContain('template=avent-2026.yml');
  });
  it('la carte Finisher se trouve juste au-dessus du badge pour GitHub', () => {
    const html = badgesPage(site([all]), all);
    expect(html.indexOf('id="finisher"')).toBeGreaterThan(html.indexOf('class="charms"'));
    expect(html.indexOf('id="finisher"')).toBeLessThan(html.indexOf('id="profil-github"'));
  });
  it('le badge finisher dit de quoi, et les autres badges ne changent pas', () => {
    const badge = finisherBadge(all, all.advent[0]!);
    expect(badge).toContain("finisher du Calendrier de l&#39;Avent 2026");
    expect(badge).toContain('matrix(1 0 0 -1 0 104)');
    expect(profileBadge(all)).not.toContain('matrix');
    expect(profileBadge(play([advent('2026-12-24', [1, 2])]).alice)).toContain("2 chapitres de l'Avent");
  });
});
