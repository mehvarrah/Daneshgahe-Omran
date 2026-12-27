import React from 'react';
import { WifiOff } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { useOptionalPWAInstall } from './usePWAInstall';

export const OfflineIndicator: React.FC<{
  langMode: LangMode;
}> = ({ langMode }) => {
  const pwa = useOptionalPWAInstall();
  if (!pwa || pwa.isOnline) {
    return null;
  }

  const fa = langMode !== 'en';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="pwa-offline-indicator"
      className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-5 start-4 z-40 max-w-[calc(100vw-2rem)] flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-600/95 dark:bg-amber-500/95 px-3.5 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-md"
    >
      <span className="size-2 rounded-full bg-white animate-pulse shrink-0" aria-hidden="true" />
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">
        {fa
          ? 'حالت آفلاین — نمایش محتوای ذخیره‌شده'
          : 'Offline Mode — Cached content active'}
      </span>
    </div>
  );
};
