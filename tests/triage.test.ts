import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { LABELS, PROMOS } from '../src/config.ts';

const triage = createRequire(import.meta.url)('../scripts/triage.cjs');

/** Exécute le bot contre un faux GitHub et rend ce qu'il a fait. */
async function run(o: { event?: string; action: string; label?: string; sender?: string; role?: string; labels?: string[]; comment?: string; commenter?: string; known?: string[]; conflicts?: number; promo?: string; title?: string }) {
  const log: string[] = [];
  let conflicts = o.conflicts ?? 0;
  let saved: { login: string; promo: string }[] | undefined;
  const list = (o.known ?? []).map((login) => ({ login, promo: 'B1', active: true }));
  const github = { rest: {
    issues: {
      createComment: async (x: { body: string }) => log.push(`comment ${x.body.split(' ')[0]}`),
      addLabels: async (x: { labels: string[] }) => log.push(`+${x.labels[0]}`),
      removeLabel: async (x: { name: string }) => { log.push(`-${x.name}`); throw Object.assign(new Error(), { status: 404 }); },
      update: async (x: { state?: string; title?: string }) => log.push(x.state ?? `titre ${x.title}`),
    },
    repos: {
      getCollaboratorPermissionLevel: async () => ({ data: { role_name: o.role ?? 'read' } }),
      getContent: async () => ({ data: { sha: 's', content: Buffer.from(JSON.stringify(list)).toString('base64') } }),
      createOrUpdateFileContents: async (x: { content: string }) => {
        if (conflicts-- > 0) throw Object.assign(new Error('conflit'), { status: 409 });
        saved = JSON.parse(Buffer.from(x.content, 'base64').toString());
      },
    },
  } };
  await triage({
    github, core: { info() {}, warning: (m: string) => log.push(`warning ${m}`) }, wait: async () => {},
    context: { repo: { owner: 'o', repo: 'r' }, eventName: o.event ?? 'issues', payload: {
      action: o.action, label: { name: o.label }, sender: { login: o.sender ?? 'prof' },
      comment: { user: { login: o.commenter ?? 'alice' }, body: o.comment },
      issue: { number: 1, title: o.title ?? 'Pricing', state: 'open', created_at: '2026-09-10T10:00:00Z', user: { login: 'alice' }, labels: (o.labels ?? [LABELS.pending]).map((name) => ({ name })), body: `### Kata pratiqué\n\nPricing\n\n### Ta promo\n\n${o.promo ?? 'B2'}` },
    } },
  });
  return { log, saved };
}

describe('triage', () => {
  it('valider : retire les autres labels, inscrit, commente et ferme', async () => {
    const { log, saved } = await run({ action: 'labeled', label: LABELS.validated, role: 'triage', conflicts: 2 });
    expect(log).toEqual([`-${LABELS.pending}`, `-${LABELS.toReview}`, 'comment 🌳', 'closed']);
    expect(saved).toEqual([{ login: 'alice', promo: 'B2', active: true, since: '2026-09-10' }]);
  });
  it('déjà inscrit·e : la liste ne change pas', async () =>
    expect((await run({ action: 'labeled', label: LABELS.validated, role: 'admin', known: ['Alice'] })).saved).toBeUndefined());
  it('promo inventée : « Autre »', async () =>
    expect((await run({ action: 'labeled', label: LABELS.validated, role: 'admin', promo: 'Pirate' })).saved![0]!.promo).toBe('Autre'));
  it.each([LABELS.validated, LABELS.toReview, LABELS.hidden])('« %s » posé sans droit : retiré', async (label) =>
    expect((await run({ action: 'labeled', label, sender: 'alice' })).log).toEqual([`-${label}`, 'comment ⛔']));
  it('« corrigé » remet en attente, seulement par l\'auteur', async () => {
    const o = { event: 'issue_comment', action: 'created', labels: [LABELS.toReview], comment: "C'est corrigé !" };
    expect((await run(o)).log).toEqual([`-${LABELS.toReview}`, `+${LABELS.pending}`]);
    expect((await run({ ...o, commenter: 'bob' })).log).toEqual([]);
    expect((await run({ ...o, comment: 'voir le corrigétype' })).log).toEqual([]);
  });
  it('première demande : accueil', async () => {
    expect((await run({ action: 'opened' })).log).toEqual([`+${LABELS.first}`, 'comment 🌱']);
    expect((await run({ action: 'opened', known: ['alice'] })).log).toEqual([]);
  });
  it("le titre de l'issue devient le nom du kata, à l'ouverture comme après une modification", async () => {
    expect((await run({ action: 'opened', known: ['alice'], title: 'Kata' })).log).toEqual(['titre Pricing']);
    expect((await run({ action: 'edited', title: 'Bowling' })).log).toEqual(['titre Pricing']);
    expect((await run({ action: 'edited' })).log).toEqual([]);
  });
  it('mêmes promos que le site', async () => {
    for (const promo of PROMOS) expect((await run({ action: 'labeled', label: LABELS.validated, role: 'admin', promo })).saved![0]!.promo).toBe(promo);
  });
});
