import { DEGREES, GESTURES } from '../badges.ts';
import { BASE, hostUrl, KATAS_REPO_URL, MIRROR_URL, REQUEST_URL } from '../config.ts';
import { milestones, treeOf } from '../rules.ts';
import { esc, listFr, plural, shortDate } from '../text.ts';
import type { Branch, BranchState, Card, Deck, Degree, EarnedBadge, Growth, GrowthKind, Kata, KataRequest, MirrorConfig, Person, Stage } from '../types.ts';
import { code, md, mdInline } from './md.ts';
import { kodamaId, sprite } from './sprites.ts';
import { bigTree, describeTree, smallTree } from './tree.ts';

export interface SiteContext {
  branches: Branch[];
  katas: Kata[];
  decks: Deck[];
  mirror: MirrorConfig;
  people: Person[];
  /** Personnes actives : celles de la forêt. */
  forest: Person[];
  today: string;
}

const kataOf = (ctx: SiteContext, id: string) => ctx.katas.find((k) => k.id === id)!;
const branchOf = (ctx: SiteContext, kata: Kata) => ctx.branches.find((b) => b.id === kata.branchId)!;
const nameOf = (ctx: SiteContext, login: string) => ctx.people.find((p) => p.key === login.toLowerCase())?.name ?? login;
export const personUrl = (p: Person, sub = '') => `${BASE}arbre/${p.key}/${sub}`;
const deckUrl = (id: string) => `${BASE}cartes/${id}/`;
const deckLink = (ctx: SiteContext, kataId: string, className = 'tap') => {
  const deck = ctx.decks.find((d) => d.kataId === kataId);
  return deck ? `<a class="${className}" href="${deckUrl(kataId)}">Réviser les ${deck.cards.length} cartes</a>` : '';
};
const quote = (s: string) => `« ${esc(s)} »`;

const FINISH = ['locked', 'wood', 'red', 'gold'] as const;
const ema = (b: Branch, degree: Degree, width: number) => sprite(`ema-${b.motif}-${FINISH[degree]}`, width);
const ICON: Record<GrowthKind, [string, string]> = {
  leaf: ['icon-leaf', 'Feuille : pratiqué'],
  flower: ['icon-flower', 'Fleur : refait autrement'],
  fruit: ['icon-fruit', 'Fruit : animé'],
  again: ['icon-leaf', 'Repris : compte pour les degrés'],
};
const icon = (kind: GrowthKind, width: number) => sprite(ICON[kind][0], width, ICON[kind][1]);

/** « refait en PHP, avec Zoé » */
function how(ctx: SiteContext, g: Growth): string {
  if (g.kind === 'fruit') return 'animé';
  const verb = g.kind === 'flower' ? 'refait' : g.kind === 'again' ? 'repris' : '';
  return [
    g.part,
    [verb, g.language && `en ${g.language}`].filter(Boolean).join(' '),
    g.partners.length ? `avec ${listFr(g.partners.map((p) => nameOf(ctx, p)))}` : 'seul·e',
  ].filter(Boolean).join(', ');
}

/* ---------- La forêt ---------- */

const declareCard = () => `<section class="card next">${sprite('kodama-pousse', 96)}<div class="stack"><h2>Tu viens de faire un kata ?</h2><p>Au midi ou en dehors, tout compte.</p><a class="btn" href="${esc(REQUEST_URL)}">Déclarer un kata</a></div></section>`;

const STAGE: Record<Stage, string> = { graine: 'graine', pousse: 'pousse', arbuste: 'arbuste', arbre: 'arbre', 'grand-arbre': 'grand arbre' };

function together(ctx: SiteContext): string {
  const explored = new Set(ctx.people.flatMap((p) => Object.keys(p.tree.katas)));
  const left = ctx.katas.filter((k) => !explored.has(k.id));
  const total = ctx.katas.length;
  const cells = ctx.katas.map((_, i) => `<path ${i < explored.size ? 'fill="#4d9e3f"' : 'style="fill:var(--l2)"'} d="M${i * 10} 0h8v12h-8z"/>`).join('');
  const rest = left.slice(0, 5).map((k) => k.title);
  return `<section class="soft stack half"><h2 style="font-size:24px">Ensemble : ${plural(explored.size, 'kata exploré', 'katas explorés')} sur ${total}</h2>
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
  ['motif-algorithmique', 'Déclare', 'Remplis le formulaire GitHub. Le formateur valide, ton arbre pousse.'],
];

export function forestPage(ctx: SiteContext): string {
  const promos = [...new Set(ctx.forest.map((p) => p.participant.promo))].sort();
  const cards = ctx.forest
    .map((p) => `<li data-promo="${esc(p.participant.promo)}"><a href="${personUrl(p)}">${smallTree(p.tree, p.key)}<span class="who"><b>${esc(p.name)}</b><span>${esc(p.participant.promo)}, ${STAGE[p.tree.stage]}</span></span></a></li>`)
    .join('');
  return `<div class="row"><section class="hero"><h1>Chaque midi, la forêt pousse</h1><p class="lead">Viens pratiquer une heure, déclare ton kata, regarde ton arbre grandir. Rien n'est noté, et aucune feuille ne tombe.</p></section>${declareCard()}</div>
<section class="stack" aria-labelledby="foret"><div class="between" style="align-items:center"><h2 id="foret" style="font-size:28px">Toutes les promos, une seule forêt</h2>
${promos.length > 1 ? `<div class="seg" role="group" aria-label="Filtrer par promo" data-filter><button type="button" data-promo-pick="" aria-pressed="true">Toutes</button>${promos.map((p) => `<button type="button" data-promo-pick="${esc(p)}" aria-pressed="false">${esc(p)}</button>`).join('')}</div>` : ''}</div>
${cards ? `<ul class="forest">${cards}</ul>` : `<p class="card">La forêt attend sa première graine. <a href="${esc(REQUEST_URL)}">Déclare ton premier kata</a> pour planter la tienne.</p>`}</section>
<div class="row">${together(ctx)}${learned(ctx)}</div>
<section class="card stack" aria-labelledby="jouer"><h2 id="jouer" style="font-size:24px">Comment jouer</h2><ol class="plain steps">${HOW_TO.map(([s, t, d]) => `<li>${sprite(s, 64)}<div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol><a class="tap" href="${BASE}regles/">Toutes les règles, et ce qui est public</a></section>`;
}

/* ---------- Mon arbre ---------- */

const POSSESSIVE: Record<Stage, string> = { graine: 'ta graine', pousse: 'ta pousse', arbuste: 'ton arbuste', arbre: 'ton arbre', 'grand-arbre': 'ton grand arbre' };

function treeTitle(p: Person): string {
  const open = p.tree.branches.filter((b) => b.degree).length;
  return open ? `${p.name}, ${POSSESSIVE[p.tree.stage]} a ${plural(open, 'branche')}` : `${p.name}, ta graine est plantée`;
}

const branches = (n: number) => (n === 1 ? 'une branche' : `${n} branches`);

function nextStage(p: Person): string {
  const open = p.tree.branches.filter((b) => b.degree >= 1).length;
  const practised = p.tree.branches.filter((b) => b.degree >= 2).length;
  switch (p.tree.stage) {
    case 'graine': return 'Un premier kata, et elle devient une pousse.';
    case 'pousse': return `Encore ${branches(3 - open)} à ouvrir et elle devient un arbuste.`;
    case 'arbuste': return `Encore ${branches(3 - practised)} au degré Pratiquer et il devient un arbre.`;
    case 'arbre': return 'Une branche au degré Transmettre et il devient un grand arbre.';
    default: return "Il fait de l'ombre à toute la forêt.";
  }
}

export function toNextDegree(b: BranchState): string {
  if (b.degree === 0) return "Un premier kata suffit pour l'ouvrir.";
  if (b.degree === 1) return `Pour passer à Pratiquer : 3 katas, dont un refait autrement. Tu en as ${b.practices}${b.practices >= 3 ? ', il manque une fleur' : ''}.`;
  if (b.degree === 2) return 'Pour passer à Transmettre : anime un kata de cette branche.';
  return `Dernier degré atteint. ${b.todo.length ? `Il te reste ${plural(b.todo.length, 'kata')} à explorer.` : 'Tous ses katas sont explorés.'}`;
}

function branchDetail(ctx: SiteContext, p: Person, b: BranchState, shown: boolean): string {
  const done = b.done.map((id) => {
    const entries = p.growth.filter((g) => g.kataId === id);
    return `<li><span class="kata-name">${esc(kataOf(ctx, id).title)}</span>${entries.map((g) => `<div class="entry">${icon(g.kind, 34)}<div><span class="small mut">${shortDate(g.date)}, ${esc(how(ctx, g))}</span>${g.learned ? `<span>${quote(g.learned)}</span>` : ''}</div></div>`).join('')}${deckLink(ctx, id)}</li>`;
  });
  const todo = b.todo.map((id) => {
    const deck = ctx.decks.some((d) => d.kataId === id);
    const kata = kataOf(ctx, id);
    return `<a href="${esc(kata.url)}">${esc(kata.title)}</a>${deck ? ` (${deckLink(ctx, id, '').replace('Réviser les', 'les')})` : ''}`;
  });
  const hostable = b.degree >= 1 ? kataOf(ctx, b.done.at(-1)!) : undefined;
  return `<div id="branche-${b.branch.id}" data-panel="branche" class="stack"${shown ? '' : ' hidden'}><div class="stack tight"><h2>${esc(b.branch.title)}, ${DEGREES[b.degree].toLowerCase()}</h2><p class="mut">${toNextDegree(b)}</p></div>
<ul class="lines">${done.join('')}${todo.length ? `<li><span class="small mut">Encore en bourgeon</span><span>${todo.join(', ')}</span></li>` : ''}</ul>
${hostable ? `<a class="tap" href="${esc(hostUrl(hostable))}">Proposer d'animer un kata de cette branche</a>` : ''}</div>`;
}

function requestsCard(ctx: SiteContext, requests: KataRequest[]): string {
  if (!requests.length) return '';
  const item = (r: KataRequest) => {
    const title = esc(kataOf(ctx, r.kataId).title);
    return r.status === 'to-review'
      ? `<li><b>${title}, à revoir</b><p class="mut" style="font-size:15px">Le formateur t'a laissé un retour. Corrige, puis réponds « corrigé ».</p><a class="tap" style="font-size:15px" href="${esc(r.issueUrl)}">Lire le retour</a></li>`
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
  return `<section class="card stack"><h2>Prochaine pousse</h2>${target ? `<p class="mut">${close ? `Ta branche ${esc(target.branch.title)} est la plus proche du degré suivant.` : `Et si tu ouvrais la branche ${esc(target.branch.title)} ?`} Par exemple avec <a href="${esc(kata!.url)}">${esc(kata!.title)}</a>.</p>` : ''}${button}</section>`;
}

const STAGE_STEPS: [Stage, string][] = [['graine', 'Graine'], ['pousse', 'Pousse'], ['arbuste', 'Arbuste'], ['arbre', 'Arbre']];
const STAGE_ORDER: Stage[] = ['graine', 'pousse', 'arbuste', 'arbre', 'grand-arbre'];

/** Bandeau des pages personnelles : retenir son arbre, ou se repérer dans celui de quelqu'un d'autre. */
const personBar = (p: Person) => `<div class="row" style="gap:4px 24px" data-visitor hidden><span class="tap">Tu visites l'arbre de ${esc(p.name)}</span><a class="tap" href="${personUrl(p)}">Arbre</a><a class="tap" href="${personUrl(p, 'badges/')}">Badges</a><a class="tap" href="${personUrl(p, 'carnet/')}">Carnet</a></div>
<p data-claim hidden><button type="button" class="btn2">C'est mon arbre, le retenir sur cet appareil</button></p>`;

export function treePage(ctx: SiteContext, p: Person): string {
  const steps = milestones(p.growth.length);
  const frames = (steps.length ? steps : [0]).map((n, i, all) => {
    const now = i === all.length - 1;
    const label = now ? "Aujourd'hui" : n === 1 ? '1er kata' : `${n} katas`;
    const tree = treeOf(p.growth.slice(0, n), ctx.branches, ctx.katas);
    return { id: `pousse-${n}`, label, now, svg: bigTree(tree, ctx.katas, describeTree(p.name, tree, label.toLowerCase())) };
  });
  const shown = Math.max(0, p.tree.branches.findIndex((b) => b.branch.id === p.growth.at(-1)?.branchId));
  const at = STAGE_ORDER.indexOf(p.tree.stage);
  return `${personBar(p)}
<div class="between"><div class="stack" style="gap:8px"><h1 style="font-size:clamp(30px,5vw,42px)">${esc(treeTitle(p))}</h1><p class="lead">Aujourd'hui : ${plural(p.tree.practices, 'kata pratiqué', 'katas pratiqués')}, dont ${plural(Object.keys(p.tree.katas).length, 'différent')}. ${nextStage(p)}</p></div>
${frames.length > 1 ? `<div class="seg big" role="group" aria-label="Remonter le temps">${frames.map((f) => `<button type="button" data-show="${f.id}" data-group="pousse" aria-pressed="${f.now}">${f.label}</button>`).join('')}</div>` : ''}</div>
<section class="card stack" style="padding:12px;gap:12px" aria-label="Arbre"><div class="scroll" tabindex="0" role="region" aria-label="Arbre, à faire défiler sur petit écran">${frames.map((f) => `<div id="${f.id}" data-panel="pousse"${f.now ? '' : ' hidden'}>${f.svg}</div>`).join('')}</div>
<div class="legend"><span>${sprite('icon-leaf', 34)}Kata pratiqué</span><span>${sprite('icon-flower', 34)}Refait autrement</span><span>${sprite('icon-fruit', 34)}Animé</span><span>${sprite('icon-bud', 28)}Kata à explorer</span><span><i class="sq d1"></i><i class="sq d2"></i><i class="sq d3"></i>Découvrir, Pratiquer, Transmettre</span></div></section>
<section class="card stack" style="padding:20px;gap:14px"><h2 style="font-size:24px">Choisis une branche pour voir son détail</h2><div class="picker" role="group" aria-label="Branches">${p.tree.branches.map((b, i) => `<button type="button" data-show="branche-${b.branch.id}" data-group="branche" aria-pressed="${i === shown}">${ema(b.branch, b.degree, 96)}<span>${esc(b.branch.title)}</span></button>`).join('')}</div></section>
<div class="row" style="align-items:flex-start"><section class="card detail" aria-live="polite">${p.tree.branches.map((b, i) => branchDetail(ctx, p, b, i === shown)).join('')}</section>
<aside class="side">${requestsCard(ctx, p.requests)}
<section class="soft stack"><h2>Ton kodama grandit avec toi</h2><ol class="plain stages">${STAGE_STEPS.map(([s, label], i) => `<li${i > at ? ' class="later"' : ''}>${sprite(kodamaId(s), 60)}<span>${label}</span></li>`).join('')}</ol></section>
${nextCard(ctx, p)}</aside></div>`;
}

/* ---------- Mes badges ---------- */

const when = (b: EarnedBadge) => `<small>${shortDate(b.date)}</small>`;

export function badgesPage(ctx: SiteContext, p: Person): string {
  const charms = p.charms.length;
  const emas = ctx.branches.map((b) => `<section class="card stack" style="gap:14px"><h3>${esc(b.title)}</h3><div class="trio">${([1, 2, 3] as const)
    .map((d) => {
      const earned = p.tree.emas.find((e) => e.id === `${b.id}-${d}`);
      return `<div class="badge${earned ? '' : ' locked'}">${ema(b, earned ? d : 0, 92)}<b>${esc(b.badges[d - 1]!)}</b>${earned ? when(earned) : `<small>${DEGREES[d]}</small>`}</div>`;
    })
    .join('')}</div></section>`);
  const gestures = GESTURES.map((g) => {
    const earned = p.charms.find((c) => c.id === g.id);
    return `<div class="badge${earned ? '' : ' locked'}">${sprite(`charm-${g.id}${earned ? '' : '-locked'}`, 88)}<b>${esc(g.name)}</b><small>${esc(g.condition)}</small>${earned ? when(earned) : ''}</div>`;
  });
  const hidden = ctx.katas.filter((k) => k.hidden).map((k) => {
    const h = k.hidden!;
    const mine = p.hidden.find((x) => x.id === h.id);
    const found = ctx.people.some((o) => o.hidden.some((x) => x.id === h.id));
    return `<div class="badge${mine ? '' : ' locked'}">${sprite(`charm-cache${mine ? '' : '-locked'}`, 88)}<b>${found ? esc(h.name) : '???'}</b>${found ? `<small>${esc(k.title)} : ${esc(h.condition)}</small>` : ''}${mine ? when(mine) : ''}</div>`;
  });
  return `${personBar(p)}
<div class="between"><div class="stack" style="gap:10px"><h1>Tes badges</h1><p class="lead">${p.tree.emas.length} ema sur ${ctx.branches.length * 3}, ${charms} porte-bonheur sur ${GESTURES.length}. Les plaques passent du bois à la laque rouge, puis à l'or quand tu transmets.</p></div><a class="btn" href="${esc(REQUEST_URL)}">Demander un badge</a></div>
<section class="stack"><h2>Les ema, une par degré de branche</h2><p class="mut">Découvrir : un kata. Pratiquer : trois katas, dont un refait autrement. Transmettre : animer un kata, une fois Pratiquer atteint.</p><div class="emas">${emas.join('')}</div></section>
<section class="card stack" style="gap:20px"><h2>Les omamori, porte-bonheur des bons gestes</h2><div class="charms">${gestures.join('')}</div></section>
<section class="soft stack" style="gap:20px"><h2>Cachés dans les katas</h2><div class="charms">${hidden.join('')}</div></section>`;
}

/* ---------- Mon carnet ---------- */

const ordinal = (n: number) => (n === 1 ? '1re' : `${n}e`);

function mirrorSection(ctx: SiteContext, p: Person): string {
  const runs = p.growth.filter((g) => g.mirror);
  const title = `<div style="display:flex;align-items:center;gap:18px">${sprite('icon-mirror', 72)}<div><h2 style="font-size:30px">Kata miroir : ${esc(kataOf(ctx, ctx.mirror.kata).title)}</h2><span class="mut">Même kata, mêmes 40 minutes, ${runs.length < 2 ? 'à refaire plus tard pour te comparer' : 'plusieurs moments de ton parcours'}</span></div></div>`;
  const again = `<a class="tap" href="${esc(MIRROR_URL)}">Déclarer le kata miroir</a>`;
  if (!runs.length) return `<section class="card stack">${title}<p>Fais-le une fois et garde ton code. Refais-le quelques mois plus tard, et compare.</p>${again}</section>`;
  if (runs.length === 1) return `<section class="card stack">${title}<p>Ta première version est gardée. La comparaison apparaîtra ici dès ta deuxième édition.</p>${again}</section>`;
  const stat = (value: string | number | undefined, one: string, many: string) =>
    value === undefined ? '' : `<div><dt>${value === 1 || value === 0 ? one : many}</dt><dd>${value}</dd></div>`;
  return `<section class="card stack" style="gap:22px">${title}<div class="row" style="gap:32px">${runs
    .map((g, i) => {
      const m = g.mirror!;
      const phrase = m.wouldNotDoAgain ?? g.learned;
      return `<div class="mirror"><div><h3 style="font-size:24px">${ordinal(i + 1)} édition</h3><span class="small mut">${shortDate(g.date)}${g.language ? `, en ${esc(g.language)}` : ''}, ${g.partners.length ? `avec ${esc(listFr(g.partners.map((x) => nameOf(ctx, x))))}` : 'seul·e'}</span></div>
${m.code ? code(m.code, g.language) : g.codeUrl ? `<a class="tap" href="${esc(g.codeUrl)}">Voir le code</a>` : ''}
<dl class="stats">${stat(`${m.rulesReached ?? 0} / ${ctx.mirror.extensions}`, 'extensions', 'extensions')}${stat(m.tests, 'test', 'tests')}${stat(m.commits, 'commit', 'commits')}</dl>${phrase ? `<p>${quote(phrase)}</p>` : ''}</div>`;
    })
    .join('')}</div>${again}</section>`;
}

function logEntry(ctx: SiteContext, p: Person, g: Growth): string {
  const before = g.previous ? p.growth[g.previous - 1] : undefined;
  const links = [before?.codeUrl && `<a href="${esc(before.codeUrl)}">le code d'avant</a>`, g.codeUrl && `<a href="${esc(g.codeUrl)}">le code d'après</a>`].filter(Boolean);
  return `<li>${icon(g.kind, 42)}<div><span class="kata-name">${esc(kataOf(ctx, g.kataId).title)}</span><span class="small mut">${shortDate(g.date)}, ${esc(how(ctx, g))}</span>${g.learned ? `<span>${quote(g.learned)}</span>` : ''}
${before && g.kind === 'flower' ? `<p class="before"><b>Avant</b>, ${shortDate(before.date)}, ${esc(how(ctx, before))}${before.learned ? ` : ${quote(before.learned)}` : ''}${links.length ? ` Compare ${links.join(' et ')}.` : ''}</p>` : g.codeUrl ? `<a href="${esc(g.codeUrl)}">Voir le code</a>` : ''}</div></li>`;
}

export function notebookPage(ctx: SiteContext, p: Person): string {
  const entries = [...p.growth].reverse().map((g) => logEntry(ctx, p, g));
  const older = entries.slice(4);
  return `${personBar(p)}<h1>Regarde le chemin parcouru</h1>
${mirrorSection(ctx, p)}
<section class="card stack" style="gap:8px"><h2 style="font-size:28px">${p.growth.length > 1 ? `Tes ${p.growth.length} katas pratiqués` : p.growth.length ? 'Ton premier kata' : 'Ton carnet est prêt'}</h2>
${entries.length ? `<ul class="log">${entries.slice(0, 4).join('')}</ul>` : `<p>Il se remplira dès que ton premier kata sera validé.</p>`}
${older.length ? `<details><summary class="btn2">Voir ${older.length > 1 ? `les ${older.length} katas précédents` : 'le kata précédent'}</summary><ul class="log" style="margin-top:8px">${older.join('')}</ul></details>` : ''}</section>`;
}

/* ---------- Les katas ---------- */

export function katasPage(ctx: SiteContext): string {
  const block = (b: Branch) => {
    const katas = ctx.katas.filter((k) => k.branchId === b.id);
    return `<section class="card" id="${b.id}"><div class="branch-head">${sprite(`motif-${b.motif}`, 72)}<div><h2>${esc(b.title)}</h2><span class="mut" style="font-size:15px" data-count="${b.id}">${plural(katas.length, 'kata')}</span></div></div>
<ul class="katas">${katas.map((k) => `<li data-kata="${k.id}"><a class="name" href="${esc(k.url)}">${sprite('icon-none', 34)}<span>${esc(k.title)}</span></a>${deckLink(ctx, k.id, 'tap cards')}</li>`).join('')}</ul></section>`;
  };
  return `<div class="between"><h1>${ctx.katas.length} katas, ${ctx.branches.length} branches</h1><div class="legend" data-legend hidden style="padding:0"><span>${sprite('icon-leaf', 34)}Pratiqué</span><span>${sprite('icon-flower', 34)}Refait autrement</span><span>${sprite('icon-fruit', 34)}Animé</span><span>${sprite('icon-none', 34)}À explorer</span></div></div>
<div class="columns">${ctx.branches.map(block).join('')}</div>
<p class="mut">Le catalogue vit dans <a href="${KATAS_REPO_URL}">coda-katas</a> : les énoncés et les bases de code y sont.</p>`;
}

/* ---------- Flashcards ---------- */

export function deckPage(ctx: SiteContext, deck: Deck): string {
  const kata = kataOf(ctx, deck.kataId);
  const card = (c: Card) => `<article data-card="${esc(c.id)}" data-section="${c.section}"><h2 tabindex="-1">${mdInline(c.question)}</h2><div class="answer" data-answer>${md(c.answerMd)}${c.tip ? `<p class="tip"><strong>Astuce.</strong> ${mdInline(c.tip)}</p>` : ''}</div></article>`;
  return `<div class="between" style="align-items:center"><div style="display:flex;align-items:center;gap:20px">${sprite(`motif-${branchOf(ctx, kata).motif}`, 92)}<div class="stack tight"><h1 style="font-size:clamp(28px,5vw,42px)">${esc(kata.title)}, les cartes</h1><p class="lead">Pour réviser, sans pression : elles ne font pas pousser l'arbre.</p></div></div>
<div class="seg big" role="group" aria-label="Paquet"><button type="button" data-deck="avant" aria-pressed="true">Avant le kata</button><button type="button" data-deck="apres" aria-pressed="false">Après le kata</button></div></div>
<section class="card deck" data-run><span class="mut" style="font-size:15px;font-weight:600" aria-live="polite" data-position></span>${deck.cards.map(card).join('')}
<div class="bar" data-controls hidden><div><button type="button" class="btn2" data-prev>Précédente</button><button type="button" class="btn2" data-mix>Mélanger</button></div><button type="button" class="btn" data-reveal>Voir la réponse</button><div data-rate hidden><button type="button" class="btn2" data-value="review">À revoir</button><button type="button" class="btn" data-value="known">Je savais</button></div></div></section>
<section class="card deck end" data-end hidden>${sprite('kodama-arbuste', 120)}<h2 tabindex="-1" data-score></h2><div class="row" style="gap:8px;justify-content:center"><button type="button" class="btn" data-redo>Revoir celles-là</button><button type="button" class="btn2" data-restart>Tout reprendre</button></div></section>
<p class="small mut">Tes réponses restent dans ce navigateur. <a href="${esc(kata.url)}">Lire l'énoncé du kata</a></p>`;
}

/* ---------- Pages simples ---------- */

export const mePage = (ctx: SiteContext) => `<h1>Quel est ton arbre ?</h1><p class="lead">Ton choix est retenu sur cet appareil, et nulle part ailleurs.</p>
${ctx.forest.length ? `<ul class="people">${ctx.forest.map((p) => `<li><button type="button" data-me="${esc(p.key)}">${esc(p.name)} <span class="small" style="font-weight:400">${esc(p.participant.promo)}</span></button></li>`).join('')}</ul>` : ''}
<section class="card stack" style="align-items:flex-start"><h2>Pas encore d'arbre ?</h2><p>Ta première déclaration validée plante ta graine. Il te faut seulement un compte GitHub.</p><a class="btn" href="${esc(REQUEST_URL)}">Déclarer mon premier kata</a></section>`;

export const rulesPage = (markdown: string) => `<article class="card prose">${md(markdown)}</article>`;

export const notFoundPage = () => `<section class="card stack" style="align-items:center;text-align:center;padding:60px 24px">${sprite('kodama-graine', 120)}<h1>Ce sentier ne mène nulle part</h1><p>La page n'existe pas, ou plus.</p><a class="btn" href="${BASE}">Retour à la forêt</a></section>`;
