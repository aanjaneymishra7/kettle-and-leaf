import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// On GitHub Pages the site lives under /<repo>/, so the workflow sets BASE_PATH=/kettle-and-leaf/.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  test: { environment: 'jsdom', include: ['tests/unit/**/*.test.js'] },
});
