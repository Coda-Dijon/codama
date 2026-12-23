import { CHARMS, DEGREES } from '../badges.ts';
import { BASE, hostUrl, kataUrl, KATAS_REPO_URL, REQUEST_URL } from '../config.ts';
import { isActive, milestones, treeOf } from '../rules.ts';
import { esc, listFr, plural, shortDate } from '../text.ts';
import type { Branch, BranchState, Card, Deck, Degree, EarnedBadge, Growth, GrowthKind, Kata, KataRequest, Person, Stage } from '../types.ts';
import { cachette } from './jeu.ts';
import { THEMES } from './layout.ts';
import { md, mdInline } from './md.ts';
import { badgeFile, gardenerMarkdown, profileMarkdown } from './profile-badge.ts';
import { kodamaId, kodamaSize, sprite } from './sprites.ts';
import { bigTree, describeTree, kodamaCard } from './tree.ts';

export interface SiteContext {
  branches: Branch[];
  katas: Kata[];
  /** Katas déclarés hors catalogue. */
  outside: Kata[];
  decks: Deck[];
  people: Person[];
  /** Personnes actives : celles de la forêt. */
  forest: Person[];
  today: string;
}

const kataOf = (ctx: SiteContext, id: string) => (ctx.katas.find((k) => k.id === id) ?? ctx.outside.find((k) => k.id === id))!;
const branchOf = (ctx: SiteContext, kata: Kata) => ctx.branches.find((b) => b.id === kata.branchId)!;
const nameOf = (ctx: SiteContext, login: string) => ctx.people.find((p) => p.key === login.toLowerCase())?.name ?? login;
export const personUrl = (p: Person, sub = '') => `${BASE}arbre/${p.key}/${sub}`;
const kataLink = (kata: Kata) => kata.outside ? esc(kata.title) : `<a href="${kataUrl(kata.id)}">${esc(kata.title)}</a>`;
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
<section class="stack" aria-labelledby="foret"><div class="between" style="align-items:center"><h2 id="foret" style="font-size:28px">Une seule forêt</h2>
${filter ? `<div class="seg" role="group" aria-label="Filtrer la forêt" data-filter><button type="button" data-forest="actifs" aria-pressed="true">Actifs</button><button type="button" data-forest="tous" aria-pressed="false">Toute la forêt</button></div>` : ''}</div>
${cards ? `<ul class="forest">${cards}</ul>` : `<p class="card">La forêt attend sa première graine. <a href="${esc(REQUEST_URL)}">Déclare ton premier kata</a> pour planter la tienne.</p>`}</section>
<div class="row">${together(ctx)}${learned(ctx)}</div>
<section class="card stack" aria-labelledby="jouer"><h2 id="jouer" style="font-size:24px">Comment jouer</h2><ol class="plain steps">${HOW_TO.map(([s, t, d]) => `<li>${sprite(s, 64)}<div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol><a class="tap" href="${BASE}regles/">Toutes les règles, en images</a></section>`;
}

/* ---------- Mon arbre ---------- */

const POSSESSIVE: Record<Stage, string> = { 'graine': 'ta graine', 'pousse': 'ta pousse', 'jeune-plant': 'ton jeune plant', 'arbuste': 'ton arbuste', 'arbuste-en-fleur': 'ton arbuste en fleur', 'arbre': 'ton arbre', 'grand-arbre': 'ton grand arbre', 'arbre-ancien': 'ton arbre ancien' };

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
    case 'pousse': return 'Un deuxième kata, et elle devient un jeune plant.';
    case 'jeune-plant': return `Encore ${branches(3 - open)} à ouvrir et il devient un arbuste.`;
    case 'arbuste': return 'Une branche au degré Pratiquer, et il fleurit.';
    case 'arbuste-en-fleur': return `Encore ${branches(3 - practised)} au degré Pratiquer et il devient un arbre.`;
    case 'arbre': return 'Une branche au degré Transmettre et il devient un grand arbre.';
    case 'grand-arbre': return `Encore ${branches(3 - p.tree.branches.filter((b) => b.degree === 3).length)} au degré Transmettre et il devient un arbre ancien.`;
    default: return "Il fait de l'ombre à toute la forêt.";
  }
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

function requestsCard(ctx: SiteContext, requests: KataRequest[]): string {
  if (!requests.length) return '';
  const item = (r: KataRequest) => {
    const title = esc(kataOf(ctx, r.kataId).title);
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
  return `<section class="card stack" aria-labelledby="kodama"><div class="between"><div class="stack tight"><h2 id="kodama">Ton kodama grandit avec toi</h2><p class="mut">Niveau ${at + 1} sur ${STAGE_STEPS.length}. ${nextStage(p)}</p></div><a class="tap" href="${personUrl(p, 'badges/#profil-github')}">L'afficher sur ton profil GitHub</a></div>
<ol class="plain stages">${STAGE_STEPS.map(([s, name, how], i) => `<li${i > at ? ' class="later"' : i === at ? ' aria-current="step"' : ''}><span class="ground">${sprite(kodamaId(s), kodamaSize(s).width * 4)}</span><b>${name}</b><span>${how}</span></li>`).join('')}</ol></section>`;
}

/** Bandeau des pages personnelles : retenir son arbre, ou se repérer dans celui de quelqu'un d'autre. */
const personBar = (p: Person) => `<div class="row" style="gap:4px 24px" data-visitor hidden><span class="tap">Tu visites l'arbre de ${esc(p.name)}</span><a class="tap" href="${personUrl(p)}">Arbre</a><a class="tap" href="${personUrl(p, 'badges/')}">Badges</a><a class="tap" href="${personUrl(p, 'carnet/')}">Carnet</a></div>
<p data-claim hidden><button type="button" class="btn2">C'est mon arbre, le retenir sur cet appareil</button></p>`;

export function treePage(ctx: SiteContext, p: Person): string {
  const steps = milestones(p.growth.length);
  const katas = [...ctx.katas, ...ctx.outside];
  const frames = (steps.length ? steps : [0]).map((n, i, all) => {
    const now = i === all.length - 1;
    const label = now ? "Aujourd'hui" : n === 1 ? '1er kata' : `${n} katas`;
    const tree = treeOf(p.growth.slice(0, n), ctx.branches, katas);
    return { id: `pousse-${n}`, label, now, svg: bigTree(tree, katas, describeTree(p.name, tree, label.toLowerCase())) };
  });
  const shown = Math.max(0, p.tree.branches.findIndex((b) => b.branch.id === p.growth.at(-1)?.branchId));
  return `${personBar(p)}
<div class="between"><div class="stack" style="gap:8px"><h1 style="font-size:clamp(30px,5vw,42px)">${esc(treeTitle(p))}</h1><p class="lead">Aujourd'hui : ${plural(p.tree.practices, 'kata pratiqué', 'katas pratiqués')}, dont ${plural(Object.keys(p.tree.katas).length, 'différent')}. ${nextStage(p)}</p></div>
${frames.length > 1 ? `<div class="seg big" role="group" aria-label="Remonter le temps">${frames.map((f) => `<button type="button" data-show="${f.id}" data-group="pousse" aria-pressed="${f.now}">${f.label}</button>`).join('')}</div>` : ''}</div>
<section class="card stack" style="padding:12px;gap:12px" aria-label="Arbre"><div class="scroll" tabindex="0" role="region" aria-label="Arbre, à faire défiler sur petit écran">${frames.map((f) => `<div id="${f.id}" data-panel="pousse"${f.now ? '' : ' hidden'}>${f.svg}</div>`).join('')}</div>
<div class="legend"><span>${sprite('icon-leaf', 34)}Kata pratiqué</span><span>${sprite('icon-flower', 34)}Refait</span><span>${sprite('icon-fruit', 34)}Animé</span><span>${sprite('icon-bud', 28)}Kata à explorer</span><span><i class="sq d1"></i><i class="sq d2"></i><i class="sq d3"></i>Découvrir, Pratiquer, Transmettre</span></div></section>
${growthCard(p)}
<section class="card stack" style="padding:20px;gap:14px"><h2 style="font-size:24px">Choisis une branche pour voir son détail</h2><div class="picker" role="group" aria-label="Branches">${p.tree.branches.map((b, i) => `<button type="button" data-show="branche-${b.branch.id}" data-group="branche" aria-pressed="${i === shown}">${ema(b.branch, b.degree, 96)}<span>${esc(b.branch.title)}</span></button>`).join('')}</div></section>
<div class="row" style="align-items:flex-start"><section class="card detail" aria-live="polite">${p.tree.branches.map((b, i) => branchDetail(ctx, p, b, i === shown)).join('')}</section>
<aside class="side">${requestsCard(ctx, p.requests)}
${nextCard(ctx, p)}</aside></div>`;
}

/* ---------- Mes badges ---------- */

/** Un badge pour un profil GitHub : aperçu, Markdown à copier et marche à suivre. `repo` : le dépôt du profil. */
const badgeKit = (o: { src: string; alt: string; markdown: string; intro: string; repo: string }) => `<div class="row" style="align-items:flex-start"><div class="stack" style="gap:14px"><img data-badge loading="lazy" src="${o.src}" width="340" height="104" alt="${o.alt}" style="max-width:100%;height:auto">
<label class="liste" data-badge-pick hidden><span>Thème du badge</span><select autocomplete="off">${THEMES.map((t) => `<option value="${t.id}">${t.name}</option>`).join('')}</select></label></div>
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
${profileCard(p)}`;
}

/* ---------- Mon carnet ---------- */

const codeLink = (url: string, label = 'Mon Code') => `<a href="${esc(url)}">${label}</a>`;

/** Les katas qui ont fait monter le kodama d'un niveau : leur numéro, et le niveau atteint. */
function levelUps(ctx: SiteContext, p: Person): Map<number, Stage> {
  const stages = [0, ...p.growth.map((g) => g.n)].map((n) => treeOf(p.growth.slice(0, n), ctx.branches, ctx.katas).stage);
  return new Map(p.growth.flatMap((g, i) => (stages[i + 1] === stages[i] ? [] : [[g.n, stages[i + 1]!] as const])));
}

const levelUp = (s: Stage) =>
  `<p class="level"><span>${sprite(kodamaId(s), kodamaSize(s).width * 2)}</span><span><b>Niveau ${STAGE_STEPS.findIndex(([x]) => x === s) + 1}</b><br>Ton kodama devient ${s === 'pousse' ? 'une' : 'un'} ${STAGE[s]}.</span></p>`;

function logEntry(ctx: SiteContext, p: Person, g: Growth, reached?: Stage): string {
  const before = g.previous ? p.growth[g.previous - 1] : undefined;
  return `<li>${icon(g.kind, 42)}<div><span class="kata-name">${kataLink(kataOf(ctx, g.kataId))}</span><span class="small mut">${shortDate(g.date)}, ${esc(how(ctx, g))}</span>${g.learned ? `<p class="learned"><b>Ce que j'ai appris</b><br>${quote(g.learned)}</p>` : ''}${g.codeUrl ? codeLink(g.codeUrl) : ''}
${before && g.kind === 'flower' ? `<p class="before"><b>Avant</b>, ${shortDate(before.date)}, ${esc(how(ctx, before))}${before.learned ? ` : ${quote(before.learned)}` : ''}${before.codeUrl ? `<br>${codeLink(before.codeUrl, "Mon Code d'avant")}` : ''}</p>` : ''}${reached ? levelUp(reached) : ''}</div></li>`;
}

export function notebookPage(ctx: SiteContext, p: Person): string {
  const levels = levelUps(ctx, p);
  const recent = [...p.growth].reverse();
  const entries = recent.map((g) => logEntry(ctx, p, g, levels.get(g.n)));
  const older = entries.slice(4);
  const folded = recent.slice(4);
  const evolutions = folded.filter((g) => levels.has(g.n)).length;
  const lessons = folded.filter((g) => g.learned).length;
  const inside = [evolutions && plural(evolutions, 'évolution'), lessons && plural(lessons, 'chose apprise', 'choses apprises')].filter((x) => x !== 0);
  return `${personBar(p)}<h1>Regarde le chemin parcouru</h1>
<section class="card stack" style="gap:8px">${cachette('sql')}<h2 style="font-size:28px">${p.growth.length > 1 ? `Tes ${p.growth.length} katas pratiqués` : p.growth.length ? 'Ton premier kata' : 'Ton carnet est prêt'}</h2>
${entries.length ? `<ul class="log">${entries.slice(0, 4).join('')}</ul>` : `<p>Il se remplira dès que ton premier kata sera validé.</p>`}
${older.length ? `<details><summary class="btn2">Voir ${older.length > 1 ? `les ${older.length} katas précédents` : 'le kata précédent'}${inside.length ? `, dont ${listFr(inside)}` : ''}</summary><ul class="log" style="margin-top:8px">${older.join('')}</ul></details>` : ''}</section>`;
}

/* ---------- Les katas ---------- */

export function katasPage(ctx: SiteContext): string {
  const block = (b: Branch) => {
    const katas = ctx.katas.filter((k) => k.branchId === b.id);
    return `<section class="card" id="${b.id}">${b.id === 'algorithmique' ? cachette(b.id) : ''}<div class="branch-head">${sprite(`motif-${b.motif}`, 72)}<div><h2>${esc(b.title)}</h2><span class="mut" style="font-size:15px" data-count="${b.id}">${plural(katas.length, 'kata')}</span></div></div>
<ul class="katas">${katas.map((k) => `<li data-kata="${k.id}"><a class="name" href="${kataUrl(k.id)}">${sprite('icon-none', 34)}<span>${esc(k.title)}</span></a></li>`).join('')}</ul></section>`;
  };
  return `<div class="between"><h1>${ctx.katas.length} katas, ${ctx.branches.length} branches</h1><div class="legend" data-legend hidden style="padding:0"><span>${sprite('icon-leaf', 34)}Pratiqué</span><span>${sprite('icon-flower', 34)}Refait</span><span>${sprite('icon-fruit', 34)}Animé</span><span>${sprite('icon-none', 34)}À explorer</span></div></div>
<div class="columns">${ctx.branches.map(block).join('')}</div>
<p class="mut">Le catalogue vit dans <a href="${KATAS_REPO_URL}">coda-katas</a> : les énoncés et les bases de code y sont. Ton kata n'y est pas ? <a href="${esc(REQUEST_URL)}">Déclare-le quand même</a>, avec son nom et sa catégorie.</p>`;
}

/* ---------- Un kata, et les flashcards ---------- */

/** Une carte ; avec `kata`, elle dit de quel kata elle vient. */
const flashcard = (c: Card, kata?: Kata) => `<article data-card="${esc(c.id)}"><h3 tabindex="-1">${mdInline(c.question)}</h3>${kata ? `<p class="from">Kata ${kataLink(kata)}</p>` : ''}<div class="answer" data-answer>${md(c.answerMd)}${c.tip ? `<p class="tip"><strong>Astuce.</strong> ${mdInline(c.tip)}</p>` : ''}</div></article>`;

const NO_PRESSURE = `<p class="mut">Pour réviser, sans pression : elles ne font pas pousser l'arbre.</p>`;

/** Le lecteur de cartes, animé par cartes.js. Sans JavaScript, toutes les cartes se lisent à la suite. */
function cardReader(heading: string, cards: string, hiding = ''): string {
  return `<div class="stack tight" id="cartes">${heading}</div>
${hiding && `<div>${hiding}`}<section class="card deck" data-run><span class="mut" style="font-size:15px;font-weight:600" aria-live="polite" data-position></span>${cards}
<div class="bar" data-controls hidden><div><button type="button" class="btn2" data-prev>Précédente</button><button type="button" class="btn2" data-mix>Mélanger</button></div><button type="button" class="btn" data-reveal>Voir la réponse</button><div data-rate hidden><button type="button" class="btn2" data-value="review">À revoir</button><button type="button" class="btn" data-value="known">Je savais</button></div></div></section>
<section class="card deck end" data-end hidden>${sprite('kodama-arbuste', 114)}<h3 tabindex="-1" data-score></h3><div class="row" style="gap:8px;justify-content:center"><button type="button" class="btn" data-redo>Revoir celles-là</button><button type="button" class="btn2" data-restart>Tout reprendre</button></div></section>${hiding && '</div>'}
<p class="small mut">Tes réponses restent dans ce navigateur.</p>`;
}

/** Le kata des chasseurs. */
const HUNT = 'refactoring-du-bouchonnois';

export function kataPage(ctx: SiteContext, kata: Kata): string {
  const branch = branchOf(ctx, kata);
  const deck = ctx.decks.find((d) => d.kataId === kata.id);
  const hiding = kata.id === HUNT ? cachette('refactoring') : '';
  return `<a class="tap" style="align-self:flex-start" href="${BASE}katas/#${branch.id}">Tous les katas</a>
<section class="kata-head">${sprite(`motif-${branch.motif}`, 120)}<div class="stack"><div class="stack tight"><h1>${esc(kata.title)}</h1><span class="mut">Branche ${esc(branch.title)}</span></div>
${kata.description ? `<p class="lead">${esc(kata.description)}</p>` : ''}
<div class="row" style="gap:12px"><a class="btn" href="${esc(kata.url)}">Lire l'énoncé</a><a class="btn2" href="${esc(REQUEST_URL)}">Déclarer ce kata</a></div></div></section>
${deck ? cardReader(`<h2>Les cartes</h2>${NO_PRESSURE}`, deck.cards.map((c) => flashcard(c)).join(''), hiding) : `<section class="card stack tight">${hiding}<h2>Les cartes</h2><p>Ce kata n'a pas encore de cartes pour réviser.</p></section>`}`;
}

/**
 * Toutes les cartes, une thématique à la fois (les branches de l'arbre). Dans <noscript>, elles ne pèsent rien pour le
 * navigateur tant que cartes.js n'ouvre pas leur thématique, et se lisent toutes sans JavaScript.
 */
export function flashcardsPage(ctx: SiteContext): string {
  const topics = ctx.branches
    .map((branch) => ({
      branch,
      cards: ctx.katas.filter((k) => k.branchId === branch.id).flatMap((kata) => (ctx.decks.find((d) => d.kataId === kata.id)?.cards ?? []).map((card) => ({ card, kata }))),
    }))
    .filter((t) => t.cards.length);
  const total = topics.reduce((n, t) => n + t.cards.length, 0);
  return `<div class="stack tight"><h1>Flashcards</h1><p class="lead">${plural(total, 'carte')}, rangées par thématique.</p></div>
<section class="card stack" style="padding:20px;gap:14px" data-topics hidden>${cachette('basics')}<h2 style="font-size:24px">Choisis une thématique</h2><div class="picker" role="group" aria-label="Thématiques">${topics.map(({ branch: b, cards }, i) => `<button type="button" data-topic-pick="${b.id}" aria-pressed="${i === 0}">${sprite(`motif-${b.motif}`, 72)}<span>${esc(b.title)}</span><span class="small mut">${plural(cards.length, 'carte')}</span></button>`).join('')}</div></section>
${cardReader(NO_PRESSURE, topics.map(({ branch: b, cards }) => `<noscript data-topic-cards="${b.id}"><section class="topic" data-topic="${b.id}"><h2>${esc(b.title)}</h2>${cards.map(({ card, kata }) => flashcard(card, kata)).join('')}</section></noscript>`).join(''))}`;
}

/* ---------- Pages simples ---------- */

/** Sans aucun arbre (ni carnet, ni badges) ou sans les chasseurs, leurs cachettes passent ici. */
const homeless = (ctx: SiteContext) => [...(ctx.forest.length ? [] : ['sql', 'avance']), ...(ctx.katas.some((k) => k.id === HUNT) ? [] : ['refactoring'])];

export const mePage = (ctx: SiteContext) => `<h1>Quel est ton arbre ?</h1><p class="lead">Ton choix est retenu sur cet appareil, et nulle part ailleurs.</p>
${ctx.forest.length ? `<ul class="people">${ctx.forest.map((p) => `<li><button type="button" data-me="${esc(p.key)}">${esc(p.name)}</button></li>`).join('')}</ul>` : ''}
<section class="card stack" style="align-items:flex-start">${homeless(ctx).map(cachette).join('')}<h2>Pas encore d'arbre ?</h2><p>Ta première déclaration validée plante ta graine. Il te faut seulement un compte GitHub.</p><a class="btn" href="${esc(REQUEST_URL)}">Déclarer mon premier kata</a></section>`;

export const notFoundPage = () => `<section class="card stack" style="align-items:center;text-align:center;padding:60px 24px">${cachette('http')}${sprite('kodama-graine', 84)}<h1>Ce sentier ne mène nulle part</h1><p>La page n'existe pas, ou plus.</p><a class="btn" href="${BASE}">Retour à la forêt</a></section>`;
