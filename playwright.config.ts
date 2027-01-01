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
  workers: process.env.CI ? '100%' : '50%', // CI gives each part of the suite a machine to itself; locally, leave half the cores free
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
        // Not `url`: Playwright probes it before starting the server, and under WSL's mirrored networking a closed loopback
        // port never refuses, so every local run lost over two minutes. If the port is taken, `serve` moves to another one; waiting
        // for this exact port makes that fail instead of testing whatever else is running there.
        wait: { stdout: new RegExp(`localhost:${PORT}`) },
        timeout: 15_000,
      },
});
