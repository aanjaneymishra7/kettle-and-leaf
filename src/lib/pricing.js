// Prices, pack sizes, coupons and shipping. Pure functions: unit-tested in tests/unit/pricing.test.js.
import { BUGS } from './bugs.js';

/** Pack sizes. Bigger packs cost less per gram. Base price is for 100 g. */
export const PACKS = [
  { grams: 50, factor: 0.55 },
  { grams: 100, factor: 1 },
  { grams: 250, factor: 2.3 },
];

export const FREE_SHIPPING_FROM = 999;
export const SHIPPING = { standard: 49, express: 149 };

export const COUPONS = {
  CHAI10: { kind: 'percent', value: 10, label: '10% off' },
  FIRSTCUP: { kind: 'flat', value: 150, minSubtotal: 800, label: '₹150 off orders over ₹800' },
  FREESHIP: { kind: 'shipping', label: 'Free standard delivery' },
};

export function packPrice(basePrice, grams) {
  const pack = PACKS.find(p => p.grams === grams);
  if (!pack) throw new Error(`No ${grams} g pack`);
  return Math.round(basePrice * pack.factor);
}

/** How many grams of a tea a cart line uses, so the stock check is in 100 g units across all pack sizes. */
export const stockUnits = grams => grams / 100;

/** The most of this pack you can add, given stock (in 100 g units) and what's already in the cart. */
export function maxAddable(stock, grams, inCartUnits) {
  return Math.max(0, Math.floor((stock - inCartUnits) / stockUnits(grams) + 1e-9));
}

export function formatINR(n) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

/** Checks a coupon code against the subtotal. Returns { ok, coupon } or { ok:false, reason }. */
export function checkCoupon(rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { ok: false, reason: 'Enter a code.' };
  const c = COUPONS[code];
  if (!c) return { ok: false, reason: `"${code}" isn't a valid code.` };
  if (c.minSubtotal && subtotal < c.minSubtotal) return { ok: false, reason: `${code} needs an order of ${formatINR(c.minSubtotal)} or more.` };
  return { ok: true, code, coupon: c };
}

/**
 * Totals for a cart. lines: [{ price, qty }]. delivery: 'standard' | 'express'.
 * Free standard delivery from ₹999 (after discount) or with FREESHIP; express always costs extra.
 */
export function totals(lines, { coupon = null, delivery = 'standard' } = {}) {
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  let discount = 0;
  const c = coupon ? checkCoupon(coupon, subtotal) : null;
  if (c && c.ok) {
    if (c.coupon.kind === 'percent') discount = Math.round(subtotal * c.coupon.value / (BUGS ? 1000 : 100));   // bug 1: 1% instead of 10%
    if (c.coupon.kind === 'flat') discount = Math.min(c.coupon.value, subtotal);
  }
  const afterDiscount = subtotal - discount;
  const freeStandard = afterDiscount >= FREE_SHIPPING_FROM || (c && c.ok && c.coupon.kind === 'shipping');
  let shipping = 0;
  if (lines.length) shipping = delivery === 'express' ? SHIPPING.express : freeStandard ? 0 : SHIPPING.standard;
  return { subtotal, discount, shipping, total: afterDiscount + shipping, coupon: c && c.ok ? c.code : null, couponError: c && !c.ok ? c.reason : null };
}
