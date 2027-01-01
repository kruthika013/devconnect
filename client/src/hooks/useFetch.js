import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api/client.js';

/** Loads data from a GET endpoint and tracks loading and error states. */
export function useFetch(url) {
  const [state, setState] = useState({ url, data: null, error: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // Ignore a slow response if the URL changed in the meantime (e.g. while typing a search).
    let ignore = false;
    api
      .get(url)
      .then(({ data }) => !ignore && setState({ url, data, error: '' }))
      .catch((error) => !ignore && setState({ url, data: null, error: errorMessage(error) }));
    return () => {
      ignore = true;
    };
  }, [url, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = state.url === url;
  return {
    data: current ? state.data : null,
    error: current ? state.error : '',
    loading: !current || (!state.data && !state.error),
    reload,
  };
}
