// Génère les formulaires d'issue depuis le catalogue de coda-katas.
//   npm run gen:issue-form      → écrit les fichiers
//   npm run check:issue-form    → échoue si un fichier n'est pas à jour (CI)
import { readFileSync, writeFileSync } from 'node:fs';
import { GESTURES } from './badges.ts';
import { FIELDS, LABELS, PROMOS, SITE_URL } from './config.ts';
import { readCatalogue } from './data.ts';
import { parseCatalogue } from './parse/catalogue.ts';
import type { Branch, Kata, KataMeta, MirrorConfig } from './types.ts';

const DIR = '.github/ISSUE_TEMPLATE';
const branches = JSON.parse(readFileSync('data/branches.json', 'utf8')) as Branch[];
const { katas: metas, mirror } = JSON.parse(readFileSync('data/katas.json', 'utf8')) as { katas: Record<string, KataMeta>; mirror: MirrorConfig };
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
      value: ${q(`👀 **Cette déclaration est publique** : ton login, ton arbre, tes badges, ton binôme et ta phrase sont visibles de tous. [Ce qui est public, et comment le retirer](${SITE_URL}regles/#ce-qui-est-public).`)}
`;
const kataField = (list: Kata[]) => field('dropdown', 'kata', FIELDS.kata, { options: options(list.map((k) => k.title)) }, true);

const common = [
  field('input', 'langage', FIELDS.language, { placeholder: q('Java') }),
  field('input', 'binome', FIELDS.partners, { description: q('Login GitHub de la ou des personnes avec qui tu as travaillé, sans @. Vide si tu étais seul·e.'), placeholder: q('zoe-dupont') }),
];
const promo = field('dropdown', 'promo', FIELDS.promo, { description: q('Seulement si c\'est ta première déclaration : elle vaut inscription.'), options: options(PROMOS) });

const forms: Record<string, string> = {
  'kata.yml':
    head('Déclarer un kata', 'Un kata pratiqué, au midi ou en dehors. Moins d\'une minute.', '[Kata] ', [LABELS.pending]) +
    [
      notice,
      kataField(katas),
      ...common,
      field('input', 'episode', FIELDS.part, { description: q('Pour les katas à épisodes ou à étapes.'), placeholder: q('Épisode 3') }),
      field('dropdown', 'gestes', FIELDS.gestures, { description: q('Facultatif, plusieurs choix possibles.'), multiple: 'true', options: options(GESTURES.flatMap((g) => g.option ?? [])) }),
      field('dropdown', 'anime', FIELDS.hosted, { description: q('Seulement si tu l\'as présenté aux autres : il donne un fruit.'), options: options(['Oui']) }),
      field('input', 'appris', FIELDS.learned, { description: q('Une phrase, facultative et publique.') }),
      field('input', 'code', FIELDS.code, { placeholder: q('https://github.com/mon-login/mon-kata') }),
      promo,
    ].join(''),
  'miroir.yml':
    head('Déclarer le kata miroir', 'Même kata, mêmes 40 minutes : garde une trace pour te comparer à toi-même.', '[Miroir] ', [LABELS.pending]) +
    [
      notice,
      kataField(katas.filter((k) => k.id === mirror.kata)),
      ...common,
      field('input', 'extensions', FIELDS.rules, { description: q(`De 0 à ${mirror.extensions}, dans l'ordre de l'énoncé.`) }),
      field('input', 'tests', FIELDS.tests, {}),
      field('input', 'commits', FIELDS.commits, {}),
      field('textarea', 'source', FIELDS.source, { description: q('Colle ici ton code tel qu\'il est à la fin des 40 minutes : c\'est lui que tu compareras plus tard.'), render: 'text' }),
      field('input', 'plus', FIELDS.wouldNot, { description: q('Une phrase, facultative et publique.') }),
      field('input', 'code', FIELDS.code, {}),
      promo,
    ].join(''),
  'animer.yml':
    head('Proposer d\'animer un kata', 'Ouvert dès le degré Découvrir sur la branche.', '[Animer] ', [LABELS.host]) +
    [
      field('dropdown', 'kata', 'Kata à animer', { options: options(katas.map((k) => k.title)) }, true),
      field('input', 'date', 'Midis possibles', { placeholder: q('Les jeudis de février') }, true),
      field('textarea', 'message', 'Un mot pour le formateur', { description: q('Facultatif : à deux, avec une contrainte, dans un langage précis…') }),
    ].join(''),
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
