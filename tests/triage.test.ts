import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { FIELDS, LABELS, OTHER_KATA } from '../src/config.ts';
import { issue, play } from './helpers.ts';

const triage = createRequire(import.meta.url)('../scripts/triage.cjs');

/** Exécute le bot contre un faux GitHub et rend ce qu'il a fait. */
async function run(o: { event?: string; action: string; label?: string; sender?: string; role?: string; labels?: string[]; comment?: string; commenter?: string; known?: string[]; conflicts?: number; title?: string; body?: string; full?: boolean; ghosts?: string[]; before?: string; created?: string }) {
  const log: string[] = [];
  let conflicts = o.conflicts ?? 0;
  let saved: { login: string; since?: string }[] | undefined;
  const list = (o.known ?? []).map((login) => ({ login, active: true }));
  const github = { rest: {
    users: { getByUsername: async ({ username }: { username: string }) => { if (o.ghosts?.includes(username)) throw Object.assign(new Error(), { status: 404 }); } },
    issues: {
      createComment: async (x: { body: string }) => log.push(o.full ? x.body : `comment ${x.body.split(' ')[0]}`),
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
      action: o.action, changes: o.before === undefined ? undefined : { body: { from: o.before } }, label: { name: o.label }, sender: { login: o.sender ?? 'prof' },
      comment: { user: { login: o.commenter ?? 'alice' }, body: o.comment },
      issue: { number: 1, title: o.title ?? 'Pricing', state: 'open', created_at: o.created ?? '2026-09-10T10:00:00Z', user: { login: 'alice' }, labels: (o.labels ?? [LABELS.pending]).map((name) => ({ name })), body: o.body ?? `### Kata pratiqué\n\nPricing` },
    } },
  });
  return { log, saved };
}

describe('triage', () => {
  it('valider : retire les autres labels, inscrit, commente et ferme', async () => {
    const { log, saved } = await run({ action: 'labeled', label: LABELS.validated, role: 'triage', conflicts: 2 });
    expect(log).toEqual([`-${LABELS.pending}`, `-${LABELS.toReview}`, 'comment 🌳', 'closed']);
    expect(saved).toEqual([{ login: 'alice', active: true, since: '2026-09-10' }]);
  });
  it('déjà inscrit·e : la liste ne change pas', async () =>
    expect((await run({ action: 'labeled', label: LABELS.validated, role: 'admin', known: ['Alice'] })).saved).toBeUndefined());
  it.each([LABELS.validated, LABELS.toReview])('« %s » posé sans droit : retiré', async (label) =>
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
});

describe('kata hors catalogue', () => {
  const body = (name: string, category: string) => `### Kata pratiqué\n\n${OTHER_KATA}\n\n### ${FIELDS.outside}\n\n${name}\n\n### ${FIELDS.category}\n\n${category}`;
  it('son nom devient le titre', async () =>
    expect((await run({ action: 'opened', known: ['alice'], body: body('Tennis', 'Refactoring') })).log).toEqual(['titre Tennis']));
  it.each([['_No response_', 'SQL'], ['Tennis', '_No response_'], ['Tennis', 'Pirate'], ['???', 'SQL']])('incomplet (%s, %s) : signalé, et pas validable', async (name, category) => {
    expect((await run({ action: 'opened', known: ['alice'], title: OTHER_KATA, body: body(name, category) })).log).toEqual(['comment ⚠️']);
    const { log, saved } = await run({ action: 'labeled', label: LABELS.validated, role: 'admin', body: body(name, category) });
    expect(log).toEqual([`-${LABELS.validated}`, 'comment ⚠️']);
    expect(saved).toBeUndefined();
    expect(play([issue('2026-09-10', { kata: OTHER_KATA, outside: name, category })]).warnings).toHaveLength(1);
  });
});

describe('déclaration de groupe', () => {
  const body = (list: string, day = '09/09/2026') => `### Kata pratiqué\n\nPricing\n\n### Participant·es\n\n${list}\n\n### Date du kata\n\n${day}\n\n### Animé par\n\n_No response_`;
  const valid = { action: 'labeled', label: LABELS.validated, role: 'admin' };
  it('ouverte par un·e jardinier·e : un résumé, sans notifier personne', async () => {
    const { log } = await run({ action: 'opened', role: 'admin', full: true, known: ['bob'], ghosts: ['zoo'], body: body('bob\nzoe\nzoo') });
    expect(log.slice(0, 2)).toEqual(['titre Pricing, en groupe', `+${LABELS.group}`]);
    expect(log[2]).toContain('09/09/2026, 3 personne(s) : `bob`, `zoe`, `zoo`');
    expect(log[2]).toContain('À inscrire : `zoe`, `zoo`');
    expect(log[2]).toContain("vérifie l'orthographe : `zoo`");
    expect(log[2]).not.toContain('@');
    expect(log).toHaveLength(3);
  });
  it('validée : inscrit toutes les nouvelles personnes, à la date du kata', async () => {
    const { log, saved } = await run({ ...valid, labels: [LABELS.group], body: body('bob\nzoe\nmalo'), known: ['bob'], conflicts: 1 });
    expect(log).toEqual([`-${LABELS.pending}`, `-${LABELS.toReview}`, 'comment 🌳', 'closed']);
    expect(saved!.slice(1)).toEqual(['zoe', 'malo'].map((login) => ({ login, active: true, since: '2026-09-09' })));
  });
  it('liste ou date illisible : ✅ est retiré, personne n\'est inscrit', async () => {
    for (const b of [body('zoé dupont\nbob'), body('bob', 'jeudi'), body('')]) {
      const { log, saved } = await run({ ...valid, labels: [LABELS.group], body: b });
      expect(log).toEqual([`-${LABELS.validated}`, 'comment ⚠️']);
      expect(saved).toBeUndefined();
    }
  });
  it('ouverte par un étudiant : pas de label, elle ne compte que pour lui', async () => {
    const { log } = await run({ action: 'opened', body: body('bob\nzoe'), known: ['alice'] });
    expect(log).toEqual(['comment 👥']);
  });
});

describe("triage : calendrier de l'Avent", () => {
  const ticked = (...chapters: number[]) => `### Chapitres terminés (2026)\n\n${[0, 1, 2, 3].map((n) => `- [${chapters.includes(n) ? 'X' : ' '}] Chapitre ${n} : …`).join('\n')}\n\n### ${FIELDS.learned}\n\n_No response_`;
  const created = '2026-12-26T10:00:00Z';

  it('se valide comme un kata, et inscrit', async () => {
    const { log, saved } = await run({ action: 'labeled', label: LABELS.validated, role: 'triage', body: ticked(1, 2), created });
    expect(log).toEqual([`-${LABELS.pending}`, `-${LABELS.toReview}`, 'comment 🌳', 'closed']);
    expect(saved).toEqual([{ login: 'alice', active: true, since: '2026-12-26' }]);
  });
  it.each([['aucune case', ticked(), created, 'coche au moins un chapitre'], ['trop tard', ticked(1), '2027-04-01T10:00:00Z', "jusqu'au 31/03/2027"]])('%s : refus expliqué', async (_, body, at, why) => {
    const { log, saved } = await run({ action: 'labeled', label: LABELS.validated, role: 'triage', body, created: at, full: true });
    expect(log.join()).toContain(why);
    expect(log).not.toContain('closed');
    expect(saved).toBeUndefined();
  });
  it('des cases changées après validation repassent en attente, sauf par un·e jardinier·e', async () => {
    const o = { action: 'edited', labels: [LABELS.validated], known: ['alice'], title: "Calendrier de l'Avent 2026", created, body: ticked(1, 2, 3), before: ticked(1), sender: 'alice' };
    expect((await run(o)).log).toEqual([`-${LABELS.validated}`, `+${LABELS.pending}`, 'open', 'comment ⏳']);
    expect((await run({ ...o, role: 'write' })).log).toEqual([]);
    expect((await run({ ...o, before: ticked(1, 2, 3).replace('_No response_', 'Une phrase') })).log).toEqual([]);
  });
});
