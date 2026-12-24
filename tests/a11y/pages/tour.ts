import { Site } from './site.ts';

/** La visite guidée, lancée depuis l'accueil. */
export class GuidedTour extends Site {
  async open() { await this.goto('/'); }

  get launchButton() { return this.page.getByRole('button', { name: 'Faire la visite guidée' }); }
  get step() { return this.page.getByRole('dialog'); }
  stepButton(name: 'Suivant' | 'Terminer') { return this.step.getByRole('button', { name }); }
  /** L'élément de la page que l'étape montre. */
  target(selector: string) { return this.page.locator(selector).first(); }
}
