import { test, expect } from '@playwright/test';
import { addToCart, fillAddress, nav } from './helpers.js';

test('full purchase: pack sizes, coupon, validation, card payment, confirmation, account history', async ({ page }) => {
  // sign up first, so the order shows in the account
  await page.goto('signup');
  await page.getByLabel('Name').fill('Asha Rao');
  await page.getByLabel('Email').fill('asha@example.in');
  await page.getByLabel('Password', { exact: true }).fill('chai1234');
  await page.getByLabel('Confirm password').fill('chai1234');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Asha' })).toBeVisible();

  await addToCart(page, 'masala-chai-blend', { grams: 250 });          // 966
  await addToCart(page, 'darjeeling-first-flush', { grams: 50, qty: 2 }); // 2 x 352 = 704
  await expect(page.locator('.badge')).toHaveText('3');
  await page.goto('cart');
  await expect(page.getByTestId('total')).toHaveText('₹1,670');           // free delivery over ₹999
  await page.getByPlaceholder('Coupon code').fill('firstcup');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('FIRSTCUP applied')).toBeVisible();
  await expect(page.getByTestId('total')).toHaveText('₹1,520');
  await page.getByRole('button', { name: 'Checkout' }).click();

  // step 1: errors are shown and focus moves to the first bad field
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Please fix the 5 highlighted fields.')).toBeVisible();   // name + email came from the account
  await expect(page.getByLabel('Mobile number')).toBeFocused();
  await fillAddress(page, { pin: '41100' });
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Enter a 6-digit PIN code.')).toBeVisible();
  await page.getByLabel('PIN code').fill('411001');
  await page.getByRole('button', { name: 'Continue' }).click();

  // step 2: express delivery costs ₹149 even though the order is over ₹999
  await page.getByRole('radio', { name: /Express/ }).check();
  await expect(page.getByTestId('total')).toHaveText('₹1,669');
  await page.getByRole('button', { name: 'Continue' }).click();

  // step 3: card with a bad check digit, then a good one
  await page.getByRole('radio', { name: 'Debit or credit card' }).check();
  await page.getByLabel('Card number').fill('4111 1111 1111 1112');
  await page.getByLabel('Expiry (MM/YY)').fill('08/29');
  await page.getByLabel('CVV').fill('123');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Enter a valid card number.')).toBeVisible();
  await page.getByLabel('Card number').fill('4111 1111 1111 1111');
  await page.getByRole('button', { name: 'Continue' }).click();

  // step 4: review and place
  await expect(page.getByText('Card ending 1111')).toBeVisible();
  await page.getByRole('button', { name: 'Place order · ₹1,669' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you, Asha!' })).toBeVisible();
  const orderId = (await page.locator('.eyebrow').first().textContent()).replace('Order ', '');
  expect(orderId).toMatch(/^KL\d{6}$/);
  await expect(page.locator('.badge')).toHaveText('0');

  await page.getByRole('link', { name: 'Your orders' }).click();
  await expect(page.getByRole('link', { name: orderId })).toBeVisible();
  await expect(page.getByRole('row', { name: new RegExp(orderId) })).toContainText('₹1,669');
});

test('stock limits: you can\'t add more than is left, across pack sizes', async ({ page }) => {
  await addToCart(page, 'silver-needle-white', { grams: 250 });     // 4 x 100 g in stock -> 250 g used, 150 g left
  await page.getByRole('radio', { name: /^250 g/ }).check({ force: true });
  await expect(page.getByRole('button', { name: /Add to cart/ })).toBeDisabled();
  await page.getByRole('radio', { name: /^50 g/ }).check({ force: true });
  const more = page.getByRole('button', { name: 'One more' });
  await more.click(); await more.click();
  await expect(page.getByLabel('Quantity')).toHaveValue('3');         // 3 x 50 g = the last 150 g
  await expect(more).toBeDisabled();
  await page.goto('tea/kashmiri-kahwa');
  await expect(page.getByText('Out of stock.')).toBeVisible();
});

test('the account page needs a login and returns you to it; wrong passwords are refused', async ({ page }) => {
  await page.goto('account');
  await expect(page).toHaveURL(/login\?next=%2Faccount/);
  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.getByLabel('Name').fill('Ravi');
  await page.getByLabel('Email').fill('ravi@example.in');
  await page.getByLabel('Password', { exact: true }).fill('masala99');
  await page.getByLabel('Confirm password').fill('masala99');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Ravi' })).toBeVisible();
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('banner').getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/login/);
  await page.goto('login?next=//evil.example');
  await page.getByLabel('Email').fill('ravi@example.in');
  await page.getByLabel('Password').fill('wrong-pass1');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('That email and password don\'t match.');
  await page.getByLabel('Password').fill('masala99');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/kettle-and-leaf\/account$/);      // not to another website
});

test('a review appears at once and is still there after a reload', async ({ page }) => {
  await page.goto('tea/tulsi-ginger');
  await page.getByRole('button', { name: 'Post review' }).click();
  await expect(page.getByText('Choose a rating.')).toBeVisible();
  await page.getByLabel('Your name').fill('Neha');
  await page.getByLabel('Rating').selectOption('4');
  await page.getByLabel('Review', { exact: true }).fill('Calming before bed, nice ginger kick.');
  await page.getByRole('button', { name: 'Post review' }).click();
  await expect(page.getByText('Thanks, your review is up.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Calming before bed, nice ginger kick.')).toBeVisible();
});

test('contact form validation and confirmation', async ({ page }) => {
  await page.goto('contact');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('.field .error')).toHaveCount(4);
  await page.getByLabel('Name').fill('Asha Rao');
  await page.getByLabel('Email').fill('asha@example.in');
  await page.getByLabel('Topic').selectOption('wholesale');
  await page.getByLabel('Message').fill('We run a small café in Pune and want 5 kg a month.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status')).toHaveText('Thanks, Asha. We reply within one working day.');
  await nav(page, 'Shop');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All teas');
});
