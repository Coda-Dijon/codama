import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_URL } from './config.ts';

export type Grade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

const API = 'https://bff.ecoindex.fr';
const page = encodeURIComponent(SITE_URL);
/** Tant qu'aucune mesure n'est lue : EcoIndex renvoie vers le résultat s'il en connaît un, sinon vers son accueil. */
const FALLBACK = `${API}/redirect/?url=${page}`;

export interface Ecoindex {
  grade?: Grade;
  /** La page du résultat, sur ecoindex.fr. */
  url: string;
}

/** La dernière mesure de l'accueil. La réponse vient d'un autre site : seuls une lettre de A à G et un identifiant passent. */
export function readResult(answer: unknown): Ecoindex {
  const { grade, id } = (answer as { 'latest-result'?: { grade?: unknown; id?: unknown } } | null)?.['latest-result'] ?? {};
  if (typeof grade !== 'string' || !/^[A-G]$/.test(grade) || typeof id !== 'string' || !/^[\da-f-]{36}$/.test(id)) return { url: FALLBACK };
  return { grade: grade as Grade, url: `https://www.ecoindex.fr/resultat/?id=${id}` };
}

/** Lue une fois, à la construction : le navigateur n'appelle jamais EcoIndex. Une panne chez eux ne bloque pas le site. */
export async function fetchEcoindex(): Promise<Ecoindex> {
  if (process.env.FAKE_DIR) return readResult(JSON.parse(readFileSync(join(process.env.FAKE_DIR, 'ecoindex.json'), 'utf8')));
  try {
    // Sans « refresh », EcoIndex peut répondre longtemps « pas de résultat » après une première mesure.
    const response = await fetch(`${API}/api/results/?url=${page}&refresh=true`, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`réponse ${response.status}`);
    const result = readResult(await response.json());
    if (!result.grade) console.warn(`⚠️  EcoIndex : ${SITE_URL} n'est pas encore mesuré. À lancer sur https://www.ecoindex.fr`);
    return result;
  } catch (e) {
    console.warn(`⚠️  EcoIndex injoignable, badge sans note : ${(e as Error).message}`);
    return { url: FALLBACK };
  }
}
