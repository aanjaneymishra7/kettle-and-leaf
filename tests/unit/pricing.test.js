import { describe, expect, test } from 'vitest';
import { checkCoupon, formatINR, maxAddable, packPrice, totals } from '../../src/lib/pricing.js';

describe('pack prices', () => {
  test('50 g, 100 g and 250 g, bigger packs cheaper per gram', () => {
    expect([50, 100, 250].map(g => packPrice(420, g))).toEqual([231, 420, 966]);
    expect(packPrice(420, 250) / 250).toBeLessThan(packPrice(420, 100) / 100);
    expect(() => packPrice(420, 75)).toThrow(/No 75 g pack/);
  });
  test('INR formatting uses Indian grouping', () => {
    expect(formatINR(123456.4)).toBe('₹1,23,456');
  });
});

describe('stock limits across pack sizes (stock is counted in 100 g units)', () => {
  test.each([
    [5, 100, 0, 5], [5, 250, 0, 2], [5, 50, 0, 10], [5, 100, 4.5, 0], [5, 50, 4.5, 1], [0, 50, 0, 0], [3, 250, 1, 0],
  ])('stock %s, %s g pack, %s in cart -> can add %s', (stock, grams, inCart, expected) => {
    expect(maxAddable(stock, grams, inCart)).toBe(expected);
  });
});

describe('coupons', () => {
  test('codes are case- and space-insensitive', () => {
    expect(checkCoupon(' chai10 ', 500)).toMatchObject({ ok: true, code: 'CHAI10' });
  });
  test('unknown, empty and below-minimum codes explain why', () => {
    expect(checkCoupon('NOPE', 500)).toEqual({ ok: false, reason: '"NOPE" isn\'t a valid code.' });
    expect(checkCoupon('', 500).ok).toBe(false);
    expect(checkCoupon('FIRSTCUP', 799)).toEqual({ ok: false, reason: 'FIRSTCUP needs an order of ₹800 or more.' });
    expect(checkCoupon('FIRSTCUP', 800).ok).toBe(true);
  });
});

describe('totals', () => {
  const lines = [{ price: 420, qty: 2 }, { price: 231, qty: 1 }];   // 1071
  test('free standard delivery from ₹999', () => {
    expect(totals(lines)).toMatchObject({ subtotal: 1071, discount: 0, shipping: 0, total: 1071 });
    expect(totals([{ price: 998, qty: 1 }])).toMatchObject({ shipping: 49, total: 1047 });
    expect(totals([{ price: 999, qty: 1 }])).toMatchObject({ shipping: 0, total: 999 });
  });
  test('the free-delivery threshold is checked after the discount', () => {
    expect(totals(lines, { coupon: 'CHAI10' })).toMatchObject({ discount: 107, shipping: 49, total: 1071 - 107 + 49 });
  });
  test('flat coupon, never more than the subtotal', () => {
    expect(totals([{ price: 900, qty: 1 }], { coupon: 'FIRSTCUP' })).toMatchObject({ discount: 150, total: 750 + 49 });
  });
  test('FREESHIP makes standard free, express still costs ₹149', () => {
    expect(totals([{ price: 300, qty: 1 }], { coupon: 'FREESHIP' })).toMatchObject({ shipping: 0, total: 300 });
    expect(totals([{ price: 300, qty: 1 }], { coupon: 'FREESHIP', delivery: 'express' })).toMatchObject({ shipping: 149, total: 449 });
  });
  test('an invalid coupon gives no discount and says why', () => {
    expect(totals([{ price: 300, qty: 1 }], { coupon: 'FIRSTCUP' })).toMatchObject({ discount: 0, coupon: null, couponError: expect.stringMatching(/₹800/) });
  });
  test('an empty cart costs nothing, not even delivery', () => {
    expect(totals([], { delivery: 'express' })).toMatchObject({ subtotal: 0, shipping: 0, total: 0 });
  });
});
