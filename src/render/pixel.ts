/** Petite toile en pixels : on pose des couleurs, elle ressort des tracés SVG compacts. */
export class Canvas {
  private cells = new Map<number, string>();

  set(x: number, y: number, color: string) {
    this.cells.set((y + 512) * 1024 + x + 256, color);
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

/** Regroupe les pixels en rectangles les plus grands possible, pour alléger la page. */
function outline(cells: Set<number>): string {
  const left = new Set([...cells].sort((a, b) => a - b));
  let d = '';
  for (const start of left) {
    let w = 1;
    while (left.has(start + w) && w < 512) w++;
    let h = 1;
    const full = (row: number) => {
      for (let i = 0; i < w; i++) if (!left.has(row + i)) return false;
      return true;
    };
    while (full(start + h * 1024)) h++;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) left.delete(start + j * 1024 + i);
    d += `M${(start % 1024) - 256} ${Math.floor(start / 1024) - 512}h${w}v${h}h-${w}z`;
  }
  return d;
}
