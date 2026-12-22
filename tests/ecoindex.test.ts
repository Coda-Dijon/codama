import { expect, it } from 'vitest';
import { readGrade } from '../src/ecoindex.ts';
import { page } from '../src/render/layout.ts';

const html = (ecoindex?: 'A' | 'G') => page({ path: '', title: '', description: '', nav: 'foret', body: '', ecoindex });

it('lit la note de la dernière mesure', () => expect(readGrade({ 'latest-result': { grade: 'B' } })).toBe('B'));
it.each([{ 'latest-result': { grade: '' } }, { 'latest-result': { grade: '<b>' } }, { 'latest-result': null }, {}, null])(
  'pas de note dans %j', (answer) => expect(readGrade(answer)).toBeUndefined());
it('le badge dit la note, en toutes lettres aussi', () => expect(html('A')).toMatch(/Ecoindex<b[^>]*>A<\/b>.*note A pour la page d'accueil/));
it('sans mesure, le badge le dit', () => expect(html()).toMatch(/Ecoindex<b[^>]*>\?<\/b>.*non mesurée/));
