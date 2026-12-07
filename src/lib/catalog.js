import { BUGS } from './bugs.js';
// Loading data (fetched at runtime from /data/*.json) and the shop's search, filter, sort and paging.

const BASE = import.meta.env?.BASE_URL ?? '/';
const cache = new Map();

export async function getJSON(name) {
  if (!cache.has(name)) {
    cache.set(name, fetch(`${BASE}data/${name}.json`).then(r => {
      if (!r.ok) throw new Error(`Couldn't load ${name} (${r.status})`);
      return r.json();
    }).catch(e => { cache.delete(name); throw e; }));
  }
  return cache.get(name);
}

export const CATEGORIES = [
  { id: 'black', label: 'Black' }, { id: 'green', label: 'Green' }, { id: 'oolong', label: 'Oolong' },
  { id: 'white', label: 'White' }, { id: 'chai', label: 'Chai' }, { id: 'herbal', label: 'Herbal' },
];
export const SORTS = { featured: 'Featured', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low', rating: 'Top rated', name: 'Name' };
export const PAGE_SIZE = 6;

/** filters: { q, cat, max, inStock, sort, page } (strings from the URL). Returns { items, total, page, pages }. */
export function query(products, f) {
  const q = String(f.q || '').trim().toLowerCase();
  const cats = String(f.cat || '').split(',').filter(Boolean);
  const max = Number(f.max) || Infinity;
  let list = products.filter(p =>
    (!q || [p.name, p.origin, p.description, ...p.notes].join(' ').toLowerCase().includes(q)) &&
    (!cats.length || cats.includes(p.category)) &&
    p.price <= max &&
    (f.inStock !== '1' || p.stock > 0 || BUGS));   // bug 2: out-of-stock teas still shown
  const sort = SORTS[f.sort] ? f.sort : 'featured';
  const by = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    name: (a, b) => a.name.localeCompare(b.name),
  }[sort];
  list = [...list].sort((a, b) => by(a, b) || a.id - b.id);
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number.parseInt(f.page, 10) || 1), pages);
  return { items: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: list.length, page, pages };
}
