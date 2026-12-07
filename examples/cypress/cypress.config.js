const { defineConfig } = require('cypress');

// SITE_URL=https://aanjaneymishra7.github.io/kettle-and-leaf/buggy/ npx cypress run --project examples/cypress
module.exports = defineConfig({
  e2e: { baseUrl: process.env.SITE_URL || 'https://aanjaneymishra7.github.io/kettle-and-leaf/', supportFile: false, specPattern: 'e2e/**/*.cy.js' },
});
