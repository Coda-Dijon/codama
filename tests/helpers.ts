import type { ReferenceData } from '../src/data.ts';
import { FIELDS, LABELS } from '../src/config.ts';
import { classifyIssues, computePeople, enroll } from '../src/rules.ts';
import type { Issue, Participant, Session } from '../src/types.ts';
import { loadReferenceData } from '../src/data.ts';

export const data: ReferenceData = await loadReferenceData();

type F = Partial<Record<keyof typeof FIELDS, string>>;
let next = 1;
export const issue = (date: string, f: F, over: Partial<Issue> = {}): Issue => ({
  number: next++, url: 'https://github.com/x/y/issues/1', author: 'Alice', state: 'closed', labels: [LABELS.validated],
  body: Object.entries(f).map(([k, v]) => `### ${FIELDS[k as keyof typeof FIELDS]}\n\n${v}`).join('\n\n'),
  createdAt: `${date}T12:00:00Z`, ...over,
});
/** Issues → personne, avec les vraies règles. */
export function play(issues: Issue[], sessions: Session[] = [], participants: Participant[] = []) {
  const { requests, warnings } = classifyIssues(issues, { ...data, sessions });
  const people = computePeople(enroll(participants, requests), requests, data.branches, data.katas);
  return { people, warnings, alice: people.find((p) => p.key === 'alice')!, kinds: people.find((p) => p.key === 'alice')?.growth.map((g) => g.kind) };
}
