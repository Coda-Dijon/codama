// La visite guidée de l'accueil. Ses textes sont dans data/visite.json ; driver.js n'est chargé que si on la lance.
import { readFileSync } from 'node:fs';
import type { Stage } from '../types.ts';
import { esc } from '../text.ts';
import { typography } from './layout.ts';
import { drawing, kodamaId, kodamaSize } from './sprites.ts';

export interface Etape {
  /** Sélecteur de l'élément montré ; sans lui, l'étape s'affiche au milieu de l'écran. */
  cible?: string;
  kodama?: Stage;
  titre: string;
  texte: string;
}
export const etapes = JSON.parse(readFileSync('data/visite.json', 'utf8')) as Etape[];

const steps = etapes.map(({ cible, kodama, titre, texte }) => ({
  element: cible,
  popover: { title: typography(esc(titre)), description: `${kodama ? drawing(kodamaId(kodama), kodamaSize(kodama).width * 3) : ''}<p>${typography(esc(texte))}</p>` },
}));

const from = (path: string) => readFileSync(path, 'utf8');
const LICENSE = '/*! driver.js, licence MIT, Copyright (c) Kamran Ahmed, https://github.com/kamranahmedse/driver.js */\n';

/** Un script et une feuille de style : driver.js, puis ce qui est propre à Codama. */
export const visitScript = () => `${LICENSE}${from('node_modules/driver.js/dist/driver.js.iife.js')}\nwindow.codamaEtapes=${JSON.stringify(steps)};\n${from('assets/visite/visite.js')}`;
export const visitStyles = () => `${LICENSE}${from('node_modules/driver.js/dist/driver.css')}\n${from('assets/visite/visite.css')}`;
