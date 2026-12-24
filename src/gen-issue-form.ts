// Génère les formulaires d'issue depuis le catalogue de coda-katas.
//   npm run gen:issue-form      → écrit les fichiers
//   npm run check:issue-form    → échoue si un fichier n'est pas à jour (CI)
import { readFileSync, writeFileSync } from 'node:fs';
import { adventField, FIELDS, LABELS, OTHER_KATA, SITE_URL } from './config.ts';
import { readCatalogue } from './data.ts';
import { longDate } from './text.ts';
import { parseCatalogue } from './parse/catalogue.ts';
import type { Branch, Edition, KataMeta } from './types.ts';

const DIR = '.github/ISSUE_TEMPLATE';
const branches = JSON.parse(readFileSync('data/branches.json', 'utf8')) as Branch[];
const { katas: metas } = JSON.parse(readFileSync('data/katas.json', 'utf8')) as { katas: Record<string, KataMeta> };
const editions = JSON.parse(readFileSync('data/avent.json', 'utf8')) as Edition[];
const katas = parseCatalogue(await readCatalogue(), branches, metas);
const q = (s: string) => JSON.stringify(s); // une chaîne JSON est une chaîne YAML valide

const field = (type: string, id: string, label: string, attributes: Record<string, string>, required = false) =>
  `  - type: ${type}
    id: ${id}
    attributes:
      label: ${q(label)}
${Object.entries(attributes).map(([k, v]) => `      ${k}:${v.startsWith('\n') ? '' : ' '}${v}`).join('\n')}
    validations:
      required: ${required}
`;
const options = (list: string[]) => `\n${list.map((o) => `        - ${q(o)}`).join('\n')}`;
const head = (name: string, description: string, title: string, labels: string[]) =>
  `# Fichier généré par \`npm run gen:issue-form\` depuis le catalogue : ne pas modifier à la main.
name: ${q(name)}
description: ${q(description)}
title: ${q(title)}
labels: [${labels.map(q).join(', ')}]
body:
`;
const notice = `  - type: markdown
    attributes:
      value: ${q(`👀 **Cette déclaration est publique** : ton login, ton arbre, tes badges, ton binôme, ta phrase et le lien vers ton code sont visibles de tous. [Ce qui est public, et comment le retirer](${SITE_URL}regles/#ce-qui-est-public).`)}
`;

/** Le kata, dans la liste ou hors catalogue. GitHub ne sait pas rendre un champ obligatoire selon un autre : le bot vérifie. */
const kataFields = [
  field('dropdown', 'kata', FIELDS.kata, { description: q(`Il n'est pas dans la liste ? Choisis « ${OTHER_KATA} », tout en bas.`), options: options([...katas.map((k) => k.title), OTHER_KATA]) }, true),
  field('input', 'hors-catalogue', FIELDS.outside, { description: q(`Seulement si tu as choisi « ${OTHER_KATA} ».`), placeholder: q('Tennis Refactoring') }),
  field('dropdown', 'categorie', FIELDS.category, { description: q('La branche de l\'arbre où il poussera. Seulement pour un kata hors catalogue.'), options: options(branches.map((b) => b.title)) }),
];

const forms: Record<string, string> = {
  'kata.yml':
    head('Déclarer un kata', 'Un kata pratiqué, au midi ou en dehors. Moins d\'une minute.', 'Kata', [LABELS.pending]) +
    [
      notice,
      ...kataFields,
      field('input', 'binome', FIELDS.partners, { description: q('Login GitHub de la ou des personnes avec qui tu as travaillé, sans @. Vide si tu étais seul·e.'), placeholder: q('zoe-dupont') }),
      field('input', 'episode', FIELDS.part, { description: q('Pour les katas à épisodes ou à étapes.'), placeholder: q('Épisode 3') }),
      field('dropdown', 'anime', FIELDS.hosted, { description: q('Seulement si tu l\'as présenté aux autres : il donne un fruit.'), options: options(['Oui']) }),
      field('input', 'appris', FIELDS.learned, { description: q('Une phrase, facultative et publique.') }),
      field('input', 'code', FIELDS.code, { description: q('Un dépôt ou un gist public. Une fois ta déclaration validée, le lien s\'affiche dans ton carnet.'), placeholder: q('https://github.com/mon-login/mon-kata') }, true),
    ].join(''),
  'groupe.yml':
    head('Kata du midi (jardinier·es)', 'Une seule déclaration pour tout un groupe. Réservé aux jardinier·es.', 'Kata du midi', [LABELS.pending]) +
    [
      `  - type: markdown
    attributes:
      value: ${q('👀 **Cette déclaration est publique**, et inscrit les nouvelles personnes. Préviens-les d\'abord : leur login et leurs katas seront visibles de tous. Envoie, relis le résumé du bot, puis pose ✅.')}
`,
      ...kataFields,
      field('textarea', 'groupe', FIELDS.group, { description: q('Un login GitHub par ligne, sans @.'), placeholder: q('zoe-dupont\nmalo-martin') }, true),
      field('input', 'date', FIELDS.day, { description: q('Vide : aujourd\'hui.'), placeholder: q('14/01/2027') }),
      field('input', 'episode', FIELDS.part, { description: q('Pour les katas à épisodes ou à étapes.'), placeholder: q('Épisode 3') }),
      field('input', 'animateur', FIELDS.hosts, { description: q('Login de l\'étudiant·e qui a animé, s\'il y en a un·e : ce kata lui donne un fruit.') }),
    ].join(''),
  'animer.yml':
    head('Proposer d\'animer un kata', 'Ouvert dès le degré Découvrir sur la branche.', '[Animer] ', [LABELS.host]) +
    [
      field('dropdown', 'kata', 'Kata à animer', { options: options(katas.map((k) => k.title)) }, true),
      field('input', 'date', 'Midis possibles', { placeholder: q('Les jeudis de février') }, true),
      field('textarea', 'message', 'Un mot pour les jardinier·es', { description: q('Facultatif : à deux, avec une contrainte, à une date précise…') }),
    ].join(''),
  ...Object.fromEntries(editions.map((e) => [`avent-${e.year}.yml`,
    head(e.title, `Tous tes chapitres en une fois, même après coup. Jusqu'au ${longDate(e.until)}.`, e.title, [LABELS.pending]) +
    [
      notice,
      `  - type: checkboxes
    id: chapitres
    attributes:
      label: ${q(adventField(e.year))}
      description: ${q(`Coche ce que tu as fait. Tu en termines d'autres plus tard ? Refais une déclaration : ils s'ajoutent. Les énoncés sont sur ${e.url}`)}
      options:
${e.chapters.map(({ title }, n) => `        - label: ${q(`Chapitre ${n} : ${title}${n ? '' : ' (échauffement, en bonus)'}`)}`).join('\n')}
`,
      field('input', 'appris', FIELDS.learned, { description: q('Une phrase, facultative et publique.') }),
      field('input', 'code', FIELDS.code, { description: q('Facultatif : un dépôt ou un gist public. Il s\'affiche dans ton carnet.'), placeholder: q('https://github.com/mon-login/avent') }),
    ].join('')])),
  'config.yml': 'blank_issues_enabled: true\n',
};

// Les champs sans attribut supplémentaire laissent une ligne vide : on la retire.
const files = Object.entries(forms).map(([name, yaml]) => [`${DIR}/${name}`, yaml.replace(/\n\n(?=    validations)/g, '\n')] as const);
if (process.argv.includes('--check')) {
  const stale = files.filter(([path, yaml]) => {
    try {
      return readFileSync(path, 'utf8') !== yaml;
    } catch {
      return true;
    }
  });
  if (stale.length) {
    console.error(`Pas à jour : ${stale.map(([p]) => p).join(', ')}. Lance « npm run gen:issue-form » et commite le résultat.`);
    process.exit(1);
  }
  console.log(`Formulaires à jour (${katas.length} katas).`);
} else {
  for (const [path, yaml] of files) writeFileSync(path, yaml);
  console.log(`Formulaires générés (${katas.length} katas).`);
}
