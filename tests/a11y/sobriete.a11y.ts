import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { TEMPLATES } from './helpers.ts';

/** Budget par page (RGESN) : à relever en connaissance de cause, pas pour faire passer le test. */
const MAX = { requests: 7, kilobytes: 75, elements: 600 };

for (const path of TEMPLATES) {
  test(`Sobriété : ${path} tient dans son budget, sans rien charger ailleurs`, async ({ page, baseURL }) => {
    const responses: Promise<{ url: string; bytes: number }>[] = [];
    page.on('response', (r) => {
      if (r.url().startsWith('data:') || r.status() >= 300) return;
      responses.push(r.body().then((b) => ({ url: r.url(), bytes: r.url().endsWith('.woff2') ? b.length : gzipSync(b).length })));
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    const loaded = await Promise.all(responses);
    expect(loaded.filter((r) => !r.url.startsWith(baseURL!)).map((r) => r.url)).toEqual([]);
    expect(loaded.length).toBeLessThanOrEqual(MAX.requests);
    expect(loaded.reduce((n, r) => n + r.bytes, 0) / 1024).toBeLessThanOrEqual(MAX.kilobytes);
    // Comme EcoIndex : sans compter l'intérieur des dessins SVG.
    expect(await page.evaluate(() => document.querySelectorAll('*').length - document.querySelectorAll('svg *').length)).toBeLessThanOrEqual(MAX.elements);
  });
}
