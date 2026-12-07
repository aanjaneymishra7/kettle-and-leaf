import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { cartCount, useStore } from './lib/store.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Order from './pages/Order.jsx';
import { Login, Signup, Account, RequireLogin } from './pages/Account.jsx';
import { Journal, Post } from './pages/Journal.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';
import Practice from './pages/Practice.jsx';
import { BUGS } from './lib/bugs.js';

export default function App() {
  const { state, dispatch } = useStore();
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  useEffect(() => { setMenu(false); window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }, [loc.pathname]);
  const count = cartCount(state);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {BUGS && <p className="bug-strip">This is the practice copy with planted bugs. <Link to="/practice">What is this?</Link></p>}
      <header className="top">
        <div className="wrap top-in">
          <Link to="/" className="brand" aria-label="Kettle & Leaf home"><span className="brand-mark" aria-hidden="true" />Kettle &amp; Leaf</Link>
          <button className="menu-btn" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(m => !m)}>{menu ? 'Close' : 'Menu'}</button>
          <nav id="nav" className={menu ? 'open' : ''} aria-label="Main">
            <NavLink to="/shop">Shop</NavLink>
            <NavLink to="/journal">Journal</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/practice">For testers</NavLink>
            {state.session
              ? <><NavLink to="/account">{state.session.name.split(' ')[0]}'s account</NavLink><button className="linkish" onClick={() => dispatch({ type: 'logout' })}>Log out</button></>
              : <NavLink to="/login">Log in</NavLink>}
            <NavLink to="/cart" className="cart-link">Cart <span className="badge" aria-label={`${count} items`}>{count}</span></NavLink>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/tea/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders/:id" element={<Order />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/account" element={<RequireLogin><Account /></RequireLogin>} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/journal/:slug" element={<Post />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="foot">
        <div className="wrap foot-in">
          <p><strong>Kettle &amp; Leaf</strong>: loose-leaf tea from Indian estates, packed in Pune.</p>
          <p className="muted">A practice shop for testing: no real orders, payments or deliveries. Built by Aanjaney Mishra.</p>
          <nav aria-label="Footer"><Link to="/shop">Shop</Link> <Link to="/journal">Journal</Link> <Link to="/contact">Contact</Link> <Link to="/practice">For testers</Link>{BUGS && <> <a href={import.meta.env.BASE_URL + 'delivery-info'}>Delivery info</a></>}</nav>
        </div>
      </footer>
    </>
  );
}
