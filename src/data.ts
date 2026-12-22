import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { KATAS_README_URL, PROMOS } from './config.ts';
import { parseCatalogue } from './parse/catalogue.ts';
import { parseDeck } from './parse/flashcards.ts';
import type { Branch, Deck, Kata, KataMeta, MirrorConfig, Participant, Session } from './types.ts';

/** FAKE_DIR=tests/fixtures : participants, séances, issues et catalogue factices, sans réseau. */
const FAKE = process.env.FAKE_DIR;
const json = <T>(path: string) => JSON.parse(readFileSync(path, 'utf8')) as T;

/** Le catalogue ne s'écrit que dans coda-katas : fichier local si KATAS_README est défini, sinon lecture sur GitHub. */
export async function readCatalogue(): Promise<string> {
  const local = process.env.KATAS_README ?? (FAKE && join(FAKE, 'coda-katas.md'));
  if (local) return readFileSync(local, 'utf8');
  const response = await fetch(KATAS_README_URL, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`Lecture du catalogue impossible (${response.status}) : ${KATAS_README_URL}`);
  return response.text();
}

export interface ReferenceData {
  branches: Branch[];
  katas: Kata[];
  mirror: MirrorConfig;
  participants: Participant[];
  sessions: Session[];
  decks: Deck[];
  warnings: string[];
}

export function checkParticipants(participants: Participant[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  participants.forEach((p, i) => {
    if (typeof p.login !== 'string' || !/^[a-z\d][a-z\d-]{0,38}$/i.test(p.login) || typeof p.active !== 'boolean') {
      errors.push(`participants.json [${i}] : login GitHub valide et active (true ou false) sont obligatoires`);
      return;
    }
    if (!p.promo) errors.push(`participants.json : « ${p.login} » n'a pas de promo (${PROMOS.join(', ')}…)`);
    const key = p.login.toLowerCase();
    if (seen.has(key)) errors.push(`participants.json : « ${p.login} » apparaît deux fois`);
    seen.add(key);
  });
  return errors;
}

export function checkSessions(sessions: Session[], katas: Kata[]): string[] {
  const errors: string[] = [];
  sessions.forEach((s, i) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date ?? '') || Number.isNaN(Date.parse(s.date))) errors.push(`sessions.json [${i}] : date attendue au format AAAA-MM-JJ`);
    if (!katas.some((k) => k.id === s.kata)) errors.push(`sessions.json, ${s.date} : kata « ${s.kata} » inconnu`);
    if (sessions.findIndex((o) => o.date === s.date) !== i) errors.push(`sessions.json : deux séances le ${s.date}`);
  });
  return errors;
}

export function loadDecks(katas: Kata[], dir = 'data/flashcards'): { decks: Deck[]; errors: string[] } {
  const decks: Deck[] = [];
  const errors: string[] = [];
  for (const file of existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort() : []) {
    const id = file.replace(/\.md$/, '');
    if (!katas.some((k) => k.id === id)) {
      errors.push(`${dir}/${file} : aucun kata ne s'appelle « ${id} » (noms possibles : ${katas.map((k) => k.id).join(', ')})`);
      continue;
    }
    try {
      decks.push(parseDeck(id, readFileSync(join(dir, file), 'utf8'), `${dir}/${file}`));
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  return { decks, errors };
}

/** Charge et vérifie toutes les données versionnées. Lève une erreur lisible si quelque chose cloche. */
export async function loadReferenceData(): Promise<ReferenceData> {
  const branches = json<Branch[]>('data/branches.json');
  const { mirror, katas: metas } = json<{ mirror: MirrorConfig; katas: Record<string, KataMeta> }>('data/katas.json');
  const katas = parseCatalogue(await readCatalogue(), branches, metas);
  const participants = json<Participant[]>(join(FAKE ?? 'data', 'participants.json'));
  const sessions = json<Session[]>(join(FAKE ?? 'data', 'sessions.json')).sort((a, b) => a.date.localeCompare(b.date));
  const { decks, errors: deckErrors } = loadDecks(katas);
  const errors = [...checkParticipants(participants), ...checkSessions(sessions, katas), ...deckErrors];
  if (errors.length) throw new Error(`Données invalides :\n- ${errors.join('\n- ')}`);
  const warnings = Object.keys(metas)
    .filter((id) => !katas.some((k) => k.id === id))
    .map((id) => `data/katas.json : « ${id} » n'est plus au catalogue`);
  return { branches, katas, mirror, participants, sessions, decks, warnings };
}
