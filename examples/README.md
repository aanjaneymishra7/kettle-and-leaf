# Example tests for Kettle & Leaf

Six tests for the shop, written in every format TestPilot understands, so you can try TestPilot without writing anything, or copy the style you already use.

| Format | File |
| --- | --- |
| Playwright (TypeScript) | [`playwright/kettle-and-leaf.spec.ts`](playwright/kettle-and-leaf.spec.ts) |
| Cypress (JavaScript) | [`cypress/e2e/kettle-and-leaf.cy.js`](cypress/e2e/kettle-and-leaf.cy.js) |
| Gherkin | [`gherkin/kettle-and-leaf.feature`](gherkin/kettle-and-leaf.feature) |
| Spreadsheet | [`sheet/kettle-and-leaf.csv`](sheet/kettle-and-leaf.csv) or [`.xlsx`](sheet/kettle-and-leaf.xlsx), with columns Test, Step and Expected |
| Plain English | [`plain-english.md`](plain-english.md), to paste in as instructions (needs AI on your TestPilot server) |

The tests:

1. Browse a category from the home page
2. Show only green teas that are in stock
3. Search teas by flavour
4. Apply a coupon in the cart
5. Sign-up refuses an email with no domain ending
6. Your account needs a login

## Two copies of the shop

| Copy | Address | What to expect |
| --- | --- | --- |
| Clean | https://aanjaneymishra7.github.io/kettle-and-leaf/ | All six tests pass |
| Buggy | https://aanjaneymishra7.github.io/kettle-and-leaf/buggy/ | Tests 2, 4 and 5 fail, and TestPilot's own scan finds three more problems |

Every address in the tests is relative ("shop", "cart"), so the same file runs on either copy. Keep the slash at the end of the site address.

## Run them in TestPilot

1. Create a project with one of the addresses above as its website.
2. On the project page, press **Import** in the Tests panel and pick any of the files in the table. TestPilot shows the six tests it made; press **Add 6 tests**. Nothing in the file is run as code.
3. Press **Run now**. On the clean shop every step passes. On the buggy shop the report shows which step failed and a screenshot of the page.

TestPilot never clicks anything that pays, places an order, sends a message or logs out, and never opens the checkout address, even on a practice site. That is why these tests stop at the cart. The full purchase is covered by this repository's own tests in [`tests/e2e`](../tests/e2e).

## Run them yourself

```bash
# Playwright
npx playwright test -c examples/playwright
SITE_URL=https://aanjaneymishra7.github.io/kettle-and-leaf/buggy/ npx playwright test -c examples/playwright

# Cypress
npm i -D cypress
SITE_URL=https://aanjaneymishra7.github.io/kettle-and-leaf/buggy/ npx cypress run --project examples/cypress
```

## The planted bugs (spoilers)

The buggy copy is the same code built with `VITE_BUGS=1`. Each bug is marked with a `bug N` comment in `src/`.

| # | Bug | Caught by |
| --- | --- | --- |
| 1 | `CHAI10` takes 1% off instead of 10% | Test 4: the total is ₹465, not ₹427 |
| 2 | "In stock only" still shows Kashmiri Kahwa, which is out of stock | Test 2: 4 teas instead of 3 |
| 3 | Sign-up accepts `asha@example`, an email with no domain ending | Test 5 |
| 4 | The footer has a "Delivery info" link to a page that doesn't exist | TestPilot's scan (broken link, 404) |
| 5 | The journal page throws a script error | TestPilot's scan (browser console error) |
| 6 | The tea tin pictures have no text alternative | TestPilot's scan (accessibility) |

## How these were checked

Every file was imported with TestPilot's own importer (no lines skipped) and run with TestPilot's test runner against both copies: 6 passes on the clean shop, and tests 2, 4 and 5 failing on the buggy one. The Playwright file also runs in this repository's CI on every push.
