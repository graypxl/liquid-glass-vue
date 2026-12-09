import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 35_000,
  expect: { timeout: 8_000 },
  workers: 2,
  use: { baseURL: 'http://127.0.0.1:4371', trace: 'retain-on-failure', actionTimeout: 8_000 },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    ...(process.env.GLASS_TEST_FIREFOX ? [{ name: 'firefox', use: { ...devices['Desktop Firefox'] } }] : []),
  ],
  webServer: [
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 4371 --strictPort',
      url: 'http://127.0.0.1:4371/docs/',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run dev:h5 --prefix examples/uni-app -- --host 127.0.0.1 --port 4372 --strictPort',
      url: 'http://127.0.0.1:4372/',
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
