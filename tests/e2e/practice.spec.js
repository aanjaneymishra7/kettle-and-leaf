import { test, expect } from '@playwright/test';

test('real pages return 200 and missing ones 404, like GitHub Pages', async ({ request }) => {
  for (const path of ['', 'shop/', 'tea/masala-chai-blend/', 'journal/water-temperature-matters/', 'practice/', 'buggy/', 'buggy/cart/'])
    expect((await request.get(path)).status(), path).toBe(200);
  for (const path of ['no-such-page', 'tea/not-a-tea/', 'buggy/delivery-info'])
    expect((await request.get(path)).status(), path).toBe(404);
});

test('the practice page links the two copies and clears shop data', async ({ page }) => {
  await page.goto('practice');
  await expect(page.getByText('You are here')).toBeVisible();
  await expect(page.locator('.copy.here h3')).toHaveText('Clean shop');
  await expect(page.getByRole('link', { name: 'See the example tests' })).toHaveAttribute('href', /kettle-and-leaf\/tree\/main\/examples/);
  await page.goto('tea/assam-breakfast');
  await page.getByRole('button', { name: /Add to cart/ }).click();
  await expect(page.locator('.badge')).toHaveText('1');
  await page.goto('practice');
  await page.getByRole('button', { name: 'Clear shop data' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'cleared' })).toHaveText('Shop data cleared.');
  await expect(page.locator('.badge')).toHaveText('0');
  await page.getByRole('link', { name: 'Open the buggy shop' }).click();
  await expect(page).toHaveURL(/\/kettle-and-leaf\/buggy\/practice/);
  await expect(page.locator('.copy.here h3')).toHaveText('Buggy shop');
});

test.describe('the buggy copy has its planted bugs (and the clean shop does not)', () => {
  for (const [name, base, buggy] of [['clean', '', false], ['buggy', 'buggy/', true]]) {
    test(name, async ({ page }) => {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await expect.soft(page.goto(base).then(() => page.locator('.bug-strip').count())).resolves.toBe(buggy ? 1 : 0);
      // 1. CHAI10 should take 10% off ₹420
      await page.goto(base + 'tea/masala-chai-blend');
      await page.getByRole('button', { name: /Add to cart/ }).click();
      await page.goto(base + 'cart');
      await page.getByPlaceholder('Coupon code').fill('CHAI10');
      await page.getByRole('button', { name: 'Apply' }).click();
      await expect(page.getByTestId('total')).toHaveText(buggy ? '₹465' : '₹427');
      // 2. "In stock only" should hide Kashmiri Kahwa
      await page.goto(base + 'shop?cat=green&inStock=1');
      await expect(page.locator('#results-count')).toHaveText(buggy ? '4 teas' : '3 teas');
      // 3. sign-up should refuse an email with no domain ending
      await page.goto(base + 'signup');
      await page.getByLabel('Email').fill('asha@example');
      await page.getByRole('button', { name: 'Create account' }).click();
      await expect(page.getByText('Enter your name.')).toBeVisible();
      await expect(page.getByText('Enter a valid email address.')).toHaveCount(buggy ? 0 : 1);
      // 4. broken footer link
      await expect(page.getByRole('link', { name: 'Delivery info' })).toHaveCount(buggy ? 1 : 0);
      // 5. a script error on the journal
      await page.goto(base + 'journal');
      await page.waitForTimeout(300);
      expect(errors.length > 0).toBe(buggy);
      // 6. tea tins without a text alternative
      await expect(page.goto(base + 'shop').then(() => page.getByRole('img', { name: 'Assam Breakfast tin' }).count())).resolves.toBe(buggy ? 0 : 1);
    });
  }
});
