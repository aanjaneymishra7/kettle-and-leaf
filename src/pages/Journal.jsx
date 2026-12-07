import { Link, useParams } from 'react-router-dom';
import { Crumbs, Failed, Loading, useTitle } from '../components/ui.jsx';
import NotFound from './NotFound.jsx';
import { useData } from '../lib/useData.js';
import { useEffect } from 'react';
import { BUGS } from '../lib/bugs.js';

export function Journal() {
  useTitle('Journal');
  const { data, error, loading } = useData('posts');
  // bug 5: an uncaught error in the browser console every time the journal opens
  useEffect(() => { if (BUGS) setTimeout(() => { const post = undefined; post.readingTime(); }, 0); }, []);
  return (
    <div className="wrap section narrow">
      <h1>Journal</h1>
      <p className="lede">Brewing guides, recipes and stories from the tea gardens.</p>
      {loading ? <Loading what="Loading posts" /> : error ? <Failed error={error} /> :
        <ul className="posts list">{data[0].map(p => (
          <li key={p.slug}><p className="eyebrow">{p.tag} · {p.date} · {p.minutes} min read</p><h2><Link to={`/journal/${p.slug}`}>{p.title}</Link></h2><p>{p.excerpt}</p></li>
        ))}</ul>}
    </div>
  );
}

export function Post() {
  const { slug } = useParams();
  const { data, error, loading } = useData('posts');
  const post = data?.[0].find(p => p.slug === slug);
  useTitle(post?.title || (loading ? '' : 'Not found'));
  if (loading) return <div className="wrap section"><Loading /></div>;
  if (error) return <div className="wrap section"><Failed error={error} /></div>;
  if (!post) return <NotFound what="post" />;
  return (
    <article className="wrap section narrow prose">
      <Crumbs items={[{ to: '/journal', label: 'Journal' }, { label: post.title }]} />
      <p className="eyebrow">{post.tag} · {post.date} · {post.minutes} min read</p>
      <h1>{post.title}</h1>
      {post.body.map((para, i) => <p key={i}>{para}</p>)}
      <p><Link to="/shop" className="btn ghost">Shop the teas</Link></p>
    </article>
  );
}
