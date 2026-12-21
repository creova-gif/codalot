import React, { useEffect, useState } from "react";
import { useOfflineStatus, resetWasOffline } from "@/lib/offlineManager";

export interface OfflineBannerProps {
  className?: string;
}

export function OfflineBanner({ className }: OfflineBannerProps = {}) {
  const { isOnline, wasOffline, pendingSyncCount } = useOfflineStatus();
  const [dismissed, setDismissed] = useState(false);

  // When disconnecting, re-enable banners for subsequent reconnection
  useEffect(() => {
    if (!isOnline) {
      setDismissed(false);
    }
  }, [isOnline]);

  // When transitioning back online (wasOffline && isOnline), auto-dismiss after 4 seconds
  useEffect(() => {
    if (isOnline && wasOffline && !dismissed) {
      const timer = setTimeout(() => {
        setDismissed(true);
        resetWasOffline();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline, dismissed]);

  // 1. If currently offline (!isOnline), show calming capsule toast
  if (!isOnline) {
    return (
      <aside
        role="status"
        aria-live="polite"
        data-testid="offline-banner"
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex max-w-[95vw] flex-wrap items-center justify-center gap-2.5 rounded-full border border-mint/20 bg-forest/95 px-5 py-2.5 text-xs font-black text-cream shadow-float backdrop-blur-md transition-all duration-300 sm:text-sm ${className || ""}`}
      >
        <span className="flex items-center gap-1.5 text-center">
          Cloud sleeping 💤 You're in Offline Explorer Mode! All work is saved locally.
        </span>
        {pendingSyncCount > 0 && (
          <span
            data-testid="offline-sync-badge"
            className="inline-flex items-center rounded-full border border-butter/35 bg-butter/20 px-2.5 py-0.5 text-[11px] font-black text-butter shadow-xs"
          >
            {pendingSyncCount} saved locally
          </span>
        )}
      </aside>
    );
  }

  // 2. If back online (wasOffline && isOnline) and not dismissed, show green encouraging badge
  if (wasOffline && !dismissed) {
    return (
      <aside
        role="status"
        aria-live="polite"
        data-testid="reconnected-banner"
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex max-w-[90vw] items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-600 px-5 py-2.5 text-xs font-black text-white shadow-float transition-all duration-300 sm:text-sm ${className || ""}`}
      >
        <span>Back online! ⚡ All creations synced.</span>
      </aside>
    );
  }

  // 3. Otherwise (normal online state or dismissed), render nothing
  return null;
}

export default OfflineBanner;
