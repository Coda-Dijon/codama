import { Site } from './site.ts';

/** Les badges d'une personne, et celui à coller sur son profil GitHub. */
export class ProfileBadgePage extends Site {
  async open(who: string) { await this.goto(`/arbre/${who}/badges/`); }

  get badgeThemePicker() { return this.page.getByRole('combobox', { name: 'Thème du badge' }); }
  get badgeThemeOptions() { return this.badgeThemePicker.locator('option'); }
  get image() { return this.page.getByRole('img', { name: /Aperçu du badge/ }); }
  get code() { return this.page.locator('#code-badge'); }
  get copyButton() { return this.page.getByRole('button', { name: 'Copier le code' }); }
  get status() { return this.page.getByRole('status'); }
  get finisherTitle() { return this.page.getByRole('heading', { name: 'Finisher' }); }

  async allowClipboard() { await this.page.context().grantPermissions(['clipboard-read', 'clipboard-write']); }
  clipboard() { return this.page.evaluate(() => navigator.clipboard.readText()); }

  /** La largeur du dessin, une fois l'image chargée ; `false` avant. */
  imageWidth() { return this.image.evaluate((n) => (n as HTMLImageElement).complete && (n as HTMLImageElement).naturalWidth); }
}

/** La cabane des jardinier·es : aucune page n'y mène, il faut taper le mot. */
export class GardenerPage extends ProfileBadgePage {
  override async open() { await this.goto('/jardinier/'); }
  override get image() { return this.page.locator('[data-badge]'); }
  async typeSecretWord() { await this.page.keyboard.type('jardinier'); }
}
