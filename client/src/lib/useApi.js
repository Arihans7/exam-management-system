import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api";

// Loads one or more GET endpoints together. `reload()` refetches quietly.
export function useApi(urls) {
  const key = JSON.stringify(urls);
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const list = JSON.parse(key);
    Promise.all(list.map((url) => api.get(url).then((res) => res.data)))
      .then((data) => active && setState({ data, error: "", loading: false }))
      .catch((error) =>
        active && setState((prev) => ({ ...prev, error: getErrorMessage(error), loading: false }))
      );
    return () => {
      active = false;
    };
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { ...state, reload };
}
