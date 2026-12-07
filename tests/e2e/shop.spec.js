import { test, expect } from '@playwright/test';
import { nav } from './helpers.js';

test('home page loads its data and links into the shop', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Loose-leaf tea/);
  await expect(page.getByRole('heading', { name: 'Masala Chai Blend' })).toBeVisible();
  await page.getByRole('link', { name: 'Chai', exact: true }).click();
  await expect(page).toHaveURL(/shop\?cat=chai/);
  await expect(page.getByRole('status')).toHaveText('2 teas');
  expect(errors).toEqual([]);
});

test('filters, search, sort and pages live in the URL and survive a reload', async ({ page }) => {
  await page.goto('shop');
  await expect(page.locator('#results-count')).toHaveText('14 teas');
  await page.getByRole('checkbox', { name: 'Green' }).click();   // checked state comes from the URL, which updates a moment later
  await expect(page.getByRole('checkbox', { name: 'Green' })).toBeChecked();
  await expect(page.locator('#results-count')).toHaveText('4 teas');
  await page.getByLabel('Sort by').selectOption('price-desc');
  await expect(page.locator('.card h3').first()).toHaveText('Kashmiri Kahwa');
  await page.getByRole('checkbox', { name: 'In stock only' }).click();   // checked state comes from the URL, which updates a moment later
  await expect(page.getByRole('checkbox', { name: 'In stock only' })).toBeChecked();
  await expect(page.locator('#results-count')).toHaveText('3 teas');
  await expect(page).toHaveURL(/cat=green/);
  await expect(page).toHaveURL(/inStock=1/);
  await page.reload();
  await expect(page.locator('#results-count')).toHaveText('3 teas');
  await expect(page.locator('.card h3').first()).toHaveText('Sikkim Temi Green');
  await page.getByRole('searchbox').fill('rose');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('#results-count')).toHaveText('1 tea matching "rose"');
  await page.getByRole('searchbox').fill('espresso');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText('No teas match those filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('#results-count')).toHaveText('14 teas');
});

test('paging and the back button', async ({ page }) => {
  await page.goto('shop');
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Page 2 of 3')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('.card')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  await page.goBack();
  await expect(page.getByText('Page 2 of 3')).toBeVisible();
});

test('every page in the menu opens, and deep links work on a fresh load', async ({ page }) => {
  await page.goto('./');
  for (const [link, heading] of [['Shop', 'All teas'], ['Journal', 'Journal'], ['Contact', 'Get in touch'], ['For testers', 'Practise testing on this shop'], ['Log in', 'Log in']]) {
    await nav(page, link);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
  }
  await page.goto('journal/water-temperature-matters');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Why water temperature matters');
  await expect(page).toHaveTitle('Why water temperature matters · Kettle & Leaf');
});

test('unknown pages, teas and posts show a helpful 404', async ({ page }) => {
  for (const path of ['nope', 'tea/not-a-tea', 'journal/missing', 'orders/KL000000']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/We couldn't find that/);
    await expect(page.getByRole('link', { name: 'Browse teas' })).toBeVisible();
  }
});
