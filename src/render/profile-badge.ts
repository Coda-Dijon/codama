// Badge à coller dans un profil GitHub : un SVG par personne, redessiné à chaque construction du site.
// GitHub l'affiche comme une image : tout est dedans, sans feuille de style ni police. Un fichier par thème.
import { SITE_URL } from '../config.ts';
import { esc, plural } from '../text.ts';
import type { Advent, Degree, Person, Stage } from '../types.ts';
import { Canvas } from './pixel.ts';
import { type Grid, sprites } from './sprites.ts';

const STAGE: Record<Stage, string> = { 'graine': 'Graine', 'pousse': 'Pousse', 'jeune-plant': 'Jeune plant', 'arbuste': 'Arbuste', 'arbuste-en-fleur': 'Arbuste en fleur', 'arbre': 'Arbre', 'grand-arbre': 'Grand arbre', 'arbre-ancien': 'Arbre ancien' };
type Lantern = [frame: string, light: string];
interface Colors {
  back: string; sky: string; ground: string; grass: string; ink: string; soft: string; accent: string;
  /** Lanternes : fermée, bois, laque rouge, or. */
  lanterns: Record<Degree, Lantern>;
  /** Du plus sombre au plus clair : le kodama n'utilise que ces teintes. */
  tones?: string[];
}
const lit = { 1: ['#a5612f', '#f1c98d'], 2: ['#d93a2b', '#fbe0ae'], 3: ['#f5b82e', '#fff0bd'] } satisfies Record<number, Lantern>;
/** Les couleurs du site, thème par thème. */
export const BADGE_COLORS: Record<string, Colors> = {
  nuit: { back: '#1b2547', sky: '#324482', ground: '#3d6b57', grass: '#24463a', ink: '#f4f6ff', soft: '#c3cce8', accent: '#e6ff55', lanterns: { 0: ['#52619a', '#283459'], ...lit } },
  couchant: { back: '#ffc48f', sky: '#ffe3b8', ground: '#b9713a', grass: '#7d4420', ink: '#3a0c22', soft: '#6b2c22', accent: '#b8371f', lanterns: { 0: ['#c08a66', '#fbeee2'], ...lit } },
  sakura: { back: '#f9dde2', sky: '#d5e8f6', ground: '#cdd59a', grass: '#77914c', ink: '#3a0c22', soft: '#7a3a50', accent: '#c23a69', lanterns: { 0: ['#c090a0', '#f8eaee'], ...lit } },
  cartouche: {
    back: '#e3eeff', sky: '#a9c8f8', ground: '#7fa8ee', grass: '#2f55b8', ink: '#101c48', soft: '#1f3878', accent: '#1a3f9c',
    lanterns: { 0: ['#a9c8f8', '#eaf3ff'], 1: ['#2f55b8', '#7fa8ee'], 2: ['#2f55b8', '#eaf3ff'], 3: ['#101c48', '#eaf3ff'] }, tones: ['#101c48', '#2f55b8', '#7fa8ee', '#eaf3ff'],
  },
};
/** Le thème du calendrier de l'Avent. Réservé aux finishers et aux jardinier·es : il n'est pas dans BADGE_COLORS. */
export const CODADVENT = 'codadvent';
const CODADVENT_COLORS: Colors = { back: '#06131f', sky: '#0b2a45', ground: '#1e4f7a', grass: '#6ecbff', ink: '#e6f6ff', soft: '#a9cfe6', accent: '#6ecbff', lanterns: { 0: ['#1e4f7a', '#06131f'], ...lit }, tones: ['#020814', '#1e4f7a', '#6ecbff', '#e6f6ff'] };
/** Les ampoules de la guirlande, dans l'ordre. */
export const BULBS = ['#ff5a4d', '#ffd24a', '#6ecbff', '#8fd12f'];
/** Les thèmes du badge des jardinier·es : tous, sans rien avoir à débloquer. */
export const GARDENER_THEMES = [...Object.keys(BADGE_COLORS), CODADVENT];
/** Nuit garde le nom d'origine : il est déjà collé dans des profils. Même règle dans assets/js/app.js. */
export const badgeFile = (theme: string) => (theme === 'nuit' ? 'badge.svg' : `badge-${theme}.svg`);
/** La teinte de même luminosité, comme le filtre du site. */
function tone(color: string, tones: string[]): string {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)) as [number, number, number];
  return tones[Math.min(tones.length - 1, Math.floor(((0.3 * r + 0.59 * g + 0.11 * b) / 255) * tones.length))]!;
}
const SIZE = { width: 340, height: 104 };

/** Le cadre commun : un personnage à gauche, un titre, une ligne de texte et une frise de petits dessins. */
function frame(theme: string, o: { label: string; title: string; line: string; character: Grid; upsideDown?: true; count?: number; frieze: (x: number, i: number, colors: Colors) => string }): string {
  const colors = theme === CODADVENT ? CODADVENT_COLORS : BADGE_COLORS[theme]!;
  const { back, sky, ground, grass, ink, soft, accent, tones } = colors;
  const { rows, palette } = o.character;
  const drawn = new Canvas();
  drawn.stamp(0, 0, rows, tones ? Object.fromEntries(Object.entries(palette).map(([k, color]) => [k, tone(color, tones)])) : palette);
  const label = esc(o.label);
  const { count = 8 } = o;
  const frieze = Array.from({ length: count }, (_, i) => o.frieze(112 + i * (count > 8 ? 25 : 26), i, colors)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE.width}" height="${SIZE.height}" viewBox="0 0 ${SIZE.width} ${SIZE.height}" role="img" aria-label="${label}"><title>${label}</title>
<g shape-rendering="crispEdges"><path fill="${back}" d="M0 0h340v104h-340z"/>${o.upsideDown ? '<g transform="matrix(1 0 0 -1 0 104)">' : ''}<path fill="${sky}" d="M0 0h92v104h-92z"/><path fill="${ground}" d="M0 78h92v26h-92z"/><path fill="${grass}" d="M0 78h92v2h-92z"/><g transform="translate(${46 - rows[0]!.length} ${87 - rows.length * 2}) scale(2)">${drawn.toSvg()}</g>${o.upsideDown ? '</g>' : ''}${frieze}</g>
<g font-family="Lexend,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif" fill="${ink}"><text x="112" y="24" font-size="14" font-weight="700">codama<tspan fill="${accent}">_</tspan></text><text x="112" y="48" font-size="22" font-weight="700">${o.title}</text><text x="112" y="67" font-size="14" fill="${soft}">${o.line}</text></g>
</svg>
`;
}

export function profileBadge(p: Person, theme = 'nuit'): string {
  const { branches, stage, practices } = p.tree;
  const open = branches.filter((b) => b.degree).length;
  const chapters = p.advent.reduce((n, a) => n + a.chapters.length, 0);
  const progress = !practices && chapters ? `${plural(chapters, 'chapitre')} de l'Avent` : practices ? `${plural(practices, 'kata')}, ${plural(open, 'branche')} sur ${branches.length}` : 'Premier kata à venir';
  return frame(theme, {
    label: `Codama, ${p.name} : ${STAGE[stage].toLowerCase()}. ${progress}.`,
    title: STAGE[stage],
    line: progress,
    character: sprites.kodama[stage]!,
    count: branches.length,
    frieze: (x, i, { lanterns }) => {
      const [edge, light] = lanterns[branches[i]!.degree];
      return `<path fill="${edge}" d="M${x} 78h16v14h-16z"/><path fill="${light}" d="M${x + 4} 82h8v6h-8z"/>`;
    },
  });
}

/** La guirlande allumée, ampoule après ampoule. */
const garland = (x: number, i: number) => `<path fill="#1e4f7a" d="M${x} 78h26v2h-26zM${x + 5} 80h4v3h-4z"/><path fill="${BULBS[i % BULBS.length]}" d="M${x + 3} 83h8v8h-8z"/>`;

/** Le badge des finishers : leur kodama du moment, la tête en bas, et la guirlande allumée. */
export function finisherBadge(p: Person, { edition }: Advent): string {
  return frame(CODADVENT, {
    label: `Codama, ${p.name} : finisher du ${edition.title}.`,
    title: 'Finisher',
    line: edition.title,
    character: sprites.kodama[p.tree.stage]!,
    upsideDown: true,
    frieze: garland,
  });
}

/** Le badge des jardinier·es : le même pour tout le monde, sans nom, avec les chiffres de la forêt. En Codadvent, tout est à l'envers, comme sur le site. */
export function gardenerBadge(trees: number, katas: number, theme = 'nuit'): string {
  const line = trees ? `${plural(trees, 'arbre')}, ${plural(katas, 'kata')}` : 'La forêt attend sa première graine';
  return frame(theme, {
    label: `Codama, jardinier·e de la forêt. ${line}.`,
    title: 'Jardinier·e',
    line,
    character: sprites.jardinier,
    ...(theme === CODADVENT ? { upsideDown: true } : {}),
    frieze: (x, i, { tones }) => {
      if (theme === CODADVENT) return garland(x, i);
      const [leaves, trunk] = ['#4d9e3f', '#a5612f'].map((c) => (tones ? tone(c, tones) : c));
      return `<path fill="${leaves}" d="M${x + 4} 76h8v2h4v6h-16v-6h4z"/><path fill="${trunk}" d="M${x + 6} 84h4v8h-4z"/>`;
    },
  });
}

const url = (p: Person, file = '') => `${SITE_URL}arbre/${p.key}/${file}`;
/** Le Markdown à coller : le badge, qui mène à l'arbre de la personne. */
export const profileMarkdown = (p: Person, theme = 'nuit') => `[![Mon arbre de katas sur Codama](${url(p, badgeFile(theme))})](${url(p)})`;
/** Celui des jardinier·es mène à la forêt. */
export const gardenerMarkdown = (theme = 'nuit') => `[![Jardinier·e de la forêt Codama](${SITE_URL}jardinier/${badgeFile(theme)})](${SITE_URL})`;
