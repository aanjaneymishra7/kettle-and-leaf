import { useSearchParams } from 'react-router-dom';
import { useMemo } from 'react';
import { TeaCard } from './Home.jsx';
import { Loading, Failed, useTitle } from '../components/ui.jsx';
import { useData } from '../lib/useData.js';
import { CATEGORIES, SORTS, query } from '../lib/catalog.js';
import { stockLeft, useStore } from '../lib/store.jsx';

/** Search, filters, sort and page all live in the URL, so results can be shared and the back button works. */
export default function Shop() {
  useTitle('Shop');
  const [params, setParams] = useSearchParams();
  const { state } = useStore();
  const { data, error, loading } = useData('products');
  const f = Object.fromEntries(params);
  const products = useMemo(() => data ? data[0].map(p => ({ ...p, stock: stockLeft(state, p) })) : [], [data, state]);
  const res = useMemo(() => query(products, f), [products, params]);   // eslint-disable-line react-hooks/exhaustive-deps
  const cats = (f.cat || '').split(',').filter(Boolean);
  const set = (patch) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v === '' || v == null) ? next.delete(k) : next.set(k, v);
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };
  const toggleCat = id => set({ cat: (cats.includes(id) ? cats.filter(c => c !== id) : [...cats, id]).join(',') });
  return (
    <div className="wrap section">
      <h1>All teas</h1>
      <div className="shop">
        <aside className="filters" aria-label="Filters">
          <form role="search" onSubmit={e => { e.preventDefault(); set({ q: new FormData(e.currentTarget).get('q') }); }}>
            <label htmlFor="q">Search</label>
            <div className="row tight"><input id="q" name="q" type="search" defaultValue={f.q || ''} key={f.q || ''} placeholder="Search teas" /><button className="btn sm">Search</button></div>
          </form>
          <fieldset><legend>Kind</legend>
            {CATEGORIES.map(c => <label key={c.id} className="check"><input type="checkbox" checked={cats.includes(c.id)} onChange={() => toggleCat(c.id)} /> {c.label}</label>)}
          </fieldset>
          <label htmlFor="max">Up to {f.max ? `₹${f.max}` : 'any price'} per 100 g</label>
          <input id="max" type="range" min="300" max="1300" step="50" value={f.max || 1300} onChange={e => set({ max: e.target.value === '1300' ? '' : e.target.value })} />
          <label className="check"><input type="checkbox" checked={f.inStock === '1'} onChange={e => set({ inStock: e.target.checked ? '1' : '' })} /> In stock only</label>
          {params.toString() && <button className="linkish" onClick={() => setParams({})}>Clear all</button>}
        </aside>
        <section aria-labelledby="results-count">
          <div className="results-bar">
            <p id="results-count" role="status">{loading ? 'Loading…' : `${res.total} tea${res.total === 1 ? '' : 's'}${f.q ? ` matching "${f.q}"` : ''}`}</p>
            <label>Sort by <select value={SORTS[f.sort] ? f.sort : 'featured'} onChange={e => set({ sort: e.target.value === 'featured' ? '' : e.target.value })}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></label>
          </div>
          {loading ? <Loading what="Loading teas" /> : error ? <Failed error={error} /> : res.total === 0 ?
            <div className="empty"><p>No teas match those filters.</p><button className="btn ghost" onClick={() => setParams({})}>Clear filters</button></div> :
            <>
              <div className="grid">{res.items.map(t => <TeaCard key={t.slug} tea={t} left={t.stock} />)}</div>
              {res.pages > 1 && <nav className="pager" aria-label="Pages">
                <button className="btn ghost sm" disabled={res.page === 1} onClick={() => set({ page: String(res.page - 1) })}>Previous</button>
                <span>Page {res.page} of {res.pages}</span>
                <button className="btn ghost sm" disabled={res.page === res.pages} onClick={() => set({ page: String(res.page + 1) })}>Next</button>
              </nav>}
            </>}
        </section>
      </div>
    </div>
  );
}
