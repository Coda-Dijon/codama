import { Site } from './site.ts';

/** « Mon arbre » : la page où chacun dit qui il est. */
export class MyTreePage extends Site {
  async open() { await this.goto('/moi/'); }

  person(name: string) { return this.page.getByRole('button', { name: new RegExp(`^${name}`) }); }
}
