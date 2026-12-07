# Kettle & Leaf

A practice website for testing, made for [TestPilot](https://testpilot.ai.id). It's a real multi-page tea shop (React, Vite, React Router), deployed to GitHub Pages by GitHub Actions, in two copies:

- **Clean shop:** https://aanjaneymishra7.github.io/kettle-and-leaf/ — everything works.
- **Buggy shop:** https://aanjaneymishra7.github.io/kettle-and-leaf/buggy/ — the same shop with six planted bugs for your tests to find.

Ready-made example tests are in [`examples/`](examples/), in every format TestPilot understands: Playwright, Cypress, Gherkin, CSV/Excel and plain English. Import one into TestPilot, or run it yourself with Playwright or Cypress. The site's own [For testers](https://aanjaneymishra7.github.io/kettle-and-leaf/practice) page lists test data such as coupons, a test card and addresses.

There is no backend: the catalogue is loaded from JSON at runtime and everything a shopper does (cart, accounts, orders, reviews, stock) is kept in the browser.

## What it does

| Page | What happens there |
| --- | --- |
| Home `/` | Featured teas and journal posts, loaded from `public/data/*.json` |
| Shop `/shop` | Search, category and price filters, in-stock filter, sorting and paging. All of it lives in the URL, so a filtered view can be shared, reloaded or navigated with Back |
| Tea `/tea/:slug` | 50, 100 or 250 g packs with their own prices, a quantity stepper that stops at the stock left, brewing guide, reviews you can post, related teas |
| Cart `/cart` | Change quantities, coupons (`CHAI10`, `FIRSTCUP`, `FREESHIP`), free delivery from ₹999 |
| Checkout `/checkout` | Four steps: address (Indian mobile and PIN checks), delivery speed, payment (UPI, card with Luhn and expiry checks, or cash), review. Stock is checked again when the order is placed |
| Order `/orders/:id` | Confirmation with the delivery date |
| Log in, sign up, account | Passwords are salted and hashed with SHA-256 in the browser. `/account` needs a login and sends you back after it; the `next` link only goes to pages on this site |
| Journal, contact, 404 | Articles, a validated contact form, and a helpful page for unknown links |
| For testers `/practice` | Which copy you're on, test data, ideas for what to test, and a button that clears your shop data |

This is a demo: no payment is taken and the data never leaves your browser.

## How it is hosted

GitHub Pages only serves static files, so three things make a multi-page app work there:

1. The build is made for the repo's sub-path (`BASE_PATH=/kettle-and-leaf/`). Vite prefixes every asset with it and React Router uses it as the base name.
2. `scripts/static-routes.mjs` writes a copy of `index.html` into a folder for every real page (`shop/`, `tea/masala-chai-blend/`, ...). Those pages return HTTP 200, so testing tools don't report them as broken. Addresses that don't exist still return 404, and `404.html` (also the app) shows a helpful message.
3. `scripts/build-pages.mjs` builds the shop twice: once at the root, and once at `buggy/` with `VITE_BUGS=1`.

`scripts/serve-pages.mjs` serves the build locally with the same status codes and redirects as GitHub Pages, and the browser tests run against it.

The workflow in `.github/workflows/pages.yml` runs on every push to `main`:

```
test   unit tests (Vitest) → browser tests (Playwright, desktop + mobile, on the production build)
build  vite build with BASE_PATH → upload the dist folder
deploy publish to GitHub Pages
```

Pull requests run the tests only. A failing test stops the deploy.

## Tests

- **47 unit tests** for pricing, coupons, stock across pack sizes, form validation, search and filtering, the store reducer and the login redirect check.
- **14 browser journeys × 2 screen sizes**: filters kept in the URL across reloads, paging with Back, every menu page, deep links, 404s, a full purchase (sign up, two pack sizes, coupon, address errors, express delivery, a bad then good card, confirmation, order history), stock limits, login with a wrong password and an off-site `next` link, reviews kept after reload, the contact form, the status code of every page, the practice page, and a check that each planted bug is in the buggy copy and not in the clean one.
- **The six example tests** run on every push too, so they can't drift from the site.

The tests were checked by breaking the code on purpose (removing a checkout fix, changing the free-delivery threshold) and confirming they fail.

## Run it

```bash
npm install
npm run dev                         # http://localhost:5173
npm test                            # unit tests
npx playwright install chromium
npm run e2e                         # browser tests on the production build
node scripts/serve-pages.mjs        # serve the build like GitHub Pages: http://localhost:4173/kettle-and-leaf/
```

## Built with

React 19, React Router 7, Vite 8, Vitest, Playwright, GitHub Actions and GitHub Pages.
