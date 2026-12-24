import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseDeck } from '../src/parse/flashcards.ts';
import { LANGUAGES, md } from '../src/render/md.ts';
import { kataPage } from '../src/render/pages.ts';
import { data } from './helpers.ts';

const branch = data.branches.find((b) => b.id === 'langages')!;
const lessons = data.katas.filter((k) => k.branchId === branch.id);
const ctx = { ...data, outside: [], people: [], forest: [], today: '2027-01-14' };

it('C# 101 donne un kata par séance, avec son énoncé, ses slides et ses cartes', () => {
  expect(lessons.map((k) => k.id)).toEqual([1, 2, 3, 4, 5, 6].map((n) => `csharp-101-${n}`));
  expect(new Set(lessons.map((k) => k.url)).size).toBe(6);
  for (const k of lessons) {
    expect(k.url).toMatch(/^https:\/\/github\.com\/Coda-Dijon\/csharp-101\/blob\/main\/s\d-[a-z-]+\/README\.md$/);
    expect(kataPage(ctx, k)).toContain(k.slides);
  }
});

const text = (c: { promptMd?: string; answerMd: string }) => `${c.promptMd ?? ''}\n${c.answerMd}`;
const withCode = (cards: typeof data.decks[number]['cards']) => cards.filter((c) => text(c).includes('```')).length / cards.length;

it('les cartes de C# alternent code et concepts, à parts à peu près égales', () => {
  for (const k of lessons) {
    const share = withCode(data.decks.find((d) => d.kataId === k.id)!.cards);
    expect(share, k.id).toBeGreaterThanOrEqual(0.4);
    expect(share, k.id).toBeLessThanOrEqual(0.6);
  }
});

it('chaque paquet montre du code, et chaque extrait dit son langage', () => {
  const used = new Set<string>();
  for (const d of data.decks) {
    expect(withCode(d.cards), d.kataId).toBeGreaterThan(0);
    for (const [, lang] of d.cards.map(text).join('\n').matchAll(/^```(.*)\n[\s\S]*?^```$/gm)) {
      if (lang === 'text') continue; // une réponse HTTP brute
      expect(LANGUAGES, `${d.kataId} : « ${lang} »`).toHaveProperty(lang!);
      used.add(lang!);
    }
  }
  expect(used.size).toBeGreaterThanOrEqual(10);
  expect(md('```java\nint f(int a) { return 1; }\n```')).not.toMatch(/hljs-(params|function)/); // pas de balise sans couleur
  expect(md('```rust\nfn f() {}\n```')).toMatch(/^<p class="lang">Rust<\/p><pre/);
});

it("ce qui précède « --- » se lit avec la question, coloré ; la réponse reste cachée", () => {
  const html = kataPage(ctx, lessons[0]!);
  const card = html.slice(html.indexOf('<article'), html.indexOf('</article>'));
  const [before, answer] = card.split('data-answer') as [string, string];
  expect(before).toContain('<span class="hljs-keyword">var</span>');
  expect(answer).toContain('ne compile pas');
  expect(answer).not.toContain('<pre');
});

it('un « --- » dans un bloc de code ne coupe pas la carte', () => {
  const [a, b] = parseDeck('x', '# T\n\n### A ?\n```yaml\n---\na: 1\n```\n\n### B ?\n```yaml\n---\n```\n---\nOui.').cards;
  expect(a!.promptMd).toBeUndefined();
  expect(b).toMatchObject({ promptMd: '```yaml\n---\n```', answerMd: 'Oui.' });
  expect(() => parseDeck('x', '# T\n\n### A ?\ncode\n---\n')).toThrow('pas de réponse');
});

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
it.each(['couchant', 'sakura', 'nuit', 'cartouche', 'codadvent'])('le code coloré se lit dans le thème %s', (theme) => {
  const rule = readFileSync('assets/codama.css', 'utf8').match(new RegExp(`\\[data-theme=${theme}\\]\\{(--bg[^}]*)`))![1]!;
  const color = (name: string) => luminance(rule.match(new RegExp(`--${name}:(#[0-9a-f]{6})`))![1]!);
  for (const token of ['ck', 'ct', 'cs', 'cn', 'cf', 'mut', 'ink']) {
    const [light, dark] = [color('code'), color(token)].sort((x, y) => y - x) as [number, number];
    expect((light + 0.05) / (dark + 0.05), token).toBeGreaterThanOrEqual(4.5);
  }
});
