import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  outputDir: 'artifacts/traces/booking',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'artifacts/reports/playwright', open: 'never' }],
  ],
  workers: 1,
  timeout: 120_000,
  use: {
    baseURL: 'http://127.0.0.1:3101',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'next start -H 127.0.0.1 -p 3101',
    url: 'http://127.0.0.1:3101/login',
    reuseExistingServer: false,
  },
});
