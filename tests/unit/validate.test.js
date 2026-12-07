import { describe, expect, test } from 'vitest';
import { expiryOk, luhn, validateAddress, validateContact, validatePayment, validateSignup } from '../../src/lib/validate.js';

const good = { name: 'Asha Rao', email: 'asha@example.in', phone: '98765 43210', line1: '12 MG Road', city: 'Pune', state: 'Maharashtra', pin: '411001' };

describe('address', () => {
  test('a complete Indian address passes', () => expect(validateAddress(good)).toEqual({}));
  test.each([['+91 98765 43210'], ['09876543210'], ['98765-43210']])('phone %s is accepted', phone => {
    expect(validateAddress({ ...good, phone })).toEqual({});
  });
  test.each([
    ['phone', '5876543210'], ['phone', '98765'], ['pin', '011001'], ['pin', '41100'], ['email', 'asha@'], ['state', 'Atlantis'], ['name', ' A '], ['line1', 'x'],
  ])('%s = %j is refused', (field, value) => {
    expect(Object.keys(validateAddress({ ...good, [field]: value }))).toEqual([field]);
  });
});

describe('payment', () => {
  const now = new Date('2026-12-07T10:00:00Z');
  test('Luhn check digit', () => {
    expect(luhn('4111111111111111')).toBe(true);
    expect(luhn('4111111111111112')).toBe(false);
  });
  test('expiry is valid through the end of its month', () => {
    expect(expiryOk('12/26', now)).toBe(true);
    expect(expiryOk('11/26', now)).toBe(false);
    expect(expiryOk('13/27', now)).toBe(false);
    expect(expiryOk('1/27', now)).toBe(false);
  });
  test('card, UPI and cash on delivery', () => {
    expect(validatePayment({ method: 'card', card: '4111 1111 1111 1111', expiry: '08/29', cvv: '123' }, now)).toEqual({});
    expect(Object.keys(validatePayment({ method: 'card', card: '4111 1111 1111 1112', expiry: '08/20', cvv: '12' }, now)).sort()).toEqual(['card', 'cvv', 'expiry']);
    expect(validatePayment({ method: 'upi', upi: 'asha.rao@okhdfc' })).toEqual({});
    expect(validatePayment({ method: 'upi', upi: 'asha rao' })).toHaveProperty('upi');
    expect(validatePayment({ method: 'cod' })).toEqual({});
    expect(validatePayment({ method: 'bitcoin' })).toHaveProperty('method');
  });
});

describe('sign-up and contact', () => {
  test('password needs 8+ characters with letters and a number, and must match', () => {
    expect(validateSignup({ name: 'Asha', email: 'a@b.in', password: 'chai1234', confirm: 'chai1234' })).toEqual({});
    expect(validateSignup({ name: 'Asha', email: 'a@b.in', password: 'chai', confirm: 'chai' })).toHaveProperty('password');
    expect(validateSignup({ name: 'Asha', email: 'a@b.in', password: 'chaichai', confirm: 'chaichai' })).toHaveProperty('password');
    expect(validateSignup({ name: 'Asha', email: 'a@b.in', password: 'chai1234', confirm: 'chai12345' })).toHaveProperty('confirm');
  });
  test('contact needs a topic and a real message', () => {
    expect(validateContact({ name: 'Asha', email: 'a@b.in', topic: 'order', message: 'Where is my order KL123456 please?' })).toEqual({});
    expect(Object.keys(validateContact({ name: 'Asha', email: 'a@b.in', topic: '', message: 'hi' })).sort()).toEqual(['message', 'topic']);
  });
});
