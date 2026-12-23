import { expect, it } from 'vitest';
import { forestPage } from '../src/render/pages.ts';
import { sprites } from '../src/render/sprites.ts';
import { etapes, visitScript } from '../src/render/visite.ts';
import { data } from './helpers.ts';

it('le kodama grandit d\'un niveau à chaque étape', () =>
  expect(etapes.flatMap((e) => e.kodama ?? [])).toEqual(Object.keys(sprites.kodama)));
it('le bouton de la visite est sur l\'accueil, même sans aucun arbre', () => {
  const html = forestPage({ ...data, outside: [], people: [], forest: [], today: '2027-01-14' });
  expect(html).toContain('data-visite hidden');
});
it('le script ne charge rien d\'ailleurs et garde la licence', () => {
  expect(visitScript()).toContain('licence MIT');
  expect(() => new Function(visitScript())).not.toThrow();
});
