import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { loadReferenceData } from './data.ts';
import { fetchIssues } from './github.ts';
import { page, type PageOptions } from './render/layout.ts';
import {
  badgesPage, declarePage, declareSprites, deckPage, forestPage, katasPage, mePage, notebookPage, notFoundPage, rulesPage, sessionPage, treePage, type SiteContext,
} from './render/pages.ts';
import { classifyIssues, computePeople, enroll } from './rules.ts';
import { parisDay } from './text.ts';

const OUT = 'dist';
const PITCH = 'Un arbre par personne, qui pousse à chaque kata du midi à Coda. Rien n\'est noté, et aucune feuille ne tombe.';

const data = await loadReferenceData();
const { requests, warnings } = classifyIssues(await fetchIssues(), data);
const people = computePeople(enroll(data.participants, requests), requests, data.branches, data.katas);
const today = process.env.TODAY ?? parisDay(new Date());
const ctx: SiteContext = {
  ...data,
  people,
  forest: people.filter((p) => p.participant.active),
  today,
  next: data.sessions.find((s) => s.date >= today),
};

function write(path: string, content: string) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
/** Écrit une page : « katas/ » → dist/katas/index.html. */
const html = (o: PageOptions) => write(o.path.endsWith('.html') ? o.path : `${o.path}index.html`, page(o));

rmSync(OUT, { recursive: true, force: true });
cpSync('assets', join(OUT, 'assets'), { recursive: true });
write('.nojekyll', '');

html({ path: '', title: 'La forêt', description: PITCH, nav: 'foret', body: forestPage(ctx) });
html({ path: 'katas/', title: 'Les katas', description: `${ctx.katas.length} katas rangés en ${ctx.branches.length} branches.`, nav: 'katas', scripts: ['katas.js'], body: katasPage(ctx) });
html({ path: 'declarer/', title: 'Déclarer un kata', description: 'Déclare ta séance en moins d\'une minute.', nav: 'none', bare: true, scripts: ['declarer.js'], extraSprites: declareSprites(ctx), body: declarePage(ctx) });
html({ path: 'seance/', title: 'Écran de clôture', description: 'Le déroulé de la séance et le QR code pour la déclarer.', nav: 'none', body: sessionPage(ctx) });
html({ path: 'moi/', title: 'Mon arbre', description: 'Retrouve ton arbre depuis cet appareil.', nav: 'none', body: mePage(ctx) });
html({ path: 'regles/', title: 'Comment jouer', description: 'Ce qui pousse, les degrés, les badges, ce qui est public et comment le retirer.', nav: 'none', body: rulesPage(readFileSync('regles.md', 'utf8')) });
html({ path: '404.html', title: 'Page introuvable', description: 'Page introuvable', nav: 'none', body: notFoundPage() });
for (const deck of ctx.decks) {
  html({ path: `cartes/${deck.kataId}/`, title: `${deck.title}, les cartes`, description: `${deck.cards.length} cartes pour réviser avant et après le kata.`, nav: 'katas', scripts: ['cartes.js'], body: deckPage(ctx, deck) });
}
for (const p of people) {
  const path = `arbre/${p.key}/`;
  html({ path, title: `L'arbre de ${p.name}`, description: `L'arbre de ${p.name} : ${p.tree.sessions} séance(s) de kata.`, nav: 'arbre', person: p.key, body: treePage(ctx, p) });
  html({ path: `${path}badges/`, title: `Les badges de ${p.name}`, description: `Ema et omamori de ${p.name}.`, nav: 'badges', person: p.key, body: badgesPage(ctx, p) });
  html({ path: `${path}carnet/`, title: `Le carnet de ${p.name}`, description: `Le chemin parcouru par ${p.name}, séance par séance.`, nav: 'carnet', person: p.key, body: notebookPage(ctx, p) });
  // Lu par la page des katas et le formulaire, pour la personne retenue sur l'appareil.
  write(`${path}moi.json`, JSON.stringify({
    katas: p.tree.katas,
    branches: Object.fromEntries(p.tree.branches.map((b) => [b.branch.id, { degree: b.degree, done: b.done.length }])),
  }));
}

// Données brutes, publiques elles aussi (FO-06). Le code des katas miroirs et les phrases restent sur les pages.
write('data.json', JSON.stringify({
  builtAt: new Date().toISOString(),
  katas: ctx.katas.map(({ id, branchId, title, url }) => ({ id, branchId, title, url })),
  sessions: ctx.sessions,
  people: ctx.forest.map((p) => ({
    login: p.participant.login,
    promo: p.participant.promo,
    stage: p.tree.stage,
    growth: p.growth.map((g) => ({ n: g.n, date: g.date, kata: g.kataId, part: g.part, kind: g.kind, language: g.language })),
    badges: [...p.tree.emas, ...p.charms, ...p.hidden],
  })),
}));

[...data.warnings, ...warnings].forEach((w) => console.warn(`⚠️  ${w}`));
const without = ctx.katas.filter((k) => !ctx.decks.some((d) => d.kataId === k.id));
if (without.length) console.log(`🃏 Sans flashcards (${without.length}) : ${without.map((k) => k.id).join(', ')}`);
console.log(`✅ Site généré dans ${OUT}/ : ${people.length} arbres, ${requests.filter((r) => r.status === 'validated').length} demandes validées, ${requests.filter((r) => r.status !== 'validated').length} ouvertes, le ${today}.`);
