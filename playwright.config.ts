import { defineConfig } from '@playwright/test';

// Tests d'accessibilité (RGAA 4.1), sur le site de démo déjà construit dans dist/.
const PORT = 4179;

export default defineConfig({
  testDir: 'tests/a11y',
  testMatch: '*.a11y.ts', // pas « .test.ts », que vitest prendrait aussi
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, locale: 'fr-FR' },
  webServer: { command: `npx --yes serve@14.2.4 dist -l ${PORT}`, port: PORT, reuseExistingServer: false },
});
