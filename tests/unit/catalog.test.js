import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { query, PAGE_SIZE } from '../../src/lib/catalog.js';
import { reducer } from '../../src/lib/store.jsx';
import { safeNext } from '../../src/pages/Account.jsx';

const products = JSON.parse(readFileSync('public/data/products.json', 'utf8'));

describe('shop query', () => {
  test('pages of 6, page number clamped', () => {
    const p1 = query(products, {});
    expect(p1).toMatchObject({ total: products.length, page: 1, pages: Math.ceil(products.length / PAGE_SIZE) });
    expect(p1.items).toHaveLength(PAGE_SIZE);
    expect(query(products, { page: '99' }).page).toBe(p1.pages);
    expect(query(products, { page: '-3' }).page).toBe(1);
    const all = [1, 2, 3].flatMap(page => query(products, { page: String(page) }).items.map(p => p.slug));
    expect(new Set(all).size).toBe(products.length);
  });
  test('search covers name, origin, description and tasting notes, case-insensitive', () => {
    expect(query(products, { q: 'DARJEELING' }).items.map(p => p.slug)).toEqual(expect.arrayContaining(['darjeeling-first-flush', 'darjeeling-oolong', 'silver-needle-white']));
    expect(query(products, { q: 'cardamom' }).total).toBe(3);
    expect(query(products, { q: 'zzz' }).total).toBe(0);
  });
  test('several kinds, max price, in stock only', () => {
    const r = query(products, { cat: 'green,white', max: '600', inStock: '1' });
    expect(r.items.every(p => ['green', 'white'].includes(p.category) && p.price <= 600 && p.stock > 0)).toBe(true);
    expect(r.items.map(p => p.slug)).not.toContain('kashmiri-kahwa');
  });
  test('sorting', () => {
    const prices = query(products, { sort: 'price-asc', page: '1' }).items.map(p => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(query(products, { sort: 'price-desc' }).items[0].slug).toBe('silver-needle-white');
    expect(query(products, { sort: 'nonsense' }).items[0].featured).toBe(true);
  });
});

describe('cart and orders', () => {
  const empty = { cart: [], coupon: null, users: [], session: null, orders: [], sold: {}, reviews: {} };
  const line = (grams, qty) => ({ slug: 'assam-breakfast', name: 'Assam', grams, price: 380, qty });
  test('same tea and pack merges, different pack is a new line', () => {
    let s = reducer(empty, { type: 'add', line: line(100, 1) });
    s = reducer(s, { type: 'add', line: line(100, 2) });
    s = reducer(s, { type: 'add', line: line(250, 1) });
    expect(s.cart.map(l => [l.grams, l.qty])).toEqual([[100, 3], [250, 1]]);
    expect(reducer(s, { type: 'qty', slug: 'assam-breakfast', grams: 250, qty: 0 }).cart).toHaveLength(1);
  });
  test('placing an order empties the cart and records stock sold in 100 g units', () => {
    const s = reducer({ ...empty, cart: [line(250, 2), line(50, 1)], coupon: 'CHAI10' }, { type: 'order', order: { id: 'KL1', lines: [line(250, 2), line(50, 1)] } });
    expect(s).toMatchObject({ cart: [], coupon: null, sold: { 'assam-breakfast': 5.5 } });
    expect(s.orders[0].id).toBe('KL1');
  });
});

describe('login redirect', () => {
  test.each([['/checkout', '/checkout'], ['/account', '/account'], ['//evil.com', '/account'], ['https://evil.com', '/account'], ['/\\evil.com', '/account'], [null, '/account'], ['javascript:alert(1)', '/account']])(
    'next=%s goes to %s', (next, to) => expect(safeNext(next)).toBe(to));
});
