import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Field, useTitle } from '../components/ui.jsx';
import { formatINR } from '../lib/pricing.js';
import { validateSignup } from '../lib/validate.js';
import { hashPassword, newSalt, useStore } from '../lib/store.jsx';

/** Only same-site paths are allowed after login (no open redirect to another website). */
export const safeNext = n => (typeof n === 'string' && /^\/(?!\/)[\w\-/?=&.%]*$/.test(n) ? n : '/account');

export function RequireLogin({ children }) {
  const { state } = useStore();
  const loc = useLocation();
  if (!state.session) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  return children;
}

export function Login() {
  useTitle('Log in');
  const { state, dispatch } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (state.session) return <Navigate to={safeNext(params.get('next'))} replace />;
  return (
    <div className="wrap section narrow">
      <h1>Log in</h1>
      <form className="panel" noValidate onSubmit={async e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true);
        const u = state.users.find(x => x.email === String(f.email).trim().toLowerCase());
        const ok = u && (await hashPassword(String(f.password), u.salt)) === u.hash;
        setBusy(false);
        if (!ok) { setError('That email and password don\'t match.'); return; }
        dispatch({ type: 'login', user: u });
        nav(safeNext(params.get('next')), { replace: true });
      }}>
        {error && <p className="notice bad" role="alert">{error}</p>}
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        <button className="btn wide" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="small">New here? <Link to={`/signup${params.get('next') ? `?next=${encodeURIComponent(params.get('next'))}` : ''}`}>Create an account</Link></p>
      </form>
    </div>
  );
}

export function Signup() {
  useTitle('Create an account');
  const { state, dispatch } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [errors, setErrors] = useState({});
  if (state.session) return <Navigate to="/account" replace />;
  return (
    <div className="wrap section narrow">
      <h1>Create an account</h1>
      <form className="panel" noValidate onSubmit={async e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        const email = String(f.email).trim().toLowerCase();
        const er = validateSignup(f);
        if (!er.email && state.users.some(u => u.email === email)) er.email = 'There\'s already an account with that email. Log in instead.';
        setErrors(er);
        if (Object.keys(er).length) return;
        const salt = newSalt();
        dispatch({ type: 'signup', user: { name: String(f.name).trim(), email, salt, hash: await hashPassword(String(f.password), salt), joined: new Date().toISOString() } });
        nav(safeNext(params.get('next')), { replace: true });
      }}>
        <Field label="Name" name="name" autoComplete="name" error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" error={errors.password} hint="At least 8 characters, with letters and a number." />
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />
        <button className="btn wide">Create account</button>
        <p className="muted small">Demo shop: your account is stored only in this browser.</p>
      </form>
    </div>
  );
}

export function Account() {
  useTitle('Your account');
  const { state } = useStore();
  const mine = state.orders.filter(o => o.email === state.session.email);
  return (
    <div className="wrap section">
      <h1>Hello, {state.session.name.split(' ')[0]}</h1>
      <p className="muted">{state.session.email}</p>
      <h2>Your orders</h2>
      {mine.length ? (
        <table className="table">
          <caption className="visually-hidden">Your orders</caption>
          <thead><tr><th scope="col">Order</th><th scope="col">Placed</th><th scope="col">Items</th><th scope="col">Total</th><th scope="col">Arrives</th></tr></thead>
          <tbody>{mine.map(o => (
            <tr key={o.id}><td><Link to={`/orders/${o.id}`}>{o.id}</Link></td><td>{o.date.slice(0, 10)}</td><td>{o.lines.reduce((n, l) => n + l.qty, 0)}</td><td>{formatINR(o.totals.total)}</td><td>{o.eta}</td></tr>
          ))}</tbody>
        </table>
      ) : <div className="empty"><p>No orders yet.</p><Link to="/shop" className="btn">Find a tea</Link></div>}
    </div>
  );
}
