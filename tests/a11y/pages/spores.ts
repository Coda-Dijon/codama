import { Site } from './site.ts';

/** Les spores qui flottent dans le thème Codadvent, et leur bouton. */
export class Spores extends Site {
  get layer() { return this.page.locator('.spores'); }
  get button() { return this.page.getByRole('button', { name: /les spores/ }); }
  get stopButton() { return this.page.getByRole('button', { name: 'Arrêter les spores' }); }
  get restartButton() { return this.page.getByRole('button', { name: 'Relancer les spores' }); }

  movingCount() {
    return this.page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && /spores|derive/.test(a.animationName)).length);
  }
}
