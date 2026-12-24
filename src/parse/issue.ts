import { FIELDS, LABELS, OTHER_KATA, RETIRED_FIELDS } from '../config.ts';
import { parisDay, slugify } from '../text.ts';
import type { AdventRequest, Branch, Edition, Issue, Kata, KataRequest } from '../types.ts';

const ADVENT_FIELD = /^Chapitres terminés \((\d{4})\)$/;
const FIELD_NAMES = new Set<string>([...Object.values(FIELDS), ...RETIRED_FIELDS]);

/** Corps d'une issue de formulaire → { titre du champ : valeur }. Un « ### » dans un bloc de code n'est pas un champ. */
export function sections(body: string): Record<string, string> {
  const out: Record<string, string[]> = {};
  let current: string[] | undefined;
  let fence: string | undefined;
  for (const line of body.split(/\r?\n/)) {
    const mark = line.match(/^(`{3,})/)?.[1];
    if (mark) fence = fence ? (mark.length >= fence.length ? undefined : fence) : mark;
    const name = !fence && line.startsWith('### ') ? line.slice(4).trim() : undefined;
    if (name && (FIELD_NAMES.has(name) || ADVENT_FIELD.test(name)) && !out[name]) current = out[name] = [];
    else current?.push(line);
  }
  return Object.fromEntries(
    Object.entries(out)
      .map(([k, v]) => [k, v.join('\n').trim()] as const)
      .filter(([, v]) => v && v !== '_No response_' && v !== 'None'),
  );
}

export const isKataRequest = (body: string | null | undefined) => (body ?? '').includes(`### ${FIELDS.kata}`);

export const isAdventRequest = (body: string | null | undefined) => /^### Chapitres terminés \(\d{4}\)/m.test(body ?? '');

const oneLine = (s: string | undefined) => s?.replace(/\s+/g, ' ').trim() || undefined;
const httpUrl = (s: string | undefined) => {
  const bare = s?.trim().match(/^[\w-]+(\.[\w-]+)+\/\S+$/)?.[0]; // « github.com/moi/mon-kata »
  const url = s?.match(/https?:\/\/[^\s)>\]]+/)?.[0] ?? (bare && `https://${bare}`);
  return url && URL.canParse(url) ? url : undefined;
};

export interface ParseContext {
  katas: Kata[];
  branches: Branch[];
}

export interface ParsedIssue {
  /** Une demande, ou une par personne pour une déclaration de groupe. */
  requests: KataRequest[];
  warning?: string;
  /** Le kata déclaré, s'il n'est pas au catalogue. */
  outside?: Kata;
}

const NAME_MAX = 60;
const SHORT_MAX = 15; // la place d'une étiquette sur l'arbre
const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

/** Le kata d'une déclaration : au catalogue, ou décrit par son nom et sa catégorie. Un texte dit ce qui manque. */
function readKata(f: Record<string, string>, { katas, branches }: ParseContext): Kata | string {
  const label = oneLine(f[FIELDS.kata]) ?? '';
  const listed = katas.find((k) => k.title === label || k.id === label || k.aliases?.includes(label));
  if (listed) return listed;
  if (label !== OTHER_KATA) return `kata inconnu (${label || 'illisible'})`;
  const name = oneLine(f[FIELDS.outside]) ?? '';
  const slug = slugify(name);
  if (!slug) return 'kata hors catalogue sans nom lisible';
  // Il y est en fait, ou il y est entré depuis.
  const known = katas.find((k) => [k.id, k.title, ...(k.aliases ?? [])].some((n) => slugify(n) === slug));
  if (known) return known;
  const branch = branches.find((b) => b.title === oneLine(f[FIELDS.category]));
  if (!branch) return 'kata hors catalogue sans catégorie';
  return { id: `autre-${branch.id}-${slug}`, branchId: branch.id, title: cut(name, NAME_MAX), short: cut(name, SHORT_MAX), url: '', outside: true };
}

/** « Épisode 7 », « episode 07 » et « 7 » désignent le même épisode. */
const partKey = (s: string) => slugify(s).replace(/^(episode|etape)-?/, '').replace(/^0+(?=\d)/, '').replace(/^(\d+)bis$/, '$1-bis');
const partIn = (kata: Kata, part: string) => kata.parts?.find((p) => partKey(p) === partKey(part));

const LOGIN = /^[a-z\d][a-z\d-]{0,38}$/;
/** Une personne par ligne (ou séparées par des virgules). Même lecture que scripts/triage.cjs. */
export const readLogins = (s = '') => [...new Set(s.split(/[\n,;]+/).map((l) => l.replace(/^[\s@*-]+/, '').trim().toLowerCase()).filter((l) => LOGIN.test(l)))];
/** « 14/01/2027 » ou « 2027-01-14 » → 2027-01-14, s'il existe et ne dépasse pas `last`. */
export function readDay(s: string, last: string): string | undefined {
  const [, d, m, y] = s.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/) ?? [];
  const day = y ? `${y}-${m!.padStart(2, '0')}-${d!.padStart(2, '0')}` : s.trim();
  const date = new Date(`${day}T12:00:00Z`);
  return /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day) && day <= last ? day : undefined;
}

const statusOf = (issue: Issue): KataRequest['status'] =>
  issue.state === 'closed' ? 'validated' : issue.labels.includes(LABELS.toReview) ? 'to-review' : 'pending';

/** Une déclaration du calendrier de l'Avent. Un texte dit pourquoi elle est ignorée. */
export function parseAdvent(issue: Issue, editions: Edition[]): AdventRequest | string {
  const f = sections(issue.body);
  const name = Object.keys(f).find((k) => ADVENT_FIELD.test(k));
  const edition = editions.find((e) => String(e.year) === name?.match(ADVENT_FIELD)![1]);
  const date = parisDay(issue.createdAt);
  const ignored = (why: string) => `Issue #${issue.number} ignorée : ${why}`;
  if (!name || !edition) return ignored('calendrier inconnu ou aucune case');
  if (date > edition.until) return ignored(`calendrier ${edition.year} clos depuis le ${edition.until}`);
  const chapters = [...new Set([...f[name]!.matchAll(/^- \[x\] Chapitre (\d+)/gim)].map((m) => Number(m[1])))].filter((n) => n < edition.chapters.length).sort((a, b) => a - b);
  if (!chapters.length) return ignored('aucun chapitre coché');
  return { number: issue.number, login: issue.author.toLowerCase(), date, year: edition.year, chapters, learned: oneLine(f[FIELDS.learned]), codeUrl: httpUrl(f[FIELDS.code]), status: statusOf(issue), issueUrl: issue.url };
}

/** Transforme une issue du formulaire en demandes ; explique dans `warning` ce qui n'a pas été compris. */
export function parseIssue(issue: Issue, context: ParseContext): ParsedIssue {
  const f = sections(issue.body);
  const declared = readKata(f, context);
  if (typeof declared === 'string') return { requests: [], warning: `Issue #${issue.number} ignorée : ${declared}` };
  const part = oneLine(f[FIELDS.part]);
  // Dans un ensemble, l'épisode décide de la partie, même si une autre a été choisie.
  const kata = (part && declared.series && context.katas.find((k) => k.series?.id === declared.series!.id && partIn(k, part))) || declared;
  const outside = kata.outside && { outside: kata };

  const request: KataRequest = {
    number: issue.number,
    login: issue.author.toLowerCase(),
    date: parisDay(issue.createdAt),
    kataId: kata.id,
    part: part && (partIn(kata, part) ?? part),
    partners: [...new Set((f[FIELDS.partners] ?? '').split(/[\s,;&]+/).map((p) => p.replace(/^@/, '').toLowerCase()).filter((p) => LOGIN.test(p) && p !== 'et'))]
      .filter((p) => p !== issue.author.toLowerCase()),
    learned: oneLine(f[FIELDS.learned]),
    codeUrl: httpUrl(f[FIELDS.code]),
    hosted: f[FIELDS.hosted] === 'Oui',
    status: statusOf(issue),
    issueUrl: issue.url,
  };
  if (!issue.labels.includes(LABELS.group)) return { requests: [request], ...outside };

  const hosts = readLogins(f[FIELDS.hosts]);
  const people = [...new Set([...readLogins(f[FIELDS.group]), ...hosts])];
  const day = f[FIELDS.day] ? readDay(f[FIELDS.day]!, request.date) : request.date;
  if (!people.length || !day) return { requests: [], warning: `Issue #${issue.number} ignorée : ${day ? 'aucune personne lisible' : 'date illisible'} dans la déclaration de groupe` };
  return {
    ...outside,
    requests: people.map((login) => ({ ...request, login, date: day, partners: [], learned: undefined, codeUrl: undefined, hosted: hosts.includes(login) })),
  };
}
