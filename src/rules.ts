// Règles du jeu (backlog §3) : des fonctions pures, testées sans réseau.
import { GESTURES } from './badges.ts';
import { LABELS } from './config.ts';
import { parseIssue, type ParseContext } from './parse/issue.ts';
import type { Branch, BranchState, Degree, EarnedBadge, Growth, GrowthKind, Issue, Kata, KataRequest, Participant, Person, Stage, Tree } from './types.ts';

/** Issues → demandes. Seule une issue fermée portant ✅ compte ; retirer ✅ suffit donc à annuler (SE-06). */
export function classifyIssues(issues: Issue[], context: ParseContext) {
  const requests: KataRequest[] = [];
  const warnings: string[] = [];
  for (const issue of issues) {
    if (issue.state === 'closed' && !issue.labels.includes(LABELS.validated)) continue;
    const { request, warning } = parseIssue(issue, context);
    if (warning) warnings.push(warning);
    if (request) requests.push(request);
  }
  return { requests, warnings };
}

/** Première demande validée = inscription, même si le bot n'a pas pu mettre la liste à jour (IN-01). */
export function enroll(participants: Participant[], requests: KataRequest[]): Participant[] {
  const known = new Set(participants.map((p) => p.login.toLowerCase()));
  const added: Participant[] = [];
  for (const r of [...requests].sort(byDate)) {
    if (r.status !== 'validated' || known.has(r.login)) continue;
    known.add(r.login);
    added.push({ login: r.login, promo: r.promo ?? 'Autre', active: true, since: r.date });
  }
  return [...participants, ...added];
}

const byDate = (a: KataRequest, b: KataRequest) => a.date.localeCompare(b.date) || a.number - b.number;
const RANK: Record<GrowthKind, number> = { again: 0, leaf: 1, flower: 2, fruit: 3 };
const same = (a?: string, b?: string) => a?.toLowerCase() === b?.toLowerCase();

function twoMonthsLater(from: string, to: string): boolean {
  const [y, m, d] = from.split('-').map(Number) as [number, number, number];
  const lastDay = new Date(Date.UTC(y, m + 2, 0)).getUTCDate();
  const limit = new Date(Date.UTC(y, m + 1, Math.min(d, lastDay))).toISOString().slice(0, 10);
  return to >= limit;
}

const CONSTRAINT_GESTURES = new Set(GESTURES.filter((g) => g.constraint).map((g) => g.id));
const constraintsOf = (r: KataRequest) => r.gestures.filter((g) => CONSTRAINT_GESTURES.has(g));

function kindOf(r: KataRequest, past: Growth[]): GrowthKind {
  if (r.hosted) return 'fruit';
  const before = past.filter((g) => g.kataId === r.kataId && same(g.part, r.part));
  if (!before.length) return 'leaf';
  const languages = before.flatMap((g) => g.language?.toLowerCase() ?? []);
  const newLanguage = Boolean(r.language && languages.length && !languages.includes(r.language.toLowerCase()));
  const newConstraint = constraintsOf(r).some((c) => !before.some((g) => constraintsOf(g).includes(c)));
  const later = twoMonthsLater(before.at(-1)!.date, r.date);
  // Une nouvelle édition du kata miroir est faite pour se comparer : elle fleurit toujours.
  const newEdition = Boolean(r.mirror && before.some((g) => g.mirror));
  return newLanguage || newConstraint || later || newEdition ? 'flower' : 'again';
}

/** Demandes validées d'une personne → ce qui a poussé, kata après kata. Une déclaration envoyée deux fois le même jour ne compte qu'une fois. */
export function grow(requests: KataRequest[], katas: Kata[]): Growth[] {
  const branchOf = new Map(katas.map((k) => [k.id, k.branchId]));
  const sorted = requests.filter((r) => r.status === 'validated' && branchOf.has(r.kataId)).sort(byDate);
  const growth: Growth[] = [];
  for (const r of sorted) {
    const twin = growth.find((g) => g.date === r.date && g.kataId === r.kataId && same(g.part, r.part) && same(g.language, r.language) && g.hosted === r.hosted);
    if (twin) continue;
    const previous = growth.findLast((g) => g.kataId === r.kataId && same(g.part, r.part))?.n;
    growth.push({ ...r, n: growth.length + 1, branchId: branchOf.get(r.kataId)!, kind: kindOf(r, growth), ...(previous ? { previous } : {}) });
  }
  return growth;
}

export function stageOf(practices: number, degrees: Degree[]): Stage {
  if (!practices) return 'graine';
  if (degrees.filter((d) => d >= 1).length < 3) return 'pousse';
  if (degrees.filter((d) => d >= 2).length < 3) return 'arbuste';
  return degrees.includes(3) ? 'grand-arbre' : 'arbre';
}

const degreeOf = (s: { practices: number; flowers: number; fruits: number }): Degree =>
  s.practices === 0 ? 0 : s.practices < 3 || !s.flowers ? 1 : s.fruits ? 3 : 2;

/** État de l'arbre après ces katas. Pour remonter le temps, il suffit de passer le début de la liste. */
export function treeOf(growth: Growth[], branches: Branch[], katas: Kata[]): Tree {
  const states = branches.map((branch): BranchState => ({
    branch, degree: 0, practices: 0, flowers: 0, fruits: 0, done: [], todo: [],
  }));
  const status: Tree['katas'] = {};
  const emas: EarnedBadge[] = [];
  for (const g of growth) {
    const s = states.find((x) => x.branch.id === g.branchId)!;
    s.practices++;
    if (g.kind === 'flower') s.flowers++;
    if (g.kind === 'fruit') s.fruits++;
    if (!s.done.includes(g.kataId)) s.done.push(g.kataId);
    const kind = g.kind === 'again' ? 'leaf' : g.kind;
    if (RANK[kind] > RANK[status[g.kataId] ?? 'again']) status[g.kataId] = kind;
    const degree = degreeOf(s);
    for (let d = s.degree + 1; d <= degree; d++) emas.push({ id: `${g.branchId}-${d}`, date: g.date });
    s.degree = degree;
  }
  for (const s of states) s.todo = katas.filter((k) => k.branchId === s.branch.id && !s.done.includes(k.id)).map((k) => k.id);
  return { stage: stageOf(growth.length, states.map((s) => s.degree)), practices: growth.length, katas: status, branches: states, emas };
}

/** Badges de geste : cochés dans le formulaire, ou déduits de l'historique. Date = première fois. */
export function charmsOf(growth: Growth[], firstKata: Map<string, Growth>): EarnedBadge[] {
  const earned = new Map<string, EarnedBadge>();
  const give = (id: string, g: Growth) => earned.has(id) || earned.set(id, { id, date: g.date });
  const languages = new Map<string, Set<string>>();
  const partners = new Set<string>();
  let mirrors = 0;
  for (const g of growth) {
    g.gestures.forEach((id) => give(id, g));
    if (g.language) {
      const known = languages.get(g.kataId) ?? new Set();
      languages.set(g.kataId, known.add(g.language.toLowerCase()));
      if (known.size >= 2) give('polyglotte', g);
    }
    for (const p of g.partners) {
      partners.add(p);
      const first = firstKata.get(p);
      if (first && first.date === g.date && first.kataId === g.kataId && g.n > 1) give('passeur', g);
    }
    if (partners.size >= 10) give('dix-binomes', g);
    if (g.mirror && ++mirrors === 2) give('miroir', g);
  }
  return [...earned.values()];
}

/** Tout le monde, historique compris. Les personnes désactivées gardent leur page mais sortent de la forêt (IN-04). */
export function computePeople(participants: Participant[], requests: KataRequest[], branches: Branch[], katas: Kata[]): Person[] {
  const grown = new Map(participants.map((p) => [p.login.toLowerCase(), grow(requests.filter((r) => r.login === p.login.toLowerCase()), katas)]));
  const first = new Map([...grown].flatMap(([login, g]) => (g[0] ? [[login, g[0]] as const] : [])));
  return participants
    .map((participant): Person => {
      const key = participant.login.toLowerCase();
      const growth = grown.get(key)!;
      return {
        participant,
        name: participant.name ?? participant.login,
        key,
        growth,
        requests: requests.filter((r) => r.login === key && r.status !== 'validated').sort(byDate),
        tree: treeOf(growth, branches, katas),
        charms: charmsOf(growth, first),
        hidden: growth.flatMap((g) => {
          const badge = g.hidden && katas.find((k) => k.id === g.kataId)?.hidden;
          return badge ? [{ id: badge.id, date: g.date }] : [];
        }),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

/** Étapes de « remonter le temps » : le premier kata, deux étapes, et aujourd'hui. */
export const milestones = (count: number) => [...new Set([1, 1 + Math.round((count - 1) / 3), 1 + Math.round((2 * (count - 1)) / 3), count])].filter((n) => n >= 1 && n <= count);
