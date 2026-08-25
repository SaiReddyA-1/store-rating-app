import { useEffect, useState } from 'react';

/**
 * Delays a rapidly changing value so search boxes fire one request per pause
 * rather than one per keystroke.
 */
export default function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
