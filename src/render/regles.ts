// La page « Comment jouer ». Les textes sont tous dans regles.md, lisible aussi sur GitHub ; ici, on ne fait que les illustrer.
import { cachette } from './jeu.ts';
import { anchor, md, mdInline } from './md.ts';
import { sprite, sprites } from './sprites.ts';

type Drawing = string;
interface Illustration { list: 'ul' | 'ol'; className: string; drawings: Drawing[] }

const icons = (...names: string[]) => names.map((n) => sprite(`icon-${n}`, 26)).join('');
const plaque = (finish: string, ...grown: string[]) => `${sprite(`ema-poussin-${finish}`, 64)}<span class="recipe">${icons(...grown)}</span>`;

/** Les sections dessinées : un dessin par ligne du tableau ou de la liste numérotée, dans le même ordre. */
const ILLUSTRATED: Record<string, Illustration> = {
  'Trois gestes, et ton arbre pousse': { list: 'ol', className: 'cases', drawings: ['baby-steps', 'basics', 'algorithmique'].map((m) => sprite(`motif-${m}`, 60)) },
  'Ce qui pousse sur ton arbre': { list: 'ul', className: 'cases', drawings: ['leaf', 'flower', 'fruit'].map((i) => sprite(`icon-${i}`, 65)) },
  "Les trois degrés d'une branche": { list: 'ol', className: 'cases', drawings: [plaque('wood', 'leaf'), plaque('red', 'leaf', 'leaf', 'flower'), plaque('gold', 'leaf', 'leaf', 'flower', 'fruit')] },
  'Transmettre : comment animer un kata ?': { list: 'ol', className: 'cases', drawings: [sprite('ema-poussin-red', 52), sprite('motif-oiseau-facteur', 60), sprite('kodama-grand-arbre', 58), sprite('icon-fruit', 65)] },
  'Ton kodama et ses 8 niveaux': { list: 'ol', className: 'stages', drawings: Object.entries(sprites.kodama).map(([stage, g]) => sprite(`kodama-${stage}`, g.rows[0]!.length * 4)) },
  'Les flashcards, pour retenir': { list: 'ol', className: 'cases', drawings: [sprite('motif-hibou', 60), ...['graine', 'jeune-plant', 'arbuste'].map((k) => sprite(`kodama-${k}`, 54))] },
};

/** « | **Nom** | texte | » ou « 1. **Nom.** texte » */
const LINE = /^(?:\| \*\*(.+?)\*\* \| (.+) \||(\d+)\. \*\*(.+?)\.?\*\* (.+))$/;

function illustrate(title: string, text: string, { list, className, drawings }: Illustration): string {
  const lines = text.split('\n');
  const items = lines.flatMap((l) => {
    const m = l.match(LINE);
    return m ? [{ name: m[1] ?? `${m[3]}. ${m[4]}`, how: m[2] ?? m[5]! }] : [];
  });
  if (items.length !== drawings.length) throw new Error(`regles.md, « ${title} » : ${items.length} lignes pour ${drawings.length} dessins (src/render/regles.ts)`);
  const inList = (l: string) => l.startsWith('|') || LINE.test(l);
  const before = lines.slice(0, lines.findIndex(inList)).join('\n');
  const after = lines.slice(lines.findLastIndex(inList) + 1).join('\n');
  const cells = items.map(({ name, how }, i) => `<li><span class="${className === 'stages' ? 'ground' : 'drawing'}">${drawings[i]}</span><b>${mdInline(name)}</b><span>${mdInline(how)}</span></li>`);
  return `${md(before)}<${list} class="plain ${className}">${cells.join('')}</${list}>${md(after)}`;
}

export function rulesPage(markdown: string): string {
  const [intro, ...sections] = markdown.split(/^## /m);
  const parsed = sections.map((s) => {
    const [title, ...rest] = s.split('\n');
    return { title: title!.trim(), text: rest.join('\n').trim() };
  });
  const missing = Object.keys(ILLUSTRATED).filter((t) => !parsed.some((s) => s.title === t));
  if (missing.length) throw new Error(`regles.md : section illustrée introuvable : ${missing.join(', ')} (src/render/regles.ts)`);
  const card = ({ title, text }: { title: string; text: string }, hiding = '') =>
    `<section class="card prose" aria-labelledby="${anchor(title)}">${hiding}${md(`## ${title}`)}${ILLUSTRATED[title] ? illustrate(title, text, ILLUSTRATED[title]) : md(text)}</section>`;
  const drawn = parsed.filter((s) => ILLUSTRATED[s.title]);
  const others = parsed.filter((s) => !ILLUSTRATED[s.title]);
  return `<div class="stack intro">${md(intro!)}</div>
${drawn.map((s, i) => card(s, i === 1 ? cachette('baby-steps') : '')).join('\n')}
<div class="columns">${others.map((s) => card(s)).join('')}</div>`;
}
