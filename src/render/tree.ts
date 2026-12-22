// Dessin des arbres, en bonsaïs : le grand arbre détaillé d'une personne et sa vignette dans la forêt.
import { DEGREES } from '../badges.ts';
import { kataUrl } from '../config.ts';
import { esc, plural } from '../text.ts';
import type { BranchState, Degree, GrowthKind, Kata, Tree } from '../types.ts';
import { Canvas, smooth } from './pixel.ts';
import { type Grid, kodamaId, sprites } from './sprites.ts';

const BARK = { o: '#8a3a4c', '+': '#b0596a', '#': '#5e1f33' };
const GREENS = [
  { g: '#8fd12f', d: '#3f8f3a', l: '#d8f552' },
  { g: '#b9cf3a', d: '#74902a', l: '#e9f27e' },
  { g: '#5fc08a', d: '#2b7d5c', l: '#b4ecc4' },
] as const;
const LEAF = { ...GREENS[0], '-': '#6fb52a', '+': '#b4e44a' };
const POT = { rim: '#284b84', body: '#3f6fb5', shine: '#5f8fd2' };
const MOSS = { g: '#4d9e3f', l: '#8fd12f' };

const FLOWER = ['.ppp.', 'ppypp', 'pyyyp', 'ppypp', '.ppp.'];
const SMALL_FLOWER = ['.p.', 'pyp', '.p.'];
const BLOOM = { p: '#ff5c93', y: '#fff3a8' };
const APPLE = ['..z..', '.RRR.', 'RqRRR', 'RRRRR', '.RRR.'];
const FRUIT = { z: '#52102a', R: '#e8301f', q: '#ffb3a1' };
const BUD = ['.l', 'sg', 's.'];
const BUD_COLORS = { l: LEAF.l, g: LEAF.g, s: '#4d9e3f' };
const SPROUT = ['.lg...lg.', 'lggg.lggg', '.dgg.ggd.', '...dsd...', '....s....', '....s....', '....s....', '....s....'];
const SPROUT_COLORS = { ...LEAF, s: '#4d9e3f' };
/** Plaque de degré, pendue à la branche par un cordon rouge : bois, laque rouge ou or. */
const PLAQUE = ['...r...', '..KKK..', '.KwwwK.', 'KwcccwK', 'KwcccwK', 'KwwwwwK', 'KKKKKKK'];
const PLAQUE_COLORS: Record<Exclude<Degree, 0>, { w: string; c: string }> = {
  1: { w: '#a5612f', c: '#f1c98d' },
  2: { w: '#d93a2b', c: '#fbe0ae' },
  3: { w: '#f5b82e', c: '#fff0bd' },
};

/** Le tronc en S, de la terre du pot jusqu'à la cime. */
const TRUNK = smooth([[166, 170], [150, 150], [158, 128], [184, 112], [188, 90], [164, 70], [162, 52], [172, 38]]);
/** Terre du pot et cime, au repos. */
const [SOIL, TOP] = [170, 38];
/** Hauteur d'attache des 8 branches, de bas en haut, en alternant gauche et droite. */
const SLOTS = [146, 136, 118, 104, 86, 74, 58, 46];
/** Nuages et étiquettes restent entre ces limites : au-delà, ce sont les noms des branches. */
const [LEFT, RIGHT] = [48, 292];
/** Place prise, au moins, au-dessus d'une branche par son nuage, et dessous jusqu'à sa première rangée d'étiquettes. */
const [ABOVE, BELOW] = [15, 5];
const [TAG, ROW] = [6.4, 7];
/** Taille des animaux sur l'arbre, par rapport à leur motif de 20 × 18 px. */
const ANIMAL = 2 / 3;
/** L'animal mord un peu sur le dernier nuage, et la branche dépasse un peu sous lui. */
const [BITE, BEYOND] = [2, 2];
/** Hauteur d'un nuage au-dessus du bois. */
const CLOUD = 12;

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
/** Tirage stable : le même pixel donne toujours la même réponse. */
const speck = (a: number, b: number, n: number) => ((a * 73 + b * 151 + ((a * b) % 17)) % 101) % n === 0;

/** Centre du tronc à une hauteur donnée, avant étirement. */
const trunkX = (y: number) => TRUNK.reduce((best, p) => (Math.abs(p[1] - y) < Math.abs(best[1] - y) ? p : best))[0];
/** Épaisseur du tronc : 17 px au pied, 4 px à la cime, moins pour un jeune arbre. */
const trunkWidth = (y: number, vigour: number) => Math.max(2, Math.round((4 + (13 * (y - TOP)) / (SOIL - TOP)) * vigour));
/** Le tronc forcit avec le nombre de branches ouvertes. */
const vigourOf = (open: number) => Math.min(1, 0.45 + 0.1 * open);

interface Tag {
  kata: string;
  name: string;
  x: number; // bord gauche
  width: number;
  row: number;
}
interface BranchPlan {
  state: BranchState;
  left: boolean;
  root: number; // x de l'attache, au centre du tronc
  edge: number; // x où le tronc est dépassé, de ce côté
  y: number;
  clouds: { kata: string; x: number }[];
  cloudWidth: number;
  buds: Spot[];
  flowers: Spot[];
  /** Bord gauche et haut du dessin de l'animal, sans les marges vides de son motif. Aucun sur une branche à ouvrir. */
  animal?: Spot & Animal;
  tip: number;
  tags: Tag[];
}
/** Un point du dessin ; `y` se compte depuis la hauteur de la branche, qui n'est connue qu'après `spread`. */
interface Spot {
  x: number;
  y: number;
}
interface Animal {
  margin: Spot; // marges vides du motif, à gauche et en haut
  width: number;
  height: number;
  paws: number[]; // colonnes de la dernière ligne
}

/** Les mesures d'un motif sur l'arbre, sans ses marges vides : sa largeur et le bas de ses pattes varient d'un animal à l'autre. */
function animalOf({ rows }: Grid): Animal {
  const columns = (row: string) => [...row].flatMap((ch, x) => (ch === '.' ? [] : [x]));
  const filled = rows.flatMap((row, y) => (columns(row).length ? [y] : []));
  const xs = rows.flatMap(columns);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), filled[0]!, filled.at(-1)!];
  return {
    // Dans `rows`, le motif commence à la colonne 4.
    margin: { x: (x0 - 4) * ANIMAL, y: y0 * ANIMAL },
    width: (x1 - x0 + 1) * ANIMAL,
    height: (y1 - y0 + 1) * ANIMAL,
    paws: columns(rows[y1]!).map((x) => (x + 0.5 - x0) * ANIMAL),
  };
}

/** Étiquettes sous leur nuage : chacune prend la première rangée libre, quitte à s'écarter un peu du tronc. */
function placeTags(clouds: BranchPlan['clouds'], names: Map<string, string>, left: boolean, min: number, max: number): Tag[] {
  const tags: Tag[] = [];
  const dense = clouds.length > 3;
  for (const { kata, x } of clouds) {
    const name = names.get(kata) ?? kata;
    const width = dense ? name.length * 1.95 + 3 : name.length * 2.23 + 5.1;
    const ideal = clamp(x - width / 2, min, max - width);
    for (let row = 0; ; row++) {
      // Les nuages vont du tronc vers le bout : seule la dernière étiquette de la rangée peut gêner.
      const last = tags.findLast((t) => t.row === row);
      const at = !last ? ideal : left ? Math.min(ideal, last.x - width - 2) : Math.max(ideal, last.x + last.width + 2);
      if (Math.abs(at - ideal) > 9 || at < min || at + width > max) continue;
      tags.push({ kata, name, x: at, width, row });
      break;
    }
  }
  return tags;
}
const labelRows = (b: { tags: Tag[] }) => Math.max(1, ...b.tags.map((t) => t.row + 1));

/** Place les nuages, l'animal, les bourgeons et les étiquettes d'une branche, en partant du tronc. */
function plan(state: BranchState, slot: number, vigour: number, names: Map<string, string>, katas: Tree['katas']): BranchPlan {
  const left = slot % 2 === 0;
  const out = left ? -1 : 1;
  const base = SLOTS[slot]!;
  // Le tronc ondule : on part de son point le plus avancé, sur toute la hauteur du nuage et des étiquettes.
  const sides: number[] = [];
  for (let y = Math.max(TOP, base - ABOVE); y <= base + BELOW + 8; y++) sides.push(trunkX(y) + (out * trunkWidth(y, vigour)) / 2);
  const edge = Math.round(left ? Math.min(...sides) : Math.max(...sides)) + out;

  const count = state.done.length;
  const cloudWidth = count > 3 ? 30 : count === 3 ? 34 : 40;
  const animal = count ? animalOf(sprites.motifs[state.branch.motif]!) : undefined;
  // Au-delà de 3 katas, la largeur manque : l'animal s'assoit sur le dernier nuage au lieu de se poser au bout.
  const seated = count > 3;
  const tail = animal && !seated ? Math.ceil(animal.width) - BITE + BEYOND : 2;
  const room = Math.abs((left ? LEFT : RIGHT) - edge) - tail;
  const step = count > 1 ? Math.min(38, (room - cloudWidth) / (count - 1)) : 0;
  const clouds = state.done.map((kata, i) => ({ kata, x: Math.round(edge + out * (cloudWidth / 2 + i * step)) }));
  const root = Math.round(trunkX(base));
  const end = count ? clouds.at(-1)!.x + out * (cloudWidth / 2) : edge;
  const tip = !animal ? edge + out * 32 : end + out * (seated ? 1 : tail);
  // Près du tronc, la place est à la plaque de degré.
  const [min, max] = left ? [LEFT, edge - 9] : [edge + 9, RIGHT];
  const b: BranchPlan = { state, left, root, edge, y: base, clouds, cloudWidth, buds: [], flowers: [], tip, tags: placeTags(clouds, names, left, min, max) };
  if (!animal) {
    b.buds = state.todo.map((_, i) => {
      const x = edge + out * Math.round(8 + (i * 22) / Math.max(1, state.todo.length - 1));
      return { x, y: -rise(b, x) - 3 };
    });
    return b;
  }

  // Le bord intérieur de l'animal : à cheval sur la fin du nuage, ou assis sur sa dernière bosse.
  const inner = seated ? end - out * Math.max(animal.width + 1, cloudWidth * 0.23 + animal.width / 2) : end - out * BITE;
  const x = left ? inner - animal.width : inner;
  const crest = silhouette(padsOf(b, 0));
  const ground = (px: number) => (seated ? crest.get(px)?.[0] ?? -rise(b, px) : -rise(b, px));
  // Toutes les pattes touchent : on descend jusqu'à la plus basse des surfaces qu'elles couvrent.
  const y = Math.max(...animal.paws.map((p) => ground(Math.floor(x + p)))) - animal.height;
  b.animal = { ...animal, x, y };

  // Une fleur sous un animal assis s'ouvre juste sous ses pattes.
  const hidden = (at: number) => seated && at + 3 > x && at - 2 < x + animal.width;
  b.flowers = clouds.filter((c) => katas[c.kata] === 'flower').map((c) => ({ x: c.x, y: Math.max(-rise(b, c.x) - 11, hidden(c.x) ? Math.ceil(y + animal.height) : -Infinity) }));

  // Les bourgeons se partagent la crête, du tronc jusqu'à l'animal : ni sur une fleur, ni dans un creux entre deux nuages.
  const span = Math.abs(inner - edge) - 4;
  for (const i of state.todo.keys()) {
    const ideal = Math.round(edge + out * (2 + ((i + 0.5) * span) / state.todo.length));
    const near = [...crest.keys()].filter((px) => Math.abs(px - ideal) < 10 && (inner - px) * out > 2).sort((p, q) => Math.abs(p - ideal) - Math.abs(q - ideal) || p - q);
    const free = near.filter((px) => !b.flowers.some((f) => Math.abs(f.x - px) < 4) && !b.buds.some((o) => Math.abs(o.x - px) < 4));
    const at = free.find((px) => crest.get(px)![0] <= -7) ?? free[0] ?? ideal;
    b.buds.push({ x: at, y: (crest.get(at)?.[0] ?? 0) - 3 });
  }
  return b;
}

/** Hauteur réelle d'une branche : son nuage, ses bourgeons, et surtout son animal. */
const above = (b: BranchPlan) => Math.max(ABOVE, ...b.buds.map((p) => 1 - p.y), b.animal ? Math.ceil(1 - b.animal.y) : 0);

/** Écarte les branches dont les étiquettes prennent plusieurs rangées : tout ce qui est au-dessus remonte. */
function spread(plans: BranchPlan[]) {
  let lift = 0;
  plans.forEach((b, k) => {
    const below = BELOW + labelRows(b) * ROW;
    const under = plans[k - 2];
    b.y = Math.min(SLOTS[k]! - lift, under ? under.y - above(under) - below : 158 - below);
    lift = SLOTS[k]! - b.y;
  });
  return lift;
}

/** La branche se relève un peu vers le bout. */
const rise = (b: Pick<BranchPlan, 'root' | 'tip'>, x: number) => Math.round(2.4 * clamp((x - b.root) / (b.tip - b.root || 1), 0, 1) ** 2);

function drawBranch(c: Canvas, b: BranchPlan, vigour: number) {
  const length = Math.abs(b.tip - b.root);
  const bare = !b.clouds.length;
  for (let i = 0; i <= length; i++) {
    const x = b.root + (b.left ? -i : i);
    const thick = bare ? (i < length - 12 ? 2 : 1) : Math.max(2, Math.round((5 - (3 * i) / length) * Math.max(0.7, vigour)));
    const top = b.y - rise(b, x);
    for (let j = 0; j < thick; j++) c.set(x, top + j, j && j === thick - 1 ? BARK['#'] : j === 0 && speck(x, b.y, 9) ? BARK['+'] : BARK.o);
  }
}

interface Pad {
  x: number;
  y: number; // le nuage est posé juste au-dessus
  width: number;
  height: number;
}

/** Les coussins du feuillage d'une branche posée à la hauteur `y`. */
const padsOf = (b: BranchPlan, y: number): Pad[] => b.clouds.map(({ x }) => ({ x, y: y - rise(b, x) + 1, width: b.cloudWidth, height: CLOUD }));

const BUMPS = [[-0.52, 0.72, 0.48], [0.02, 1, 0.5], [0.55, 0.68, 0.45]] as const;

/** Le contour d'un nuage : pour chaque colonne, son premier pixel et celui qui suit le dernier. */
function silhouette(pads: Pad[]): Map<number, [number, number]> {
  const columns = new Map<number, [number, number]>();
  for (const { x, y, width, height } of pads) {
    const half = width / 2;
    for (let px = Math.ceil(x - half); px < x + half; px++) {
      const u = (px + 0.5 - x) / half;
      const dome = Math.max(0.3, ...BUMPS.map(([at, tall, wide]) => tall * Math.sqrt(Math.max(0, 1 - ((u - at) / wide) ** 2))));
      const top = Math.round(y - height * dome);
      const bottom = Math.round(y - 3 * Math.abs(u) ** 5);
      const old = columns.get(px);
      columns.set(px, old ? [Math.min(old[0], top), Math.max(old[1], bottom)] : [top, bottom]);
    }
  }
  return columns;
}

/** Un nuage de feuillage : des coussins bosselés réunis en une seule masse, éclairée en haut à gauche. */
function drawCloud(c: Canvas, pads: Pad[]) {
  const columns = silhouette(pads);
  const shine: [number, number][] = [];
  for (const { x, y, width, height } of pads) {
    const half = width / 2;
    for (const [at, tall, wide] of BUMPS.slice(0, 2)) {
      const cx = Math.round(x + (at - wide * 0.3) * half);
      const cy = Math.round(y - height * tall * 0.86) + 1;
      const w = Math.round(width * wide * 0.2);
      for (let i = -w; i <= w; i++) shine.push([cx + i, cy], ...(Math.abs(i) < w - 1 ? ([[cx + i, cy + 1]] as [number, number][]) : []));
    }
  }
  for (const [x, [top, bottom]] of columns) {
    for (let y = top; y < bottom; y++) {
      const dark = y >= bottom - 3 + (speck(x >> 1, bottom, 3) ? 1 : 0);
      c.set(x, y, dark ? LEAF.d : speck(x, y, 23) ? LEAF['-'] : speck(x, y, 29) ? LEAF['+'] : LEAF.g);
    }
  }
  for (const [x, y] of shine) {
    const column = columns.get(x);
    if (column && y > column[0] && y < column[1] - 3) c.set(x, y, LEAF.l);
  }
}

function drawFoliage(c: Canvas, b: BranchPlan, katas: Tree['katas']) {
  const foot = (x: number) => b.y - rise(b, x);
  if (b.clouds.length) drawCloud(c, padsOf(b, b.y));
  b.buds.forEach(({ x, y }) => c.stamp(x - (b.left ? 1 : 0), b.y + y, BUD, BUD_COLORS, b.left));
  for (const { x, y } of b.flowers) {
    c.stamp(x - 2, b.y + y, FLOWER, BLOOM);
    if (b.clouds.length < 4) c.stamp(x + 8, b.y + y + 4, SMALL_FLOWER, BLOOM);
  }
  for (const { kata, x } of b.clouds) {
    if (katas[kata] === 'fruit') {
      c.stamp(x - 2, foot(x) - 1, APPLE, FRUIT);
      if (b.clouds.length < 4) c.stamp(x - 11, foot(x) - 2, APPLE, FRUIT);
    }
  }
}

function drawTrunk(c: Canvas, top: number, vigour: number, original: (y: number) => number) {
  for (let y = top; y < SOIL + 2; y++) {
    const at = original(y);
    const w = trunkWidth(at, vigour);
    const x0 = Math.round(trunkX(at) - w / 2);
    const shade = Math.max(1, Math.round(w * 0.32));
    for (let i = 0; i < w; i++) {
      const vein = w > 7 && i === Math.floor(w * 0.45) && y % 19 < 9;
      c.set(x0 + i, y, i >= w - shade || vein ? BARK['#'] : i >= 1 && i <= w * 0.18 + 0.5 ? BARK['+'] : BARK.o);
    }
  }
}

function drawPot(c: Canvas) {
  for (let x = 131; x < 209; x++) {
    const tall = 2 + Math.round(1.4 * Math.sin(x / 5) + Math.sin(x / 2.3));
    if (tall > 0) c.rect(x, SOIL - tall, 1, tall, MOSS.g);
    if (tall > 1 && x % 7 < 3) c.set(x, SOIL - tall, MOSS.l);
  }
  c.rect(126, 170, 88, 5, POT.rim);
  c.rect(130, 175, 80, 12, POT.body);
  c.rect(130, 175, 80, 2, POT.shine);
  c.rect(136, 187, 8, 4, POT.rim);
  c.rect(196, 187, 8, 4, POT.rim);
}

const text = (x: number, y: number, size: number, anchor: string, content: string, weight = 400) =>
  `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(content)}</text>`;

const DONE: Record<GrowthKind, string> = { leaf: 'pratiqué', flower: 'refait', fruit: 'animé' };

/** Zones cliquables, transparentes : le nuage et l'étiquette d'un kata pratiqué, le bourgeon d'un kata à explorer. */
function kataLinks(b: BranchPlan, tree: Tree, titles: Map<string, string>): string {
  const zone = (x: number, y: number, width: number, height: number) =>
    `<rect x="${x.toFixed(1)}" y="${y}" width="${width.toFixed(1)}" height="${height}"/>`;
  const link = (kata: string, className: string, state: string, zones: string) =>
    `<a href="${kataUrl(kata)}" class="${className}"><title>${esc(titles.get(kata) ?? kata)}, ${state}</title>${zones}</a>`;
  const spacing = (xs: number[], max: number) => (xs.length > 1 ? Math.min(max, Math.abs(xs[1]! - xs[0]!)) : max);
  const wide = spacing(b.clouds.map((p) => p.x), b.cloudWidth);
  const done = b.clouds.map(({ kata, x }) => {
    const tag = b.tags.find((t) => t.kata === kata)!;
    // Un animal assis garde son propre clic : la zone du nuage commence sous ses pattes.
    const bottom = b.y - rise(b, x) + 2;
    const seat = b.animal && b.clouds.length > 3 && x + wide / 2 > b.animal.x && x - wide / 2 < b.animal.x + b.animal.width;
    const top = seat ? Math.max(bottom - 14, Math.ceil(b.y + b.animal!.y + b.animal!.height)) : bottom - 14;
    return link(kata, 'done', DONE[tree.katas[kata]!], zone(x - wide / 2, top, wide, bottom - top) + zone(tag.x, b.y + BELOW + tag.row * ROW, tag.width, TAG));
  });
  // Sur un nuage, les bourgeons ne sont pas à écart constant : le plus petit décide.
  const gaps = b.animal ? b.buds.slice(1).map((p, i) => Math.abs(p.x - b.buds[i]!.x)) : [];
  const narrow = Math.min(spacing(b.buds.map((p) => p.x), 8), ...gaps);
  // Sur un nuage, la zone d'un bourgeon s'arrête à la crête : dessous, on clique sur le kata pratiqué.
  const [over, tall] = b.clouds.length ? [3, 7] : [4, 11];
  const todo = b.buds.map(({ x, y }, i) => link(b.state.todo[i]!, 'todo', 'à explorer', zone(x + 0.5 - narrow / 2, b.y + y - over, narrow, tall)));
  return [...done, ...todo].join('');
}

/** Un chiffre court : le SVG n'a pas besoin de plus de deux décimales. */
const short = (n: number) => +n.toFixed(2);

/** L'animal, trop petit pour la grille de pixels de l'arbre : c'est le symbole de son motif, réduit. */
const drawAnimal = ({ animal, y, state }: BranchPlan) =>
  animal ? `<use href="#motif-${state.branch.motif}" data-animal="${state.branch.id}" x="${short(animal.x - animal.margin.x)}" y="${short(y + animal.y - animal.margin.y)}" width="${short(20 * ANIMAL)}" height="${short(18 * ANIMAL)}"/>` : '';

/** À la souris, l'animal et la plaque ouvrent le détail de leur branche, comme son nom. */
function branchZones(b: BranchPlan): string {
  if (!b.animal) return '';
  const zone = (name: string, x: number, y: number, width: number, height: number) =>
    `<rect class="${name}" x="${short(x)}" y="${short(y)}" width="${short(width)}" height="${short(height)}" fill="none" pointer-events="all"/>`;
  return zone('animal', b.animal.x, b.y + b.animal.y, b.animal.width, b.animal.height) + zone('plaque', plaqueX(b), b.y + 3, 7, 7);
}
const plaqueX = (b: BranchPlan) => (b.left ? b.edge - 7 : b.edge + 1);

export function bigTree(tree: Tree, katas: Kata[], label: string): string {
  const names = new Map(katas.map((k) => [k.id, k.short]));
  const titles = new Map(katas.map((k) => [k.id, k.title]));
  const count = tree.branches.filter((b) => b.degree > 0).length;
  const vigour = vigourOf(count);
  const plans = tree.branches.map((state, slot) => plan(state, slot, vigour, names, tree.katas));
  const lift = spread(plans);
  const young = count < 3;
  // Un jeune arbre n'a que ses branches ouvertes ; les huit noms restent écrits de chaque côté.
  const drawn = young ? plans.filter((b) => b.state.degree) : plans;
  const c = new Canvas();

  if (count) {
    // Le tronc s'étire avec les branches : chacune garde son point d'attache sur la courbe.
    const marks = [[SOIL, SOIL], ...plans.map((b, k) => [b.y, SLOTS[k]!]), [TOP - lift, TOP]] as [number, number][];
    const original = (y: number) => {
      const i = clamp(marks.findIndex(([at]) => at <= y), 1, marks.length - 1);
      const [[y0, o0], [y1, o1]] = [marks[i - 1]!, marks[i]!];
      return Math.min(SOIL, o0 + ((y - y0) * (o1 - o0)) / (y1 - y0));
    };
    const top = young ? Math.min(...drawn.map((b) => b.y)) - 14 : TOP - lift;
    drawTrunk(c, top, vigour, original);
    drawn.forEach((b) => drawBranch(c, b, vigour));
    const crown = Math.round(trunkX(Math.max(TOP, original(top))));
    drawCloud(c, [[-9, 3, 22, 8], [10, 3, 22, 8], [0, 0, 28, 11]].map(([x, y, width, height]) => ({ x: crown + x!, y: top + y!, width: width!, height: height! })));
    drawn.forEach((b) => drawFoliage(c, b, tree.katas));
    drawn.forEach((b) => b.state.degree && c.stamp(plaqueX(b), b.y + 3, PLAQUE, { r: '#d93a2b', K: '#3a0c22', ...PLAQUE_COLORS[b.state.degree] }));
  } else {
    c.stamp(166, SOIL - 11, SPROUT, SPROUT_COLORS);
  }
  drawPot(c);
  const kodama = sprites.kodama[kodamaId(tree.stage).slice('kodama-'.length)]!;
  kodama.rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== '.' && c.rect(252 + x * 2, 158 + y * 2, 2, 2, kodama.palette[ch]!)));

  const cards: string[] = [];
  const words: string[] = [];
  for (const b of plans) {
    for (const t of b.tags) {
      const y = b.y + BELOW + t.row * ROW;
      const dense = b.tags.length > 3;
      cards.push(`<rect x="${t.x.toFixed(1)}" y="${y}" width="${t.width.toFixed(1)}" height="${TAG}"/>`);
      words.push(text(t.x + t.width / 2, y + 4.6, dense ? 3.4 : 3.9, 'middle', t.name, 600));
    }
    const [x, anchor] = b.left ? [5, 'start'] : [335, 'end'];
    const y = b.y - 14;
    const total = b.state.done.length + b.state.todo.length;
    words.push(
      `<g data-branch="${b.state.branch.id}">${text(x, y, 5.2, anchor, b.state.branch.title, 700)}${text(x, y + 5.2, 3.9, anchor, DEGREES[b.state.degree])}${text(x, y + 10, 3.9, anchor, `${b.state.done.length} sur ${total}`)}${branchZones(b)}</g>`,
    );
  }
  // Au-dessus de la cime, la scène a déjà un peu de ciel : le cadre ne grandit que de ce qui manque.
  const sky = Math.max(0, lift - 14, ...drawn.map((b) => (b.animal ? Math.ceil(4 - b.y - b.animal.y) : 0)));
  return `<svg class="tree" viewBox="0 ${-sky} 340 ${204 + sky}" role="group" aria-label="${esc(label)}"><use href="#bg-scene" width="340" height="204"/><g shape-rendering="crispEdges">${c.toSvg()}</g>${drawn.map(drawAnimal).join('')}<g aria-hidden="true"><g class="tags">${cards.join('')}</g><g class="words">${words.join('')}</g></g><g class="links">${count ? drawn.map((b) => kataLinks(b, tree, titles)).join('') : ''}</g><rect data-kodama="" x="252" y="158" width="24" height="30" fill="none" pointer-events="all"/></svg>`;
}

/** Vignette de la forêt : un bonsaï miniature, un nuage par branche ouverte, plus large avec ses katas. */
export function smallTree(tree: Tree, seed: string): string {
  const c = new Canvas();
  const tint = GREENS[[...seed].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 997, 7) % GREENS.length]!;
  const open = tree.branches.filter((b) => b.degree > 0);
  const bend = (y: number) => 30 + Math.round(3 * Math.sin((50 - y) / 6.5));
  const cloud = (cx: number, y: number, width: number) => {
    const x = Math.round(cx - width / 2);
    c.rect(x + 3, y - 5, width - 7, 1, tint.g);
    c.rect(x + 1, y - 4, width - 2, 1, tint.g);
    c.rect(x, y - 3, width, 2, tint.g);
    c.rect(x + 1, y - 1, width - 2, 1, tint.d);
    c.rect(x + 3, y - 4, Math.max(2, Math.round(width / 4)), 1, tint.l);
  };
  if (open.length) {
    const heights = open.map((_, i) => 44 - Math.round(i * 4.6));
    const top = heights.at(-1)! - 4;
    const foot = open.length > 5 ? 5 : open.length > 2 ? 4 : 3;
    for (let y = top; y < 51; y++) {
      const w = Math.max(2, Math.round(2 + ((foot - 2) * (y - top)) / (50 - top)));
      for (let i = 0; i < w; i++) c.set(bend(y) - (w >> 1) + i, y, i === w - 1 ? BARK['#'] : BARK.o);
    }
    cloud(bend(top), top + 1, 13);
    open.forEach((b, i) => {
      const out = i % 2 ? 1 : -1;
      const y = heights[i]!;
      const width = 9 + Math.min(4, b.done.length) * 2;
      const cx = bend(y) + out * (4 + width / 2);
      for (let dx = 0; dx < 6; dx++) c.set(bend(y) + out * dx, y, BARK.o);
      cloud(cx, y, width);
      const kinds: GrowthKind[] = b.done.map((k) => tree.katas[k]!);
      if (kinds.includes('flower')) c.stamp(Math.round(cx) - 1, y - 5, SMALL_FLOWER, BLOOM);
      if (kinds.includes('fruit')) c.rect(Math.round(cx + out * 4) - 1, y - 1, 2, 2, FRUIT.R);
    });
  } else {
    c.stamp(28, 45, ['lg.lg', '.dsd.', '..s..', '..s..', '..s..'], { ...tint, s: MOSS.g });
  }
  c.rect(23, 49, 15, 1, MOSS.g);
  c.rect(21, 50, 19, 2, POT.rim);
  c.rect(22, 52, 17, 4, POT.body);
  c.rect(22, 52, 17, 1, POT.shine);
  c.rect(24, 56, 3, 1, POT.rim);
  c.rect(34, 56, 3, 1, POT.rim);
  return `<svg class="px card-tree" viewBox="0 0 60 64" aria-hidden="true"><use href="#bg-card" width="60" height="64"/><g shape-rendering="crispEdges">${c.toSvg()}</g><use href="#${kodamaId(tree.stage)}" x="43" y="48" width="9" height="11.25"/></svg>`;
}

/** Équivalent texte de l'arbre (UI-03). */
export const describeTree = (name: string, tree: Tree, when: string) =>
  `Arbre de ${name}, ${when} : ${plural(tree.branches.filter((b) => b.degree).length, 'branche ouverte', 'branches ouvertes')}, ${plural(Object.keys(tree.katas).length, 'kata pratiqué', 'katas pratiqués')}`;
