import { defineConfig } from 'vitest/config';

// Tests hors ligne : catalogue, séances et issues viennent des fixtures.
export default defineConfig({ test: { env: { FAKE_DIR: 'tests/fixtures' } } });
