import { TEMPLATES } from './helpers.ts';
import { expect, test } from './pages/index.ts';

/** Budget par page (RGESN) : à relever en connaissance de cause, pas pour faire passer le test. */
const MAX = { requests: 7, kilobytes: 75, elements: 600 };

for (const path of TEMPLATES) {
  test(`Sobriété : ${path} tient dans son budget, sans rien charger ailleurs`, async ({ site, baseURL }) => {
    const loaded = await site.load(path);
    expect(loaded.filter((r) => !r.url.startsWith(baseURL!)).map((r) => r.url)).toEqual([]);
    expect(loaded.length).toBeLessThanOrEqual(MAX.requests);
    expect(loaded.reduce((n, r) => n + r.bytes, 0) / 1024).toBeLessThanOrEqual(MAX.kilobytes);
    expect(await site.elementCount()).toBeLessThanOrEqual(MAX.elements);
  });
}
