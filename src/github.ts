import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Octokit } from '@octokit/rest';
import { REPO } from './config.ts';
import { isAdventRequest, isKataRequest } from './parse/issue.ts';
import type { Issue } from './types.ts';

/** Toutes les déclarations (issues ouvertes et fermées) du repo central. FAKE_DIR permet un build hors ligne. */
export async function fetchIssues(): Promise<Issue[]> {
  if (process.env.FAKE_DIR) return JSON.parse(readFileSync(join(process.env.FAKE_DIR, 'issues.json'), 'utf8'));
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    // En CI, un site vide écraserait la forêt : mieux vaut échouer.
    if (process.env.REQUIRE_ISSUES) throw new Error('GITHUB_TOKEN est obligatoire pour ce build.');
    console.warn('⚠️  Ni GITHUB_TOKEN ni FAKE_DIR : build sans aucune déclaration.');
    return [];
  }
  const [owner, repo] = REPO.split('/') as [string, string];
  const octokit = new Octokit({ auth: token });
  const raw = await octokit.paginate(octokit.rest.issues.listForRepo, { owner, repo, state: 'all', per_page: 100 });
  return raw
    .filter((i) => !i.pull_request && (isKataRequest(i.body) || isAdventRequest(i.body)))
    .map((i) => ({
      number: i.number,
      url: i.html_url,
      author: i.user?.login ?? '',
      state: i.state === 'closed' ? 'closed' : 'open',
      labels: i.labels.map((l) => (typeof l === 'string' ? l : (l.name ?? ''))),
      body: i.body ?? '',
      createdAt: i.created_at,
      closedAt: i.closed_at ?? undefined,
    }));
}
