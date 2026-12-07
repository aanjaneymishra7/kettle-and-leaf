import { useEffect, useState } from 'react';
import { getJSON } from './catalog.js';

/** Fetches one or more data files; { data, error, loading }. */
export function useData(...names) {
  const key = names.join(',');
  const [s, set] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    let live = true;
    set(x => ({ ...x, loading: true }));
    Promise.all(names.map(getJSON)).then(d => live && set({ data: d, error: null, loading: false }), e => live && set({ data: null, error: e, loading: false }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return s;
}
