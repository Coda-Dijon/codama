// Suites des labels posés sur les déclarations, exécutées par actions/github-script (voir site.yml).
// Le formateur reste la seule source de vérité : ce script ne valide jamais rien tout seul.
const LABELS = { pending: '⏳ en attente', validated: '✅ validé', toReview: '🔁 à revoir', first: '🌱 première demande', hidden: '🔮 badge caché' };
const TRAINER_ROLES = ['admin', 'maintain', 'write', 'triage'];
const PROMOS = ['B1', 'B2', 'B3', 'M1', 'M2'];
const FILE = 'data/participants.json';

/** Même présentation que le fichier d'origine : une personne par ligne, pour des diffs lisibles. */
const serialize = (list) => (list.length ? `[\n${list.map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n` : '[]\n');

module.exports = async ({ github, context, core, wait = (ms) => new Promise((r) => setTimeout(r, ms)) }) => {
  const { owner, repo } = context.repo;
  const issue = context.payload.issue;
  if (!issue || issue.pull_request) return;
  if (!(issue.body || '').includes('### Kata pratiqué')) return core.info('Pas une déclaration de kata.');

  const number = issue.number;
  const author = issue.user.login;
  const sender = context.payload.sender.login;
  const comment = (body) => github.rest.issues.createComment({ owner, repo, issue_number: number, body });
  const addLabel = (name) => github.rest.issues.addLabels({ owner, repo, issue_number: number, labels: [name] });
  const removeLabel = (name) =>
    github.rest.issues.removeLabel({ owner, repo, issue_number: number, name }).catch((e) => {
      if (e.status !== 404) throw e;
    });
  const labels = () => issue.labels.map((l) => l.name);
  const isTrainer = async (login) => {
    try {
      const { data } = await github.rest.repos.getCollaboratorPermissionLevel({ owner, repo, username: login });
      return TRAINER_ROLES.includes(data.role_name);
    } catch {
      return false;
    }
  };
  const readParticipants = async () => {
    const { data } = await github.rest.repos.getContent({ owner, repo, path: FILE });
    return { sha: data.sha, list: JSON.parse(Buffer.from(data.content, 'base64').toString('utf8')) };
  };
  const isKnown = (list) => list.some((p) => p.login.toLowerCase() === author.toLowerCase());

  /** IN-02 : la première demande validée inscrit la personne. Réessaie si une autre validation vient d'écrire le fichier. */
  const enroll = async () => {
    for (let attempt = 1; ; attempt++) {
      const { sha, list } = await readParticipants();
      if (isKnown(list)) return false;
      const answer = (issue.body.match(/### Ta promo\s+([^\n#]+)/) || [])[1]?.trim();
      const promo = PROMOS.includes(answer) ? answer : 'Autre';
      const next = [...list, { login: author, promo, active: true, since: issue.created_at.slice(0, 10) }];
      try {
        await github.rest.repos.createOrUpdateFileContents({
          owner, repo, path: FILE, sha, message: `Plante la graine de ${author}`, content: Buffer.from(serialize(next)).toString('base64'),
        });
        return true;
      } catch (e) {
        if (e.status !== 409 || attempt >= 6) throw e;
        await wait(400 * attempt + Math.random() * 600);
      }
    }
  };

  // Le titre de l'issue est le nom du kata : GitHub ne sait pas le reprendre d'un champ du formulaire.
  if (context.eventName === 'issues' && ['opened', 'edited'].includes(context.payload.action)) {
    const kata = issue.body.match(/### Kata pratiqué\s+([^\r\n]+)/)?.[1].trim();
    if (kata && kata !== issue.title) await github.rest.issues.update({ owner, repo, issue_number: number, title: kata });
  }

  if (context.eventName === 'issues' && context.payload.action === 'opened') {
    // Le formulaire pose déjà ⏳ ; on le garantit si l'issue a été créée autrement.
    if (!labels().includes(LABELS.pending)) await addLabel(LABELS.pending);
    const { list } = await readParticipants();
    if (!isKnown(list)) {
      await addLabel(LABELS.first);
      await comment(`🌱 Bienvenue @${author} ! C'est ta première demande : dès que le formateur la valide, ta graine est plantée et tu rejoins la forêt.`);
    }
    return;
  }

  if (context.eventName === 'issues' && context.payload.action === 'labeled') {
    const label = context.payload.label.name;
    if (![LABELS.validated, LABELS.toReview, LABELS.hidden].includes(label)) return;

    // SE-09 : seul le formateur (droit Triage ou plus) peut valider, renvoyer ou accorder un badge caché.
    if (!(await isTrainer(sender))) {
      await removeLabel(label);
      await comment(`⛔ Seul le formateur peut poser le label « ${label} ».`);
      return;
    }
    // SE-05 : valider.
    if (label === LABELS.validated) {
      await removeLabel(LABELS.pending);
      await removeLabel(LABELS.toReview);
      let planted = false;
      try {
        planted = await enroll();
      } catch (e) {
        // Le site inscrit aussi la personne d'après cette issue : la liste pourra être complétée à la main.
        core.warning(`Inscription de ${author} dans ${FILE} impossible : ${e.message}`);
      }
      await comment(`🌳 Validé par @${sender} ! ${planted ? 'Ta graine est plantée. ' : ''}Ton arbre et tes badges seront à jour dans quelques minutes.`);
      if (issue.state === 'open') await github.rest.issues.update({ owner, repo, issue_number: number, state: 'closed', state_reason: 'completed' });
      return;
    }
    // SE-08 : demander une correction.
    if (label === LABELS.toReview) {
      await removeLabel(LABELS.pending);
      await comment(`🔁 @${author}, le formateur te propose une correction (son message est juste au-dessus). Corrige, puis réponds simplement « corrigé ».`);
    }
    return;
  }

  // SE-08 : la personne signale sa correction, sans nouvelle issue.
  if (context.eventName === 'issue_comment' && context.payload.action === 'created') {
    const isAuthor = context.payload.comment.user.login === author;
    const saysFixed = /(^|[^a-zà-ÿ])corrig(é|e|ée)(?![a-zà-ÿ])/i.test(context.payload.comment.body || '');
    if (issue.state === 'open' && isAuthor && saysFixed && labels().includes(LABELS.toReview)) {
      await removeLabel(LABELS.toReview);
      await addLabel(LABELS.pending);
    }
  }
};
