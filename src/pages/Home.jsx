import { Link } from 'react-router-dom';
import { TeaTin, Stars, Loading, Failed, useTitle } from '../components/ui.jsx';
import { useData } from '../lib/useData.js';
import { formatINR } from '../lib/pricing.js';
import { CATEGORIES } from '../lib/catalog.js';

export function TeaCard({ tea, left }) {
  return (
    <article className="card">
      <Link to={`/tea/${tea.slug}`} className="card-link" aria-label={tea.name}>
        <TeaTin tea={tea} size="sm" />
      </Link>
      <div className="card-body">
        <p className="eyebrow">{tea.origin}</p>
        <h3><Link to={`/tea/${tea.slug}`}>{tea.name}</Link></h3>
        <p className="notes">{tea.notes.join(' · ')}</p>
        <div className="card-foot">
          <span className="price">{formatINR(tea.price)} <small>/ 100 g</small></span>
          {left === 0 ? <span className="tag out">Out of stock</span> : <Stars value={tea.rating} />}
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  useTitle('');
  const { data, error, loading } = useData('products', 'posts');
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div>
            <h1>Loose-leaf tea, straight from the gardens that grow it.</h1>
            <p className="lede">Darjeeling first flush, malty Assam, frosty Nilgiri and a masala chai we're proud of. Packed fresh in Pune and shipped across India.</p>
            <div className="row"><Link to="/shop" className="btn">Shop all teas</Link><Link to="/journal/how-to-make-masala-chai" className="btn ghost">How to make chai</Link></div>
            <p className="muted small">Free delivery on orders over ₹999. Use <code>CHAI10</code> for 10% off.</p>
          </div>
          <div className="hero-tins" aria-hidden="true">
            {data && data[0].filter(t => t.featured).slice(0, 3).map(t => <TeaTin key={t.slug} tea={t} />)}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <h2>Browse by kind</h2>
        <ul className="chips">{CATEGORIES.map(c => <li key={c.id}><Link to={`/shop?cat=${c.id}`}>{c.label}</Link></li>)}</ul>
      </section>
      <section className="wrap section">
        <div className="section-head"><h2>Our favourites</h2><Link to="/shop">See all</Link></div>
        {loading ? <Loading what="Loading teas" /> : error ? <Failed error={error} /> :
          <div className="grid">{data[0].filter(t => t.featured).map(t => <TeaCard key={t.slug} tea={t} />)}</div>}
      </section>
      <section className="wrap section">
        <div className="section-head"><h2>From the journal</h2><Link to="/journal">All posts</Link></div>
        {data && <ul className="posts">{data[1].slice(0, 3).map(p => (
          <li key={p.slug}><p className="eyebrow">{p.tag} · {p.minutes} min read</p><h3><Link to={`/journal/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p></li>
        ))}</ul>}
      </section>
    </>
  );
}
