// Badge à coller dans un profil GitHub : un SVG par personne, redessiné à chaque construction du site.
// GitHub l'affiche comme une image : tout est dedans, sans feuille de style, police ni couleur de thème.
import { SITE_URL } from '../config.ts';
import { esc, plural } from '../text.ts';
import type { Degree, Person, Stage } from '../types.ts';
import { Canvas } from './pixel.ts';
import { kodamaId, sprites } from './sprites.ts';

const STAGE: Record<Stage, string> = { graine: 'Graine', pousse: 'Pousse', arbuste: 'Arbuste', arbre: 'Arbre', 'grand-arbre': 'Grand arbre' };
/** Couleurs des lanternes : fermée, bois, laque rouge, or. */
const LANTERN: Record<Degree, [string, string]> = { 0: ['#52619a', '#283459'], 1: ['#a5612f', '#f1c98d'], 2: ['#d93a2b', '#fbe0ae'], 3: ['#f5b82e', '#fff0bd'] };
const SIZE = { width: 340, height: 104 };

export function profileBadge(p: Person): string {
  const { branches, stage, practices } = p.tree;
  const open = branches.filter((b) => b.degree).length;
  const progress = practices ? `${plural(practices, 'kata')}, ${plural(open, 'branche')} sur ${branches.length}` : 'Premier kata à venir';
  const kodama = new Canvas();
  const grid = sprites.kodama[kodamaId(stage).slice('kodama-'.length)]!;
  kodama.stamp(0, 0, grid.rows, grid.palette);
  const lanterns = branches.map(({ degree }, i) => {
    const [frame, light] = LANTERN[degree];
    return `<path fill="${frame}" d="M${112 + i * 26} 78h16v14h-16z"/><path fill="${light}" d="M${116 + i * 26} 82h8v6h-8z"/>`;
  });
  const label = esc(`Codama, ${p.name} : ${STAGE[stage].toLowerCase()}. ${progress}.`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE.width}" height="${SIZE.height}" viewBox="0 0 ${SIZE.width} ${SIZE.height}" role="img" aria-label="${label}"><title>${label}</title>
<g shape-rendering="crispEdges"><path fill="#1b2547" d="M0 0h340v104h-340z"/><path fill="#324482" d="M0 0h92v104h-92z"/><path fill="#3d6b57" d="M0 78h92v26h-92z"/><path fill="#24463a" d="M0 78h92v2h-92z"/><g transform="translate(22 27) scale(4)">${kodama.toSvg()}</g>${lanterns.join('')}</g>
<g font-family="Lexend,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif" fill="#f4f6ff"><text x="112" y="24" font-size="14" font-weight="700">codama<tspan fill="#e6ff55">_</tspan></text><text x="112" y="48" font-size="22" font-weight="700">${STAGE[stage]}</text><text x="112" y="67" font-size="14" fill="#c3cce8">${progress}</text></g>
</svg>
`;
}

const url = (p: Person, file = '') => `${SITE_URL}arbre/${p.key}/${file}`;
/** Le Markdown à coller : le badge, qui mène à l'arbre de la personne. */
export const profileMarkdown = (p: Person) => `[![Mon arbre de katas sur Codama](${url(p, 'badge.svg')})](${url(p)})`;
