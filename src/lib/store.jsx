// App state: cart, coupon, accounts, orders, stock sold and reviews, kept in localStorage so it survives reloads.
// Demo only: there is no server, so accounts live in this browser (passwords are salted and hashed, never stored as typed).
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { stockUnits } from './pricing.js';

const KEY = 'kl-state-v1';
const initial = { cart: [], coupon: null, users: [], session: null, orders: [], sold: {}, reviews: {} };

function load() {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return initial; }
}

export function reducer(s, a) {
  switch (a.type) {
    case 'add': {
      const i = s.cart.findIndex(l => l.slug === a.line.slug && l.grams === a.line.grams);
      if (i < 0) return { ...s, cart: [...s.cart, a.line] };
      const cart = s.cart.slice(); cart[i] = { ...cart[i], qty: cart[i].qty + a.line.qty };
      return { ...s, cart };
    }
    case 'qty': return { ...s, cart: s.cart.map(l => l.slug === a.slug && l.grams === a.grams ? { ...l, qty: a.qty } : l).filter(l => l.qty > 0) };
    case 'remove': return { ...s, cart: s.cart.filter(l => !(l.slug === a.slug && l.grams === a.grams)) };
    case 'coupon': return { ...s, coupon: a.code };
    case 'signup': return { ...s, users: [...s.users, a.user], session: { email: a.user.email, name: a.user.name } };
    case 'login': return { ...s, session: { email: a.user.email, name: a.user.name } };
    case 'logout': return { ...s, session: null };
    case 'order': {
      const sold = { ...s.sold };
      for (const l of a.order.lines) sold[l.slug] = (sold[l.slug] || 0) + stockUnits(l.grams) * l.qty;
      return { ...s, orders: [a.order, ...s.orders], cart: [], coupon: null, sold };
    }
    case 'review': return { ...s, reviews: { ...s.reviews, [a.slug]: [a.review, ...(s.reviews[a.slug] || [])] } };
    case 'reset': return initial;
    default: return s;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ } }, [state]);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}

/** Stock left for a tea (100 g units), after this browser's past orders. */
export const stockLeft = (state, p) => Math.max(0, p.stock - (state.sold[p.slug] || 0));
/** 100 g units of a tea already in the cart, across pack sizes. */
export const inCart = (state, slug) => state.cart.filter(l => l.slug === slug).reduce((n, l) => n + stockUnits(l.grams) * l.qty, 0);
export const cartCount = state => state.cart.reduce((n, l) => n + l.qty, 0);

export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + ':' + password);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export function newSalt() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
}
