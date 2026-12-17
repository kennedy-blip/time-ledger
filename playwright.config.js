import { defineConfig, devices } from '@playwright/test';

// Allow overriding the browser binary (e.g. a locally provided Chromium in a
// sandboxed environment). CI uses the standard Playwright browsers.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const launchOptions = executablePath ? { executablePath } : {};

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45000,
  fullyParallel: false,
  workers: 1,
  reporter: [['github'], ['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    // screencast/trace artifacts are unreliable on non-standard Chromium builds
    trace: executablePath ? 'off' : 'retain-on-failure',
    launchOptions
  },
  // Run against the production build + preview server so the service worker,
  // hashed assets and offline behaviour match the deployed site.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 180000
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } }
  ]
});
