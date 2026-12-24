import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BASE, KATAS_REPO_URL, REPO_URL, SITE_URL, SOCIAL_IMAGE } from '../config.ts';
import { type Ecoindex, readResult } from '../ecoindex.ts';
import { esc } from '../text.ts';
import { spriteSheet } from './sprites.ts';

export type NavKey = 'foret' | 'arbre' | 'badges' | 'carnet' | 'katas' | 'flashcards' | 'none';

export interface PageOptions {
  /** Chemin relatif à la racine du site, ex. « arbre/camille/ » (« » pour l'accueil). */
  path: string;
  title: string;
  description: string;
  nav: NavKey;
  body: string;
  /** Personne à qui appartient la page : la navigation « Mon… » y reste tant qu'aucun arbre n'est retenu. */
  person?: string;
  /** Cette personne a fini un calendrier de l'Avent : son arbre débloque le thème Codadvent. */
  finisher?: boolean;
  scripts?: string[];
  /** Page cachée : les moteurs de recherche ne la gardent pas. */
  unlisted?: boolean;
  /** Dernière mesure EcoIndex de l'accueil, affichée en pied de page. */
  ecoindex?: Ecoindex;
}

export const THEMES = [
  { id: 'sakura', name: 'Sakura' },
  { id: 'couchant', name: 'Couchant' },
  { id: 'nuit', name: 'Nuit' },
];

/** Appliqué avant l'affichage, donc sans flash (UI-02). */
const THEME_SCRIPT = `(function(){var t,s,u;try{t=localStorage.getItem('codama:theme');s=localStorage.getItem('codama:secret');u=localStorage.getItem('codama:codadvent')}catch(e){}if(['sakura','couchant','nuit'].concat(s?'cartouche':[],u?'codadvent':[]).indexOf(t)<0)t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'nuit':'couchant';document.documentElement.dataset.theme=t;document.documentElement.dataset.js=1})()`;

const ALT = "Codama, « C'est en pratiquant qu'on grandit » : de nuit, un grand bonsaï en pixel art, une branche et un animal par thématique de katas. À son pied, les 8 niveaux du kodama.";

/** Les réseaux sociaux gardent une image selon son adresse : celle-ci change avec le dessin, et l'aperçu suit. */
const IMAGE_URL = `${SITE_URL}${SOCIAL_IMAGE.path}?v=${createHash('sha256').update(readFileSync(SOCIAL_IMAGE.path)).digest('hex').slice(0, 8)}`;

const FAVICON = `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 15' shape-rendering='crispEdges'><path fill='#4d9e3f' d='M2 1h2v1h-2zM5 1h2v1h-2zM8 1h2v1h-2zM1 2h9v1h-9zM2 3h8v1h-8zM3 4h5v1h-5zM5 5h1v1h-1z'/><path fill='#e6ff55' d='M3 6h6v1h-6zM2 7h8v1h-8zM1 8h10v5h-10z'/><path fill='#3a0c22' d='M3 9h1v2h-1zM8 9h1v2h-1zM5 11h2v1h-2zM3 14h1v1h-1zM8 14h1v1h-1z'/><path fill='#b9d62f' d='M1 13h10v1h-10z'/></svg>")}`;

function social(o: PageOptions): string {
  const url = esc(SITE_URL + o.path);
  const image = esc(IMAGE_URL);
  const title = esc(o.path === '' ? 'Codama · le dojo des kodama' : `${o.title} · Codama`);
  return `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Codama">
<meta property="og:locale" content="fr_FR">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="${SOCIAL_IMAGE.width}">
<meta property="og:image:height" content="${SOCIAL_IMAGE.height}">
<meta property="og:image:alt" content="${esc(ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image:alt" content="${esc(ALT)}">`;
}

function header(o: PageOptions): string {
  const link = (key: NavKey, href: string, label: string, mine?: string) =>
    `<a href="${href}"${mine === undefined ? '' : ` data-mine="${mine}"`}${key === o.nav ? ' aria-current="page"' : ''}>${label}</a>`;
  const mine = (key: NavKey, sub: string, label: string) =>
    link(key, o.person ? `${BASE}arbre/${o.person}/${sub}` : `${BASE}moi/#${key}`, label, sub);
  return `<header class="top">
  <a class="logo" href="${BASE}">codama<span>_</span></a>
  <nav aria-label="Navigation principale">${link('foret', BASE, 'La forêt')}${mine('arbre', '', 'Mon arbre')}${mine('badges', 'badges/', 'Mes badges')}${mine('carnet', 'carnet/', 'Mon carnet')}${link('katas', `${BASE}katas/`, 'Les katas')}${link('flashcards', `${BASE}flashcards/`, 'Flashcards')}</nav>
  <label class="liste themes"><span>Thème</span><select aria-label="Thème" autocomplete="off">${THEMES.map((t) => `<option value="${t.id}"${t.id === 'couchant' ? ' selected' : ''}>${t.name}</option>`).join('')}</select></label>
</header>`;
}

/** Le badge EcoIndex, sans script ni image : la note est lue à la construction du site. */
const ecoBadge = ({ grade, url }: Ecoindex = readResult(null)) =>
  `<a class="eco" href="${esc(url)}"><span>Ecoindex<b aria-hidden="true">${grade ?? '?'}</b></span><span class="sr">${grade ? `, note ${grade} pour la page d'accueil` : ', page d\'accueil non mesurée'}</span></a>`;

/** Espaces insécables du français, dans le texte seulement (ni balises, ni code, ni scripts). */
export const typography = (html: string) =>
  html
    .split(/(<(?:pre|script|code|title)[\s\S]*?<\/(?:pre|script|code|title)>|<[^>]+>)/)
    .map((part, i) => (i % 2 ? part : part.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) h\b/g, '$1\u00a0h')))
    .join('');

export function page(o: PageOptions): string {
  const content = typography(`${header(o)}
<main id="contenu">
${o.body}
</main>
<footer><div><a href="${BASE}regles/">Comment jouer</a><a href="${KATAS_REPO_URL}">coda-katas</a><a href="${REPO_URL}">Code du site</a></div>${ecoBadge(o.ecoindex)}</footer>`);
  return `<!doctype html>
<html lang="fr" data-theme="couchant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.path === '' ? 'Codama · le dojo des kodama' : `${o.title} · Codama`)}</title>
<meta name="description" content="${esc(o.description)}">
${o.unlisted ? '<meta name="robots" content="noindex">\n' : ''}${social(o)}
<link rel="icon" href="${FAVICON}">
<link rel="preload" href="${BASE}assets/fonts/lexend.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${BASE}assets/codama.css">
<script>${THEME_SCRIPT}</script>
</head>
<body data-base="${esc(BASE)}"${o.person ? ` data-person="${esc(o.person)}"` : ''}${o.finisher ? ' data-finisher' : ''}>
<a class="skip" href="#contenu">Aller au contenu</a>
${spriteSheet(content)}
<div class="wrap">
${content}
</div>
<script src="${BASE}assets/js/app.js" defer></script>
${(o.scripts ?? []).map((s) => `<script src="${BASE}assets/js/${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}

