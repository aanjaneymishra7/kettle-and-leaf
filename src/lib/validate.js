import { BUGS } from './bugs.js';
// Form validation. Each function returns an object of field -> message for the fields that are wrong ({} when all good).

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[6-9]\d{9}$/;           // Indian mobile, 10 digits
const PIN = /^[1-9]\d{5}$/;              // Indian PIN code

export const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

const clean = v => String(v ?? '').trim();
export const digits = v => clean(v).replace(/[\s-]/g, '');

export function validateAddress(a) {
  const e = {};
  if (clean(a.name).length < 2) e.name = 'Enter your full name.';
  if (!EMAIL.test(clean(a.email))) e.email = 'Enter a valid email address.';
  const phone = digits(a.phone).replace(/^(\+91|91|0)(?=\d{10}$)/, '');
  if (!PHONE.test(phone)) e.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
  if (clean(a.line1).length < 5) e.line1 = 'Enter your house number and street.';
  if (clean(a.city).length < 2) e.city = 'Enter your city.';
  if (!STATES.includes(a.state)) e.state = 'Choose your state.';
  if (!PIN.test(digits(a.pin))) e.pin = 'Enter a 6-digit PIN code.';
  return e;
}

/** Luhn checksum, the check digit every card number carries. */
export function luhn(num) {
  let sum = 0, alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = num.charCodeAt(i) - 48;
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d; alt = !alt;
  }
  return num.length > 0 && sum % 10 === 0;
}

/** Card expiry "MM/YY": valid through the end of that month. */
export function expiryOk(v, now = new Date()) {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(clean(v));
  if (!m) return false;
  const end = new Date(2000 + Number(m[2]), Number(m[1]), 1);   // first day of the following month
  return end > now;
}

export function validatePayment(p, now = new Date()) {
  const e = {};
  if (p.method === 'card') {
    const num = digits(p.card);
    if (!/^\d{13,19}$/.test(num) || !luhn(num)) e.card = 'Enter a valid card number.';
    if (!expiryOk(p.expiry, now)) e.expiry = 'Enter a future expiry date as MM/YY.';
    if (!/^\d{3,4}$/.test(clean(p.cvv))) e.cvv = 'Enter the 3 or 4 digits on the back.';
  } else if (p.method === 'upi') {
    if (!/^[a-z0-9._-]{2,256}@[a-z]{2,64}$/i.test(clean(p.upi))) e.upi = 'Enter a UPI ID like name@okbank.';
  } else if (p.method !== 'cod') {
    e.method = 'Choose how to pay.';
  }
  return e;
}

export function validateSignup(s) {
  const e = {};
  if (clean(s.name).length < 2) e.name = 'Enter your name.';
  if (!(BUGS ? /^[^\s@]+@[^\s@]+$/ : EMAIL).test(clean(s.email))) e.email = 'Enter a valid email address.';   // bug 3: sign-up accepts an email with no domain ending
  const pw = String(s.password ?? '');
  if (pw.length < 8) e.password = 'Use at least 8 characters.';
  else if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) e.password = 'Use letters and at least one number.';
  if (s.confirm !== undefined && s.confirm !== pw) e.confirm = 'The passwords don\'t match.';
  return e;
}

export function validateContact(c) {
  const e = {};
  if (clean(c.name).length < 2) e.name = 'Enter your name.';
  if (!EMAIL.test(clean(c.email))) e.email = 'Enter a valid email address.';
  if (!['order', 'wholesale', 'other'].includes(c.topic)) e.topic = 'Choose a topic.';
  if (clean(c.message).length < 20) e.message = 'Tell us a bit more (at least 20 characters).';
  return e;
}
