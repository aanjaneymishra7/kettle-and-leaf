import { defineConfig, devices } from '@playwright/test';

// Tests the production build, served under /kettle-and-leaf/ exactly like GitHub Pages.
const channel = process.env.PW_CHANNEL || undefined;
const args = process.getuid?.() === 0 ? ['--no-sandbox'] : [];
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173/kettle-and-leaf/', trace: 'retain-on-failure', launchOptions: { channel, args } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: { channel, args } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions: { channel, args } } },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    env: { BASE_PATH: '/kettle-and-leaf/' },
    url: 'http://localhost:4173/kettle-and-leaf/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
