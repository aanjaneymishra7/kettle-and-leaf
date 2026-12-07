import { Link, useParams } from 'react-router-dom';
import { useTitle } from '../components/ui.jsx';
import { Summary } from './Cart.jsx';
import NotFound from './NotFound.jsx';
import { useStore } from '../lib/store.jsx';

export default function Order() {
  const { id } = useParams();
  const { state } = useStore();
  const o = state.orders.find(x => x.id === id);
  useTitle(o ? `Order ${o.id}` : 'Order not found');
  if (!o) return <NotFound what="order" />;
  return (
    <div className="wrap section narrow">
      <p className="eyebrow">Order {o.id}</p>
      <h1>Thank you, {o.address.name.split(' ')[0]}!</h1>
      <p className="lede">Your tea is on its way to {o.address.city}. It should arrive by <strong>{new Date(o.eta + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>.</p>
      <div className="panel">
        <ul className="mini">{o.lines.map(l => <li key={l.slug + l.grams}>{l.qty} × {l.name} ({l.grams} g)</li>)}</ul>
        <Summary t={o.totals} />
        <p className="muted small">{o.payment} · {o.delivery === 'express' ? 'Express' : 'Standard'} delivery</p>
      </div>
      <div className="row"><Link to="/shop" className="btn">Keep shopping</Link>{state.session && <Link to="/account" className="btn ghost">Your orders</Link>}</div>
    </div>
  );
}
