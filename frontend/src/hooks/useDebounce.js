import { useEffect, useState } from 'react';

/**
 * Debounces rapid filter/search updates so API calls wait briefly after user typing stops.
 */
export function useDebounce(value, delayMs = 260) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
