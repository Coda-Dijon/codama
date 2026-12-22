/** Écart, dans la numérotation des pixels, entre une rangée et la suivante. */
const ROW = 1024;

/** Petite toile en pixels : on pose des couleurs, elle ressort des tracés SVG compacts. */
export class Canvas {
  private cells = new Map<number, string>();

  set(x: number, y: number, color: string) {
    this.cells.set((y + 512) * ROW + x + 256, color);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, color);
  }

  /** Pose un motif : une ligne de texte par rangée, un caractère par pixel (« . » = vide). */
  stamp(x: number, y: number, rows: readonly string[], palette: Record<string, string>, flip = false) {
    const width = Math.max(...rows.map((r) => r.length));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[row[i]!];
        if (color) this.set(x + (flip ? width - 1 - i : i), y + j, color);
      }
    });
  }

  toSvg(): string {
    const byColor = new Map<string, Set<number>>();
    for (const [key, color] of this.cells) {
      const set = byColor.get(color) ?? new Set();
      byColor.set(color, set.add(key));
    }
    return [...byColor].map(([color, cells]) => `<path ${paint(color)} d="${outline(cells)}"/>`).join('');
  }
}

/** Courbe lisse (Catmull-Rom) qui passe par tous les points, échantillonnée finement. */
export function smooth(points: readonly (readonly [number, number])[], steps = 24): [number, number][] {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]!;
  const curve: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const mix = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      curve.push([mix(0), mix(1)]);
    }
  }
  return curve;
}

/** Couleur fixe ou variable de thème (`var(--l1)`), qui exige un style. */
export const paint = (color: string) => (color.startsWith('var(') ? `style="fill:${color}"` : `fill="${color}"`);

/** Suit le contour de chaque tache de couleur : environ 40 % plus léger, une fois compressé, que des rectangles. */
function outline(cells: Set<number>): string {
  // Les bords, parcourus avec la tache à droite : les trous tournent à l'envers et restent vides.
  const next = new Map<number, number[]>();
  const edge = (from: number, to: number) => next.set(from, [...(next.get(from) ?? []), to]);
  for (const c of cells) {
    if (!cells.has(c - ROW)) edge(c, c + 1);
    if (!cells.has(c + 1)) edge(c + 1, c + 1 + ROW);
    if (!cells.has(c + ROW)) edge(c + 1 + ROW, c + ROW);
    if (!cells.has(c - 1)) edge(c + ROW, c);
  }
  let d = '';
  let [px, py] = [0, 0];
  for (const start of [...next.keys()].sort((a, b) => a - b)) {
    while (next.get(start)!.length) {
      const sides: { axis: 'h' | 'v'; length: number }[] = [];
      let at = start;
      do {
        const to = next.get(at)!.pop()!;
        const axis = Math.abs(to - at) === 1 ? 'h' : 'v';
        const step = Math.sign(to - at);
        const last = sides.at(-1);
        if (last?.axis === axis && Math.sign(last.length) === step) last.length += step;
        else sides.push({ axis, length: step });
        at = to;
      } while (at !== start);
      sides.pop(); // « z » referme le dernier côté
      const [x, y] = [(start % ROW) - 256, Math.floor(start / ROW) - 512];
      // Le premier départ est absolu ; les suivants, relatifs au précédent, se compressent mieux.
      d += `${d ? 'm' : 'M'}${x - px} ${y - py}${sides.map((s) => s.axis + s.length).join('')}z`;
      [px, py] = [x, y];
    }
  }
  return d;
}
