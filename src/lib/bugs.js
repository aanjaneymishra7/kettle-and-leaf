/**
 * The practice copy at /buggy/ is built with VITE_BUGS=1 and has these planted bugs, so a test run has
 * something real to find. The clean site never turns them on. The full list is in examples/README.md.
 */
export const BUGS = import.meta.env?.VITE_BUGS === '1';
