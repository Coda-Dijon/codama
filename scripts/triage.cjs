// Suites des labels posés sur les déclarations, exécutées par actions/github-script (voir site.yml).
// Les jardinier·es restent la seule source de vérité : ce script ne valide jamais rien tout seul.
const LABELS = { pending: '⏳ en attente', validated: '✅ validé', toReview: '🔁 à revoir', first: '🌱 première demande', group: '👥 groupe' };
const TRAINER_ROLES = ['admin', 'maintain', 'write', 'triage'];
const OTHER_KATA = 'Autre kata (hors catalogue)';
const CATEGORIES = require('../data/branches.json').map((b) => b.title);
const EDITIONS = require('../data/avent.json');
const FILE = 'data/participants.json';

/** Même présentation que le fichier d'origine : une personne par ligne, pour des diffs lisibles. */
const serialize = (list) => (list.length ? `[\n${list.map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n` : '[]\n');

const field = (body, name) => {
  const value = (body.replace(/\r/g, '').split(`### ${name}\n`)[1] || '').split('\n### ')[0].trim();
  return ['_No response_', 'None'].includes(value) ? '' : value;
};
const parisDay = (iso) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date(iso));

/** Déclaration de groupe → personnes, date, et ce qui empêche de la valider. Même lecture que src/parse/issue.ts. */
function readGroup(body, createdAt) {
  const problems = [];
  const read = (name) => field(body, name).split(/[\n,;]+/).map((l) => l.replace(/^[\s@*-]+/, '').trim()).filter(Boolean);
  const listed = [...read('Participant·es'), ...read('Animé par')];
  const bad = listed.filter((l) => !/^[a-z\d][a-z\d-]{0,38}$/i.test(l));
  if (bad.length) problems.push(`pas un login GitHub : ${bad.map((l) => `« ${l.replace(/[`@<>[\]]/g, '').slice(0, 60)} »`).join(', ')}`);
  const people = listed.filter((l, i) => !bad.includes(l) && listed.findIndex((o) => o.toLowerCase() === l.toLowerCase()) === i);
  if (!people.length) problems.push('aucune personne dans la liste');

  const last = parisDay(createdAt);
  const typed = field(body, 'Date du kata');
  const [, d, m, y] = typed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/) || [];
  const day = y ? `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}` : typed || last;
  const date = new Date(`${day}T12:00:00Z`);
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || Number.isNaN(date.getTime()) || !date.toISOString().startsWith(day)) problems.push('date illisible, écris-la comme 14/01/2027');
  else if (day > last) problems.push("la date est après l'ouverture de cette issue");
  return { people, day, problems };
}

/** Déclaration du calendrier de l'Avent → son année et les chapitres cochés. Même lecture que src/parse/issue.ts. */
function readAdvent(body) {
  const year = (body || '').match(/^### Chapitres terminés \((\d{4})\)/m)?.[1];
  if (!year) return undefined;
  const ticked = [...field(body, `Chapitres terminés (${year})`).matchAll(/^- \[x\] Chapitre (\d+)/gim)].map((m) => Number(m[1]));
  return { edition: EDITIONS.find((e) => String(e.year) === year), year, chapters: [...new Set(ticked)].sort((a, b) => a - b) };
}
function checkAdvent({ edition, year, chapters }, createdAt) {
  if (!edition) return { name: `Calendrier de l'Avent ${year}`, problems: ["ce calendrier n'est pas connu"] };
  const problems = [];
  if (!chapters.length) problems.push('coche au moins un chapitre');
  if (parisDay(createdAt) > edition.until) problems.push(`les déclarations étaient ouvertes jusqu'au ${edition.until.split('-').reverse().join('/')}`);
  return { name: edition.title, problems };
}

/** Kata déclaré → son nom, et ce qui manque s'il est hors catalogue. Même lecture que src/parse/issue.ts. */
function readKata(body) {
  const label = body.match(/### Kata pratiqué\s+([^\r\n]+)/)?.[1].trim();
  if (label !== OTHER_KATA) return { name: label, problems: [] };
  const name = field(body, 'Nom du kata hors catalogue').replace(/\s+/g, ' ');
  const problems = [];
  if (!/[a-z0-9]/i.test(name.normalize('NFD'))) problems.push('écris le nom du kata hors catalogue');
  if (!CATEGORIES.includes(field(body, 'Catégorie du kata hors catalogue'))) problems.push('choisis la catégorie du kata hors catalogue');
  return { name: problems.length ? label : name.slice(0, 60), problems };
}

module.exports = async ({ github, context, core, wait = (ms) => new Promise((r) => setTimeout(r, ms)) }) => {
  const { owner, repo } = context.repo;
  const issue = context.payload.issue;
  if (!issue || issue.pull_request) return;
  const advent = readAdvent(issue.body);
  if (!advent && !(issue.body || '').includes('### Kata pratiqué')) return core.info('Pas une déclaration de kata.');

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
  const isKnown = (list, login = author) => list.some((p) => p.login.toLowerCase() === login.toLowerCase());
  const names = (list) => list.map((l) => `\`${l}\``).join(', '); // pas de @ : personne n'est notifié

  // Une liste de personnes ne compte que dans l'issue d'un·e jardinier·e : l'auteur peut toujours modifier son texte.
  const hasGroup = issue.body.includes('### Participant·es');
  const isGroup = hasGroup && (labels().includes(LABELS.group) || (await isTrainer(author)));
  const group = isGroup ? readGroup(issue.body, issue.created_at) : undefined;

  const kata = advent ? checkAdvent(advent, issue.created_at) : readKata(issue.body);
  const problems = [...kata.problems, ...(group?.problems ?? [])];

  /** IN-02 : la première demande validée inscrit la personne, ou toutes celles du groupe. Rend le nombre de graines plantées. Réessaie si une autre validation vient d'écrire le fichier. */
  const enroll = async () => {
    for (let attempt = 1; ; attempt++) {
      const { sha, list } = await readParticipants();
      const added = (group ? group.people : [author]).filter((login) => !isKnown(list, login));
      if (!added.length) return 0;
      const since = group ? group.day : issue.created_at.slice(0, 10);
      const next = [...list, ...added.map((login) => ({ login, active: true, since }))];
      try {
        await github.rest.repos.createOrUpdateFileContents({
          owner, repo, path: FILE, sha, message: added.length > 1 ? `Plante ${added.length} graines` : `Plante la graine de ${added[0]}`, content: Buffer.from(serialize(next)).toString('base64'),
        });
        return added.length;
      } catch (e) {
        if (e.status !== 409 || attempt >= 6) throw e;
        await wait(400 * attempt + Math.random() * 600);
      }
    }
  };

  // Le titre de l'issue est le nom du kata : GitHub ne sait pas le reprendre d'un champ du formulaire.
  if (context.eventName === 'issues' && ['opened', 'edited'].includes(context.payload.action)) {
    const title = kata.name && (group ? `${kata.name}, en groupe` : kata.name);
    if (title && title !== issue.title) await github.rest.issues.update({ owner, repo, issue_number: number, title });
    if (group && !labels().includes(LABELS.group)) await addLabel(LABELS.group);
  }

  // Des cases changées après la validation : personne ne les a relues, la déclaration repasse en attente.
  const before = context.payload.changes?.body?.from;
  if (advent && context.payload.action === 'edited' && before !== undefined && labels().includes(LABELS.validated)) {
    const same = String(readAdvent(before)?.chapters) === String(advent.chapters);
    if (!same && !(await isTrainer(sender))) {
      await removeLabel(LABELS.validated);
      await addLabel(LABELS.pending);
      await github.rest.issues.update({ owner, repo, issue_number: number, state: 'open' });
      await comment("⏳ Les chapitres cochés ont changé : cette déclaration repasse en attente. La prochaine fois, fais plutôt une nouvelle déclaration, tes chapitres s'ajoutent.");
    }
    return;
  }

  if (context.eventName === 'issues' && context.payload.action === 'opened') {
    // Le formulaire pose déjà ⏳ ; on le garantit si l'issue a été créée autrement.
    if (!labels().includes(LABELS.pending)) await addLabel(LABELS.pending);
    const { list } = await readParticipants();
    if (group) {
      const fresh = group.people.filter((login) => !isKnown(list, login));
      const lost = [];
      for (const username of fresh) {
        await github.rest.users.getByUsername({ username }).catch((e) => { if (e.status === 404) lost.push(username); });
      }
      await comment([
        `👥 Kata du ${group.day.split('-').reverse().join('/')}, ${group.people.length} personne(s) : ${names(group.people)}.`,
        fresh.length && `🌱 À inscrire : ${names(fresh)}.`,
        lost.length && `🔎 Aucun compte GitHub à ce nom, vérifie l'orthographe : ${names(lost)}.`,
        problems.length ? `⚠️ À corriger dans l'issue avant de valider : ${problems.join(' ; ')}.` : 'Tout est bon ? Pose ✅ et tous leurs arbres poussent.',
      ].filter(Boolean).join('\n\n'));
      return;
    }
    if (hasGroup) await comment('👥 Ce formulaire est réservé aux jardinier·es : cette déclaration ne compte que pour toi.');
    if (problems.length) await comment(`⚠️ Il manque une information : ${problems.join(' ; ')}. Modifie ta déclaration, puis un·e jardinier·e pourra la valider.`);
    if (!isKnown(list)) {
      await addLabel(LABELS.first);
      await comment(`🌱 Bienvenue @${author} ! C'est ta première demande : dès qu'un·e jardinier·e la valide, ta graine est plantée et tu rejoins la forêt.`);
    }
    return;
  }

  if (context.eventName === 'issues' && context.payload.action === 'labeled') {
    const label = context.payload.label.name;
    if (![LABELS.validated, LABELS.toReview].includes(label)) return;

    // SE-09 : seul·es les jardinier·es (droit Triage ou plus) peuvent valider ou renvoyer.
    if (!(await isTrainer(sender))) {
      await removeLabel(label);
      await comment(`⛔ Seul·es les jardinier·es peuvent poser le label « ${label} ».`);
      return;
    }
    // SE-05 : valider.
    if (label === LABELS.validated) {
      if (problems.length) {
        await removeLabel(label);
        await comment(`⚠️ Pas encore : ${problems.join(' ; ')}. Modifie l'issue, puis repose ✅.`);
        return;
      }
      if (group && !labels().includes(LABELS.group)) await addLabel(LABELS.group);
      await removeLabel(LABELS.pending);
      await removeLabel(LABELS.toReview);
      let planted = 0;
      try {
        planted = await enroll();
      } catch (e) {
        // Le site inscrit aussi la personne d'après cette issue : la liste pourra être complétée à la main.
        core.warning(`Inscription de ${group ? 'ce groupe' : author} dans ${FILE} impossible : ${e.message}`);
      }
      if (group) await comment(`🌳 Validé par @${sender} ! ${group.people.length} arbre(s) à jour dans quelques minutes${planted ? `, dont ${planted} nouvelle(s) graine(s)` : ''}.`);
      else await comment(`🌳 Validé par @${sender} ! ${planted ? 'Ta graine est plantée. ' : ''}Ton arbre et tes badges seront à jour dans quelques minutes.`);
      if (issue.state === 'open') await github.rest.issues.update({ owner, repo, issue_number: number, state: 'closed', state_reason: 'completed' });
      return;
    }
    // SE-08 : demander une correction.
    if (label === LABELS.toReview) {
      await removeLabel(LABELS.pending);
      await comment(`🔁 @${author}, un·e jardinier·e te propose une correction (son message est juste au-dessus). Corrige, puis réponds simplement « corrigé ».`);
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
module.exports.readGroup = readGroup;
module.exports.readKata = readKata;
module.exports.readAdvent = readAdvent;
