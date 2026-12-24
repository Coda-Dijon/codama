import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { loadReferenceData } from './data.ts';
import { fetchEcoindex } from './ecoindex.ts';
import { fetchIssues } from './github.ts';
import { page, type PageOptions, typography } from './render/layout.ts';
import {
  adventPage, badgesPage, flashcardsPage, forestPage, gardenerPage, kataPage, katasPage, mePage, notebookPage, notFoundPage, topicFiles, treePage, type SiteContext,
} from './render/pages.ts';
import { animalsFile, cachettes } from './render/jeu.ts';
import { BADGE_COLORS, badgeFile, CODADVENT, finisherBadge, GARDENER_THEMES, gardenerBadge, profileBadge } from './render/profile-badge.ts';
import { rulesPage } from './render/regles.ts';
import { visitScript, visitStyles } from './render/visite.ts';
import { classifyIssues, computePeople, enroll } from './rules.ts';
import { parisDay } from './text.ts';

const OUT = 'dist';
const PITCH = 'Un arbre par personne, qui pousse à chaque kata du midi à Coda. Rien n\'est noté, et aucune feuille ne tombe.';

const data = await loadReferenceData();
const { requests, advent, warnings, outside } = classifyIssues(await fetchIssues(), data);
const people = computePeople(enroll(data.participants, [...requests, ...advent]), requests, data.branches, [...data.katas, ...outside], advent, data.editions);
const ecoindex = await fetchEcoindex();
const today = process.env.TODAY ?? parisDay(new Date());
const ctx: SiteContext = {
  ...data,
  outside,
  people,
  forest: people.filter((p) => p.participant.active),
  today,
};

function write(path: string, content: string) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
/** Écrit une page : « katas/ » → dist/katas/index.html. */
const html = (o: PageOptions) => write(o.path.endsWith('.html') ? o.path : `${o.path}index.html`, page({ ...o, ecoindex }));

rmSync(OUT, { recursive: true, force: true });
cpSync('assets', join(OUT, 'assets'), { recursive: true });
write('.nojekyll', '');
write('assets/jeu/animaux.svg', animalsFile(ctx.branches));
write('assets/jeu/cachettes.json', JSON.stringify(cachettes));
write('assets/visite/visite.js', visitScript());
write('assets/visite/visite.css', visitStyles());

html({ path: '', title: 'La forêt', description: PITCH, nav: 'foret', body: forestPage(ctx) });
html({ path: 'katas/', title: 'Les katas', description: `${ctx.katas.length} katas rangés en ${ctx.branches.length} branches.`, nav: 'katas', scripts: ['katas.js'], body: katasPage(ctx) });
html({ path: 'flashcards/', title: 'Flashcards', description: 'Toutes les cartes des katas, rangées par thématique, pour réviser sans pression.', nav: 'flashcards', scripts: ['cartes.js'], body: flashcardsPage(ctx) });
for (const t of topicFiles(ctx)) write(`flashcards/${t.id}.json`, JSON.stringify(typography(t.html)));
html({ path: 'moi/', title: 'Mon arbre', description: 'Retrouve ton arbre depuis cet appareil.', nav: 'none', body: mePage(ctx) });
html({ path: 'regles/', title: 'Comment jouer', description: 'Ce qui pousse, les degrés d\'une branche, les 8 niveaux du kodama, ce qui est public et comment le retirer.', nav: 'none', body: rulesPage(readFileSync('regles.md', 'utf8')) });
html({ path: '404.html', title: 'Page introuvable', description: 'Page introuvable', nav: 'none', body: notFoundPage() });
html({ path: 'jardinier/', title: 'La cabane des jardinier·es', description: 'Le badge des jardinier·es de la forêt.', nav: 'none', unlisted: true, body: gardenerPage() });
for (const theme of GARDENER_THEMES) write(`jardinier/${badgeFile(theme)}`, gardenerBadge(ctx.forest.length, ctx.forest.reduce((n, p) => n + p.tree.practices, 0), theme));
for (const kata of ctx.katas) {
  const deck = ctx.decks.some((d) => d.kataId === kata.id);
  html({ path: `katas/${kata.id}/`, title: kata.title, description: kata.description ?? `Le kata ${kata.title}.`, nav: 'katas', scripts: deck ? ['cartes.js'] : [], body: kataPage(ctx, kata) });
}
for (const e of ctx.editions) html({ path: `katas/${e.id}/`, title: e.title, description: e.description, nav: 'katas', scripts: ['cartes.js', 'katas.js'], body: adventPage(ctx, e) });
for (const p of people) {
  const path = `arbre/${p.key}/`;
  const last = p.advent.findLast((a) => a.finished);
  const finisher = Boolean(last);
  html({ path, title: `L'arbre de ${p.name}`, description: `L'arbre de ${p.name} : ${p.tree.practices} kata(s) pratiqué(s).`, nav: 'arbre', person: p.key, finisher, body: treePage(ctx, p) });
  html({ path: `${path}badges/`, title: `Les badges de ${p.name}`, description: `Ema et omamori de ${p.name}.`, nav: 'badges', person: p.key, finisher, body: badgesPage(ctx, p) });
  html({ path: `${path}carnet/`, title: `Le carnet de ${p.name}`, description: `Le chemin parcouru par ${p.name}, kata après kata.`, nav: 'carnet', person: p.key, finisher, body: notebookPage(ctx, p) });
  for (const theme of Object.keys(BADGE_COLORS)) write(`${path}${badgeFile(theme)}`, profileBadge(p, theme));
  if (last) write(`${path}${badgeFile(CODADVENT)}`, finisherBadge(p, last));
  // Lu par la page des katas, pour la personne retenue sur l'appareil.
  write(`${path}moi.json`, JSON.stringify({
    katas: { ...p.tree.katas, ...Object.fromEntries(p.advent.flatMap((a) => a.chapters.map((n) => [`${a.edition.id}-${n}`, 'leaf']))) },
    branches: {
      ...Object.fromEntries(p.tree.branches.map((b) => [b.branch.id, { degree: b.degree, done: b.done.filter((id) => ctx.katas.some((k) => k.id === id)).length }])),
      ...Object.fromEntries(p.advent.map((a) => [a.edition.id, { done: a.chapters.length }])),
    },
  }));
}

// Données brutes, publiques elles aussi (FO-06). Les phrases restent sur les pages.
write('data.json', JSON.stringify({
  builtAt: new Date().toISOString(),
  katas: [...ctx.katas, ...ctx.outside].map(({ id, branchId, title, url, outside }) => ({ id, branchId, title, url: url || undefined, outside })),
  people: ctx.forest.map((p) => ({
    login: p.participant.login,
    stage: p.tree.stage,
    growth: p.growth.map((g) => ({ n: g.n, date: g.date, kata: g.kataId, part: g.part, kind: g.kind })),
    badges: [...p.tree.emas, ...p.charms],
    advent: p.advent.length ? p.advent.map((a) => ({ year: a.edition.year, chapters: a.chapters, finished: a.finished })) : undefined,
  })),
}));

[...data.warnings, ...warnings].forEach((w) => console.warn(`⚠️  ${w}`));
const silent = ctx.katas.filter((k) => !k.description);
if (silent.length) console.warn(`⚠️  Sans description dans data/katas.json : ${silent.map((k) => k.id).join(', ')}`);
const without = ctx.katas.filter((k) => !ctx.decks.some((d) => d.kataId === k.id));
if (without.length) console.log(`🃏 Sans flashcards (${without.length}) : ${without.map((k) => k.id).join(', ')}`);
console.log(`✅ Site généré dans ${OUT}/ : ${people.length} arbres, ${[...requests, ...advent].filter((r) => r.status === 'validated').length} demandes validées, ${[...requests, ...advent].filter((r) => r.status !== 'validated').length} ouvertes, le ${today}.`);
