// Badge à coller dans un profil GitHub : un SVG par personne, redessiné à chaque construction du site.
// GitHub l'affiche comme une image : tout est dedans, sans feuille de style ni police. Un fichier par thème.
import { SITE_URL } from '../config.ts';
import { esc, plural } from '../text.ts';
import type { Degree, Person, Stage } from '../types.ts';
import { Canvas } from './pixel.ts';
import { kodamaSize, sprites } from './sprites.ts';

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
/** Nuit garde le nom d'origine : il est déjà collé dans des profils. Même règle dans assets/js/app.js. */
export const badgeFile = (theme: string) => (theme === 'nuit' ? 'badge.svg' : `badge-${theme}.svg`);
/** La teinte de même luminosité, comme le filtre du site. */
function tone(color: string, tones: string[]): string {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)) as [number, number, number];
  return tones[Math.min(tones.length - 1, Math.floor(((0.3 * r + 0.59 * g + 0.11 * b) / 255) * tones.length))]!;
}
const SIZE = { width: 340, height: 104 };

export function profileBadge(p: Person, theme = 'nuit'): string {
  const { back, sky, ground, grass, ink, soft, accent, lanterns: colors, tones } = BADGE_COLORS[theme]!;
  const { branches, stage, practices } = p.tree;
  const open = branches.filter((b) => b.degree).length;
  const progress = practices ? `${plural(practices, 'kata')}, ${plural(open, 'branche')} sur ${branches.length}` : 'Premier kata à venir';
  const kodama = new Canvas();
  const grid = sprites.kodama[stage]!;
  kodama.stamp(0, 0, grid.rows, tones ? Object.fromEntries(Object.entries(grid.palette).map(([k, color]) => [k, tone(color, tones)])) : grid.palette);
  const lanterns = branches.map(({ degree }, i) => {
    const [frame, light] = colors[degree];
    return `<path fill="${frame}" d="M${112 + i * 26} 78h16v14h-16z"/><path fill="${light}" d="M${116 + i * 26} 82h8v6h-8z"/>`;
  });
  const label = esc(`Codama, ${p.name} : ${STAGE[stage].toLowerCase()}. ${progress}.`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE.width}" height="${SIZE.height}" viewBox="0 0 ${SIZE.width} ${SIZE.height}" role="img" aria-label="${label}"><title>${label}</title>
<g shape-rendering="crispEdges"><path fill="${back}" d="M0 0h340v104h-340z"/><path fill="${sky}" d="M0 0h92v104h-92z"/><path fill="${ground}" d="M0 78h92v26h-92z"/><path fill="${grass}" d="M0 78h92v2h-92z"/><g transform="translate(${46 - kodamaSize(stage).width} ${87 - kodamaSize(stage).height * 2}) scale(2)">${kodama.toSvg()}</g>${lanterns.join('')}</g>
<g font-family="Lexend,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif" fill="${ink}"><text x="112" y="24" font-size="14" font-weight="700">codama<tspan fill="${accent}">_</tspan></text><text x="112" y="48" font-size="22" font-weight="700">${STAGE[stage]}</text><text x="112" y="67" font-size="14" fill="${soft}">${progress}</text></g>
</svg>
`;
}

const url = (p: Person, file = '') => `${SITE_URL}arbre/${p.key}/${file}`;
/** Le Markdown à coller : le badge, qui mène à l'arbre de la personne. */
export const profileMarkdown = (p: Person, theme = 'nuit') => `[![Mon arbre de katas sur Codama](${url(p, badgeFile(theme))})](${url(p)})`;
