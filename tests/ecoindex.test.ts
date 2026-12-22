import { expect, it } from 'vitest';
import { readResult } from '../src/ecoindex.ts';
import { page } from '../src/render/layout.ts';

const id = '9d0743f3-fbc7-43d1-b68b-03fa10ebfabb';
const url = `https://www.ecoindex.fr/resultat/?id=${id}`;
const html = (answer: unknown) => page({ path: '', title: '', description: '', nav: 'foret', body: '', ecoindex: readResult(answer) });

it('lit la note et la page de la dernière mesure', () => expect(readResult({ 'latest-result': { grade: 'B', id } })).toEqual({ grade: 'B', url }));
it.each([{ 'latest-result': { grade: '', id: '' } }, { 'latest-result': { grade: '<b>', id } }, { 'latest-result': { grade: 'A', id: '"><b>' } }, { 'latest-result': null }, {}, null])(
  'pas de note dans %j', (answer) => expect(readResult(answer).grade).toBeUndefined());
it('le badge dit la note, en toutes lettres aussi, et ouvre le résultat', () => {
  expect(html({ 'latest-result': { grade: 'A', id } })).toContain(`<a class="eco" href="${url}">`);
  expect(html({ 'latest-result': { grade: 'A', id } })).toMatch(/Ecoindex<b[^>]*>A<\/b>.*note A pour la page d'accueil/);
});
it('sans mesure, le badge le dit', () => expect(html(null)).toMatch(/Ecoindex<b[^>]*>\?<\/b>.*non mesurée/));
