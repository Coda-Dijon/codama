// Données factices de la démo et des tests, inspirées des maquettes (npm run gen:fixtures).
import { writeFileSync } from 'node:fs';
import { FIELDS, LABELS } from '../src/config.ts';

type Fields = Partial<Record<keyof typeof FIELDS, string>>;
interface Fake { login: string; date: string; f: Fields; labels?: string[]; open?: boolean; off?: boolean }

const participants = [
  ['camille', 'Camille', 'B2'], ['noe', 'Noé', 'B1'], ['ines', 'Inès', 'M1'], ['malo', 'Malo', 'B1'], ['jade', 'Jade', 'B3'], ['sacha', 'Sacha', 'B2'],
  ['lina', 'Lina', 'B1'], ['theo', 'Théo', 'B3'], ['aya', 'Aya', 'M1'], ['hugo', 'Hugo', 'B1'], ['zoe', 'Zoé', 'B2'], ['elias', 'Elias', 'B3'],
].map(([login, name, promo]) => ({ login, name, promo, active: true, since: '2026-09-07' }));
participants.push({ login: 'ancien', name: 'Ancien', promo: 'B3', active: false, since: '2025-09-01' });

const KATAS = {
  pricing: 'Pricing', prime: 'Prime numbers', tests: 'Écrire ses premiers tests', buzz: 'CodaBuzz', calc: 'String Calculator', bowling: 'Bowling', avengers: 'Avengers: CDays',
  goat: 'Goat Numeral', mystery: 'SQL Murder Mystery', wtf: 'WTF Wars', gilded: 'Gilded Rose', rover: 'Mars Rover', yahtzee: 'Yahtzee', manhattan: 'Manhattan Distance',
  zombies: "L'Élevage de Zombies", tell: "Tell Don't Ask", loops: 'No More Loops', luhn: 'Algorithme de Luhn', doom: 'DOOM Fire', sages: 'Les 3 enfants les plus sages',
} as const;

const sessions = [
  { date: '2026-09-17', kata: 'pricing' }, { date: '2026-09-24', kata: 'unit-tests' }, { date: '2026-10-01', kata: 'coda-buzz' }, { date: '2026-10-08', kata: 'prime' },
  { date: '2026-10-15', kata: 'stringcalculator', mirror: true }, { date: '2026-11-05', kata: 'algos-avengers' }, { date: '2026-11-12', kata: 'pricing', constraint: 'baby steps de 2 minutes' },
  { date: '2026-11-19', kata: 'wtf-http' }, { date: '2026-12-03', kata: 'stringcalculator', mirror: true }, { date: '2026-12-10', kata: 'goat-numeral' },
  { date: '2026-12-17', kata: 'sql-murder-mystery' }, { date: '2027-01-07', kata: 'bowling-kata', host: 'theo' }, { date: '2027-01-12', kata: 'coda-buzz', host: 'camille' },
  { date: '2027-01-14', kata: 'gilded-rose', host: 'jade' },
];
const d = sessions.map((s) => s.date);

const NAIVE = 'function add($s) {\n  $r = 0;\n  $t = explode(",", $s);\n  for ($i = 0; $i < count($t); $i++) {\n    if ($t[$i] != "") {\n      $r = $r + $t[$i];\n    }\n  }\n  return $r;\n}';
const CLEAN = 'function add(string $numbers): int\n{\n  return Numbers::parse($numbers)\n    ->rejectNegatives()\n    ->ignoreAbove(1000)\n    ->sum();\n}';
const fence = (code: string) => `\`\`\`text\n${code}\n\`\`\``;

const list: Fake[] = [];
const add = (login: string, date: string, kata: string, f: Fields = {}, more: Partial<Fake> = {}) => list.push({ login, date, f: { kata, ...f }, ...more });

// Camille : les 13 séances de la maquette.
add('camille', d[0]!, KATAS.pricing, { language: 'C', partners: 'hugo', learned: 'Un arrondi, ça se teste.' });
add('camille', d[1]!, KATAS.tests, { language: 'Java', partners: 'lina', learned: "Un test, c'est aussi de la documentation." });
add('camille', d[2]!, KATAS.buzz, { language: 'C', partners: 'zoe', gestures: 'Ping-pong', learned: "Reformuler l'énoncé à deux évite de coder trop vite." });
add('camille', d[3]!, KATAS.prime, { language: 'C', partners: 'malo', learned: 'Inutile de chercher des diviseurs au-delà de la racine.' });
add('camille', d[4]!, KATAS.calc, { language: 'PHP', rules: '0', tests: '2', commits: '1', source: fence(NAIVE), wouldNot: 'Ça marche, je crois.' });
add('camille', d[5]!, KATAS.avengers, { language: 'Java', part: 'Épisode 1', partners: 'sacha', gestures: 'Petits pas', learned: 'Trier avant de chercher change tout.' });
add('camille', d[6]!, KATAS.pricing, { language: 'PHP', partners: 'sacha', learned: 'Le même problème, et deux fois moins de code.', code: 'https://github.com/camille/pricing' });
add('camille', d[7]!, KATAS.wtf, { language: 'JavaScript', partners: 'elias', gestures: 'Sans else', learned: "HTTP, c'est du texte avec des règles." });
add('camille', d[8]!, KATAS.calc, { language: 'PHP', partners: 'zoe', rules: '4', tests: '9', commits: '11', source: fence(CLEAN), wouldNot: 'Je ne ferais plus tout dans une seule boucle.' });
add('camille', d[9]!, KATAS.goat, { language: 'C', partners: 'noe', learned: 'M, Ba, Meh : une table vaut mieux que dix if.' });
add('camille', d[10]!, KATAS.mystery, { partners: 'lina', learned: "Une jointure, c'est une question qu'on pose à deux tables." });
add('camille', d[11]!, KATAS.bowling, { language: 'Java', partners: 'sacha', learned: "Le strike du dernier tour m'a appris à lire l'énoncé jusqu'au bout." });
add('camille', d[12]!, KATAS.buzz, { learned: "Écrire le test d'abord m'oblige à nommer ce que je veux." });
add('camille', '2027-01-09', KATAS.rover, { language: 'Java' }, { open: true, labels: [LABELS.toReview], off: true });
add('camille', '2027-01-13', KATAS.yahtzee, { language: 'C#' }, { open: true, labels: [LABELS.pending], off: true });

add('noe', d[9]!, KATAS.goat, { language: 'C', partners: 'camille', learned: 'Lire à voix haute aide à trouver le cas oublié.' }, { labels: [LABELS.validated, LABELS.hidden] });
add('noe', d[11]!, KATAS.bowling, { language: 'C' });
add('hugo', d[0]!, KATAS.pricing, { language: 'C', partners: 'camille' });
for (const [who, idx] of [['lina', [1, 6, 10, 12]], ['sacha', [5, 7, 11, 12]], ['zoe', [0, 1, 2, 4, 8, 12]], ['elias', [1, 5, 7, 8, 10, 12]], ['theo', [0, 1, 2, 6, 9, 11, 12]]] as const)
  for (const i of idx) add(who, d[i]!, titleOf(sessions[i]!.kata), { language: 'Java', ...(who === 'theo' && i === 12 ? { learned: 'Un commit toutes les deux minutes, et plus jamais peur de revenir en arrière.' } : {}) });
// Arbres bien fournis : des séances hors midi, refaites deux mois plus tard, et des katas animés.
const rich = (login: string, titles: string[], twice: number) => {
  titles.forEach((t, i) => add(login, `2025-${String(9 + (i % 4)).padStart(2, '0')}-${String(2 + i).padStart(2, '0')}`, t, { language: 'Java' }, { off: true }));
  titles.slice(0, twice).forEach((t, i) => add(login, `2026-${String(3 + (i % 3)).padStart(2, '0')}-${String(2 + i).padStart(2, '0')}`, t, { language: 'C#' }, { off: true }));
};
rich('theo', [KATAS.pricing, KATAS.buzz, KATAS.goat], 3);
rich('jade', [KATAS.pricing, KATAS.prime, KATAS.buzz, KATAS.calc, KATAS.goat, KATAS.luhn, KATAS.gilded, KATAS.tell], 8);
rich('aya', [KATAS.manhattan, KATAS.pricing, KATAS.tests, KATAS.loops, KATAS.buzz, KATAS.rover, KATAS.goat, KATAS.doom, KATAS.gilded, KATAS.wtf], 8);
rich('ines', Object.values(KATAS), 14);
rich('ancien', [KATAS.pricing, KATAS.sages, KATAS.zombies], 0);
sessions.push({ date: '2026-05-21', kata: 'coda-buzz', host: 'jade' }, { date: '2026-05-28', kata: 'goat-numeral', host: 'ines' }, { date: '2026-06-04', kata: 'algos-avengers', host: 'aya' });
sessions.sort((a, b) => a.date.localeCompare(b.date));
add('jade', '2026-05-21', KATAS.buzz);
add('ines', '2026-05-28', KATAS.goat);
add('aya', '2026-06-04', KATAS.avengers);
// Une nouvelle personne : sa première demande attend.
add('nouvelle-tete', d[12]!, KATAS.buzz, { language: 'C', promo: 'B1' }, { open: true, labels: [LABELS.pending, LABELS.first] });

function titleOf(id: string): string {
  const byId: Record<string, string> = { pricing: KATAS.pricing, 'unit-tests': KATAS.tests, 'coda-buzz': KATAS.buzz, prime: KATAS.prime, stringcalculator: KATAS.calc, 'algos-avengers': KATAS.avengers, 'wtf-http': KATAS.wtf, 'goat-numeral': KATAS.goat, 'sql-murder-mystery': KATAS.mystery, 'bowling-kata': KATAS.bowling };
  return byId[id]!;
}

const issues = [...list].sort((a, b) => a.date.localeCompare(b.date)).map((x, i) => {
  const f: Fields = { session: x.off ? 'hors séance' : x.date, ...x.f };
  const body = (Object.keys(FIELDS) as (keyof typeof FIELDS)[])
    .filter((k) => k in f || ['partners', 'learned', 'code'].includes(k))
    .map((k) => `### ${FIELDS[k]}\n\n${f[k] ?? '_No response_'}`)
    .join('\n\n');
  return {
    number: i + 1, url: `https://github.com/Coda-Dijon/codama/issues/${i + 1}`, author: x.login, state: x.open ? 'open' : 'closed',
    labels: x.labels ?? [LABELS.validated], body, createdAt: `${x.date}T12:05:00Z`, ...(x.open ? {} : { closedAt: `${x.date}T15:00:00Z` }),
  };
});
const save = (name: string, data: unknown[]) => writeFileSync(`tests/fixtures/${name}.json`, `[\n${data.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n]\n`);
save('participants', participants);
save('sessions', sessions);
save('issues', issues);
console.log(`${issues.length} issues, ${sessions.length} séances.`);
