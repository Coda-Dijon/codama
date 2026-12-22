import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_URL } from './config.ts';

export type Grade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

const API = 'https://bff.ecoindex.fr';
const page = encodeURIComponent(SITE_URL);
/** Le résultat détaillé, sur ecoindex.fr. */
export const ecoindexUrl = `${API}/redirect/?url=${page}`;

/** La note de la dernière mesure de l'accueil. Seule une lettre de A à G passe : la réponse vient d'un autre site. */
export function readGrade(answer: unknown): Grade | undefined {
  const grade = (answer as { 'latest-result'?: { grade?: unknown } } | null)?.['latest-result']?.grade;
  return typeof grade === 'string' && /^[A-G]$/.test(grade) ? (grade as Grade) : undefined;
}

/** Lue une fois, à la construction : le navigateur n'appelle jamais EcoIndex. Une panne chez eux ne bloque pas le site. */
export async function fetchGrade(): Promise<Grade | undefined> {
  if (process.env.FAKE_DIR) return readGrade(JSON.parse(readFileSync(join(process.env.FAKE_DIR, 'ecoindex.json'), 'utf8')));
  try {
    const response = await fetch(`${API}/api/results/?url=${page}`, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`réponse ${response.status}`);
    const grade = readGrade(await response.json());
    if (!grade) console.warn(`⚠️  EcoIndex : ${SITE_URL} n'est pas encore mesuré. À lancer sur https://www.ecoindex.fr`);
    return grade;
  } catch (e) {
    console.warn(`⚠️  EcoIndex injoignable, badge sans note : ${(e as Error).message}`);
    return undefined;
  }
}
