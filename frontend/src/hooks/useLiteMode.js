import { useEffect, useState } from 'react';

// Detects constrained hardware/data-saver devices and activates lite-mode animation scaling.
export function useLiteMode() {
  const [isLite, setIsLite] = useState(false);

  useEffect(() => {
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
    const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
    const saveData = Boolean(navigator.connection?.saveData);
    const lite = lowCores || lowMem || saveData;
    setIsLite(lite);
    document.documentElement.classList.toggle('lite-mode', lite);
    if (lite && !localStorage.getItem('animSpeed')) {
      document.documentElement.style.setProperty('--speed', '0.6');
    }
  }, []);

  return isLite;
}
