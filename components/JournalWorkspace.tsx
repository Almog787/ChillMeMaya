'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileText, Upload } from 'lucide-react';
import { MODULES_META } from '@/lib/journal-data';
import { JournalState, ModuleId } from '@/lib/journal-types';
import {
  createStatusJsonPayload,
  getInitialState,
  loadJournalState,
  parseStatusJsonFile,
  saveJournalState,
} from '@/lib/storage';
import { exportNotesToWordDocx } from '@/lib/word-export';
import HeaderNav from './HeaderNav';
import HeroOverview from './HeroOverview';
import DailyCheckinModule from './DailyCheckinModule';
import ExpressiveWritingModule from './ExpressiveWritingModule';
import CbtThoughtRecordModule from './CbtThoughtRecordModule';
import SomaticRegulationModule from './SomaticRegulationModule';
import ActValuesModule from './ActValuesModule';
import CompassionShadowModule from './CompassionShadowModule';
import CardsAndCommunicationModule from './CardsAndCommunicationModule';
import HabitsAndPatternsModule from './HabitsAndPatternsModule';
import ResearchAndGroundingModule from './ResearchAndGroundingModule';
import ExportAndPagesModal from './ExportAndPagesModal';
import MobileBottomNav from './MobileBottomNav';
import MobileModuleSheet from './MobileModuleSheet';
import PwaManager from './PwaManager';

export default function JournalWorkspace() {
  const [state, setState] = useState<JournalState>(getInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileModulesOpen, setMobileModulesOpen] = useState(false);
  const [railNotice, setRailNotice] = useState<string | null>(null);
  const railFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setState(loadJournalState());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveJournalState(state);
  }, [state, hydrated]);

  const activeSection = state.lastSection;
  const activeModule = state.activeModule;

  const handleJumpModule = (id: ModuleId) => {
    setState((prev) => ({
      ...prev,
      activeModule: id,
      lastSection: 'workspace',
      lastUpdatedAt: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOverview = () => {
    setState((prev) => ({
      ...prev,
      lastSection: 'overview',
      lastUpdatedAt: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportState = (nextState: JournalState) => {
    setState({
      ...nextState,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const handleRailSaveJson = () => {
    const payload = createStatusJsonPayload(state);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sofipsico-status-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setRailNotice('קובץ הסטטוס נשמר');
    setTimeout(() => setRailNotice(null), 2500);
  };

  const handleRailUploadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = parseStatusJsonFile(String(reader.result));
      if (!res.state) {
        setRailNotice(res.error || 'קובץ לא תקין');
        return;
      }
      handleImportState(res.state);
      setRailNotice('הסטטוס הועלה בהצלחה');
      setTimeout(() => setRailNotice(null), 2500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <HeaderNav
        activeSection={activeSection}
        activeModule={activeModule}
        onSelectOverview={handleSelectOverview}
        onJumpModule={handleJumpModule}
        onOpenExport={() => setExportOpen(true)}
      />

      <main className="flex-1 pb-20 md:pb-0">
        {activeSection === 'overview' ? (
          <HeroOverview
            state={state}
            onSelectModule={handleJumpModule}
            onOpenExport={() => setExportOpen(true)}
            onImportState={handleImportState}
          />
        ) : (
          <div className="mx-auto max-w-[1280px] px-4 py-5 sm:px-6 sm:py-8 lg:px-10">
            {/* Mobile Compact Module Switcher Bar */}
            <div className="mb-5 flex items-center justify-between gap-2 md:hidden no-print">
              <button
                type="button"
                onClick={() => setMobileModulesOpen(true)}
                className="flex min-h-[44px] flex-1 items-center justify-between gap-2 rounded-xl border border-[#D6CFC5] bg-white px-4 py-2.5 text-right text-sm font-semibold text-[#1C1917]"
              >
                <span className="truncate">
                  {MODULES_META.find((m) => m.id === activeModule)?.index}.{' '}
                  {MODULES_META.find((m) => m.id === activeModule)?.title}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#1E4D3B]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#D6CFC5] bg-white px-3.5 text-xs font-medium text-[#1E4D3B] whitespace-nowrap shrink-0"
              >
                סטטוס ו-Word
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Studio Rail: Clean 9-module navigation + Status JSON / Word quick controls */}
              <aside
                aria-label="תפריט מודולים"
                className="hidden md:block lg:col-span-3 no-print space-y-4"
              >
                <div className="sticky top-24 space-y-4">
                  <div className="space-y-2 rounded-xl border border-[#E5E0D8] bg-white p-3">
                    <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#E5E0D8]">
                      <span className="text-xs font-semibold text-[#57534E]">
                        מודולי היומן ({MODULES_META.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleSelectOverview}
                        className="text-xs font-medium text-[#1E4D3B] hover:underline"
                      >
                        חזרה לסקירה
                      </button>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                      {MODULES_META.map((mod) => {
                        const active = activeModule === mod.id;
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => handleJumpModule(mod.id)}
                            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-right text-sm transition-colors whitespace-nowrap lg:whitespace-normal shrink-0 ${
                              active
                                ? 'bg-[#1E4D3B] text-white font-medium'
                                : 'text-[#1C1917] hover:bg-[#F2EFE9]'
                            }`}
                          >
                            <span
                              className={`font-tabular text-xs ${
                                active ? 'text-white/80' : 'text-[#57534E]'
                              }`}
                            >
                              {mod.index}
                            </span>
                            <span>{mod.shortTitle}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Status JSON & Word Controls */}
                  <div className="hidden lg:block rounded-xl border border-[#E5E0D8] bg-white p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-[#57534E]">סטטוס וייצוא מהיר</p>
                    <button
                      type="button"
                      onClick={handleRailSaveJson}
                      className="flex w-full items-center gap-2 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#1E4D3B]" aria-hidden="true" />
                      <span>שמור סטטוס JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => railFileInputRef.current?.click()}
                      className="flex w-full items-center gap-2 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#1E4D3B]" aria-hidden="true" />
                      <span>העלה סטטוס JSON</span>
                    </button>
                    <input
                      ref={railFileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleRailUploadJson}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => exportNotesToWordDocx(state, 'all')}
                      className="flex w-full items-center gap-2 rounded-lg bg-[#8B5E34] px-3 py-2 text-xs font-medium text-white hover:bg-[#734D29]"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ייצא הכול ל-Word</span>
                    </button>
                    {railNotice && <p className="text-xs font-medium text-[#1E4D3B]">{railNotice}</p>}
                  </div>
                </div>
              </aside>

              {/* Active Module Viewport */}
              <div className="lg:col-span-9">
                {activeModule === 'daily' && (
                  <DailyCheckinModule
                    entries={state.dailyCheckins}
                    onAddEntry={(entry) =>
                      setState((prev) => ({
                        ...prev,
                        dailyCheckins: [entry, ...prev.dailyCheckins],
                      }))
                    }
                    onDeleteEntry={(id) =>
                      setState((prev) => ({
                        ...prev,
                        dailyCheckins: prev.dailyCheckins.filter((d) => d.id !== id),
                      }))
                    }
                  />
                )}

                {activeModule === 'expressive' && (
                  <ExpressiveWritingModule
                    entries={state.expressiveEntries}
                    customPrompts={state.customPrompts}
                    onAddEntry={(entry) =>
                      setState((prev) => ({
                        ...prev,
                        expressiveEntries: [entry, ...prev.expressiveEntries],
                      }))
                    }
                    onDeleteEntry={(id) =>
                      setState((prev) => ({
                        ...prev,
                        expressiveEntries: prev.expressiveEntries.filter((e) => e.id !== id),
                      }))
                    }
                    onAddCustomPrompt={(prompt) =>
                      setState((prev) => ({
                        ...prev,
                        customPrompts: [...prev.customPrompts, prompt],
                      }))
                    }
                    onExportWord={() => exportNotesToWordDocx(state, 'expressive')}
                  />
                )}

                {activeModule === 'cbt' && (
                  <CbtThoughtRecordModule
                    records={state.cbtRecords}
                    onAddRecord={(rec) =>
                      setState((prev) => ({
                        ...prev,
                        cbtRecords: [rec, ...prev.cbtRecords],
                      }))
                    }
                    onDeleteRecord={(id) =>
                      setState((prev) => ({
                        ...prev,
                        cbtRecords: prev.cbtRecords.filter((r) => r.id !== id),
                      }))
                    }
                    onExportWord={() => exportNotesToWordDocx(state, 'cbt')}
                  />
                )}

                {activeModule === 'somatic' && (
                  <SomaticRegulationModule
                    logs={state.somaticLogs}
                    onAddLog={(log) =>
                      setState((prev) => ({
                        ...prev,
                        somaticLogs: [log, ...prev.somaticLogs],
                      }))
                    }
                    onDeleteLog={(id) =>
                      setState((prev) => ({
                        ...prev,
                        somaticLogs: prev.somaticLogs.filter((l) => l.id !== id),
                      }))
                    }
                  />
                )}

                {activeModule === 'act' && (
                  <ActValuesModule
                    domains={state.actDomains}
                    onUpdateDomain={(updated) =>
                      setState((prev) => ({
                        ...prev,
                        actDomains: prev.actDomains.map((d) =>
                          d.id === updated.id ? updated : d
                        ),
                      }))
                    }
                  />
                )}

                {activeModule === 'compassion' && (
                  <CompassionShadowModule
                    entries={state.compassionEntries}
                    customPrompts={state.customPrompts}
                    onAddEntry={(entry) =>
                      setState((prev) => ({
                        ...prev,
                        compassionEntries: [entry, ...prev.compassionEntries],
                      }))
                    }
                    onDeleteEntry={(id) =>
                      setState((prev) => ({
                        ...prev,
                        compassionEntries: prev.compassionEntries.filter((c) => c.id !== id),
                      }))
                    }
                    onAddCustomPrompt={(prompt) =>
                      setState((prev) => ({
                        ...prev,
                        customPrompts: [...prev.customPrompts, prompt],
                      }))
                    }
                  />
                )}

                {activeModule === 'cards' && (
                  <CardsAndCommunicationModule
                    favoriteCardIds={state.favoriteCardIds}
                    scripts={state.dearManScripts}
                    onToggleFavoriteCard={(id) =>
                      setState((prev) => ({
                        ...prev,
                        favoriteCardIds: prev.favoriteCardIds.includes(id)
                          ? prev.favoriteCardIds.filter((fid) => fid !== id)
                          : [...prev.favoriteCardIds, id],
                      }))
                    }
                    onAddScript={(script) =>
                      setState((prev) => ({
                        ...prev,
                        dearManScripts: [script, ...prev.dearManScripts],
                      }))
                    }
                    onDeleteScript={(id) =>
                      setState((prev) => ({
                        ...prev,
                        dearManScripts: prev.dearManScripts.filter((s) => s.id !== id),
                      }))
                    }
                  />
                )}

                {activeModule === 'habits' && (
                  <HabitsAndPatternsModule
                    habits={state.habits}
                    triggerLogs={state.triggerLogs}
                    onToggleHabitDate={(habitId, date) =>
                      setState((prev) => ({
                        ...prev,
                        habits: prev.habits.map((h) => {
                          if (h.id !== habitId) return h;
                          const exists = h.completedDates.includes(date);
                          return {
                            ...h,
                            completedDates: exists
                              ? h.completedDates.filter((d) => d !== date)
                              : [...h.completedDates, date],
                          };
                        }),
                      }))
                    }
                    onAddHabit={(title, category) =>
                      setState((prev) => ({
                        ...prev,
                        habits: [
                          ...prev.habits,
                          {
                            id: `hab-${Date.now()}`,
                            title,
                            category,
                            completedDates: [],
                          },
                        ],
                      }))
                    }
                    onDeleteHabit={(habitId) =>
                      setState((prev) => ({
                        ...prev,
                        habits: prev.habits.filter((h) => h.id !== habitId),
                      }))
                    }
                    onAddTriggerLog={(entry) =>
                      setState((prev) => ({
                        ...prev,
                        triggerLogs: [entry, ...prev.triggerLogs],
                      }))
                    }
                    onDeleteTriggerLog={(id) =>
                      setState((prev) => ({
                        ...prev,
                        triggerLogs: prev.triggerLogs.filter((t) => t.id !== id),
                      }))
                    }
                  />
                )}

                {activeModule === 'research' && <ResearchAndGroundingModule />}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E5E0D8] bg-[#FAF9F6] pt-8 pb-24 md:pb-8 no-print">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-4 sm:px-6 text-xs text-[#57534E] sm:flex-row sm:items-center lg:px-10">
          <p>
            SofiPsico Journal · כלי כתיבה טיפולית וויסות עצמי · כל המידע נשמר מקומית בדפדפן
            שלך עם שמירה והעלאה של קובץ סטטוס JSON וייצוא ל-Word.
          </p>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="font-medium text-[#1E4D3B] hover:underline whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-0 flex items-center"
          >
            סטטוס JSON וייצוא ל-Word
          </button>
        </div>
      </footer>

      <MobileBottomNav
        activeSection={activeSection}
        activeModule={activeModule}
        onSelectOverview={handleSelectOverview}
        onSelectCheckin={() => handleJumpModule('daily')}
        onOpenModulesSheet={() => setMobileModulesOpen(true)}
        onOpenExport={() => setExportOpen(true)}
      />

      <MobileModuleSheet
        isOpen={mobileModulesOpen}
        activeModule={activeModule}
        onClose={() => setMobileModulesOpen(false)}
        onSelectModule={handleJumpModule}
      />

      <PwaManager />

      <ExportAndPagesModal
        isOpen={exportOpen}
        state={state}
        onClose={() => setExportOpen(false)}
        onUpdateUserName={(userName) => setState((prev) => ({ ...prev, userName }))}
        onImportState={handleImportState}
        onResetAll={() => setState(getInitialState())}
      />
    </div>
  );
}
