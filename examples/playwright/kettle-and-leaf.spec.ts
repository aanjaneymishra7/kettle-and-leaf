// Six example tests for Kettle & Leaf. Run them with Playwright, or import this file into TestPilot.
// The site address comes from playwright.config.ts (SITE_URL), so the same tests run on the clean or the buggy shop.
import { test, expect } from '@playwright/test';

test('Browse a category from the home page', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Chai', exact: true }).click();
  await expect(page).toHaveURL(/cat=chai/);
  await expect(page.getByText('2 teas')).toBeVisible();
});

test('Show only green teas that are in stock', async ({ page }) => {
  await page.goto('shop');
  await page.getByLabel('Green', { exact: true }).click();
  await expect(page.getByText('4 teas')).toBeVisible();
  await page.getByLabel('In stock only').click();
  await expect(page.getByText('3 teas')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sikkim Temi Green' })).toBeVisible();
});

test('Search teas by flavour', async ({ page }) => {
  await page.goto('shop');
  await page.getByPlaceholder('Search teas').fill('rose');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByText('1 tea matching')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rose Cardamom Green' })).toBeVisible();
});

test('Apply a coupon in the cart', async ({ page }) => {
  await page.goto('tea/masala-chai-blend');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added 1 × 100 g to your cart.')).toBeVisible();
  await page.goto('cart');
  await page.getByPlaceholder('Coupon code').fill('CHAI10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('CHAI10 applied')).toBeVisible();
  await expect(page.getByTestId('total')).toHaveText('₹427');
});

test('Sign-up refuses an email with no domain ending', async ({ page }) => {
  await page.goto('signup');
  await page.getByLabel('Name').fill('Asha Rao');
  await page.getByLabel('Email').fill('asha@example');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
});

test('Your account needs a login', async ({ page }) => {
  await page.goto('account');
  await expect(page).toHaveURL(/login/);
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  await page.getByRole('link', { name: 'Create an account' }).click();
  await expect(page).toHaveURL(/signup/);
});
