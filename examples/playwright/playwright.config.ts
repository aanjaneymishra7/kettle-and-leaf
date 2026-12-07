import { defineConfig } from '@playwright/test';

// SITE_URL=https://aanjaneymishra7.github.io/kettle-and-leaf/buggy/ npx playwright test -c examples/playwright
export default defineConfig({
  testDir: '.',
  use: { baseURL: process.env.SITE_URL || 'https://aanjaneymishra7.github.io/kettle-and-leaf/' },
});
