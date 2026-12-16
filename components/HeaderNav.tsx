'use client';

import React from 'react';
import { ModuleId } from '@/lib/journal-types';

interface HeaderNavProps {
  activeSection: 'overview' | 'workspace';
  activeModule: ModuleId;
  unsavedBackupCount?: number;
  onSelectOverview: () => void;
  onJumpModule: (module: ModuleId) => void;
  onOpenExport: () => void;
}

export default function HeaderNav({
  activeSection,
  activeModule,
  unsavedBackupCount = 0,
  onSelectOverview,
  onJumpModule,
  onOpenExport,
}: HeaderNavProps) {
  const isModuleActive = (ids: ModuleId[]) =>
    activeSection === 'workspace' && ids.includes(activeModule);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E0D8] bg-[#FAF9F6]/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-2.5 md:gap-8 md:px-6 md:py-4 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={onSelectOverview}
          className="font-editorial text-base sm:text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 hover:text-[#1E4D3B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E4D3B] min-h-[40px] flex items-center"
        >
          היומן של מאיה שקד
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="ניווט ראשי"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
        >
          <button
            type="button"
            onClick={onSelectOverview}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'overview'
                ? 'border-[#1E4D3B] text-[#1C1917]'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            סקירה ומגוון
          </button>
          <button
            type="button"
            onClick={() => onJumpModule('daily')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              isModuleActive(['daily', 'expressive', 'cbt', 'somatic', 'act', 'compassion', 'cards'])
                ? 'border-[#1E4D3B] text-[#1C1917]'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            כלים טיפוליים
          </button>
          <button
            type="button"
            onClick={() => onJumpModule('habits')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              isModuleActive(['habits'])
                ? 'border-[#1E4D3B] text-[#1C1917]'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            הרגלים ודפוסים
          </button>
          <button
            type="button"
            onClick={() => onJumpModule('research')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              isModuleActive(['research'])
                ? 'border-[#1E4D3B] text-[#1C1917]'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            ספריית מחקר
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#1C1917] transition-colors"
            title={
              unsavedBackupCount > 0
                ? `${unsavedBackupCount} רשומות חדשות טרם גובו לקובץ`
                : undefined
            }
          >
            סטטוס וייצוא
            {unsavedBackupCount > 0 && (
              <span className="font-tabular text-xs font-semibold text-[#8B5E34] mr-1">
                ({unsavedBackupCount})
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onJumpModule('daily')}
            className="rounded-lg bg-[#1E4D3B] px-3.5 py-2 sm:px-4 min-h-[40px] sm:min-h-[44px] text-xs sm:text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#163A2C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4D3B]"
          >
            צ׳ק-אין עכשיו
          </button>
        </div>
      </div>
    </header>
  );
}
