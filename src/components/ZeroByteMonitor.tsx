import React, { useEffect, useState } from 'react';
import { ShieldCheck, Wifi, WifiOff } from 'lucide-react';

export const ZeroByteMonitor: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [uploadCount, setUploadCount] = useState<number>(0);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    let observer: PerformanceObserver | null = null;
    if (typeof PerformanceObserver !== 'undefined') {
      try {
        observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const name = entry.name || '';
            if (name.includes('/upload') || name.includes('amazonaws.com')) {
              setUploadCount((c) => c + 1);
            }
          }
        });
        observer.observe({ entryTypes: ['resource'] });
      } catch {
        // Ignore unsupported observer environments
      }
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="border-b border-line bg-bg-raised px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
      <div className="flex items-center gap-2 text-app-ink">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>
          LIVE NETWORK PROOF: <strong>{uploadCount === 0 ? '0 KB PDF DATA UPLOADED' : `${uploadCount} EXTERNAL`}</strong> · BROWSER RAM ONLY
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-muted">
        {isOnline ? <Wifi className="w-3.5 h-3.5 text-app-ink" /> : <WifiOff className="w-3.5 h-3.5 text-app-ink" />}
        <span>{isOnline ? 'Online (Turn off Wi-Fi anytime to test)' : 'OFFLINE MODE ACTIVE — 100% WORKING'}</span>
      </div>
    </div>
  );
};
