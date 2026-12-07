import { BUGS } from '../lib/bugs.js';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

/** A tea tin, drawn from the tea's two colours. The shop's signature image. */
export function TeaTin({ tea, size = 'md' }) {
  const [light, dark] = tea.colors;
  return (
    <svg className={`tin tin-${size}`} viewBox="0 0 120 150" role="img" aria-label={BUGS ? undefined : `${tea.name} tin`}>
      <rect x="18" y="20" width="84" height="122" rx="8" fill={light} />
      <rect x="14" y="10" width="92" height="20" rx="5" fill={dark} />
      <rect x="18" y="58" width="84" height="46" fill={dark} />
      <text x="60" y="78" textAnchor="middle" fill={light} fontSize="11" fontFamily="'Young Serif', serif">{tea.category.toUpperCase()}</text>
      <text x="60" y="94" textAnchor="middle" fill={light} fontSize="8" fontFamily="'Instrument Sans', sans-serif" letterSpacing="1">K&amp;L</text>
      <circle cx="60" cy="124" r="5" fill={dark} opacity="0.5" />
    </svg>
  );
}

export function Stars({ value, label }) {
  const full = Math.round(value);
  return <span className="stars" role="img" aria-label={label || `${value} out of 5`}>{'★★★★★'.slice(0, full)}<span className="off">{'★★★★★'.slice(full)}</span></span>;
}

/** Label + input + error message, wired for screen readers. */
export function Field({ label, name, error, as = 'input', children, hint, ...rest }) {
  const id = `f-${name}`;
  const Tag = as;
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={name} aria-invalid={error ? 'true' : undefined} aria-describedby={describedBy} {...rest}>{children}</Tag>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="error" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

export function Loading({ what = 'Loading' }) { return <p className="loading" role="status">{what}…</p>; }
export function Failed({ error }) { return <div className="notice bad" role="alert">Something went wrong: {error.message}. <a href="">Try again</a></div>; }

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} · Kettle & Leaf` : 'Kettle & Leaf · Loose-leaf tea from India'; }, [title]);
}

export function Crumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb"><ol>
      {items.map((it, i) => <li key={i}>{it.to ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>)}
    </ol></nav>
  );
}
