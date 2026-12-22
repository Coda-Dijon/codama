// Dessin des arbres : le grand arbre détaillé d'une personne et sa vignette dans la forêt.
import { DEGREES } from '../badges.ts';
import { esc, plural } from '../text.ts';
import type { BranchState, Kata, Tree } from '../types.ts';
import { Canvas } from './pixel.ts';
import { kodamaId, sprites } from './sprites.ts';

const BARK = { o: '#8a3a4c', '+': '#b0596a', '#': '#5e1f33' };
const GREENS = [
  { g: '#8fd12f', d: '#3f8f3a', l: '#d8f552' },
  { g: '#b9cf3a', d: '#74902a', l: '#e9f27e' },
  { g: '#5fc08a', d: '#2b7d5c', l: '#b4ecc4' },
] as const;
const BLOOM = { p: '#ff5c93', y: '#fff3a8' };
const FRUIT = { z: '#52102a', R: '#e8301f', q: '#ffb3a1' };

const PAD = ['....ggggg....', '..ggllggggg..', 'gglllgggggggg', 'ggggggggglggg', 'ggggggggggggg', '.ddddddddddd.', '...ddddddd...'];
const BIG_FLOWER = ['.ppp.', 'ppypp', 'pyyyp', 'ppypp', '.ppp.'];
const SMALL_FLOWER = ['.p.', 'pyp', '.p.'];
const APPLE = ['..z..', '.RRR.', 'RqRRR', 'RRRRR', '.RRR.'];
const BUD = ['.l', 'sg', 's.'];
const LANTERN = ['...r...', '...r...', '..KKK..', 'KwwwwwK', 'KwcccwK', 'KwcccwK', 'KwcccwK', 'KwwwwwK', 'KKKKKKK'];
const LANTERN_COLORS = [{ w: '#a5612f', c: '#f1c98d' }, { w: '#d93a2b', c: '#fbe0ae' }, { w: '#f5b82e', c: '#fff0bd' }];

/** Hauteur d'attache des 8 branches, de bas en haut, en alternant gauche et droite. */
const SLOTS = [152, 146, 121, 116, 90, 84, 61, 55];
const GROUND = 178;
const LEAF = GREENS[0];
const dot = (a: number, b: number, n: number) => (a * 7 + b * 13 + ((a * b) % 5)) % n === 0;

interface Twig {
  kata: string;
  dx: number;
}
interface BranchPlan {
  state: BranchState;
  slot: number;
  left: boolean;
  y: number;
  twigs: Twig[];
  buds: number[];
  length: number;
  rows: number; // rangées d'étiquettes
}

const labelRows = (n: number) => (n <= 3 ? 1 : n <= 5 ? 2 : 3);

/** Place rameaux et bourgeons le long d'une branche, en partant du tronc. */
function plan(state: BranchState, slot: number, lift: number): BranchPlan {
  const count = state.done.length;
  const max = 105;
  const step = count <= 3 ? 40 : Math.floor((max - 35) / (count - 1));
  const twigs = state.done.map((kata, i) => ({ kata, dx: Math.min(35 + i * step, 115) }));
  const last = twigs.at(-1)?.dx ?? 14;
  const spots = [13, 21, 29, 37, 45, 53, 61].map((d) => last + d).filter((d) => d <= 118 && (count > 0 || d <= 75));
  if (step >= 22) twigs.slice(0, -1).forEach((t) => spots.push(t.dx + 18, ...(step >= 40 ? [t.dx + 25] : [])));
  const buds = spots.slice(0, state.todo.length);
  return {
    state, slot, twigs, buds,
    left: slot % 2 === 0,
    y: SLOTS[slot]! - lift,
    length: Math.max(last, ...buds) + 6,
    rows: labelRows(count),
  };
}

const rise = (dx: number) => Math.round(dx * 0.16);
/** Une colonne x de la branche, à dx pixels du tronc. */
const columnX = (b: BranchPlan, dx: number) => (b.left ? 170 - dx : 170 + dx);

function drawBranch(c: Canvas, b: BranchPlan) {
  for (let dx = 0; dx <= b.length; dx++) {
    const thick = dx < 30 ? 5 : dx < b.length - 14 ? 4 : 2;
    const x = columnX(b, dx);
    const top = b.y - rise(dx);
    for (let j = 0; j < thick; j++) c.set(x, top + j, j === thick - 1 ? BARK['#'] : j === 0 && dot(dx, b.slot + 1, 11) ? BARK['+'] : BARK.o);
  }
}

function drawTwig(c: Canvas, b: BranchPlan, twig: Twig, index: number, kind: 'leaf' | 'flower' | 'fruit') {
  const x = columnX(b, twig.dx);
  const foot = b.y - rise(twig.dx);
  const dense = b.twigs.length > 3;
  const lift = dense ? (index % 2 ? 17 : 11) : 0;
  const stalk = dense ? lift - 5 : 8;
  c.rect(x - 1, foot - stalk, 1, stalk + 1, BARK.o);
  c.rect(x, foot - stalk, 1, stalk + 1, BARK['#']);
  const palette = { ...LEAF, ...BLOOM, ...FRUIT };
  if (dense) {
    c.stamp(x - 7, foot - lift, PAD, palette);
    if (kind === 'flower') c.stamp(x - 3, foot - lift + 1, BIG_FLOWER, palette);
    if (kind === 'fruit') c.stamp(x - 3, foot - lift + 3, APPLE, palette);
    return;
  }
  for (let i = 0; i < 6; i++) c.set(x + (b.left ? 3 + i : -4 - i), foot - 2 - i, BARK['#']);
  if (kind === 'leaf') {
    c.stamp(x - 13, foot - 13, PAD, palette);
    c.stamp(x - 1, foot - 13, PAD, palette);
    c.stamp(x - 7, foot - 18, PAD, palette);
    return;
  }
  c.stamp(x - 14, foot - 14, PAD, palette);
  c.stamp(x + 2, foot - 14, PAD, palette);
  c.stamp(x - 10, foot - 19, PAD, palette);
  c.stamp(x - 1, foot - 19, PAD, palette);
  if (kind === 'flower') {
    c.stamp(x - 6, foot - 16, BIG_FLOWER, palette);
    c.stamp(x + 5, foot - 12, SMALL_FLOWER, palette);
  } else {
    c.stamp(x - 7, foot - 11, APPLE, palette);
    c.stamp(x + 5, foot - 12, APPLE, palette);
  }
}

function drawTrunk(c: Canvas, top: number, young: boolean) {
  const [thin, thick] = young ? [3, 7] : [4, 11];
  const end = young ? GROUND + 1 : 172;
  for (let y = top; y < end; y++) {
    const w = thin! + Math.round(((thick! - thin!) * (y - top)) / (GROUND - top));
    const x0 = 171 - Math.floor(w / 2);
    const shade = Math.max(1, Math.round(w * 0.38));
    for (let i = 0; i < w; i++) {
      const grain = i === 1 ? BARK['+'] : i >= w - shade || (w > 6 && i === 4 && y % 23 < 15) ? BARK['#'] : BARK.o;
      c.set(x0 + i, y, grain);
    }
  }
  if (young) [1, 2, 4, 7].forEach((e, j) => { c.rect(168 - e, GROUND - 2 + j, e, 1, BARK.o); c.rect(174, GROUND - 2 + j, e, 1, BARK['#']); });
  else c.stamp(138, 172, sprites.roots.rows, sprites.roots.palette);
}

const text = (x: number, y: number, size: number, anchor: string, content: string, weight = 400) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(content)}</text>`;

export function bigTree(tree: Tree, katas: Kata[], label: string): string {
  const short = new Map(katas.map((k) => [k.id, k.short]));
  // Une branche très fournie a plusieurs rangées d'étiquettes : tout ce qui est au-dessus d'elle remonte.
  let lift = 0;
  const plans = tree.branches.map((state, slot) => {
    if (slot % 2 === 0) lift += (labelRows(Math.max(state.done.length, tree.branches[slot + 1]?.done.length ?? 0)) - 1) * 8;
    return plan(state, slot, lift);
  });
  const open = plans.filter((p) => p.state.degree > 0);
  const young = open.length < 3;
  // Un jeune arbre n'a que ses branches ouvertes ; les huit noms restent écrits de chaque côté.
  const drawn = young ? open : plans;
  const c = new Canvas();

  if (open.length) {
    const highest = Math.min(...drawn.map((p) => p.y));
    const top = young ? Math.max(highest - 62, 36 - lift) : highest - 25;
    drawTrunk(c, top, young);
    drawn.forEach((b) => drawBranch(c, b));
    drawn.forEach((b) => b.twigs.forEach((t, i) => drawTwig(c, b, t, i, tree.katas[t.kata]!)));
    drawn.forEach((b) => {
      b.buds.forEach((dx) => c.stamp(columnX(b, dx) + (b.left ? -1 : 0), b.y - rise(dx) - 3, BUD, { l: LEAF.l, g: LEAF.g, s: '#4d9e3f' }, !b.left));
      if (b.state.degree) c.stamp(b.left ? 152 : 182, b.y + 1, LANTERN, { r: '#d93a2b', K: '#3a0c22', ...LANTERN_COLORS[b.state.degree - 1]! });
    });
    if (young) [[158, 5], [170, 5], [164, 0]].forEach(([x, y]) => c.stamp(x!, top - 9 + y!, PAD, LEAF));
    else c.stamp(138, top - 14, sprites.crown.rows, sprites.crown.palette);
  } else {
    // La graine : un petit monticule, là où poussera le tronc.
    [2, 4, 8, 12, 16, 18].forEach((w, j) => c.rect(171 - w / 2, GROUND - 5 + j, w, 1, j % 3 === 1 ? '#a5612f' : '#8a4d22'));
    c.stamp(169, GROUND - 8, BUD, { l: LEAF.l, g: LEAF.g, s: '#4d9e3f' });
  }
  const kodama = sprites.kodama[kodamaId(tree.stage).slice('kodama-'.length)]!;
  kodama.rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== '.' && c.rect(252 + x * 2, 158 + y * 2, 2, 2, kodama.palette[ch]!)));

  const cards: string[] = [];
  const words: string[] = [];
  for (const b of plans) {
    if (drawn.includes(b))
      b.twigs.forEach((t, i) => {
        const name = short.get(t.kata) ?? t.kata;
        const dense = b.rows > 1;
        const w = dense ? name.length * 1.95 + 3 : name.length * 2.23 + 5.1;
        const x = columnX(b, t.dx);
        const y = b.y - rise(t.dx) + 5 + (i % b.rows) * 7;
        cards.push(`<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="6.4"/>`);
        words.push(text(x, y + 4.6, dense ? 3.4 : 3.9, 'middle', name, 600));
      });
    const [x, anchor] = b.left ? [5, 'start'] : [335, 'end'];
    const y = b.y - 14;
    const total = b.state.done.length + b.state.todo.length;
    words.push(
      `<g data-branch="${b.state.branch.id}">${text(x, y, 5.2, anchor, b.state.branch.title, 700)}${text(x, y + 5.2, 3.9, anchor, DEGREES[b.state.degree])}${text(x, y + 10, 3.9, anchor, `${b.state.done.length} sur ${total}`)}</g>`,
    );
  }
  return `<svg class="tree" viewBox="0 ${-lift} 340 ${204 + lift}" role="img" aria-label="${esc(label)}"><use href="#bg-scene" width="340" height="204"/><g shape-rendering="crispEdges">${c.toSvg()}</g><g class="tags">${cards.join('')}</g><g class="words">${words.join('')}</g></svg>`;
}

const SMALL_PAD = ['...ggg...', '.ggllggg.', 'gllgggggg', 'ggggggggg', '..ddddd..'];

/** Vignette de la forêt : une branche par thématique ouverte, un ou plusieurs coussins de feuilles. */
export function smallTree(tree: Tree, seed: string): string {
  const c = new Canvas();
  const tint = GREENS[[...seed].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 997, 7) % GREENS.length]!;
  const open = tree.branches.filter((b) => b.degree > 0);
  if (!open.length) {
    [1, 3, 5, 7, 5, 3].forEach((w, j) => c.rect(30 - (w - 1) / 2, 50 + j, w, 1, j % 2 ? '#8a4d22' : '#a5612f'));
  } else {
    const top = 47 - 5 * (open.length - 1);
    const bottom = 2 + Math.ceil(open.length / 3);
    for (let y = top - 6; y < 56; y++) {
      const w = Math.min(bottom, 2 + Math.floor((y - top + 6) / 14)) + (y >= 54 ? 2 : 0);
      const x0 = 31 - Math.ceil(w / 2) - (y >= 54 ? 0 : 0);
      for (let i = 0; i < w; i++) c.set(x0 + i, y, i === w - 1 ? BARK['#'] : BARK.o);
    }
    open.forEach((b, i) => {
      const left = i % 2 === 0;
      const y = 47 - 5 * i;
      const side = (dx: number) => (left ? 29 - dx : 32 + dx);
      for (let dx = 0; dx <= 9; dx++) c.set(side(dx), y - Math.ceil(dx / 2.4), BARK.o);
      const kinds = b.done.map((k) => tree.katas[k]!);
      const count = Math.min(3, b.done.length + (b.flowers ? 1 : 0));
      const pads = [[0, 0], [4, 3], [9, 4]].slice(0, count).reverse();
      const at = ([dx, dy]: number[]) => [left ? 11 - dx! : 40 + dx!, y - 10 - dy!] as const;
      pads.forEach((p) => c.stamp(...at(p), SMALL_PAD, tint));
      if (kinds.includes('flower')) c.stamp(at([count > 1 ? 4 : 0, count > 1 ? 3 : 0])[0] + 3, y - 10 - (count > 1 ? 2 : -1), SMALL_FLOWER, BLOOM);
      if (kinds.includes('fruit')) c.rect(at([count > 2 ? 9 : 0, 0])[0] + 4, y - 10 - (count > 2 ? 2 : -2), 2, 2, FRUIT.R);
    });
    c.stamp(24, top - 13, PAD, tint);
  }
  return `<svg class="px card-tree" viewBox="0 0 60 64" aria-hidden="true"><use href="#bg-card" width="60" height="64"/><g shape-rendering="crispEdges">${c.toSvg()}</g><use href="#${kodamaId(tree.stage)}" x="43" y="48" width="9" height="11.25"/></svg>`;
}

/** Équivalent texte de l'arbre (UI-03). */
export const describeTree = (name: string, tree: Tree, when: string) =>
  `Arbre de ${name}, ${when} : ${plural(tree.branches.filter((b) => b.degree).length, 'branche ouverte', 'branches ouvertes')}, ${plural(Object.keys(tree.katas).length, 'kata pratiqué', 'katas pratiqués')}`;
