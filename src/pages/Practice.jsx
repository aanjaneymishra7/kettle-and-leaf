import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTitle } from '../components/ui.jsx';
import { useStore } from '../lib/store.jsx';
import { BUGS } from '../lib/bugs.js';

const REPO = 'https://github.com/aanjaneymishra7/kettle-and-leaf';

/** The page for people who came here to test: which copy to use, test data, and where the example tests are. */
export default function Practice() {
  useTitle('Practise testing');
  const { dispatch } = useStore();
  const [cleared, setCleared] = useState(false);
  const here = window.location.origin + import.meta.env.BASE_URL;
  const clean = BUGS ? here.replace(/buggy\/$/, '') : here;
  const buggy = clean + 'buggy/';
  return (
    <div className="wrap section narrow practice">
      <h1>Practise testing on this shop</h1>
      <p className="lede">Kettle &amp; Leaf is a working shop built to be tested. Browse, filter, fill a cart, sign up and check out: nothing is real, and everything you do stays in your own browser.</p>

      <h2>Pick a copy</h2>
      <div className="copies">
        <div className={`copy${BUGS ? '' : ' here'}`}>
          <h3>Clean shop</h3>
          <p>Everything works. Your tests should pass here.</p>
          <code>{clean}</code>
          {BUGS ? <a className="btn sm ghost" href={clean + 'practice'}>Open the clean shop</a> : <p className="you-are-here">You are here</p>}
        </div>
        <div className={`copy${BUGS ? ' here' : ''}`}>
          <h3>Buggy shop</h3>
          <p>The same shop with six planted bugs in prices, filters, forms, links, scripts and accessibility. See how many your tests find.</p>
          <code>{buggy}</code>
          {BUGS ? <p className="you-are-here">You are here</p> : <a className="btn sm ghost" href={buggy + 'practice'}>Open the buggy shop</a>}
        </div>
      </div>

      <h2>Test data</h2>
      <table className="table">
        <tbody>
          <tr><th scope="row">Coupons</th><td><code>CHAI10</code> 10% off · <code>FIRSTCUP</code> ₹150 off orders of ₹800 or more · <code>FREESHIP</code> free standard delivery</td></tr>
          <tr><th scope="row">Delivery</th><td>Standard ₹49, free from ₹999 after discounts. Express ₹149, always charged.</td></tr>
          <tr><th scope="row">Card</th><td><code>4111 1111 1111 1111</code>, any future expiry such as <code>08/29</code>, any 3-digit CVV</td></tr>
          <tr><th scope="row">UPI</th><td><code>asha@okaxis</code></td></tr>
          <tr><th scope="row">Address</th><td>Mobile <code>98765 43210</code>, PIN <code>411001</code>, state Maharashtra</td></tr>
          <tr><th scope="row">Accounts</th><td>Sign up with any email. Passwords need 8 characters with letters and a number.</td></tr>
          <tr><th scope="row">Stock</th><td>Kashmiri Kahwa is out of stock. Silver Needle White has only 400 g left.</td></tr>
        </tbody>
      </table>

      <h2>Things worth testing</h2>
      <ul className="ideas">
        <li>Shop filters, search, sorting and paging are kept in the address. Reload or share a filtered page and it should look the same.</li>
        <li>Prices change with the pack size, and the quantity stepper stops at the stock left, counted across all pack sizes in the cart.</li>
        <li>Coupon rules and the free-delivery threshold, which is checked after the discount.</li>
        <li>Checkout errors for a bad mobile number, PIN code, card number or expiry date, and where the cursor goes after them.</li>
        <li><Link to="/account">Your account</Link> needs a login and brings you back afterwards. Try a login link that points to another website.</li>
        <li>Pages that don't exist, such as <Link to="/tea/not-a-tea">a missing tea</Link>.</li>
      </ul>

      <h2>Example tests</h2>
      <p>Six ready-made tests, written as Playwright, Cypress, Gherkin, a CSV or Excel sheet, and plain English. Import the one you like into a TestPilot project with this shop as its website. Run it on the clean copy, where everything passes, then on the buggy one and see what it catches.</p>
      <p><a className="btn sm" href={`${REPO}/tree/main/examples`}>See the example tests</a></p>
      <p className="muted">TestPilot never clicks buttons that pay, place orders, send messages or log out, so its examples stop before checkout. The full purchase is covered by the Playwright tests in the repository.</p>

      <h2>Start again</h2>
      <p>Clear your cart, accounts, orders and reviews from this browser.</p>
      <button className="btn ghost sm" onClick={() => { dispatch({ type: 'reset' }); setCleared(true); }}>Clear shop data</button>
      <p role="status" className="ok">{cleared ? 'Shop data cleared.' : ''}</p>
    </div>
  );
}
