import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE_URL, SOCIAL_IMAGE } from '../src/config.ts';
import { page } from '../src/render/layout.ts';

const html = page({ path: 'katas/', title: 'Les katas', description: 'Des katas & "des branches".', nav: 'katas', body: '' });
const meta = (key: string) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)">`))?.[1];

describe("L'aperçu sur les réseaux sociaux", () => {
  it('porte le titre, la description et l\'adresse de la page', () => {
    expect(meta('og:title')).toBe('Les katas · Codama');
    expect(meta('og:description')).toBe('Des katas &amp; &quot;des branches&quot;.');
    expect(meta('og:url')).toBe(`${SITE_URL}katas/`);
    expect(meta('twitter:card')).toBe('summary_large_image');
  });

  it('montre une image à une adresse absolue, qui change avec le dessin', () => {
    const version = createHash('sha256').update(readFileSync(SOCIAL_IMAGE.path)).digest('hex').slice(0, 8);
    expect(meta('og:image')).toBe(`${SITE_URL}${SOCIAL_IMAGE.path}?v=${version}`);
    expect(meta('og:image')).toMatch(/^https:\/\//);
    expect(meta('twitter:image:alt')).toBe(meta('og:image:alt'));
  });

  it('annonce le vrai format et la vraie taille de l\'image', () => {
    const png = readFileSync(SOCIAL_IMAGE.path);
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(meta('og:image:type')).toBe('image/png');
    expect([meta('og:image:width'), meta('og:image:height')].map(Number)).toEqual([png.readUInt32BE(16), png.readUInt32BE(20)]);
  });
});
