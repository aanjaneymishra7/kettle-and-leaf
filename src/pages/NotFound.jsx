import { Link } from 'react-router-dom';
import { useTitle } from '../components/ui.jsx';

export default function NotFound({ what = 'page' }) {
  useTitle('Not found');
  return (
    <div className="wrap section narrow center">
      <p className="big" aria-hidden="true">404</p>
      <h1>We couldn't find that {what}.</h1>
      <p className="lede">It may have moved, or the link has a typo.</p>
      <div className="row center"><Link to="/" className="btn">Go home</Link><Link to="/shop" className="btn ghost">Browse teas</Link></div>
    </div>
  );
}
