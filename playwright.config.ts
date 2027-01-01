import { defineConfig, devices } from '@playwright/test';
import { appDir } from './tests/support/paths';

const PORT = 4173;
// BASE_URL points the suite at any deployed Neblina. Unset, it serves the static export in <app>/out.
const baseURL = process.env.BASE_URL || `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0, // retries only in CI: locally a flaky test should fail loudly
  workers: process.env.CI ? '100%' : 4, // one per core on the 4-core CI runner, where each browser profile has a machine to itself
  reporter: process.env.CI ? [['list'], ['blob']] : [['list'], ['html', { open: 'never' }]], // CI merges the three blobs into one report
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 14'] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npx serve "${appDir}/out" -l ${PORT} --no-clipboard`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
});
