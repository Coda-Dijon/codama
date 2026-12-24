import type { Kata } from './types.ts';

/** owner/repo du repo central (fourni par GitHub Actions, sinon valeur par défaut). */
export const REPO = process.env.GITHUB_REPOSITORY ?? 'Coda-Dijon/codama';
export const REPO_URL = `https://github.com/${REPO}`;
/** Préfixe des URL du site : /codama/ sur GitHub Pages, / en local (BASE_PATH=/). */
export const BASE = process.env.BASE_PATH ?? `/${REPO.split('/')[1]}/`;
/** URL publique du site (les balises de partage exigent des URL absolues). */
export const SITE_URL = process.env.SITE_URL ?? `https://${REPO.split('/')[0]!.toLowerCase()}.github.io/${REPO.split('/')[1]}/`;
export const SOCIAL_IMAGE = { path: 'assets/social-preview.png', width: 1280, height: 640 };

/** Dépôt qui porte le catalogue : c'est le seul endroit où il s'écrit (KA-01). */
export const KATAS_REPO_URL = 'https://github.com/Coda-Dijon/coda-katas';
export const KATAS_README_URL = 'https://raw.githubusercontent.com/Coda-Dijon/coda-katas/main/README.md';

export const LABELS = {
  pending: '⏳ en attente',
  validated: '✅ validé',
  toReview: '🔁 à revoir',
  first: '🌱 première demande',
  host: '🎤 animer',
  /** Posé par le bot, seulement si un·e jardinier·e a ouvert l'issue : sans lui, la liste des personnes est ignorée. */
  group: '👥 groupe',
} as const;

/** Titres des champs des formulaires d'issue : ils reviennent tels quels dans le corps de l'issue. */
export const FIELDS = {
  kata: 'Kata pratiqué',
  outside: 'Nom du kata hors catalogue',
  category: 'Catégorie du kata hors catalogue',
  part: 'Épisode ou étape',
  partners: 'Binôme',
  hosted: 'As-tu animé ce kata ?',
  learned: "Qu'est-ce que j'ai principalement appris ?",
  code: 'Lien vers ton code',
  // Formulaire des jardinier·es, pour tout un groupe.
  group: 'Participant·es',
  day: 'Date du kata',
  hosts: 'Animé par',
} as const;

/** Cases du calendrier de l'Avent : l'année est dans le titre du champ, le numéro dans chaque case. */
export const adventField = (year: number) => `Chapitres terminés (${year})`;
export const adventUrl = (year: number) => issueUrl(`avent-${year}.yml`, {});

/** Champs retirés des formulaires : les anciennes issues les contiennent encore, et leur réponse ne doit pas déborder sur le champ d'avant. */
export const RETIRED_FIELDS = ['Ta promo', 'Promo des nouvelles personnes'];

/** Choix de la liste des katas, pour un kata absent de coda-katas : son nom et sa catégorie suivent. */
export const OTHER_KATA = 'Autre kata (hors catalogue)';

const issueUrl = (template: string, params: Record<string, string | undefined>) => {
  const query = Object.entries(params)
    .filter(([, v]) => v)
    .map(([k, v]) => `&${k}=${encodeURIComponent(v!)}`)
    .join('');
  return `${REPO_URL}/issues/new?template=${template}${query}`;
};

/** Formulaire de déclaration d'un kata. */
export const REQUEST_URL = issueUrl('kata.yml', {});
export const hostUrl = (kata: Kata) => issueUrl('animer.yml', { title: `[Animer] ${kata.title}`, kata: kata.title });

/** La page d'un kata sur le site. */
export const kataUrl = (id: string) => `${BASE}katas/${id}/`;
/** Un chapitre du calendrier de l'Avent, sur son site. */
export const chapterUrl = (edition: { url: string }, n: number) => `${edition.url}?day=${n}`;
