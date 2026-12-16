'use client';

import React from 'react';
import { CheckSquare, FolderDown, Home, LayoutGrid } from 'lucide-react';
import { ModuleId } from '@/lib/journal-types';

interface MobileBottomNavProps {
  activeSection: 'overview' | 'workspace';
  activeModule: ModuleId;
  unsavedBackupCount?: number;
  onSelectOverview: () => void;
  onSelectCheckin: () => void;
  onOpenModulesSheet: () => void;
  onOpenExport: () => void;
}

export default function MobileBottomNav({
  activeSection,
  activeModule,
  unsavedBackupCount = 0,
  onSelectOverview,
  onSelectCheckin,
  onOpenModulesSheet,
  onOpenExport,
}: MobileBottomNavProps) {
  const isOverview = activeSection === 'overview';
  const isCheckin = activeSection === 'workspace' && activeModule === 'daily';
  const isOtherModule = activeSection === 'workspace' && activeModule !== 'daily';

  return (
    <nav
      aria-label="ניווט מהיר לטלפון"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E5E0D8] bg-[#FAF9F6]/95 backdrop-blur-md md:hidden no-print pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-4 items-center">
        <button
          type="button"
          onClick={onSelectOverview}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
            isOverview ? 'text-[#1E4D3B] font-semibold' : 'text-[#57534E]'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] leading-none">ראשי</span>
        </button>

        <button
          type="button"
          onClick={onSelectCheckin}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
            isCheckin ? 'text-[#1E4D3B] font-semibold' : 'text-[#57534E]'
          }`}
        >
          <CheckSquare className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] leading-none">צ׳ק-אין</span>
        </button>

        <button
          type="button"
          onClick={onOpenModulesSheet}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
            isOtherModule ? 'text-[#1E4D3B] font-semibold' : 'text-[#57534E]'
          }`}
        >
          <LayoutGrid className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] leading-none">כלים (9)</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 text-[#57534E] transition-colors active:text-[#1E4D3B]"
        >
          <FolderDown className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] leading-none">
            סטטוס ו-Word{unsavedBackupCount > 0 ? ` (${unsavedBackupCount})` : ''}
          </span>
        </button>
      </div>
    </nav>
  );
}
