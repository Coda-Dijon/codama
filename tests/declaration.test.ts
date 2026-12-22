import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { FIELDS, MIRROR_URL, REQUEST_URL } from '../src/config.ts';

it.each([REQUEST_URL, MIRROR_URL])('%s ouvre un formulaire qui existe', (url) => {
  const form = readFileSync(`.github/ISSUE_TEMPLATE/${new URL(url).searchParams.get('template')}`, 'utf8');
  expect(form).toContain(FIELDS.kata);
});
