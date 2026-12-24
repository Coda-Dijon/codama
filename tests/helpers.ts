import type { ReferenceData } from '../src/data.ts';
import { adventField, FIELDS, LABELS } from '../src/config.ts';
import { classifyIssues, computePeople, enroll } from '../src/rules.ts';
import type { Issue, Participant } from '../src/types.ts';
import { loadReferenceData } from '../src/data.ts';

export const data: ReferenceData = await loadReferenceData();

type F = Partial<Record<keyof typeof FIELDS, string>>;
let next = 1;
export const issue = (date: string, f: F, over: Partial<Issue> = {}): Issue => ({
  number: next++, url: 'https://github.com/x/y/issues/1', author: 'Alice', state: 'closed', labels: [LABELS.validated],
  body: Object.entries(f).map(([k, v]) => `### ${FIELDS[k as keyof typeof FIELDS]}\n\n${v}`).join('\n\n'),
  createdAt: `${date}T12:00:00Z`, ...over,
});
/** Une déclaration du calendrier de l'Avent 2026, comme GitHub l'écrit. */
export const advent = (date: string, chapters: number[], over: Partial<Issue> = {}, more = ''): Issue =>
  issue(date, {}, { body: `### ${adventField(2026)}\n\n${data.editions[0]!.chapters.map(({ title: t }, n) => `- [${chapters.includes(n) ? 'x' : ' '}] Chapitre ${n} : ${t}`).join('\n')}${more}`, ...over });
/** Issues → personne, avec les vraies règles. */
export function play(issues: Issue[], participants: Participant[] = []) {
  const { requests, advent, warnings, outside } = classifyIssues(issues, data);
  const people = computePeople(enroll(participants, [...requests, ...advent]), requests, data.branches, [...data.katas, ...outside], advent, data.editions);
  return { people, outside, warnings, alice: people.find((p) => p.key === 'alice')!, kinds: people.find((p) => p.key === 'alice')?.growth.map((g) => g.kind) };
}
