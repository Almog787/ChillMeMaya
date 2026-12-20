'use client';

import React from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { MODULES_META } from '@/lib/journal-data';
import { ModuleId } from '@/lib/journal-types';

interface MobileModuleSheetProps {
  isOpen: boolean;
  activeModule: ModuleId;
  onClose: () => void;
  onSelectModule: (id: ModuleId) => void;
}

export default function MobileModuleSheet({
  isOpen,
  activeModule,
  onClose,
  onSelectModule,
}: MobileModuleSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-modules-title"
      className="fixed inset-0 z-50 flex items-end bg-black/45 backdrop-blur-xs md:hidden no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-[#E5E0D8] bg-[#FAF9F6] px-5 pt-3 pb-8 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-[#D6CFC5]" />
        <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-3">
          <h2 id="mobile-modules-title" className="font-editorial text-xl font-bold text-[#1C1917]">
            בחרי כלי עבודה ({MODULES_META.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת תפריט"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#57534E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="divide-y divide-[#E5E0D8]">
          {MODULES_META.map((mod) => {
            const active = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onSelectModule(mod.id);
                  onClose();
                }}
                className={`flex min-h-[56px] w-full items-center justify-between gap-3 py-3 text-right transition-colors ${
                  active ? 'text-[#1E4D3B] font-semibold' : 'text-[#1C1917]'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-tabular text-xs font-semibold text-[#1E4D3B]">
                      {mod.index}
                    </span>
                    <span className="text-sm font-medium">{mod.title}</span>
                  </div>
                  <p className="text-xs text-[#57534E] line-clamp-1">{mod.summary}</p>
                </div>
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#57534E]" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
