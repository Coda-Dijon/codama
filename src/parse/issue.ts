import { FIELDS, LABELS, PROMOS } from '../config.ts';
import { GESTURES } from '../badges.ts';
import { parisDay, slugify } from '../text.ts';
import type { Issue, Kata, KataRequest, MirrorConfig } from '../types.ts';

const FIELD_NAMES = new Set<string>(Object.values(FIELDS));

/** Corps d'une issue de formulaire → { titre du champ : valeur }. Un « ### » dans un bloc de code n'est pas un champ. */
export function sections(body: string): Record<string, string> {
  const out: Record<string, string[]> = {};
  let current: string[] | undefined;
  let fence: string | undefined;
  for (const line of body.split(/\r?\n/)) {
    const mark = line.match(/^(`{3,})/)?.[1];
    if (mark) fence = fence ? (mark.length >= fence.length ? undefined : fence) : mark;
    const name = !fence && line.startsWith('### ') ? line.slice(4).trim() : undefined;
    if (name && FIELD_NAMES.has(name) && !out[name]) current = out[name] = [];
    else current?.push(line);
  }
  return Object.fromEntries(
    Object.entries(out)
      .map(([k, v]) => [k, v.join('\n').trim()] as const)
      .filter(([, v]) => v && v !== '_No response_' && v !== 'None'),
  );
}

export const isKataRequest = (body: string | null | undefined) => (body ?? '').includes(`### ${FIELDS.kata}`);

const oneLine = (s: string | undefined) => s?.replace(/\s+/g, ' ').trim() || undefined;
const integer = (s: string | undefined) => (s && /^\d{1,4}/.test(s) ? Number(s.match(/^\d{1,4}/)![0]) : undefined);
const httpUrl = (s: string | undefined) => {
  const url = s?.match(/https?:\/\/[^\s)>\]]+/)?.[0];
  return url && URL.canParse(url) ? url : undefined;
};

export interface ParseContext {
  katas: Kata[];
  mirror: MirrorConfig;
}

export type ParsedIssue = { request: KataRequest; warning?: string } | { request?: undefined; warning: string };

/** Transforme une issue du formulaire en demande ; explique dans `warning` ce qui n'a pas été compris. */
export function parseIssue(issue: Issue, { katas, mirror }: ParseContext): ParsedIssue {
  const f = sections(issue.body);
  const label = oneLine(f[FIELDS.kata]) ?? '';
  const kata = katas.find((k) => k.title === label || k.id === label || k.aliases?.includes(label));
  if (!kata) return { warning: `Issue #${issue.number} ignorée : kata inconnu (${label || 'illisible'})` };

  const part = oneLine(f[FIELDS.part]);
  const language = oneLine(f[FIELDS.language]);
  const promo = oneLine(f[FIELDS.promo]);
  const fenced = f[FIELDS.source]?.match(/^`{3,}([\w#+-]*)\n([\s\S]*?)\n?`{3,}$/);

  const request: KataRequest = {
    number: issue.number,
    login: issue.author.toLowerCase(),
    date: parisDay(issue.createdAt),
    kataId: kata.id,
    part: part && (kata.parts?.find((p) => slugify(p) === slugify(part)) ?? part),
    language,
    partners: [...new Set((f[FIELDS.partners] ?? '').split(/[\s,;&]+/).map((p) => p.replace(/^@/, '').toLowerCase()).filter((p) => /^[a-z\d][a-z\d-]{0,38}$/.test(p) && p !== 'et'))]
      .filter((p) => p !== issue.author.toLowerCase()),
    gestures: (f[FIELDS.gestures] ?? '').split(/[,;\n]/).flatMap((g) => GESTURES.find((x) => x.option && slugify(x.option) === slugify(g))?.id ?? []),
    learned: oneLine(f[FIELDS.learned]) ?? oneLine(f[FIELDS.wouldNot]),
    codeUrl: httpUrl(f[FIELDS.code]),
    promo: PROMOS.find((p) => p === promo),
    hosted: f[FIELDS.hosted] === 'Oui',
    hidden: issue.labels.includes(LABELS.hidden),
    mirror:
      kata.id === mirror.kata && issue.body.includes(`### ${FIELDS.rules}`) // le formulaire du kata miroir
        ? {
            rulesReached: Math.min(integer(f[FIELDS.rules]) ?? 0, mirror.extensions),
            tests: integer(f[FIELDS.tests]),
            commits: integer(f[FIELDS.commits]),
            code: fenced ? fenced[2] : f[FIELDS.source],
            codeLanguage: fenced?.[1] || undefined,
            wouldNotDoAgain: oneLine(f[FIELDS.wouldNot]),
          }
        : undefined,
    status:
      issue.state === 'closed' ? 'validated' : issue.labels.includes(LABELS.toReview) ? 'to-review' : 'pending',
    issueUrl: issue.url,
  };
  return { request };
}
