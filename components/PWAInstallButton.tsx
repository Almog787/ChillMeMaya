'use client';

import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle' | 'full';
  alwaysShowGuideFallback?: boolean;
}

export default function PWAInstallButton({
  variant = 'subtle',
  alwaysShowGuideFallback = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  if (!isInstallable && !isIOS && !alwaysShowGuideFallback) {
    return null;
  }

  const baseClass =
    variant === 'primary'
      ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E4D3B] px-4 py-2.5 min-h-[44px] text-sm font-medium text-white hover:bg-[#163A2C] transition-colors whitespace-nowrap shrink-0'
      : variant === 'full'
        ? 'flex w-full items-center justify-center gap-2 rounded-lg border border-[#1E4D3B] bg-[#FAF9F6] px-4 py-3 min-h-[44px] text-sm font-medium text-[#1E4D3B] hover:bg-[#F2EFE9] transition-colors'
        : 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-white px-3.5 py-2 min-h-[44px] text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      <button type="button" onClick={handleClick} className={baseClass}>
        {isInstallable ? (
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{isInstallable ? 'התקיני כאפליקציה' : 'הוסיפי למסך הבית'}</span>
      </button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            key="pwa-guide-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 backdrop-blur-xs no-print"
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-6 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto h-1.5 w-10 rounded-full bg-[#D6CFC5] sm:hidden" />
            <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-3">
              <h3 id="pwa-guide-title" className="font-editorial text-xl font-bold text-[#1C1917]">
                התקנת האפליקציה בטלפון ובמחשב
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="סגירה"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#57534E] hover:bg-[#F2EFE9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-sm leading-relaxed text-[#1C1917]">
                <p className="font-medium">התקנה ב-iPhone / iPad (דפדפן Safari):</p>
                <ol className="list-decimal pr-5 space-y-2 text-[#57534E]">
                  <li>
                    הקישי על כפתור השיתוף{' '}
                    <span className="inline-flex items-center gap-1 font-medium text-[#1C1917]">
                      (<Share className="h-3.5 w-3.5" aria-hidden="true" /> Share)
                    </span>{' '}
                    בתחתית הדפדפן.
                  </li>
                  <li>
                    גללי מטה ובחרי <strong className="text-[#1C1917]">״הוסף למסך הבית״</strong> (Add
                    to Home Screen).
                  </li>
                  <li>אשרי — האפליקציה תופיע כאייקון עצמאי ותעבוד גם ללא חיבור לאינטרנט.</li>
                </ol>
              </div>
            ) : (
              <div className="space-y-3 text-sm leading-relaxed text-[#1C1917]">
                <p className="font-medium">התקנה ב-Android (Chrome) או במחשב:</p>
                <ol className="list-decimal pr-5 space-y-2 text-[#57534E]">
                  <li>פתחי את תפריט הדפדפן (שלוש הנקודות בפינה) או לחצי על סמל ההתקנה בשורת הכתובת.</li>
                  <li>
                    בחרי <strong className="text-[#1C1917]">״התקן אפליקציה״</strong> או{' '}
                    <strong className="text-[#1C1917]">״הוסף למסך הבית״</strong>.
                  </li>
                  <li>לאחר ההתקנה היומן נפתח במסך מלא ללא שורת דפדפן ופועל גם אופליין.</li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-lg bg-[#1E4D3B] py-2.5 text-sm font-medium text-white hover:bg-[#163A2C]"
            >
              הבנתי, סגירה
            </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
