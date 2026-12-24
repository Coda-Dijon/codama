// Données factices de la démo et des tests, inspirées des maquettes (npm run gen:fixtures).
import { writeFileSync } from 'node:fs';
import { adventField, FIELDS, LABELS, OTHER_KATA } from '../src/config.ts';
import { slugify } from '../src/text.ts';

type Fields = Partial<Record<keyof typeof FIELDS, string>>;
interface Fake { login: string; date: string; f: Fields; chapters?: number[]; labels?: string[]; open?: boolean }

const participants = [
  ['camille', 'Camille'], ['noe', 'Noé'], ['ines', 'Inès'], ['malo', 'Malo'], ['jade', 'Jade'], ['sacha', 'Sacha'],
  ['lina', 'Lina'], ['theo', 'Théo'], ['aya', 'Aya'], ['hugo', 'Hugo'], ['zoe', 'Zoé'], ['elias', 'Elias'],
].map(([login, name]) => ({ login, name, active: true, since: '2026-09-07' }));
participants.push({ login: 'ancien', name: 'Ancien', active: false, since: '2025-09-01' });

const KATAS = {
  pricing: 'Pricing', prime: 'Prime numbers', tests: 'Écrire ses premiers tests', buzz: 'CodaBuzz', calc: 'String Calculator', bowling: 'Bowling', avengers: 'Avengers: CDays',
  goat: 'Goat Numeral', mystery: 'SQL Murder Mystery', wtf: 'WTF Wars', gilded: 'Gilded Rose', rover: 'Mars Rover', yahtzee: 'Yahtzee', manhattan: 'Manhattan Distance',
  zombies: "L'Élevage de Zombies", tell: "Tell Don't Ask", loops: 'No More Loops', luhn: 'Algorithme de Luhn', doom: 'DOOM Fire', sages: 'Les 3 enfants les plus sages',
} as const;

/** Calendrier de la démo : ce que la plupart ont fait ce jour-là. */
const days = [
  { date: '2026-09-10', kata: 'pricing' }, { date: '2026-09-24', kata: 'unit-tests' }, { date: '2026-09-30', kata: 'coda-buzz' }, { date: '2026-10-01', kata: 'prime' },
  { date: '2026-10-02', kata: 'stringcalculator' }, { date: '2026-11-05', kata: 'algos-avengers' }, { date: '2026-11-12', kata: 'pricing' },
  { date: '2026-11-19', kata: 'wtf-http' }, { date: '2026-12-03', kata: 'stringcalculator' }, { date: '2026-12-10', kata: 'goat-numeral' },
  { date: '2026-12-17', kata: 'sql-murder-mystery' }, { date: '2027-01-07', kata: 'bowling-kata' }, { date: '2027-01-12', kata: 'coda-buzz' },
  { date: '2027-01-14', kata: 'gilded-rose' },
];
const d = days.map((s) => s.date);

const list: Fake[] = [];
const add = (login: string, date: string, kata: string, f: Fields = {}, more: Partial<Fake> = {}) => list.push({ login, date, f: { kata, ...(date >= '2026' && { code: `https://github.com/${login}/${slugify(f.outside ?? kata)}` }), ...f }, ...more });

// Camille : les 13 katas de la maquette.
add('camille', d[0]!, KATAS.pricing, { partners: 'hugo', learned: 'Un arrondi, ça se teste.' });
add('camille', d[1]!, KATAS.tests, { partners: 'lina', learned: "Un test, c'est aussi de la documentation." });
add('camille', d[2]!, KATAS.buzz, { partners: 'zoe', learned: "Reformuler l'énoncé à deux évite de coder trop vite." });
add('camille', d[3]!, KATAS.prime, { partners: 'malo', learned: 'Inutile de chercher des diviseurs au-delà de la racine.' });
add('camille', d[4]!, KATAS.calc, { learned: 'Ça marche, je crois.', code: 'https://github.com/camille/calculator-1' });
add('camille', d[5]!, KATAS.avengers, { part: 'Épisode 1', partners: 'sacha', learned: 'Trier avant de chercher change tout.' });
add('camille', d[6]!, KATAS.pricing, { partners: 'sacha', learned: 'Le même problème, et deux fois moins de code.', code: 'https://github.com/camille/pricing' });
add('camille', d[7]!, KATAS.wtf, { partners: 'elias', learned: "HTTP, c'est du texte avec des règles." });
add('camille', d[8]!, KATAS.calc, { partners: 'zoe', learned: 'Je ne ferais plus tout dans une seule boucle.', code: 'https://github.com/camille/calculator-2' });
add('camille', d[9]!, KATAS.goat, { partners: 'noe', learned: 'M, Ba, Meh : une table vaut mieux que dix if.' });
add('camille', d[10]!, KATAS.mystery, { partners: 'lina', learned: "Une jointure, c'est une question qu'on pose à deux tables." });
add('camille', d[11]!, KATAS.bowling, { partners: 'sacha', learned: "Le strike du dernier tour m'a appris à lire l'énoncé jusqu'au bout." });
add('camille', d[12]!, KATAS.buzz, { hosted: 'Oui', learned: "Écrire le test d'abord m'oblige à nommer ce que je veux." });
add('camille', '2027-01-09', KATAS.rover, {  }, { open: true, labels: [LABELS.toReview] });
add('camille', '2027-01-13', KATAS.yahtzee, {  }, { open: true, labels: [LABELS.pending] });

add('noe', d[9]!, KATAS.goat, { partners: 'camille', learned: 'Lire à voix haute aide à trouver le cas oublié.' });
add('noe', d[11]!, KATAS.bowling);
add('hugo', d[0]!, KATAS.pricing, { partners: 'camille' });
for (const [who, idx] of [['lina', [1, 6, 10, 12]], ['sacha', [5, 7, 11, 12]], ['zoe', [0, 1, 2, 4, 8, 12]], ['elias', [1, 5, 7, 8, 10, 12]], ['theo', [0, 1, 2, 6, 9, 11, 12]]] as const)
  for (const i of idx) add(who, d[i]!, titleOf(days[i]!.kata), { ...(who === 'theo' && i === 11 ? { hosted: 'Oui' } : {}), ...(who === 'theo' && i === 12 ? { learned: 'Un commit toutes les deux minutes, et plus jamais peur de revenir en arrière.' } : {}) });
// Arbres bien fournis : des katas refaits deux mois plus tard, et des katas animés.
const rich = (login: string, titles: string[], twice: number, lessons: string[] = []) => {
  titles.forEach((t, i) => add(login, `2025-${String(9 + (i % 4)).padStart(2, '0')}-${String(2 + i).padStart(2, '0')}`, t, lessons[i] ? { learned: lessons[i] } : {}));
  titles.slice(0, twice).forEach((t, i) => add(login, `2026-${String(3 + (i % 3)).padStart(2, '0')}-${String(2 + i).padStart(2, '0')}`, t));
};
rich('theo', [KATAS.pricing, KATAS.buzz, KATAS.goat], 3);
rich('jade', [KATAS.pricing, KATAS.prime, KATAS.buzz, KATAS.calc, KATAS.goat, KATAS.luhn, KATAS.gilded, KATAS.tell], 8);
rich('aya', [KATAS.manhattan, KATAS.pricing, KATAS.tests, KATAS.loops, KATAS.buzz, KATAS.rover, KATAS.goat, KATAS.doom, KATAS.gilded, KATAS.wtf], 8);
rich('ines', Object.values(KATAS), 14, ['Un petit pas à la fois, même quand la suite paraît évidente.', 'Les cas limites se cachent dans les arrondis.']);
rich('ancien', [KATAS.pricing, KATAS.sages, KATAS.zombies], 0);
add('jade', '2026-05-21', KATAS.buzz, { hosted: 'Oui' });
add('ines', '2026-05-28', KATAS.goat, { hosted: 'Oui', learned: "Expliquer un kata, c'est le refaire une troisième fois." });
add('aya', '2026-06-04', KATAS.avengers, { hosted: 'Oui' });
// Une langue de plus : trois séances de C#, dont une refaite.
for (const [date, kata] of [['2026-10-08', 'C# 1 : premiers pas'], ['2026-10-15', 'C# 2 : types et objets'], ['2026-11-12', 'C# 3 : LINQ et fonctions'], ['2027-01-11', 'C# 1 : premiers pas']] as const) add('aya', date, kata, date === '2026-10-15' ? { learned: 'Un record, et l\'égalité est offerte.' } : {});
// Des katas hors catalogue, dont un refait.
for (const date of ['2026-11-26', '2027-01-13']) add('sacha', date, OTHER_KATA, { outside: 'Tennis Refactoring', category: 'Refactoring' });
add('ines', '2026-06-11', OTHER_KATA, { outside: 'Mob programming sur le code du BDE', category: 'Baby Steps', learned: 'À cinq sur un clavier, on se met vite d\'accord sur les noms.' });
// Une nouvelle personne : sa première demande attend.
add('nouvelle-tete', d[12]!, KATAS.buzz, {}, { open: true, labels: [LABELS.pending, LABELS.first] });

// Le calendrier de l'Avent, déclaré après coup : une finisher, quelqu'un en route (en deux fois), quelqu'un sans kata, et une demande en attente.
const advent = (login: string, date: string, chapters: number[], f: Fields = {}, more: Partial<Fake> = {}) => list.push({ login, date, f, chapters, ...more });
const upTo = (n: number, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => from + i);
advent('zoe', '2026-12-26', upTo(24, 0), { learned: "Lire l'énoncé deux fois fait gagner une heure.", code: 'https://github.com/zoe/avent-2026' });
advent('elias', '2026-12-20', upTo(5));
advent('elias', '2027-01-08', [5, 6, 9, 10, 16], { learned: 'Une commande Unix remplace souvent vingt lignes.' });
advent('lina', '2027-01-13', [1, 2, 3], {}, { open: true, labels: [LABELS.pending] });

function titleOf(id: string): string {
  const byId: Record<string, string> = { pricing: KATAS.pricing, 'unit-tests': KATAS.tests, 'coda-buzz': KATAS.buzz, prime: KATAS.prime, stringcalculator: KATAS.calc, 'algos-avengers': KATAS.avengers, 'wtf-http': KATAS.wtf, 'goat-numeral': KATAS.goat, 'sql-murder-mystery': KATAS.mystery, 'bowling-kata': KATAS.bowling };
  return byId[id]!;
}

const issues = [...list].sort((a, b) => a.date.localeCompare(b.date)).map((x, i) => {
  const { f } = x;
  const boxes = x.chapters && `### ${adventField(2026)}\n\n${upTo(24, 0).map((n) => `- [${x.chapters!.includes(n) ? 'x' : ' '}] Chapitre ${n} : …`).join('\n')}`;
  const body = [...(boxes ? [boxes] : []), ...(Object.keys(FIELDS) as (keyof typeof FIELDS)[])
    .filter((k) => k in f || (boxes ? ['learned', 'code'] : ['partners', 'learned', 'code']).includes(k))
    .map((k) => `### ${FIELDS[k]}\n\n${f[k] ?? '_No response_'}`)]
    .join('\n\n');
  return {
    number: i + 1, url: `https://github.com/Coda-Dijon/codama/issues/${i + 1}`, author: x.login, state: x.open ? 'open' : 'closed',
    labels: x.labels ?? [LABELS.validated], body, createdAt: `${x.date}T12:05:00Z`, ...(x.open ? {} : { closedAt: `${x.date}T15:00:00Z` }),
  };
});
const save = (name: string, data: unknown[]) => writeFileSync(`tests/fixtures/${name}.json`, `[\n${data.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n]\n`);
save('participants', participants);
save('issues', issues);
console.log(`${issues.length} issues.`);
