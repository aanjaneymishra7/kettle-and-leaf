import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTitle } from '../components/ui.jsx';
import { useData } from '../lib/useData.js';
import { FREE_SHIPPING_FROM, checkCoupon, formatINR, maxAddable, stockUnits, totals } from '../lib/pricing.js';
import { inCart, stockLeft, useStore } from '../lib/store.jsx';

export default function Cart() {
  useTitle('Your cart');
  const { state, dispatch } = useStore();
  const { data } = useData('products');
  const nav = useNavigate();
  const [code, setCode] = useState(state.coupon || '');
  const [codeMsg, setCodeMsg] = useState('');
  const t = totals(state.cart, { coupon: state.coupon });
  if (!state.cart.length) return (
    <div className="wrap section narrow"><h1>Your cart</h1><div className="empty"><p>Your cart is empty.</p><Link to="/shop" className="btn">Browse teas</Link></div></div>
  );
  const room = line => {
    const tea = data?.[0].find(p => p.slug === line.slug);
    if (!tea) return 99;
    return line.qty + maxAddable(stockLeft(state, tea), line.grams, inCart(state, line.slug));
  };
  const toFree = FREE_SHIPPING_FROM - (t.subtotal - t.discount);
  return (
    <div className="wrap section">
      <h1>Your cart</h1>
      <div className="cart">
        <ul className="lines" aria-label="Items in your cart">
          {state.cart.map(l => (
            <li key={l.slug + l.grams} className="line">
              <div><Link to={`/tea/${l.slug}`}><strong>{l.name}</strong></Link><p className="muted small">{l.grams} g pack · {formatINR(l.price)} each</p></div>
              <div className="stepper" role="group" aria-label={`Quantity of ${l.name} ${l.grams} g`}>
                <button aria-label="One fewer" onClick={() => dispatch({ type: 'qty', slug: l.slug, grams: l.grams, qty: l.qty - 1 })}>−</button>
                <output aria-live="polite">{l.qty}</output>
                <button aria-label="One more" disabled={l.qty >= room(l)} onClick={() => dispatch({ type: 'qty', slug: l.slug, grams: l.grams, qty: l.qty + 1 })}>+</button>
              </div>
              <span className="price">{formatINR(l.price * l.qty)}</span>
              <button className="linkish" onClick={() => dispatch({ type: 'remove', slug: l.slug, grams: l.grams })} aria-label={`Remove ${l.name} ${l.grams} g`}>Remove</button>
            </li>))}
        </ul>
        <aside className="summary" aria-label="Order summary">
          <form className="row tight" onSubmit={e => {
            e.preventDefault();
            const c = checkCoupon(code, t.subtotal);
            if (c.ok) { dispatch({ type: 'coupon', code: c.code }); setCodeMsg(`${c.code} applied: ${c.coupon.label}.`); }
            else { dispatch({ type: 'coupon', code: null }); setCodeMsg(c.reason); }
          }}>
            <label htmlFor="coupon" className="visually-hidden">Coupon code</label>
            <input id="coupon" placeholder="Coupon code" value={code} onChange={e => setCode(e.target.value)} />
            <button className="btn ghost sm">Apply</button>
          </form>
          {codeMsg && <p className="small" role="status">{codeMsg}</p>}
          <Summary t={t} />
          {t.shipping > 0 && toFree > 0 && <p className="muted small">Add {formatINR(toFree)} more for free delivery.</p>}
          <button className="btn wide" onClick={() => nav('/checkout')}>Checkout</button>
          <p className="muted small">{state.cart.reduce((n, l) => n + stockUnits(l.grams) * l.qty * 100, 0)} g of tea in total.</p>
        </aside>
      </div>
    </div>
  );
}

export function Summary({ t }) {
  return (
    <dl className="totals">
      <div><dt>Subtotal</dt><dd>{formatINR(t.subtotal)}</dd></div>
      {t.discount > 0 && <div><dt>Discount ({t.coupon})</dt><dd>−{formatINR(t.discount)}</dd></div>}
      <div><dt>Delivery</dt><dd>{t.shipping ? formatINR(t.shipping) : 'Free'}</dd></div>
      <div className="grand"><dt>Total</dt><dd data-testid="total">{formatINR(t.total)}</dd></div>
    </dl>
  );
}
