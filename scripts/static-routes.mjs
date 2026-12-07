// GitHub Pages answers unknown paths with 404.html and HTTP status 404. The app still shows the right page,
// but testing tools (TestPilot, link checkers, crawlers) then report every page as broken. So we write a copy
// of index.html into a folder for each real page: /shop/index.html, /tea/masala-chai-blend/index.html, ...
// Those return 200. Paths that don't exist still get the 404 status, which is what a tester should see.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] || 'dist';
const read = f => JSON.parse(readFileSync(join(dir, 'data', f), 'utf8'));
const routes = [
  'shop', 'cart', 'checkout', 'login', 'signup', 'account', 'journal', 'contact', 'practice',
  ...read('products.json').map(p => `tea/${p.slug}`),
  ...read('posts.json').map(p => `journal/${p.slug}`),
];
for (const r of routes) {
  mkdirSync(join(dir, r), { recursive: true });
  copyFileSync(join(dir, 'index.html'), join(dir, r, 'index.html'));
}
copyFileSync(join(dir, 'index.html'), join(dir, '404.html'));
console.log(`static-routes: ${routes.length} pages + 404.html in ${dir}`);
