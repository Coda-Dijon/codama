// Règles du jeu (backlog §3) : des fonctions pures, testées sans réseau.
import { LABELS } from './config.ts';
import { parseIssue, type ParseContext } from './parse/issue.ts';
import type { Branch, BranchState, Degree, EarnedBadge, Growth, GrowthKind, Issue, Kata, KataRequest, Participant, Person, Stage, Tree } from './types.ts';

/** Issues → demandes, et katas déclarés hors catalogue. Seule une issue fermée portant ✅ compte ; retirer ✅ suffit donc à annuler (SE-06). */
export function classifyIssues(issues: Issue[], context: ParseContext) {
  const requests: KataRequest[] = [];
  const warnings: string[] = [];
  const outside = new Map<string, Kata>();
  for (const issue of issues) {
    if (issue.state === 'closed' && !issue.labels.includes(LABELS.validated)) continue;
    const { requests: found, warning, outside: kata } = parseIssue(issue, context);
    if (warning) warnings.push(warning);
    if (kata && !outside.has(kata.id)) outside.set(kata.id, kata);
    requests.push(...found);
  }
  return { requests, warnings, outside: [...outside.values()] };
}

/** Première demande validée = inscription, même si le bot n'a pas pu mettre la liste à jour (IN-01). */
export function enroll(participants: Participant[], requests: KataRequest[]): Participant[] {
  const known = new Set(participants.map((p) => p.login.toLowerCase()));
  const added: Participant[] = [];
  for (const r of [...requests].sort(byDate)) {
    if (r.status !== 'validated' || known.has(r.login)) continue;
    known.add(r.login);
    added.push({ login: r.login, active: true, since: r.date });
  }
  return [...participants, ...added];
}

const byDate = (a: KataRequest, b: KataRequest) => a.date.localeCompare(b.date) || a.number - b.number;
const RANK: Record<GrowthKind, number> = { leaf: 1, flower: 2, fruit: 3 };
const same = (a?: string, b?: string) => a?.toLowerCase() === b?.toLowerCase();

function kindOf(r: KataRequest, past: Growth[]): GrowthKind {
  if (r.hosted) return 'fruit';
  return past.some((g) => g.kataId === r.kataId && same(g.part, r.part)) ? 'flower' : 'leaf';
}

/** Demandes validées d'une personne → ce qui a poussé, kata après kata. Un kata ne compte qu'une fois par jour ; s'il a été animé ce jour-là, c'est ce qui est gardé. */
export function grow(requests: KataRequest[], katas: Kata[]): Growth[] {
  const branchOf = new Map(katas.map((k) => [k.id, k.branchId]));
  const sorted = requests.filter((r) => r.status === 'validated' && branchOf.has(r.kataId)).sort((a, b) => a.date.localeCompare(b.date) || Number(b.hosted) - Number(a.hosted) || a.number - b.number);
  const growth: Growth[] = [];
  for (const r of sorted) {
    const twin = growth.find((g) => g.date === r.date && g.kataId === r.kataId && same(g.part, r.part));
    if (twin) {
      // Déclaré par un·e jardinier·e pour le groupe et par la personne : sa phrase, son code et son binôme sont gardés.
      twin.learned ??= r.learned;
      twin.codeUrl ??= r.codeUrl;
      twin.partners = [...new Set([...twin.partners, ...r.partners])];
      twin.hidden ||= r.hidden;
      continue;
    }
    const previous = growth.findLast((g) => g.kataId === r.kataId && same(g.part, r.part))?.n;
    growth.push({ ...r, n: growth.length + 1, branchId: branchOf.get(r.kataId)!, kind: kindOf(r, growth), ...(previous ? { previous } : {}) });
  }
  return growth;
}

export function stageOf(practices: number, degrees: Degree[]): Stage {
  const at = (d: Degree) => degrees.filter((x) => x >= d).length;
  if (!practices) return 'graine';
  if (at(1) < 3) return practices === 1 ? 'pousse' : 'jeune-plant';
  if (at(2) < 3) return at(2) ? 'arbuste-en-fleur' : 'arbuste';
  if (at(3) < 3) return at(3) ? 'grand-arbre' : 'arbre';
  return 'arbre-ancien';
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
    if (RANK[g.kind] > (RANK[status[g.kataId]!] ?? 0)) status[g.kataId] = g.kind;
    const degree = degreeOf(s);
    for (let d = s.degree + 1; d <= degree; d++) emas.push({ id: `${g.branchId}-${d}`, date: g.date });
    s.degree = degree;
  }
  for (const s of states) s.todo = katas.filter((k) => !k.outside && k.branchId === s.branch.id && !s.done.includes(k.id)).map((k) => k.id);
  return { stage: stageOf(growth.length, states.map((s) => s.degree)), practices: growth.length, katas: status, branches: states, emas };
}

/** Omamori, déduits de l'historique. Date = première fois. */
export function charmsOf(growth: Growth[], firstKata: Map<string, Growth>): EarnedBadge[] {
  const earned = new Map<string, EarnedBadge>();
  const give = (id: string, g: Growth) => earned.has(id) || earned.set(id, { id, date: g.date });
  const partners = new Set<string>();
  for (const g of growth) {
    for (const p of g.partners) {
      partners.add(p);
      const first = firstKata.get(p);
      if (first && first.date === g.date && first.kataId === g.kataId && g.n > 1) give('passeur', g);
    }
    if (partners.size >= 10) give('dix-binomes', g);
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

/** Active : au moins un kata dans les 4 derniers mois, jour pour jour. Les dates se comparent comme des textes, même un « 30 février ». */
export function isActive(p: Person, today: string): boolean {
  const [year, month, day] = today.split('-').map(Number) as [number, number, number];
  const months = year * 12 + month - 1 - 4;
  const limit = `${Math.floor(months / 12)}-${String((months % 12) + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return p.growth.some((g) => g.date >= limit);
}

/** Étapes de « remonter le temps » : le premier kata, deux étapes, et aujourd'hui. */
export const milestones = (count: number) => [...new Set([1, 1 + Math.round((count - 1) / 3), 1 + Math.round((2 * (count - 1)) / 3), count])].filter((n) => n >= 1 && n <= count);
