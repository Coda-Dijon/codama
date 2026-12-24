import { readFileSync } from 'node:fs';
import type { Branch } from '../types.ts';
import { symbol } from './sprites.ts';

export interface Cachette {
  branche: string;
  indice: string;
  replique: string;
}
export const cachettes = JSON.parse(readFileSync('data/cache-cache.json', 'utf8')) as Cachette[];

/** Un repère vide et masqué, au début d'une carte : assets/jeu/jeu.js y pose un animal, qui dépasse du bord haut. */
export const cachette = (branche: string) => `<span data-cachette="${branche}" hidden></span>`;

/** Les motifs des branches (et la fleur), dans un seul fichier que le jeu est seul à charger. */
export const animalsFile = (branches: Branch[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg">${branches.map((b) => symbol(`motif-${b.motif}`, b.id)).join('')}${symbol('icon-flower', 'fleur')}</svg>`;
