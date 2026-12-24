import { CHARMS, DEGREES } from '../badges.ts';
import { chapterUrl, adventUrl, BASE, hostUrl, kataUrl, KATAS_REPO_URL, REQUEST_URL } from '../config.ts';
import { adventLevels, adventOf, CHAPTERS_PER_LEVEL, counted, isActive, lifted, milestones, STAGES, treeOf } from '../rules.ts';
import { esc, listFr, longDate, plural, shortDate } from '../text.ts';
import type { Advent, AdventRequest, Branch, BranchState, Card, Deck, Degree, EarnedBadge, Edition, Growth, GrowthKind, Kata, KataRequest, Person, Stage } from '../types.ts';
import { cachette } from './jeu.ts';
import { THEMES } from './layout.ts';
import { md, mdInline } from './md.ts';
import { badgeFile, CODADVENT, gardenerMarkdown, profileMarkdown } from './profile-badge.ts';
import { kodamaId, kodamaSize, sprite } from './sprites.ts';
import { bigTree, describeTree, kodamaCard } from './tree.ts';

export interface SiteContext {
  branches: Branch[];
  katas: Kata[];
  /** Katas déclarés hors catalogue. */
  outside: Kata[];
  decks: Deck[];
  editions: Edition[];
  people: Person[];
  /** Personnes actives : celles de la forêt. */
  forest: Person[];
  today: string;
}

const kataOf = (ctx: SiteContext, id: string) => (ctx.katas.find((k) => k.id === id) ?? ctx.outside.find((k) => k.id === id))!;
const branchOf = (ctx: SiteContext, kata: Kata) => ctx.branches.find((b) => b.id === kata.branchId)!;
const nameOf = (ctx: SiteContext, login: string) => ctx.people.find((p) => p.key === login.toLowerCase())?.name ?? login;
export const personUrl = (p: Person, sub = '') => `${BASE}arbre/${p.key}/${sub}`;
const kataLink = (kata: Pick<Kata, 'id' | 'title' | 'outside'>) => kata.outside ? esc(kata.title) : `<a href="${kataUrl(kata.id)}">${esc(kata.title)}</a>`;
const deckLink = (ctx: SiteContext, kataId: string, className = 'tap') => {
  const deck = ctx.decks.find((d) => d.kataId === kataId);
  return deck ? `<a class="${className}" href="${kataUrl(kataId)}#cartes">Réviser les ${deck.cards.length} cartes</a>` : '';
};
const quote = (s: string) => `« ${esc(s)} »`;

const FINISH = ['locked', 'wood', 'red', 'gold'] as const;
const ema = (b: Branch, degree: Degree, width: number) => sprite(`ema-${b.motif}-${FINISH[degree]}`, width);
const ICON: Record<GrowthKind, [string, string]> = {
  leaf: ['icon-leaf', 'Feuille : pratiqué'],
  flower: ['icon-flower', 'Fleur : refait un autre jour'],
  fruit: ['icon-fruit', 'Fruit : animé'],
};
const icon = (kind: GrowthKind, width: number) => sprite(ICON[kind][0], width, ICON[kind][1]);

/** « refait en PHP, avec Zoé » */
function how(ctx: SiteContext, g: Growth): string {
  const outside = kataOf(ctx, g.kataId).outside && 'hors catalogue';
  if (g.kind === 'fruit') return [outside, 'animé'].filter(Boolean).join(', ');
  const verb = g.kind === 'flower' ? 'refait' : '';
  return [
    outside,
    g.part,
    verb,
    g.partners.length ? `avec ${listFr(g.partners.map((p) => nameOf(ctx, p)))}` : 'seul·e',
  ].filter(Boolean).join(', ');
}

/* ---------- La forêt ---------- */

const declareCard = () => `<section class="card next"><span data-kodama>${sprite('kodama-pousse', 72)}</span><div class="stack"><h2>Tu viens de faire un kata ?</h2><p>Au midi ou en dehors, tout compte.</p><a class="btn" href="${esc(REQUEST_URL)}">Déclarer un kata</a></div></section>`;

const STAGE: Record<Stage, string> = { 'graine': 'graine', 'pousse': 'pousse', 'jeune-plant': 'jeune plant', 'arbuste': 'arbuste', 'arbuste-en-fleur': 'arbuste en fleur', 'arbre': 'arbre', 'grand-arbre': 'grand arbre', 'arbre-ancien': 'arbre ancien' };

/** Le calendrier se déclare après coup, d'une seule traite, jusqu'à sa date limite. */
const openEdition = (ctx: SiteContext) => ctx.editions.find((e) => ctx.today <= e.until);
function adventInvite(ctx: SiteContext): string {
  const e = openEdition(ctx);
  if (!e) return '';
  return `<section class="soft between" aria-labelledby="avent" style="align-items:center"><div class="stack tight" style="flex:1 1 420px"><h2 id="avent" style="font-size:24px">Tu as suivi le <a href="${kataUrl(e.id)}">${esc(e.title)}</a> ?</h2><p>Coche les chapitres que tu as faits, même après coup : ton kodama gagne un niveau tous les ${CHAPTERS_PER_LEVEL} chapitres. Tu peux déclarer jusqu'au ${longDate(e.until)}.</p></div><a class="btn2" style="background:var(--card)" href="${esc(adventUrl(e.year))}">Déclarer mes chapitres</a></section>`;
}

function together(ctx: SiteContext): string {
  const explored = new Set(ctx.people.flatMap((p) => Object.keys(p.tree.katas)));
  const left = ctx.katas.filter((k) => !explored.has(k.id));
  const total = ctx.katas.length;
  const count = total - left.length;
  const cells = ctx.katas.map((_, i) => `<path ${i < count ? 'fill="#4d9e3f"' : 'style="fill:var(--l2)"'} d="M${i * 10} 0h8v12h-8z"/>`).join('');
  const rest = left.slice(0, 5).map((k) => k.title);
  return `<section class="soft stack half">${cachette('tdd')}<h2 style="font-size:24px">Ensemble : ${plural(count, 'kata exploré', 'katas explorés')} sur ${total}</h2>
<svg viewBox="0 0 ${total * 10 - 2} 12" aria-hidden="true" shape-rendering="crispEdges" style="display:block;width:100%">${cells}</svg>
<p class="mut">${left.length ? `Il reste ${esc(listFr(left.length > 5 ? [...rest, `${left.length - 5} autres`] : rest))}.` : 'Tout le catalogue a été exploré. Place aux fleurs !'}</p></section>`;
}

function learned(ctx: SiteContext): string {
  const all = ctx.forest
    .flatMap((p) => p.growth.filter((g) => g.learned).map((g) => ({ p, g })))
    .sort((a, b) => b.g.date.localeCompare(a.g.date) || b.g.number - a.g.number);
  if (!all.length) return '';
  const weekAgo = new Date(Date.parse(ctx.today) - 7 * 86_400_000).toISOString().slice(0, 10);
  const recent = all.filter(({ g }) => g.date > weekAgo);
  return `<section class="card stack half"><h2 style="font-size:24px">${recent.length ? 'Appris cette semaine' : 'Dernières choses apprises'}</h2>
${(recent.length ? recent : all).slice(0, 3).map(({ p, g }) => `<div class="stack tight"><p class="quote">${quote(g.learned!)}</p><span class="small mut">${esc(p.name)}, ${esc(kataOf(ctx, g.kataId).title)}</span></div>`).join('')}</section>`;
}

const HOW_TO: [string, string, string][] = [
  ['motif-baby-steps', 'Viens', 'Une heure, le midi, quand tu peux. Une absence ne coûte rien.'],
  ['motif-basics', 'Pratique', "40 minutes de kata, souvent à deux. Pas besoin de le terminer."],
  ['motif-algorithmique', 'Déclare', 'Remplis le formulaire GitHub. Un·e jardinier·e valide, ton arbre pousse.'],
  ['kodama-jeune-plant', 'Grandis', "Ton kodama, l'esprit de ton arbre, évolue avec toi : de la graine à l'arbre ancien, en 8 niveaux."],
];

export function forestPage(ctx: SiteContext): string {
  // Le filtre n'existe que s'il sert : sans personne d'active, ou sans personne à cacher, toute la forêt se montre.
  const resting = ctx.forest.filter((p) => !isActive(p, ctx.today));
  const filter = resting.length > 0 && resting.length < ctx.forest.length;
  const cards = ctx.forest
    .map((p) => `<li${filter && resting.includes(p) ? ' data-resting' : ''}><a href="${personUrl(p)}">${kodamaCard(p.tree.stage)}<span class="who"><b>${esc(p.name)}</b><span>${STAGE[p.tree.stage]}</span></span></a></li>`)
    .join('');
  return `<div class="row"><section class="hero"><h1>Chaque midi, la forêt pousse</h1><p class="lead">Viens pratiquer une heure, déclare ton kata, regarde ton arbre grandir. Rien n'est noté, et aucune feuille ne tombe.</p><button type="button" class="btn2" style="align-self:flex-start" data-visite hidden>Faire la visite guidée</button></section>${declareCard()}</div>
${adventInvite(ctx)}<section class="stack" aria-labelledby="foret"><div class="between" style="align-items:center"><h2 id="foret" style="font-size:28px">Une seule forêt</h2>
${filter ? `<div class="seg" role="group" aria-label="Filtrer la forêt" data-filter><button type="button" data-forest="actifs" aria-pressed="true">Actifs</button><button type="button" data-forest="tous" aria-pressed="false">Toute la forêt</button></div>` : ''}</div>
${cards ? `<ul class="forest">${cards}</ul>` : `<p class="card">La forêt attend sa première graine. <a href="${esc(REQUEST_URL)}">Déclare ton premier kata</a> pour planter la tienne.</p>`}</section>
<div class="row">${together(ctx)}${learned(ctx)}</div>
<section class="card stack" aria-labelledby="jouer"><h2 id="jouer" style="font-size:24px">Comment jouer</h2><ol class="plain steps">${HOW_TO.map(([s, t, d]) => `<li>${sprite(s, 64)}<div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol><a class="tap" href="${BASE}regles/">Toutes les règles, en images</a></section>`;
}

/* ---------- Mon arbre ---------- */

const POSSESSIVE: Record<Stage, string> = { 'graine': 'ta graine', 'pousse': 'ta pousse', 'jeune-plant': 'ton jeune plant', 'arbuste': 'ton arbuste', 'arbuste-en-fleur': 'ton arbuste en fleur', 'arbre': 'ton arbre', 'grand-arbre': 'ton grand arbre', 'arbre-ancien': 'ton arbre ancien' };

function treeTitle(p: Person): string {
  const open = p.tree.branches.filter((b) => b.degree).length;
  return open ? `${p.name}, ${POSSESSIVE[p.tree.stage]} a ${plural(open, 'branche')}` : `${p.name}, ${p.tree.stage === 'graine' ? 'ta graine est plantée' : `${POSSESSIVE[p.tree.stage]} grandit`}`;
}

const branches = (n: number) => (n === 1 ? 'une branche' : `${n} branches`);

const BECOMES: Record<Stage, string> = { 'graine': '', 'pousse': 'et elle devient une pousse', 'jeune-plant': 'et elle devient un jeune plant', 'arbuste': 'et il devient un arbuste', 'arbuste-en-fleur': 'et il fleurit', 'arbre': 'et il devient un arbre', 'grand-arbre': 'et il devient un grand arbre', 'arbre-ancien': 'et il devient un arbre ancien' };

/** Ce qui manque à l'arbre pour que le kodama monte. Le calendrier donne de l'avance, mais le dernier niveau se gagne toujours en transmettant. */
function nextStage(p: Person): string {
  const { stage, base, branches: all } = p.tree;
  if (stage === 'arbre-ancien') return "Il fait de l'ombre à toute la forêt.";
  const at = (d: Degree) => all.filter((b) => b.degree >= d).length;
  const missing: Record<Exclude<Stage, 'arbre-ancien'>, string> = {
    'graine': 'Un premier kata,',
    'pousse': 'Un deuxième kata,',
    'jeune-plant': `Encore ${branches(3 - at(1))} à ouvrir`,
    'arbuste': 'Une branche au degré Pratiquer,',
    'arbuste-en-fleur': `Encore ${branches(3 - at(2))} au degré Pratiquer`,
    'arbre': 'Une branche au degré Transmettre',
    'grand-arbre': `Encore ${branches(3 - at(3))} au degré Transmettre`,
  };
  return `${missing[stage === 'grand-arbre' ? stage : (base as Exclude<Stage, 'arbre-ancien'>)]} ${BECOMES[STAGES[STAGES.indexOf(stage) + 1]!]}.`;
}

export function toNextDegree(b: BranchState): string {
  if (b.degree === 0) return "Un premier kata suffit pour l'ouvrir.";
  if (b.degree === 1) return `Pour passer à Pratiquer : 3 katas, dont un refait un autre jour. Tu en as ${b.practices}${b.practices >= 3 ? ', il manque une fleur' : ''}.`;
  if (b.degree === 2) return 'Pour passer à Transmettre : anime un kata de cette branche.';
  return `Dernier degré atteint. ${b.todo.length ? `Il te reste ${plural(b.todo.length, 'kata')} à explorer.` : 'Tous ses katas sont explorés.'}`;
}

function branchDetail(ctx: SiteContext, p: Person, b: BranchState, shown: boolean): string {
  const done = b.done.map((id) => {
    const entries = p.growth.filter((g) => g.kataId === id);
    return `<li><span class="kata-name">${kataLink(kataOf(ctx, id))}</span>${entries.map((g) => `<div class="entry">${icon(g.kind, 34)}<div><span class="small mut">${shortDate(g.date)}, ${esc(how(ctx, g))}</span>${g.learned ? `<span>${quote(g.learned)}</span>` : ''}</div></div>`).join('')}${deckLink(ctx, id)}</li>`;
  });
  const todo = b.todo.map((id) => {
    const deck = ctx.decks.some((d) => d.kataId === id);
    const kata = kataOf(ctx, id);
    return `${kataLink(kata)}${deck ? ` (${deckLink(ctx, id, '').replace('Réviser les', 'les')})` : ''}`;
  });
  const hostable = b.degree >= 1 ? kataOf(ctx, b.done.findLast((id) => !kataOf(ctx, id).outside) ?? b.todo[0]!) : undefined;
  return `<div id="branche-${b.branch.id}" data-panel="branche" class="stack"${shown ? '' : ' hidden'}><div class="stack tight"><h2>${esc(b.branch.title)}, ${DEGREES[b.degree].toLowerCase()}</h2><p class="mut">${toNextDegree(b)}</p></div>
<ul class="lines">${done.join('')}${todo.length ? `<li><span class="small mut">Encore en bourgeon</span><span>${todo.join(', ')}</span></li>` : ''}</ul>
${hostable ? `<a class="tap" href="${esc(hostUrl(hostable))}">Proposer d'animer un kata de cette branche</a>` : ''}</div>`;
}

function requestsCard(ctx: SiteContext, p: Person): string {
  const requests = [...p.requests, ...p.adventRequests];
  if (!requests.length) return '';
  const item = (r: KataRequest | AdventRequest) => {
    const title = esc('kataId' in r ? kataOf(ctx, r.kataId).title : ctx.editions.find((e) => e.year === r.year)!.title);
    return r.status === 'to-review'
      ? `<li><b>${title}, à revoir</b><p class="mut" style="font-size:15px">Un·e jardinier·e t'a laissé un retour. Corrige, puis réponds « corrigé ».</p><a class="tap" style="font-size:15px" href="${esc(r.issueUrl)}">Lire le retour</a></li>`
      : `<li><b>${title}, en attente</b><p class="mut" style="font-size:15px">Envoyée le ${shortDate(r.date)}. <a href="${esc(r.issueUrl)}">Voir la demande</a></p></li>`;
  };
  const sorted = [...requests.filter((r) => r.status === 'to-review'), ...requests.filter((r) => r.status === 'pending')];
  return `<section class="card stack"><h2>Tes demandes</h2><ul class="stack">${sorted.map(item).join('')}</ul></section>`;
}

/** Une suggestion, jamais formulée comme un retard (PR-06). */
function nextCard(ctx: SiteContext, p: Person): string {
  const button = `<a class="btn" href="${esc(REQUEST_URL)}">Déclarer un kata</a>`;
  const close = p.tree.branches.filter((b) => b.degree === 1 || b.degree === 2).sort((a, b) => b.degree - a.degree || b.practices - a.practices)[0];
  const closed = p.tree.branches.find((b) => !b.degree);
  const target = close ?? closed;
  const kata = target && kataOf(ctx, target.todo[0] ?? target.done[0]!);
  return `<section class="card stack"><h2>Prochaine pousse</h2>${target ? `<p class="mut">${close ? `Ta branche ${esc(target.branch.title)} est la plus proche du degré suivant.` : `Et si tu ouvrais la branche ${esc(target.branch.title)} ?`} Par exemple avec ${kataLink(kata!)}.</p>` : ''}${button}</section>`;
}

const STAGE_STEPS: [Stage, string, string][] = [['graine', 'Graine', 'Inscris-toi.'], ['pousse', 'Pousse', 'Fais ton premier kata.'], ['jeune-plant', 'Jeune plant', 'Fais un deuxième kata.'], ['arbuste', 'Arbuste', 'Ouvre 3 branches.'], ['arbuste-en-fleur', 'Arbuste en fleur', '1 branche au degré Pratiquer.'], ['arbre', 'Arbre', '3 branches au degré Pratiquer.'], ['grand-arbre', 'Grand arbre', '1 branche au degré Transmettre.'], ['arbre-ancien', 'Arbre ancien', '3 branches au degré Transmettre.']];

function growthCard(p: Person): string {
  const at = STAGE_STEPS.findIndex(([s]) => s === p.tree.stage);
  const gift = at - STAGES.indexOf(p.tree.base);
  return `<section class="card stack" aria-labelledby="kodama"><div class="between"><div class="stack tight"><h2 id="kodama">Ton kodama grandit avec toi</h2><p class="mut">Niveau ${at + 1} sur ${STAGE_STEPS.length}${gift ? `, dont ${gift} grâce au calendrier de l'Avent` : ''}. ${nextStage(p)}</p></div><a class="tap" href="${personUrl(p, 'badges/#profil-github')}">L'afficher sur ton profil GitHub</a></div>
<ol class="plain stages">${STAGE_STEPS.map(([s, name, how], i) => `<li${i > at ? ' class="later"' : i === at ? ' aria-current="step"' : ''}><span class="ground">${sprite(kodamaId(s), kodamaSize(s).width * 4)}</span><b>${name}</b><span>${how}</span></li>`).join('')}</ol></section>`;
}

/** Le calendrier sur la page de l'arbre : où on en est, et la récompense à la fin. */
function adventCard(ctx: SiteContext, p: Person, a: Advent): string {
  const done = counted(a.chapters);
  const total = a.edition.chapters.length - 1;
  const more = CHAPTERS_PER_LEVEL - (done % CHAPTERS_PER_LEVEL);
  const grows = STAGES.indexOf(p.tree.stage) < STAGES.indexOf('grand-arbre');
  const open = ctx.today <= a.edition.until;
  const text = a.finished
    ? "Tu l'as fini en entier. Le badge Finisher est à toi, et le thème Codadvent est débloqué sur l'appareil où tu as retenu ton arbre."
    : `${plural(done, 'chapitre')} sur ${total}.${open ? ` ${grows ? `Encore ${plural(more, 'chapitre')} et ton kodama gagne un niveau.` : 'Finis-le pour débloquer le thème Codadvent et le badge Finisher.'}` : ''}`;
  const actions = a.finished
    ? `<div class="row" style="gap:12px"><button type="button" class="btn" data-codadvent hidden>Activer le thème Codadvent</button><a class="btn2" href="${personUrl(p, 'badges/#finisher')}">Voir le badge</a></div>`
    : open ? `<a class="btn2" href="${esc(adventUrl(a.edition.year))}">Déclarer d'autres chapitres</a>` : '';
  return `<section class="card between" style="align-items:center"><div class="stack tight" style="flex:1 1 420px"><h2>${esc(a.edition.title)}</h2><p>${text}</p><a class="tap" href="${personUrl(p, `carnet/#avent-${a.edition.year}`)}">Voir mes chapitres</a></div>${actions}</section>\n`;
}

/** Bandeau des pages personnelles : retenir son arbre, ou se repérer dans celui de quelqu'un d'autre. */
const personBar = (p: Person) => `<div class="row" style="gap:4px 24px" data-visitor hidden><span class="tap">Tu visites l'arbre de ${esc(p.name)}</span><a class="tap" href="${personUrl(p)}">Arbre</a><a class="tap" href="${personUrl(p, 'badges/')}">Badges</a><a class="tap" href="${personUrl(p, 'carnet/')}">Carnet</a><a class="tap" href="${BASE}moi/">Changer d'arbre</a></div>
<p data-own hidden>Ce n'est pas toi ? <a class="tap" href="${BASE}moi/">Changer d'arbre</a></p>
<p data-claim hidden><button type="button" class="btn2">C'est mon arbre, le retenir sur cet appareil</button></p>`;

export function treePage(ctx: SiteContext, p: Person): string {
  const steps = milestones(p.growth.length);
  const katas = [...ctx.katas, ...ctx.outside];
  const frames = (steps.length ? steps : [0]).map((n, i, all) => {
    const now = i === all.length - 1;
    const label = now ? "Aujourd'hui" : n === 1 ? '1er kata' : `${n} katas`;
    // Remonter le temps retrouve aussi la guirlande de ce jour-là.
    const until = now ? undefined : p.growth[n - 1]!.date;
    const then = (r: AdventRequest) => !until || r.date <= until;
    const tree = treeOf(p.growth.slice(0, n), ctx.branches, katas, adventLevels(p.advent, then));
    const latest = p.advent.at(-1);
    const entries = latest?.entries.filter(then) ?? [];
    const advent = latest && entries.length ? adventOf(entries, latest.edition) : undefined;
    return { id: `pousse-${n}`, label, now, svg: bigTree(tree, katas, describeTree(p.name, tree, label.toLowerCase(), advent), advent) };
  });
  const shown = Math.max(0, p.tree.branches.findIndex((b) => b.branch.id === p.growth.at(-1)?.branchId));
  return `${personBar(p)}
<div class="between"><div class="stack" style="gap:8px"><h1 style="font-size:clamp(30px,5vw,42px)">${esc(treeTitle(p))}</h1><p class="lead">Aujourd'hui : ${plural(p.tree.practices, 'kata pratiqué', 'katas pratiqués')}, dont ${plural(Object.keys(p.tree.katas).length, 'différent')}. ${nextStage(p)}</p></div>
${frames.length > 1 ? `<div class="seg big" role="group" aria-label="Remonter le temps">${frames.map((f) => `<button type="button" data-show="${f.id}" data-group="pousse" aria-pressed="${f.now}">${f.label}</button>`).join('')}</div>` : ''}</div>
<section class="card stack" style="padding:12px;gap:12px" aria-label="Arbre"><div class="scroll" tabindex="0" role="region" aria-label="Arbre, à faire défiler sur petit écran">${frames.map((f) => `<div id="${f.id}" data-panel="pousse"${f.now ? '' : ' hidden'}>${f.svg}</div>`).join('')}</div>
<div class="legend"><span>${sprite('icon-leaf', 34)}Kata pratiqué</span><span>${sprite('icon-flower', 34)}Refait</span><span>${sprite('icon-fruit', 34)}Animé</span><span>${sprite('icon-bud', 28)}Kata à explorer</span><span><i class="sq d1"></i><i class="sq d2"></i><i class="sq d3"></i>Découvrir, Pratiquer, Transmettre</span></div></section>
${p.advent.map((a) => adventCard(ctx, p, a)).join('')}${growthCard(p)}
<section class="card stack" style="padding:20px;gap:14px"><h2 style="font-size:24px">Choisis une branche pour voir son détail</h2><div class="picker" role="group" aria-label="Branches">${p.tree.branches.map((b, i) => `<button type="button" data-show="branche-${b.branch.id}" data-group="branche" aria-pressed="${i === shown}">${ema(b.branch, b.degree, 96)}<span>${esc(b.branch.title)}</span></button>`).join('')}</div></section>
<div class="row" style="align-items:flex-start"><section class="card detail" aria-live="polite">${p.tree.branches.map((b, i) => branchDetail(ctx, p, b, i === shown)).join('')}</section>
<aside class="side">${requestsCard(ctx, p)}
${nextCard(ctx, p)}</aside></div>`;
}

/* ---------- Mes badges ---------- */

const CODADVENT_THEME = { id: CODADVENT, name: 'Codadvent' };

/** Un badge pour un profil GitHub : aperçu, Markdown à copier et marche à suivre. `repo` : le dépôt du profil. `more` : les thèmes en plus de ceux du site. */
const badgeKit = (o: { src: string; alt: string; markdown: string; intro: string; repo: string; more?: { id: string; name: string }[] }) => `<div class="row" style="align-items:flex-start"><div class="stack" style="gap:14px"><img data-badge loading="lazy" src="${o.src}" width="340" height="104" alt="${o.alt}" style="max-width:100%;height:auto">
<label class="liste" data-badge-pick hidden><span>Thème du badge</span><select autocomplete="off">${[...THEMES, ...(o.more ?? [])].map((t) => `<option value="${t.id}">${t.name}</option>`).join('')}</select></label></div>
<div class="stack" style="flex:1 1 380px;min-width:0"><p>${o.intro}</p>
<ol style="padding-left:24px"><li>Copie ce code.</li><li>${o.repo}</li><li>Colle le code et enregistre.</li></ol>
<pre tabindex="0" role="region" aria-label="Code du badge"><code id="code-badge">${esc(o.markdown)}</code></pre>
<div class="row" style="align-items:center;gap:12px"><button type="button" class="btn" data-copy="code-badge" hidden>Copier le code</button><span role="status" data-copied></span></div></div></div>`;

function profileCard(p: Person): string {
  const login = esc(p.participant.login);
  return `<section class="card stack" id="profil-github"><h2>Ton arbre sur ton profil GitHub</h2>
${badgeKit({
    src: personUrl(p, badgeFile('couchant')),
    alt: 'Aperçu du badge : ton niveau, tes katas et tes branches',
    markdown: profileMarkdown(p, 'couchant'),
    intro: 'Ce badge suit ta progression tout seul, et mène à ton arbre.',
    repo: `Ouvre le README de ton dépôt <strong>${login}/${login}</strong>. Pas encore de dépôt à ton nom ? <a href="https://github.com/new?name=${encodeURIComponent(p.participant.login)}">Crée-le</a>, public et avec un README.`,
    more: p.advent.some((a) => a.finished) ? [CODADVENT_THEME] : [],
  })}</section>`;
}

/** Page sans aucun lien vers elle : on y arrive en tapant « jardinier » (assets/js/app.js). */
export const gardenerPage = () => `<section class="kata-head">${sprite('jardinier', 145)}<div class="stack tight"><h1>La cabane des jardinier·es</h1><p class="lead">Tu organises les katas du midi et tu prends soin de la forêt ? Ce badge est pour toi.</p></div></section>
<section class="card stack"><h2>Ton badge de jardinier·e</h2>
${badgeKit({
    src: `${BASE}jardinier/${badgeFile('couchant')}`,
    alt: "Aperçu du badge de jardinier·e : le nombre d'arbres et de katas de la forêt",
    markdown: gardenerMarkdown('couchant'),
    intro: 'Il compte tout seul les arbres et les katas de la forêt, et mène à Codama.',
    repo: 'Ouvre le README du dépôt GitHub qui porte ton nom de compte. Pas encore de dépôt à ton nom ? <a href="https://github.com/new">Crée-le</a>, public et avec un README.',
    more: [{ id: 'cartouche', name: 'Cartouche' }, CODADVENT_THEME], // pas besoin de les avoir débloqués
  })}</section>`;

/** Les deux sortes de badges : ce que le mot veut dire, puis comment on les gagne. */
function badgeKinds(ctx: SiteContext): string {
  const plaques = ([1, 2, 3] as const).map((d) => ema(ctx.branches[0]!, d, 58)).join('');
  const kinds: [string, string, string, string][] = [
    [`<span class="recipe">${plaques}</span>`, 'Les ema', "Au Japon, une ema est une plaque de bois où l'on écrit un vœu.", 'Tu en gagnes une à chaque degré atteint par une branche de ton arbre.'],
    [sprite('charm-dix-binomes', 66), 'Les omamori', 'Au Japon, un omamori est un petit porte-bonheur en tissu.', 'Tu en gagnes un en pratiquant avec les autres.'],
  ];
  return `<section class="card stack" aria-labelledby="gagner"><h2 id="gagner">Comment gagner des badges ?</h2><p>Pratique, puis déclare tes katas. Tes badges arrivent ici tout seuls, quand ta déclaration est validée.</p>
<ul class="plain cases">${kinds.map(([drawing, name, meaning, how]) => `<li><span class="drawing">${drawing}</span><b>${name}</b><span>${meaning}</span><span>${how}</span></li>`).join('')}</ul></section>`;
}

/** Le badge des finishers : leur kodama du moment, la tête en bas. */
const finisherCard = (p: Person) => p.advent.filter((a) => a.finished).slice(-1).map((a) => `<section class="card kata-head" id="finisher"><span class="hang">${sprite(kodamaId(p.tree.stage), kodamaSize(p.tree.stage).width * 4)}</span><div class="stack tight"><h2>Finisher</h2><p>Les ${a.edition.chapters.length - 1} chapitres du ${esc(a.edition.title)}, le ${shortDate(a.finished!)}. Ton kodama revient de l'Upside Down la tête en bas.</p><p class="mut">Pour l'afficher sur GitHub, choisis le thème « Codadvent » pour ton badge, <a href="#profil-github">juste en dessous</a>.</p></div></section>\n`).join('');

const when = (b: EarnedBadge) => `<small>${shortDate(b.date)}</small>`;

export function badgesPage(ctx: SiteContext, p: Person): string {
  const charms = p.charms.length;
  const emas = ctx.branches.map((b) => `<section class="card stack" style="gap:14px"><h3>${esc(b.title)}</h3><div class="trio">${([1, 2, 3] as const)
    .map((d) => {
      const earned = p.tree.emas.find((e) => e.id === `${b.id}-${d}`);
      return `<div class="badge${earned ? '' : ' locked'}">${ema(b, earned ? d : 0, 92)}<b>${esc(b.badges[d - 1]!)}</b>${earned ? when(earned) : `<small>${DEGREES[d]}</small>`}</div>`;
    })
    .join('')}</div></section>`);
  const omamori = CHARMS.map((g) => {
    const earned = p.charms.find((c) => c.id === g.id);
    return `<div class="badge${earned ? '' : ' locked'}">${sprite(`charm-${g.id}${earned ? '' : '-locked'}`, 88)}<b>${esc(g.name)}</b><small>${esc(g.condition)}</small>${earned ? when(earned) : ''}</div>`;
  });
  return `${personBar(p)}
<div class="between"><div class="stack" style="gap:10px"><h1>Tes badges</h1><p class="lead">${p.tree.emas.length} ema sur ${ctx.branches.length * 3}, ${charms} omamori sur ${CHARMS.length}.</p></div><a class="btn" href="${esc(REQUEST_URL)}">Déclarer un kata</a></div>
${badgeKinds(ctx)}
<section class="stack"><h2>Les ema, une par degré de branche</h2><p class="mut">En bois pour Découvrir : fais un kata de la branche. En laque rouge pour Pratiquer : fais trois katas, dont un refait un autre jour. En or pour Transmettre : anime un kata, une fois Pratiquer atteint. <a href="${BASE}regles/">Les degrés, en images</a></p><div class="emas">${emas.join('')}</div></section>
<section class="card stack" style="gap:20px">${cachette('avance')}<div class="stack tight"><h2>Les omamori, porte-bonheur du dojo</h2><p class="mut">Ils se gagnent grâce aux binômes que tu indiques dans tes déclarations.</p></div><div class="charms">${omamori.join('')}</div></section>
${finisherCard(p)}${profileCard(p)}`;
}

/* ---------- Mon carnet ---------- */

const codeLink = (url: string, label = 'Mon Code') => `<a href="${esc(url)}">${label}</a>`;

/** Katas et déclarations du calendrier, dans l'ordre : un seul fil. */
const eventsOf = (p: Person): (Growth | AdventRequest)[] => [...p.growth, ...p.advent.flatMap((a) => a.entries)].sort((a, b) => a.date.localeCompare(b.date));

/** Ce qui a fait monter le kodama : un kata ou une déclaration du calendrier, et le niveau atteint. */
function levelUps(ctx: SiteContext, p: Person): Map<Growth | AdventRequest, Stage> {
  const levels = new Map<Growth | AdventRequest, Stage>();
  const seen = new Set<Growth | AdventRequest>();
  let stage: Stage = 'graine';
  for (const event of eventsOf(p)) {
    seen.add(event);
    const { base } = treeOf(p.growth.filter((g) => seen.has(g)), ctx.branches, ctx.katas);
    const next = lifted(base, adventLevels(p.advent, (e) => seen.has(e)));
    if (next !== stage) levels.set(event, next);
    stage = next;
  }
  return levels;
}

const levelUp = (s: Stage) =>
  `<p class="level"><span>${sprite(kodamaId(s), kodamaSize(s).width * 2)}</span><span><b>Niveau ${STAGE_STEPS.findIndex(([x]) => x === s) + 1}</b><br>Ton kodama devient ${s === 'pousse' ? 'une' : 'un'} ${STAGE[s]}.</span></p>`;

function logEntry(ctx: SiteContext, p: Person, g: Growth, reached?: Stage): string {
  const before = g.previous ? p.growth[g.previous - 1] : undefined;
  return `<li>${icon(g.kind, 42)}<div><span class="kata-name">${kataLink(kataOf(ctx, g.kataId))}</span><span class="small mut">${shortDate(g.date)}, ${esc(how(ctx, g))}</span>${g.learned ? `<p class="learned"><b>Ce que j'ai appris</b><br>${quote(g.learned)}</p>` : ''}${g.codeUrl ? codeLink(g.codeUrl) : ''}
${before && g.kind === 'flower' ? `<p class="before"><b>Avant</b>, ${shortDate(before.date)}, ${esc(how(ctx, before))}${before.learned ? ` : ${quote(before.learned)}` : ''}${before.codeUrl ? `<br>${codeLink(before.codeUrl, "Mon Code d'avant")}` : ''}</p>` : ''}${reached ? levelUp(reached) : ''}</div></li>`;
}

/** Une déclaration du calendrier, au même format qu'un kata, avec les chapitres qu'elle ajoute. */
function adventEntry(a: Advent, e: AdventRequest, reached?: Stage): string {
  const before = new Set(a.entries.slice(0, a.entries.indexOf(e)).flatMap((x) => x.chapters));
  const added = a.edition.chapters.flatMap(({ title }, n) => (e.chapters.includes(n) && !before.has(n) ? [`<li><a href="${esc(chapterUrl(a.edition, n))}">${n}. ${esc(title)}</a></li>`] : []));
  const total = a.edition.chapters.length - 1;
  const finishes = counted([...before]) < total && counted([...new Set([...before, ...e.chapters])]) === total;
  // L'ancre va sur la déclaration la plus récente, la première du fil.
  return `<li${e === a.entries.at(-1) ? ` id="${a.edition.id}"` : ''}>${sprite('avent', 42)}<div><span class="kata-name"><a href="${kataUrl(a.edition.id)}">${esc(a.edition.title)}</a></span><span class="small mut">${shortDate(e.date)}, ${added.length ? plural(added.length, 'chapitre') : 'chapitres déjà déclarés'}${finishes ? ' : tu es finisher' : ''}</span>${e.learned ? `<p class="learned"><b>Ce que j'ai appris</b><br>${quote(e.learned)}</p>` : ''}${e.codeUrl ? codeLink(e.codeUrl) : ''}
${added.length ? `<details><summary class="btn2">Voir ${added.length > 1 ? `les ${added.length} chapitres` : 'le chapitre'}</summary><ol class="plain chapters">${added.join('')}</ol></details>` : ''}${reached ? levelUp(reached) : ''}</div></li>`;
}

/** « Tes 6 katas pratiqués », « Tes 6 katas et 25 chapitres de l'Avent ». */
function notebookTitle(katas: number, chapters: number): string {
  const advent = `${plural(chapters, 'chapitre')} de l'Avent`;
  if (!chapters) return katas > 1 ? `Tes ${katas} katas pratiqués` : katas ? 'Ton premier kata' : 'Ton carnet est prêt';
  if (!katas) return chapters > 1 ? `Tes ${advent}` : "Ton premier chapitre de l'Avent";
  return `${katas > 1 ? `Tes ${katas} katas` : 'Ton premier kata'} et ${advent}`;
}

export function notebookPage(ctx: SiteContext, p: Person): string {
  const levels = levelUps(ctx, p);
  const recent = eventsOf(p).reverse();
  const entries = recent.map((g) => ('chapters' in g ? adventEntry(p.advent.find((a) => a.entries.includes(g))!, g, levels.get(g)) : logEntry(ctx, p, g, levels.get(g))));
  const older = entries.slice(4);
  const folded = recent.slice(4);
  const evolutions = folded.filter((g) => levels.has(g)).length;
  const lessons = folded.filter((g) => g.learned).length;
  const inside = [evolutions && plural(evolutions, 'évolution'), lessons && plural(lessons, 'chose apprise', 'choses apprises')].filter((x) => x !== 0);
  const mixed = folded.some((g) => 'chapters' in g);
  const more = older.length > 1 ? `les ${older.length} ${mixed ? 'déclarations précédentes' : 'katas précédents'}` : mixed ? 'la déclaration précédente' : 'le kata précédent';
  return `${personBar(p)}<h1>Regarde le chemin parcouru</h1>
<section class="card stack" style="gap:8px">${cachette('sql')}<h2 style="font-size:28px">${notebookTitle(p.growth.length, p.advent.reduce((n, a) => n + a.chapters.length, 0))}</h2>
${entries.length ? `<ul class="log">${entries.slice(0, 4).join('')}</ul>` : `<p>Il se remplira dès que ton premier kata sera validé.</p>`}
${older.length ? `<details><summary class="btn2">Voir ${more}${inside.length ? `, dont ${listFr(inside)}` : ''}</summary><ul class="log" style="margin-top:8px">${older.join('')}</ul></details>` : ''}</section>`;
}

/* ---------- Les katas ---------- */

/** Une édition du calendrier, comme une branche : ses chapitres, et ceux de la personne retenue (katas.js). */
const chaptersCard = (e: Edition) => `<section class="card" id="${e.id}"><div class="branch-head">${sprite('avent', 60)}<div><h2><a href="${kataUrl(e.id)}">${esc(e.title)}</a></h2><span class="mut" style="font-size:15px" data-count="${e.id}">${plural(e.chapters.length, 'chapitre')}</span></div></div>
${chapterList(e)}</section>`;
const chapterList = (e: Edition) => `<ol class="plain katas chapters">${e.chapters.map(({ title, theme }, n) => `<li data-kata="${e.id}-${n}"><a class="name" href="${esc(chapterUrl(e, n))}">${sprite('icon-none', 34)}<span>${n}. ${esc(title)}<small>${esc(theme)}</small></span></a></li>`).join('')}</ol>`;

export function katasPage(ctx: SiteContext): string {
  const block = (b: Branch) => {
    const katas = ctx.katas.filter((k) => k.branchId === b.id);
    return `<section class="card" id="${b.id}">${b.id === 'algorithmique' ? cachette(b.id) : ''}<div class="branch-head">${sprite(`motif-${b.motif}`, 72)}<div><h2>${esc(b.title)}</h2><span class="mut" style="font-size:15px" data-count="${b.id}">${plural(katas.length, 'kata')}</span></div></div>
<ul class="katas">${katas.map((k) => `<li data-kata="${k.id}"><a class="name" href="${kataUrl(k.id)}">${sprite('icon-none', 34)}<span>${esc(k.title)}</span></a></li>`).join('')}</ul></section>`;
  };
  return `<div class="between"><h1>${ctx.katas.length} katas, ${ctx.branches.length} branches</h1><div class="legend" data-legend hidden style="padding:0"><span>${sprite('icon-leaf', 34)}Pratiqué</span><span>${sprite('icon-flower', 34)}Refait</span><span>${sprite('icon-fruit', 34)}Animé</span><span>${sprite('icon-none', 34)}À explorer</span></div></div>
<div class="columns">${ctx.branches.map(block).join('')}</div>${ctx.editions.map(chaptersCard).join('')}
<p class="mut">Le catalogue vit dans <a href="${KATAS_REPO_URL}">coda-katas</a> : les énoncés et les bases de code y sont. Ton kata n'y est pas ? <a href="${esc(REQUEST_URL)}">Déclare-le quand même</a>, avec son nom et sa catégorie.</p>`;
}

/* ---------- Un kata, et les flashcards ---------- */

/** Une carte ; avec `kata`, elle dit de quel kata elle vient. */
const flashcard = (c: Card, kata?: Pick<Kata, 'id' | 'title' | 'outside'>) => `<article data-card="${esc(c.id)}"><h3 tabindex="-1">${mdInline(c.question)}</h3>${kata ? `<p class="from">Kata ${kataLink(kata)}</p>` : ''}${c.promptMd ? `<div class="answer">${md(c.promptMd)}</div>` : ''}<div class="answer" data-answer>${md(c.answerMd)}${c.tip ? `<p class="tip"><strong>Astuce.</strong> ${mdInline(c.tip)}</p>` : ''}</div></article>`;

const NO_PRESSURE = `<p class="mut">Pour réviser, sans pression : elles ne font pas pousser l'arbre.</p>`;

/** Le lecteur de cartes, animé par cartes.js. Sans JavaScript, toutes les cartes se lisent à la suite. */
function cardReader(heading: string, cards: string, hiding = ''): string {
  return `<div class="stack tight" id="cartes">${heading}</div>
${hiding && `<div>${hiding}`}<section class="card deck" data-run><span class="mut" style="font-size:15px;font-weight:600" aria-live="polite" data-position></span>${cards}
<div class="bar" data-controls hidden><div><button type="button" class="btn2" data-prev>Précédente</button><button type="button" class="btn2" data-mix>Mélanger</button></div><button type="button" class="btn" data-reveal>Voir la réponse</button><div data-rate hidden><button type="button" class="btn2" data-value="review">À revoir</button><button type="button" class="btn" data-value="known">Je savais</button></div></div></section>
<section class="card deck end" data-end hidden>${sprite('kodama-arbuste', 114)}<h3 tabindex="-1" data-score></h3><div class="row" style="gap:8px;justify-content:center"><button type="button" class="btn" data-redo>Revoir celles-là</button><button type="button" class="btn2" data-restart>Tout reprendre</button></div></section>${hiding && '</div>'}
<p class="small mut">Tes réponses restent dans ce navigateur.</p>`;
}

/** Les épisodes d'une partie, et le chemin vers les autres parties de l'ensemble. */
function episodesCard(ctx: SiteContext, { id, series }: Kata): string {
  if (!series) return '';
  const { episodes } = series;
  const others = ctx.katas.filter((k) => k.series?.id === series.id && k.id !== id);
  const siblings = listFr(others.map(kataLink));
  if (!episodes.length) return `<section class="card stack tight"><h2>${esc(series.title)}, en ${series.count} parties</h2><p>Pour continuer : ${siblings}.</p></section>`;
  return `<section class="card stack tight"><h2>Les épisodes</h2><p>Chaque épisode fait pousser ton arbre : note son numéro dans ta déclaration.</p>
<ol class="plain chapters">${episodes.map((e) => `<li><a href="${esc(e.url)}">${esc(e.name)} : ${esc(e.title)}</a></li>`).join('')}</ol>
<p>Les autres parties : ${siblings}.</p></section>`;
}

/** Deux animaux se cachent sur la page d'un kata : le papillon chez les chasseurs, le perroquet au premier cours de C#. */
const HIDEOUTS: Record<string, string> = { 'refactoring-du-bouchonnois': 'refactoring', 'csharp-101-1': 'langages' };

export function kataPage(ctx: SiteContext, kata: Kata): string {
  const branch = branchOf(ctx, kata);
  const deck = ctx.decks.find((d) => d.kataId === kata.id);
  const hiding = HIDEOUTS[kata.id] ? cachette(HIDEOUTS[kata.id]!) : '';
  return `<a class="tap" style="align-self:flex-start" href="${BASE}katas/#${branch.id}">Tous les katas</a>
<section class="kata-head">${sprite(`motif-${branch.motif}`, 120)}<div class="stack"><div class="stack tight"><h1>${esc(kata.title)}</h1><span class="mut">Branche ${esc(branch.title)}${kata.series ? `, partie ${kata.series.rank} sur ${kata.series.count}` : ''}</span></div>
${kata.description ? `<p class="lead">${esc(kata.description)}</p>` : ''}
<div class="row" style="gap:12px"><a class="btn" href="${esc(kata.url)}">Lire l'énoncé</a>${kata.slides ? `<a class="btn2" href="${esc(kata.slides)}">Voir les slides</a>` : ''}<a class="btn2" href="${esc(REQUEST_URL)}">Déclarer ce kata</a></div></div></section>
${episodesCard(ctx, kata)}
${deck ? cardReader(`<h2>Les cartes</h2>${NO_PRESSURE}`, deck.cards.map((c) => flashcard(c)).join(''), hiding) : `<section class="card stack tight">${hiding}<h2>Les cartes</h2><p>Ce kata n'a pas encore de cartes pour réviser.</p></section>`}`;
}

/** La page d'une édition du calendrier, sur le modèle d'un kata. */
export function adventPage(ctx: SiteContext, e: Edition): string {
  const deck = ctx.decks.find((d) => d.kataId === e.id);
  const open = ctx.today <= e.until;
  return `<a class="tap" style="align-self:flex-start" href="${BASE}katas/#${e.id}">Tous les katas</a>
<section class="kata-head">${sprite('avent', 110)}<div class="stack"><div class="stack tight"><h1>${esc(e.title)}</h1><span class="mut" data-count="${e.id}">${plural(e.chapters.length, 'chapitre')}</span></div>
<p class="lead">${esc(e.description)}</p>${open ? `<p>Ton kodama gagne un niveau tous les ${CHAPTERS_PER_LEVEL} chapitres. Tu peux déclarer jusqu'au ${longDate(e.until)}, même après coup.</p>` : ''}
<div class="row" style="gap:12px"><a class="btn" href="${esc(e.url)}">Ouvrir le calendrier</a>${open ? `<a class="btn2" href="${esc(adventUrl(e.year))}">Déclarer mes chapitres</a>` : ''}</div></div></section>
<section class="card stack tight"><h2>Les chapitres</h2>${chapterList(e)}</section>
${deck ? cardReader(`<h2>Les cartes</h2>${NO_PRESSURE}`, deck.cards.map((c) => flashcard(c)).join('')) : ''}`;
}

/** Les cartes rangées par thématique : les branches de l'arbre, puis le calendrier de l'Avent. */
function topicsOf(ctx: SiteContext) {
  const decksOf = (katas: Pick<Kata, 'id' | 'title'>[]) => katas.flatMap((kata) => ctx.decks.filter((d) => d.kataId === kata.id).map((deck) => ({ kata, cards: deck.cards })));
  return [
    ...ctx.branches.map((b) => ({ id: b.id, title: b.title, drawing: sprite(`motif-${b.motif}`, 72), decks: decksOf(ctx.katas.filter((k) => k.branchId === b.id)) })),
    ...ctx.editions.map((e) => ({ id: e.id, title: e.short, drawing: sprite('avent', 61), decks: decksOf([e]) })),
  ].filter((t) => t.decks.length);
}

/** Les cartes de chaque thématique, que cartes.js va chercher quand on l'ouvre : la page reste légère, même si une branche grandit. */
export const topicFiles = (ctx: SiteContext) => topicsOf(ctx).map(({ id, title, decks }) => ({
  id, html: `<section class="topic" data-topic="${id}"><h2>${esc(title)}</h2>${decks.flatMap(({ kata, cards }) => cards.map((c) => flashcard(c, kata))).join('')}</section>`,
}));

/** Une thématique à la fois. Sans JavaScript, la page mène aux katas, où toutes les cartes se lisent. */
export function flashcardsPage(ctx: SiteContext): string {
  const topics = topicsOf(ctx).map((t) => ({ ...t, count: t.decks.reduce((n, d) => n + d.cards.length, 0) }));
  return `<div class="stack tight"><h1>Flashcards</h1><p class="lead">${plural(topics.reduce((n, t) => n + t.count, 0), 'carte')}, rangées par thématique.</p></div>
<section class="card stack" style="padding:20px;gap:14px" data-topics hidden>${cachette('basics')}<h2 style="font-size:24px">Choisis une thématique</h2><div class="picker" role="group" aria-label="Thématiques">${topics.map(({ id, title, drawing, count }, i) => `<button type="button" data-topic-pick="${id}" aria-pressed="${i === 0}">${drawing}<span>${esc(title)}</span><span class="small mut">${plural(count, 'carte')}</span></button>`).join('')}</div></section>
${cardReader(NO_PRESSURE, `<noscript>${topics.map(({ title, decks }) => `<h2>${esc(title)}</h2><ul>${decks.map(({ kata }) => `<li><a href="${kataUrl(kata.id)}#cartes">${esc(kata.title)}</a></li>`).join('')}</ul>`).join('')}</noscript>`)}`;
}

/* ---------- Pages simples ---------- */

/** Sans aucun arbre (ni carnet, ni badges), ou sans leur kata, leurs cachettes passent ici. */
const homeless = (ctx: SiteContext) => [...(ctx.forest.length ? [] : ['sql', 'avance']), ...Object.entries(HIDEOUTS).flatMap(([id, animal]) => (ctx.katas.some((k) => k.id === id) ? [] : [animal]))];

export const mePage = (ctx: SiteContext) => `<h1>Quel est ton arbre ?</h1><p class="lead">Ton choix est retenu sur cet appareil, et nulle part ailleurs.</p>
${ctx.forest.length ? `<ul class="people">${ctx.forest.map((p) => `<li><button type="button" data-me="${esc(p.key)}">${esc(p.name)}</button></li>`).join('')}</ul>` : ''}
<section class="card stack" style="align-items:flex-start">${homeless(ctx).map(cachette).join('')}<h2>Pas encore d'arbre ?</h2><p>Ta première déclaration validée plante ta graine. Il te faut seulement un compte GitHub.</p><a class="btn" href="${esc(REQUEST_URL)}">Déclarer mon premier kata</a></section>`;

export const notFoundPage = () => `<section class="card stack" style="align-items:center;text-align:center;padding:60px 24px">${cachette('http')}${sprite('kodama-graine', 84)}<h1>Ce sentier ne mène nulle part</h1><p>La page n'existe pas, ou plus.</p><a class="btn" href="${BASE}">Retour à la forêt</a></section>`;
