import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (online) return null;

  return (
    <div className="pointer-events-none fixed left-1/2 top-3 z-[80] flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-amber-400/40 bg-slate-950/90 px-3.5 py-1 text-xs font-bold text-amber-200 shadow-lg backdrop-blur">
      <WifiOff className="h-3.5 w-3.5" />
      <span>Oflayn rejim — ma’lumotlar qurilmada saqlanadi</span>
    </div>
  );
};
