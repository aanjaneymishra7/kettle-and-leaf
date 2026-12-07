import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Crumbs, Field, Loading, Failed, Stars, TeaTin, useTitle } from '../components/ui.jsx';
import NotFound from './NotFound.jsx';
import { useData } from '../lib/useData.js';
import { PACKS, formatINR, maxAddable, packPrice } from '../lib/pricing.js';
import { inCart, stockLeft, useStore } from '../lib/store.jsx';
import { TeaCard } from './Home.jsx';

export default function Product() {
  const { slug } = useParams();
  const { data, error, loading } = useData('products', 'reviews');
  const { state, dispatch } = useStore();
  const [grams, setGrams] = useState(100);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState('');
  const tea = data?.[0].find(p => p.slug === slug);
  useTitle(tea?.name || (loading ? '' : 'Not found'));
  if (loading) return <div className="wrap section"><Loading what="Loading tea" /></div>;
  if (error) return <div className="wrap section"><Failed error={error} /></div>;
  if (!tea) return <NotFound what="tea" />;

  const left = stockLeft(state, tea);
  const canAdd = maxAddable(left, grams, inCart(state, slug));
  const price = packPrice(tea.price, grams);
  const reviews = [...(state.reviews[slug] || []), ...(data[1][slug] || [])];
  const related = data[0].filter(p => p.category === tea.category && p.slug !== slug).slice(0, 3);
  const add = () => {
    const n = Math.min(qty, canAdd);
    if (n < 1) return;
    dispatch({ type: 'add', line: { slug, name: tea.name, grams, price, qty: n } });
    setAdded(`Added ${n} × ${grams} g to your cart.`);
    setQty(1);
  };
  return (
    <div className="wrap section">
      <Crumbs items={[{ to: '/shop', label: 'Shop' }, { to: `/shop?cat=${tea.category}`, label: tea.category[0].toUpperCase() + tea.category.slice(1) }, { label: tea.name }]} />
      <div className="product">
        <div className="product-art"><TeaTin tea={tea} size="lg" /></div>
        <div>
          <p className="eyebrow">{tea.origin}</p>
          <h1>{tea.name}</h1>
          <p><Stars value={tea.rating} /> <span className="muted">{tea.rating} · {reviews.length} review{reviews.length === 1 ? '' : 's'}</span></p>
          <p className="lede">{tea.description}</p>
          <ul className="chips static">{tea.notes.map(n => <li key={n}>{n}</li>)}</ul>
          <dl className="brew">
            <div><dt>Water</dt><dd>{tea.brew.tempC} °C</dd></div>
            <div><dt>Steep</dt><dd>{tea.brew.minutes} min</dd></div>
            <div><dt>Leaf</dt><dd>{tea.brew.grams} g / cup</dd></div>
          </dl>
          {left === 0 ? <p className="notice">Out of stock. We'll have more soon.</p> : (
            <div className="buy">
              <fieldset><legend>Pack size</legend>
                <div className="packs">{PACKS.map(p => (
                  <label key={p.grams} className={`pack${grams === p.grams ? ' on' : ''}`}>
                    <input type="radio" name="pack" value={p.grams} checked={grams === p.grams} onChange={() => { setGrams(p.grams); setQty(1); setAdded(''); }} />
                    {p.grams} g <span>{formatINR(packPrice(tea.price, p.grams))}</span>
                  </label>))}
                </div>
              </fieldset>
              <div className="row">
                <label htmlFor="qty" className="visually-hidden">Quantity</label>
                <div className="stepper">
                  <button aria-label="One fewer" onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1}>−</button>
                  <input id="qty" inputMode="numeric" value={qty} onChange={e => setQty(Math.max(1, Math.min(99, Number(e.target.value.replace(/\D/g, '')) || 1)))} />
                  <button aria-label="One more" onClick={() => setQty(q => Math.min(q + 1, Math.max(1, canAdd)))} disabled={qty >= canAdd}>+</button>
                </div>
                <button className="btn" onClick={add} disabled={canAdd < 1}>Add to cart · {formatINR(price * Math.min(qty, Math.max(canAdd, 1)))}</button>
              </div>
              <p className="muted small">{canAdd < 1 ? 'You have all our remaining stock in your cart.' : left <= 10 ? `Only ${left * 100} g left.` : 'In stock, ships in 1–2 days.'}</p>
              {added && <p className="notice ok" role="status">{added} <Link to="/cart">View cart</Link></p>}
            </div>
          )}
        </div>
      </div>
      <section className="section" aria-labelledby="rev-h">
        <h2 id="rev-h">Reviews</h2>
        <ReviewForm onSubmit={r => dispatch({ type: 'review', slug, review: r })} />
        {reviews.length ? <ul className="reviews">{reviews.map((r, i) => (
          <li key={i}><Stars value={r.rating} /> <strong>{r.name}</strong> <span className="muted">{r.date}</span><p>{r.text}</p></li>
        ))}</ul> : <p className="muted">No reviews yet. Be the first.</p>}
      </section>
      {related.length > 0 && <section className="section"><h2>You might also like</h2><div className="grid">{related.map(t => <TeaCard key={t.slug} tea={t} />)}</div></section>}
    </div>
  );
}

function ReviewForm({ onSubmit }) {
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  if (done) return <p className="notice ok" role="status">Thanks, your review is up.</p>;
  return (
    <form className="review-form" noValidate onSubmit={e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget));
      const er = {};
      if (String(f.name).trim().length < 2) er.name = 'Enter your name.';
      if (!['1', '2', '3', '4', '5'].includes(f.rating)) er.rating = 'Choose a rating.';
      if (String(f.text).trim().length < 10) er.text = 'Write at least 10 characters.';
      setErrors(er);
      if (Object.keys(er).length) return;
      onSubmit({ name: String(f.name).trim(), rating: Number(f.rating), text: String(f.text).trim(), date: new Date().toISOString().slice(0, 10) });
      setDone(true);
    }}>
      <h3>Write a review</h3>
      <div className="two">
        <Field label="Your name" name="name" error={errors.name} maxLength={40} />
        <Field label="Rating" name="rating" as="select" error={errors.rating} defaultValue=""><option value="" disabled>Choose…</option>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</Field>
      </div>
      <Field label="Review" name="text" as="textarea" rows={3} error={errors.text} maxLength={500} />
      <button className="btn ghost">Post review</button>
    </form>
  );
}
