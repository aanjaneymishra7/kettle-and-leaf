// Builds what GitHub Pages serves: the clean shop at BASE_PATH and a copy with planted bugs at BASE_PATH + "buggy/".
import { execSync } from 'node:child_process';

const base = process.env.BASE_PATH || '/';
const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });
run('npx vite build', { BASE_PATH: base });
run('node scripts/static-routes.mjs dist');
run('npx vite build --outDir dist/buggy --emptyOutDir', { BASE_PATH: base + 'buggy/', VITE_BUGS: '1' });
run('node scripts/static-routes.mjs dist/buggy');
