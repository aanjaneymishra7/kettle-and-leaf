import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Field, useTitle } from '../components/ui.jsx';
import { Summary } from './Cart.jsx';
import { useData } from '../lib/useData.js';
import { formatINR, totals } from '../lib/pricing.js';
import { STATES, digits, validateAddress, validatePayment } from '../lib/validate.js';
import { inCart, stockLeft, useStore } from '../lib/store.jsx';

const STEPS = ['Address', 'Delivery', 'Payment', 'Review'];

/** Four steps; each is checked before moving on, and stock is checked again when the order is placed. */
export default function Checkout() {
  useTitle('Checkout');
  const { state, dispatch } = useStore();
  const { data } = useData('products');
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [addr, setAddr] = useState({ name: state.session?.name || '', email: state.session?.email || '', phone: '', line1: '', city: '', state: '', pin: '' });
  const [delivery, setDelivery] = useState('standard');
  const [pay, setPay] = useState({ method: 'upi', upi: '', card: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState('');
  const placed = useRef(false); // placing an order empties the cart; don't bounce to /cart on the way out
  if (!state.cart.length && !placed.current) return <Navigate to="/cart" replace />;
  const t = totals(state.cart, { coupon: state.coupon, delivery });

  const next = () => {
    const e = step === 0 ? validateAddress(addr) : step === 2 ? validatePayment(pay) : {};
    setErrors(e);
    if (Object.keys(e).length) { setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 0); return; }
    setStep(s => s + 1);
  };
  const place = () => {
    for (const l of state.cart) {
      const tea = data?.[0].find(p => p.slug === l.slug);
      if (tea && inCart(state, l.slug) > stockLeft(state, tea)) { setProblem(`Sorry, we don't have enough ${tea.name} left. Please update your cart.`); return; }
    }
    const id = 'KL' + String(Math.floor(100000 + Math.random() * 900000));
    const days = delivery === 'express' ? 2 : 5;
    placed.current = true;
    dispatch({ type: 'order', order: {
      id, date: new Date().toISOString(), email: (state.session?.email || addr.email).trim().toLowerCase(), lines: state.cart, totals: t, delivery,
      eta: new Date(Date.now() + days * 864e5).toISOString().slice(0, 10),
      address: { name: addr.name.trim(), city: addr.city.trim(), state: addr.state, pin: digits(addr.pin) },
      payment: pay.method === 'card' ? `Card ending ${digits(pay.card).slice(-4)}` : pay.method === 'upi' ? `UPI (${pay.upi.trim()})` : 'Cash on delivery',
    } });
    nav(`/orders/${id}`, { replace: true });
  };
  const bind = (obj, set) => name => ({ name, value: obj[name], error: errors[name], onChange: e => set(o => ({ ...o, [name]: e.target.value })) });
  const a = bind(addr, setAddr), p = bind(pay, setPay);

  return (
    <div className="wrap section">
      <h1>Checkout</h1>
      <ol className="steps" aria-label="Checkout steps">
        {STEPS.map((s, i) => <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>{i + 1}. {s}</li>)}
      </ol>
      <div className="cart">
        <form className="panel" noValidate onSubmit={e => { e.preventDefault(); step < 3 ? next() : place(); }}>
          {step === 0 && <>
            <h2>Where should we send it?</h2>
            {!state.session && <p className="muted small">Have an account? <Link to="/login?next=/checkout">Log in</Link> to see this order in your account later.</p>}
            <Field label="Full name" autoComplete="name" {...a('name')} />
            <div className="two"><Field label="Email" type="email" autoComplete="email" {...a('email')} /><Field label="Mobile number" type="tel" autoComplete="tel" inputMode="numeric" {...a('phone')} /></div>
            <Field label="House number and street" autoComplete="address-line1" {...a('line1')} />
            <div className="three">
              <Field label="City" autoComplete="address-level2" {...a('city')} />
              <Field label="State" as="select" {...a('state')}><option value="">Choose…</option>{STATES.map(s => <option key={s}>{s}</option>)}</Field>
              <Field label="PIN code" inputMode="numeric" autoComplete="postal-code" maxLength={7} {...a('pin')} />
            </div>
          </>}
          {step === 1 && <fieldset className="choices"><legend><h2>How fast?</h2></legend>
            <label className={`choice${delivery === 'standard' ? ' on' : ''}`}><input type="radio" name="delivery" checked={delivery === 'standard'} onChange={() => setDelivery('standard')} />
              <span><strong>Standard</strong> · 4–6 days</span><span>{totals(state.cart, { coupon: state.coupon }).shipping ? formatINR(49) : 'Free'}</span></label>
            <label className={`choice${delivery === 'express' ? ' on' : ''}`}><input type="radio" name="delivery" checked={delivery === 'express'} onChange={() => setDelivery('express')} />
              <span><strong>Express</strong> · 1–2 days</span><span>{formatINR(149)}</span></label>
          </fieldset>}
          {step === 2 && <>
            <fieldset className="choices"><legend><h2>How would you like to pay?</h2></legend>
              {[['upi', 'UPI'], ['card', 'Debit or credit card'], ['cod', 'Cash on delivery']].map(([v, l]) => (
                <label key={v} className={`choice${pay.method === v ? ' on' : ''}`}><input type="radio" name="method" checked={pay.method === v} onChange={() => { setPay(o => ({ ...o, method: v })); setErrors({}); }} /><span>{l}</span></label>))}
            </fieldset>
            {pay.method === 'upi' && <Field label="UPI ID" placeholder="name@okbank" autoComplete="off" {...p('upi')} />}
            {pay.method === 'card' && <>
              <Field label="Card number" inputMode="numeric" autoComplete="cc-number" hint="Demo shop: try 4111 1111 1111 1111" {...p('card')} />
              <div className="two"><Field label="Expiry (MM/YY)" autoComplete="cc-exp" placeholder="08/29" {...p('expiry')} /><Field label="CVV" inputMode="numeric" autoComplete="cc-csc" maxLength={4} {...p('cvv')} /></div>
            </>}
            <p className="muted small">This is a demo shop. Nothing is charged and no payment details leave your browser.</p>
          </>}
          {step === 3 && <>
            <h2>Check and place your order</h2>
            <dl className="facts">
              <div><dt>Deliver to</dt><dd>{addr.name}, {addr.line1}, {addr.city}, {addr.state} {digits(addr.pin)}</dd></div>
              <div><dt>Contact</dt><dd>{addr.email} · {addr.phone}</dd></div>
              <div><dt>Delivery</dt><dd>{delivery === 'express' ? 'Express, 1–2 days' : 'Standard, 4–6 days'}</dd></div>
              <div><dt>Payment</dt><dd>{pay.method === 'card' ? `Card ending ${digits(pay.card).slice(-4)}` : pay.method === 'upi' ? `UPI (${pay.upi})` : 'Cash on delivery'}</dd></div>
            </dl>
            {problem && <p className="notice bad" role="alert">{problem} <Link to="/cart">Go to cart</Link></p>}
          </>}
          {Object.keys(errors).length > 0 && <p className="notice bad" role="alert">Please fix the {Object.keys(errors).length === 1 ? 'highlighted field' : `${Object.keys(errors).length} highlighted fields`}.</p>}
          <div className="row">
            {step > 0 && <button type="button" className="btn ghost" onClick={() => { setErrors({}); setStep(s => s - 1); }}>Back</button>}
            <button className="btn">{step < 3 ? 'Continue' : `Place order · ${formatINR(t.total)}`}</button>
          </div>
        </form>
        <aside className="summary" aria-label="Order summary">
          <ul className="mini">{state.cart.map(l => <li key={l.slug + l.grams}>{l.qty} × {l.name} ({l.grams} g)<span>{formatINR(l.price * l.qty)}</span></li>)}</ul>
          <Summary t={t} />
        </aside>
      </div>
    </div>
  );
}
