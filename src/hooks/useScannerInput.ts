'use client';

import { useState, useEffect } from 'react';

export function useScannerInput(thresholdMs = 50) {
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanTime, setLastScanTime] = useState<number>(0);
  const [keyPresses, setKeyPresses] = useState<number[]>([]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const now = Date.now();
      
      setKeyPresses((prev) => {
        const recent = prev.filter((time) => now - time < 500);
        return [...recent, now];
      });

      if (keyPresses.length > 2) {
        const diffs = keyPresses.slice(1).map((time, i) => time - keyPresses[i]);
        const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
        
        if (avgDiff < thresholdMs) {
          setIsScanning(true);
          setLastScanTime(now);
        } else {
          setIsScanning(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keyPresses, thresholdMs]);

  useEffect(() => {
    if (isScanning) {
      const timeout = setTimeout(() => setIsScanning(false), 2000);
      return () => clearTimeout(timeout);
    }
  }, [isScanning]);

  return { isScanning, lastScanTime };
}
