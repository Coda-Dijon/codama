import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { rulesPage } from '../src/render/regles.ts';
import { sprites } from '../src/render/sprites.ts';

const source = readFileSync('regles.md', 'utf8');
const html = rulesPage(source);

it('la page montre les 8 kodama, dans l\'ordre des niveaux', () => {
  const strip = html.match(/<ol class="plain stages">(.*?)<\/ol>/s)![1]!;
  expect([...strip.matchAll(/#kodama-([\w-]+)"/g)].map((m) => m[1])).toEqual(Object.keys(sprites.kodama));
  expect([...strip.matchAll(/<b>(\d)\. /g)].map((m) => +m[1]!)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
});
it('chaque section de regles.md est affichée une fois, avec son ancre', () => {
  const titles = [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1]!);
  expect(html.match(/<h2 /g)).toHaveLength(titles.length);
  expect(html).toContain('<h2 id="ce-qui-est-public">'); // le formulaire y mène
  expect([...html.matchAll(/aria-labelledby="([^"]+)"/g)].filter(([, id]) => !html.includes(`<h2 id="${id}"`))).toEqual([]);
});
it('une ligne sans dessin, ou une section renommée, arrête la construction', () => {
  expect(() => rulesPage(source.replace(/^\| \*\*8\..*\n/m, ''))).toThrow('7 lignes pour 8 dessins');
  expect(() => rulesPage(source.replace('## Ce qui pousse sur ton arbre', '## Autre titre'))).toThrow('introuvable');
});
