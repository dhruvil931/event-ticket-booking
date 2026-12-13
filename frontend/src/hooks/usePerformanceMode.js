import { useEffect } from 'react';

// Enables 'lite' class on <html> for low-core, low-memory, or reduced-motion devices.
export function usePerformanceMode() {
  useEffect(() => {
    const check = () => {
      const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
      const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      document.documentElement.classList.toggle('lite', Boolean(lowCores || lowMem || reduced));
    };

    check();
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    mq?.addEventListener?.('change', check);
    return () => mq?.removeEventListener?.('change', check);
  }, []);
}
