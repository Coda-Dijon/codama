import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { FIELDS, REQUEST_URL } from '../src/config.ts';

it('le bouton ouvre un formulaire qui existe', () => {
  const form = readFileSync(`.github/ISSUE_TEMPLATE/${new URL(REQUEST_URL).searchParams.get('template')}`, 'utf8');
  expect(form).toContain(FIELDS.kata);
});

it('le lien vers le code est obligatoire', () => {
  const form = readFileSync('.github/ISSUE_TEMPLATE/kata.yml', 'utf8');
  const code = form.split('  - type: ').find((f) => f.includes(`label: "${FIELDS.code}"`));
  expect(code).toContain('required: true');
});
