# Kettle & Leaf

A multi-page tea shop built with React and Vite, tested in CI and deployed to GitHub Pages by GitHub Actions. There is no backend: the catalogue is loaded from JSON at runtime and everything a shopper does (cart, accounts, orders, reviews, stock) is kept in the browser.

**Live:** https://aanjaneymishra7.github.io/kettle-and-leaf/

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

This is a demo: no payment is taken and the data never leaves your browser.

## How it is hosted

GitHub Pages only serves static files, so two things make a multi-page app work there:

1. The build is made for the repo's sub-path (`BASE_PATH=/kettle-and-leaf/`). Vite prefixes every asset with it and React Router uses it as the base name.
2. `npm run build` copies `index.html` to `404.html`. When someone opens a deep link such as `/kettle-and-leaf/tea/masala-chai-blend`, Pages serves the 404 file, which is the app, and the router shows the right page.

The workflow in `.github/workflows/pages.yml` runs on every push to `main`:

```
test   unit tests (Vitest) → browser tests (Playwright, desktop + mobile, on the production build)
build  vite build with BASE_PATH → upload the dist folder
deploy publish to GitHub Pages
```

Pull requests run the tests only. A failing test stops the deploy.

## Tests

- **47 unit tests** for pricing, coupons, stock across pack sizes, form validation, search and filtering, the store reducer and the login redirect check.
- **10 browser journeys × 2 screen sizes**: filters kept in the URL across reloads, paging with Back, every menu page, deep links, 404s, a full purchase (sign up, two pack sizes, coupon, address errors, express delivery, a bad then good card, confirmation, order history), stock limits, login with a wrong password and an off-site `next` link, reviews kept after reload, and the contact form.

The tests were checked by breaking the code on purpose (removing a checkout fix, changing the free-delivery threshold) and confirming they fail.

## Run it

```bash
npm install
npm run dev                         # http://localhost:5173
npm test                            # unit tests
npx playwright install chromium
npm run e2e                         # browser tests on the production build
```

## Built with

React 19, React Router 7, Vite 8, Vitest, Playwright, GitHub Actions and GitHub Pages.
