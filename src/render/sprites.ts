// Sprites en pixel art (data/sprites.json), servis une seule fois par page sous forme de <symbol>.
import { readFileSync } from 'node:fs';
import type { Stage } from '../types.ts';
import { esc } from '../text.ts';
import { Canvas, paint } from './pixel.ts';

export interface Grid {
  palette: Record<string, string>;
  rows: string[];
}
interface Charm extends Grid {
  bag: Record<string, string>;
}
interface SpriteFile {
  motifs: Record<string, Grid>;
  ema: Record<'wood' | 'red' | 'gold' | 'locked', Grid>;
  omamori: Record<string, Charm>;
  omamoriBase: Grid;
  kodama: Record<string, Grid>;
  icons: Record<string, Grid>;
  /** Le logo des jardinier·es : un kodama en chapeau de paille, avec son arrosoir. */
  jardinier: Grid;
  /** Le calendrier de l'Avent : un sapin et ses ampoules. */
  avent: Grid;
  scene: { layers: [string, string][]; grass: string };
  card: { layers: [string, string][] };
}

export const sprites = JSON.parse(readFileSync('data/sprites.json', 'utf8')) as SpriteFile;

const SHADOW = 'var(--l4)';
const LOCKED: Record<string, string> = { disc: 'var(--disc)', bag: 'var(--l1)', cord: 'var(--l3)', trim: 'var(--l3)', line: 'var(--l5)' };
const flat = (g: Grid, color: string) => Object.fromEntries(Object.keys(g.palette).map((k) => [k, color]));
const layers = (list: [string, string][]) => list.map(([c, d]) => `<path ${paint(c)} d="${d}"/>`).join('');

interface Symbol {
  viewBox: string;
  body: string;
}

const draw = (viewBox: string, build: (c: Canvas) => void): Symbol => {
  const canvas = new Canvas();
  build(canvas);
  return { viewBox, body: canvas.toSvg() };
};
const grid = (g: Grid, viewBox: string, x = 0, y = 0) => draw(viewBox, (c) => c.stamp(x, y, g.rows, g.palette));

/** Un identifiant de symbole → son dessin. « ema-tdd-gold », « charm-petits-pas », « kodama-pousse »… */
function resolve(id: string): Symbol {
  const [family, ...rest] = id.split('-');
  const name = rest.join('-');
  if (family === 'icon') {
    const g = sprites.icons[name]!;
    return name === 'mirror' ? grid(g, '0 0 20 18') : grid(g, name === 'bud' ? '0 0 7 7' : '0 0 13 11');
  }
  // Le cadre part toujours de 0 : <use> pose le dessin à cet endroit, et un autre départ le décalerait hors du cadre.
  if (family === 'motif') return grid(sprites.motifs[name]!, '0 0 20 18', -4, 0);
  if (id === 'jardinier' || id === 'avent') return grid(sprites[id], `0 0 ${sprites[id].rows[0]!.length} ${sprites[id].rows.length}`);
  if (family === 'kodama') { const g = sprites.kodama[name]!; return grid(g, `0 0 ${g.rows[0]!.length} ${g.rows.length}`); }
  if (family === 'ema') {
    const [, motif, finish] = name.match(/^(.+)-(wood|red|gold|locked)$/) as unknown as [string, string, keyof SpriteFile['ema']];
    const frame = sprites.ema[finish];
    const m = sprites.motifs[motif]!;
    return draw('0 0 34 32', (c) => {
      c.stamp(0, 0, frame.rows, frame.palette);
      // Le motif déborde un peu de la plaque : on le rogne à l'intérieur du cadre.
      m.rows.forEach((row, y) =>
        [...row].forEach((ch, x) => {
          if (ch !== '.' && x + 3 >= 5 && x + 3 <= 28) c.set(x + 3, y + 10, finish === 'locked' ? SHADOW : m.palette[ch]!);
        }),
      );
    });
  }
  if (family === 'charm') {
    const locked = name.endsWith('-locked');
    const charm = sprites.omamori[name.replace(/-locked$/, '')]!;
    const colors = locked ? LOCKED : charm.bag;
    const base = sprites.omamoriBase;
    return draw('0 0 26 34', (c) => {
      c.stamp(0, 0, base.rows, Object.fromEntries(Object.entries(base.palette).map(([k, v]) => [k, colors[v]!])));
      c.stamp(0, 0, charm.rows, locked ? flat(charm, SHADOW) : charm.palette);
    });
  }
  if (id === 'bg-scene') return { viewBox: '0 0 340 204', body: scene() };
  if (id === 'bg-card') {
    return {
      viewBox: '0 0 60 64',
      body: `${sky(60, 64, [18, 36])}${layers(sprites.card.layers)}<path style="fill:var(--strip)" d="M0 54h60v10h-60z"/><path style="fill:var(--fl2)" d="M0 54h60v1h-60z"/>`,
    };
  }
  throw new Error(`Sprite inconnu : ${id}`);
}

const sky = (w: number, h: number, [a, b]: [number, number]) =>
  `<path style="fill:var(--s1)" d="M0-60h${w}v${a + 60}h-${w}z"/><path style="fill:var(--s2)" d="M0 ${a}h${w}v${b - a}h-${w}z"/><path style="fill:var(--s3)" d="M0 ${b}h${w}v${h - b}h-${w}z"/>`;

/** Brins d'herbe de chaque côté des touffes. */
const GRASS = [28, 44, 96, 118, 214, 232, 300, 322].map((x) => `M${x - 3} 176h1v1h-1zM${x + 3} 176h1v1h-1zM${x - 2} 177h1v1h-1zM${x + 2} 177h1v1h-1z`).join('');

function scene(): string {
  // Ordre de la maquette : collines, sol, joints du plancher, nuages, puis herbes.
  const [far, near, joints, clouds] = sprites.scene.layers as [string, string][];
  return `${sky(340, 204, [60, 121])}${layers([far!, near!])}<path style="fill:var(--fl)" d="M0 178h340v26h-340z"/><path style="fill:var(--fl2)" d="M0 178h340v1h-340z"/>${layers([joints!, clouds!])}${layers([['#2e7a34', sprites.scene.grass], ['#4d9e3f', GRASS]])}`;
}

/** Insère un sprite. Sans `label`, il est décoratif (le texte voisin dit déjà tout). */
export function sprite(id: string, width: number, label?: string, className = ''): string {
  const { viewBox } = cached(id);
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
  return `<svg class="px${className ? ` ${className}` : ''}" viewBox="${viewBox}" ${a11y} style="width:${width}px"><use href="#${id}"/></svg>`;
}

/** Un dessin complet, sans renvoi vers la feuille de la page : pour ce qui se charge après elle. */
export function drawing(id: string, width: number): string {
  const { viewBox, body } = cached(id);
  return `<svg class="px" viewBox="${viewBox}" aria-hidden="true" style="width:${width}px"><g shape-rendering="crispEdges">${body}</g></svg>`;
}

const cache = new Map<string, Symbol>();
const cached = (id: string) => {
  if (!cache.has(id)) cache.set(id, resolve(id));
  return cache.get(id)!;
};

export function symbol(id: string, name = id): string {
  const { viewBox, body } = cached(id);
  return `<symbol id="${name}" viewBox="${viewBox}" overflow="visible"><g shape-rendering="crispEdges">${body}</g></symbol>`;
}

/** Définitions des sprites utilisés dans la page, une fois chacun. */
export function spriteSheet(html: string): string {
  const ids = [...new Set([...html.matchAll(/<use href="#([\w-]+)"/g)].map((m) => m[1]!))];
  if (!ids.length) return '';
  return `<svg width="0" height="0" class="sheet" aria-hidden="true" focusable="false">${ids.map((id) => symbol(id)).join('')}</svg>`;
}

export const kodamaId = (stage: Stage) => `kodama-${stage}`;
export const kodamaSize = (stage: Stage) => ({ width: sprites.kodama[stage]!.rows[0]!.length, height: sprites.kodama[stage]!.rows.length });
