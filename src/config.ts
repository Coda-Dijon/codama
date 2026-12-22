import type { Kata, Session } from './types.ts';

/** owner/repo du repo central (fourni par GitHub Actions, sinon valeur par défaut). */
export const REPO = process.env.GITHUB_REPOSITORY ?? 'Coda-Dijon/codama';
export const REPO_URL = `https://github.com/${REPO}`;
/** Préfixe des URL du site : /codama/ sur GitHub Pages, / en local (BASE_PATH=/). */
export const BASE = process.env.BASE_PATH ?? `/${REPO.split('/')[1]}/`;
/** URL publique du site (QR code et balises de partage : elles exigent des URL absolues). */
export const SITE_URL = process.env.SITE_URL ?? `https://${REPO.split('/')[0]!.toLowerCase()}.github.io/${REPO.split('/')[1]}/`;
export const SOCIAL_IMAGE = { path: 'assets/social-preview.png', width: 1280, height: 640 };

/** Dépôt qui porte le catalogue : c'est le seul endroit où il s'écrit (KA-01). */
export const KATAS_REPO_URL = 'https://github.com/Coda-Dijon/coda-katas';
export const KATAS_README_URL = 'https://raw.githubusercontent.com/Coda-Dijon/coda-katas/main/README.md';

export const PROMOS = ['B1', 'B2', 'B3', 'M1', 'M2'];
export const DEFAULT_LANGUAGES = ['C', 'C#', 'Java', 'JavaScript', 'PHP', 'Python', 'TypeScript'];

export const LABELS = {
  pending: '⏳ en attente',
  validated: '✅ validé',
  toReview: '🔁 à revoir',
  first: '🌱 première demande',
  hidden: '🔮 badge caché',
  host: '🎤 animer',
} as const;

/** Titres des champs des formulaires d'issue : ils reviennent tels quels dans le corps de l'issue. */
export const FIELDS = {
  kata: 'Kata pratiqué',
  session: 'Séance',
  part: 'Épisode ou étape',
  language: 'Langage',
  partners: 'Binôme',
  gestures: 'Gestes pratiqués',
  learned: 'Une chose apprise',
  code: 'Lien vers ton code',
  promo: 'Ta promo',
  rules: 'Extensions terminées',
  tests: 'Nombre de tests',
  commits: 'Nombre de commits',
  source: 'Ton code',
  wouldNot: "Qu'est-ce que je ne ferais plus aujourd'hui ?",
} as const;

const issueUrl = (template: string, params: Record<string, string | undefined>) => {
  const query = Object.entries(params)
    .filter(([, v]) => v)
    .map(([k, v]) => `&${k}=${encodeURIComponent(v!)}`)
    .join('');
  return `${REPO_URL}/issues/new?template=${template}${query}`;
};

export const NEW_REQUEST_URL = issueUrl('kata.yml', {});
export const hostUrl = (kata: Kata) => issueUrl('animer.yml', { title: `[Animer] ${kata.title}`, kata: kata.title });
/** File d'attente du formateur, éventuellement limitée à une séance (le titre des demandes porte la date). */
export const queueUrl = (session?: Session) =>
  `${REPO_URL}/issues?q=${encodeURIComponent(`is:open label:"${LABELS.pending}" sort:created-asc${session ? ` in:title ${session.date}` : ''}`)}`;
