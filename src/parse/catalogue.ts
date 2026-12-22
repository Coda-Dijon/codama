import type { Branch, Kata, KataMeta } from '../types.ts';
import { KATAS_REPO_URL } from '../config.ts';
import { slugify } from '../text.ts';

const EXCLUDED = 'Autres sources';

/** « 13.gilded-rose/README.md » → « gilded-rose » : renuméroter un dossier ne change rien (KA-02). */
export function kataIdOf(title: string, url: string): string {
  const folder = url.match(/^(?:\.\/)?([^/:]+)\/README\.md$/i)?.[1];
  return folder ? slugify(folder.replace(/^\d+\./, '')) : slugify(title);
}

/** « Diamond Kata (PBT) » → « Diamond Kata » ; « Pizzeria du Coin - IoC » → « Pizzeria du Coin ». */
export const displayTitle = (title: string) => title.replace(/\s+-\s.*$/, '').replace(/\s*\([^)]*\)$/, '').trim();

/**
 * Lit le README de coda-katas : un titre « ## » = une branche, « - [Titre](lien) » = un kata.
 * Lève une erreur qui liste tous les problèmes si le format est cassé (KA-01).
 */
export function parseCatalogue(markdown: string, branches: Branch[], metas: Record<string, KataMeta> = {}): Kata[] {
  const katas: Kata[] = [];
  const errors: string[] = [];
  const found = new Set<string>();
  let branch: Branch | undefined;
  let skipping = true;

  markdown.split(/\r?\n/).forEach((line, i) => {
    const heading = line.match(/^## (.+)$/)?.[1]?.trim();
    if (heading) {
      skipping = heading === EXCLUDED;
      branch = branches.find((b) => slugify(b.source) === slugify(heading));
      if (branch) found.add(branch.id);
      else if (!skipping) errors.push(`ligne ${i + 1} : la branche « ${heading} » est absente de data/branches.json`);
      return;
    }
    if (skipping || !/^\s*[-*] /.test(line)) return;
    const link = line.match(/^\s*[-*] \[([^\]]+)\]\(([^)\s]+)\)/);
    if (!link) {
      errors.push(`ligne ${i + 1} : un kata doit s'écrire « - [Titre](lien) »`);
      return;
    }
    if (!branch) return;
    const [, rawTitle, href] = link as unknown as [string, string, string];
    const id = kataIdOf(rawTitle, href);
    const title = displayTitle(rawTitle);
    if (katas.some((k) => k.id === id || k.title === title)) {
      errors.push(`ligne ${i + 1} : le kata « ${title} » apparaît deux fois`);
      return;
    }
    const url = /^https?:/.test(href) ? href : `${KATAS_REPO_URL}/blob/main/${href.replace(/^\.\//, '')}`;
    const meta = metas[id] ?? {};
    katas.push({ ...meta, id, branchId: branch.id, title, short: meta.short ?? title, url });
  });

  for (const b of branches) {
    if (!found.has(b.id)) errors.push(`la branche « ${b.source} » est introuvable`);
    else if (!katas.some((k) => k.branchId === b.id)) errors.push(`la branche « ${b.source} » n'a aucun kata`);
  }
  if (errors.length) throw new Error(`README de coda-katas illisible :\n- ${errors.join('\n- ')}`);
  return katas;
}
