import { useEffect, useState } from 'react';

const TICK_INTERVAL = 30_000;

export function useClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, TICK_INTERVAL);
    return () => clearInterval(id);
  }, []);

  return now;
}
