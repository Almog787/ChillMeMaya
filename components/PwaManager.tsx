'use client';

import React, { useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export default function PwaManager() {
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const swUrl = `${basePath}/sw.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Service worker registration skipped if blocked by environment
    });
  }, []);

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          key="offline-banner"
          role="status"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-20 left-4 right-4 md:bottom-4 md:left-4 md:right-auto z-50 flex items-center justify-center gap-2 rounded-lg border border-[#D6CFC5] bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-[#FAF9F6] shadow-lg no-print"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>מצב אופליין פעיל — כל הפתקים נשמרים מקומית במכשיר</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
