import { expect } from '@playwright/test';

/** Mobile layouts hide the nav behind a Menu button. */
export async function nav(page, name) {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
}

export async function addToCart(page, slug, { grams = 100, qty = 1 } = {}) {
  await page.goto(`tea/${slug}`);
  await page.getByRole('radio', { name: new RegExp(`^${grams} g`) }).check({ force: true });
  for (let i = 1; i < qty; i++) await page.getByRole('button', { name: 'One more' }).click();
  await page.getByRole('button', { name: /Add to cart/ }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Added' })).toBeVisible();
}

export async function fillAddress(page, a = {}) {
  const v = { name: 'Asha Rao', email: 'asha@example.in', phone: '98765 43210', line1: '12 MG Road, Koregaon Park', city: 'Pune', state: 'Maharashtra', pin: '411001', ...a };
  await page.getByLabel('Full name').fill(v.name);
  await page.getByLabel('Email').fill(v.email);
  await page.getByLabel('Mobile number').fill(v.phone);
  await page.getByLabel('House number and street').fill(v.line1);
  await page.getByLabel('City').fill(v.city);
  await page.getByLabel('State').selectOption(v.state);
  await page.getByLabel('PIN code').fill(v.pin);
}
