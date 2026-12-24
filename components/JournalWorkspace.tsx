'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileText, Lock, Upload } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { MODULE_RESEARCH_MAP, MODULES_META } from '@/lib/journal-data';
import { JournalState, ModuleId } from '@/lib/journal-types';
import {
  buildJsonBackupFilename,
  countAllNotes,
  createStatusJsonPayload,
  getBackupReminderStatus,
  getInitialState,
  loadJournalState,
  mergeJournalStates,
  ParsedStatusPreview,
  parseStatusJsonFile,
  saveJournalState,
} from '@/lib/storage';
import {
  clearIndexedDB,
  detectStandaloneMode,
  mirrorStateToIndexedDB,
  readStateFromIndexedDB,
  requestPersistentStorage,
} from '@/lib/persistent-storage';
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
  const [railPendingImport, setRailPendingImport] = useState<ParsedStatusPreview | null>(null);
  const [highlightedResearchId, setHighlightedResearchId] = useState<string | null>(null);
  const [lastMirrorAt, setLastMirrorAt] = useState<string | null>(null);
  const [recoveredNotice, setRecoveredNotice] = useState(false);
  const railFileInputRef = useRef<HTMLInputElement>(null);
  const latestStateRef = useRef<JournalState>(state);

  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const localState = loadJournalState();
      const localNotes = countAllNotes(localState);

      if (detectStandaloneMode()) {
        // Silently ask browsers for eviction-resistant persistent storage when installed as a PWA
        void requestPersistentStorage();
      }

      const idbSnap = await readStateFromIndexedDB();
      if (cancelled) return;

      if (idbSnap) {
        const idbNotes = countAllNotes(idbSnap.state);
        const localHasData =
          localNotes > 0 ||
          localState.favoriteCardIds.length > 0 ||
          localState.customPrompts.length > 0 ||
          (localState.selectedCoreValues?.length ?? 0) > 0;
        const idbHasMoreData =
          !localHasData &&
          (idbNotes > 0 ||
            idbSnap.state.favoriteCardIds.length > 0 ||
            idbSnap.state.customPrompts.length > 0 ||
            (idbSnap.state.selectedCoreValues?.length ?? 0) > 0);

        setLastMirrorAt(idbSnap.savedAt);
        if (idbHasMoreData) {
          saveJournalState(idbSnap.state);
          setState(idbSnap.state);
          setRecoveredNotice(true);
          window.setTimeout(() => setRecoveredNotice(false), 6000);
          setHydrated(true);
          return;
        }
      }

      setState(localState);
      setHydrated(true);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveJournalState(state);
    const mirrorTimer = window.setTimeout(() => {
      void mirrorStateToIndexedDB(state).then((savedAt) => {
        if (savedAt) setLastMirrorAt(savedAt);
      });
    }, 250);
    return () => window.clearTimeout(mirrorTimer);
  }, [state, hydrated]);

  // Flush immediately to IndexedDB when app moves to background (vital for iOS/Android PWAs)
  useEffect(() => {
    if (!hydrated) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        saveJournalState(latestStateRef.current);
        void mirrorStateToIndexedDB(latestStateRef.current).then((savedAt) => {
          if (savedAt) setLastMirrorAt(savedAt);
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [hydrated]);

  const activeSection = state.lastSection;
  const activeModule = state.activeModule;
  const totalNotes = countAllNotes(state);
  const backupReminder = getBackupReminderStatus(state);
  const unsavedBackupCount = backupReminder.shouldRemind ? backupReminder.unsavedCount : 0;

  const handleJumpModule = (id: ModuleId) => {
    setHighlightedResearchId(null);
    setState((prev) => ({
      ...prev,
      activeModule: id,
      lastSection: 'workspace',
      lastUpdatedAt: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpResearch = (fromModule: Exclude<ModuleId, 'research'>) => {
    setHighlightedResearchId(MODULE_RESEARCH_MAP[fromModule]);
    setState((prev) => ({
      ...prev,
      activeModule: 'research',
      lastSection: 'workspace',
      lastUpdatedAt: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOverview = () => {
    setHighlightedResearchId(null);
    setState((prev) => ({
      ...prev,
      lastSection: 'overview',
      lastUpdatedAt: new Date().toISOString(),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkBackedUp = () => {
    setState((prev) => ({
      ...prev,
      lastBackupAt: new Date().toISOString(),
      notesCountAtLastBackup: countAllNotes(prev),
      lastUpdatedAt: new Date().toISOString(),
    }));
  };

  const handleImportState = (nextState: JournalState) => {
    const importedNotes = countAllNotes(nextState);
    const now = new Date().toISOString();
    setState({
      ...nextState,
      lastBackupAt: now,
      notesCountAtLastBackup: importedNotes,
      lastUpdatedAt: now,
    });
  };

  const handleMergeState = (incomingState: JournalState) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const merged = mergeJournalStates(prev, incomingState);
      return {
        ...merged,
        lastBackupAt: now,
        notesCountAtLastBackup: countAllNotes(merged),
        lastUpdatedAt: now,
      };
    });
  };

  const handleRailSaveJson = () => {
    const payload = createStatusJsonPayload(state);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildJsonBackupFilename(state.userName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    handleMarkBackedUp();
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
        setRailPendingImport(null);
        return;
      }
      setRailPendingImport(res);
      setRailNotice(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRailExportWord = async () => {
    try {
      const exported = await exportNotesToWordDocx(state, 'all');
      if (!exported) {
        setRailNotice('אין עדיין רשומות לייצוא');
      } else {
        setRailNotice('מסמך (.docx) הופק');
      }
    } catch {
      setRailNotice('שגיאה בהפקת המסמך');
    }
    setTimeout(() => setRailNotice(null), 2500);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <HeaderNav
        activeSection={activeSection}
        activeModule={activeModule}
        unsavedBackupCount={unsavedBackupCount}
        onSelectOverview={handleSelectOverview}
        onJumpModule={handleJumpModule}
        onOpenExport={() => setExportOpen(true)}
      />

      {recoveredNotice && (
        <div
          role="status"
          className="mx-auto mt-3 max-w-[1280px] px-4 sm:px-6 lg:px-10 w-full no-print"
        >
          <div className="rounded-xl border border-[#1E4D3B]/30 bg-[#EEF3F0] px-4 py-2.5 text-xs font-medium text-[#1E4D3B]">
            הרשומות שוחזרו אוטומטית מהגיבוי המקומי הכפול (IndexedDB) לאחר שנראה שאחסון הדפדפן נוקה.
          </div>
        </div>
      )}

      <main className="flex-1 pb-20 md:pb-0">
        {activeSection === 'overview' ? (
          <HeroOverview
            state={state}
            onSelectModule={handleJumpModule}
            onOpenExport={() => setExportOpen(true)}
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
                סטטוס ומסמך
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
                            className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-right text-sm transition-colors whitespace-nowrap lg:whitespace-normal shrink-0 ${
                              active
                                ? 'text-white font-medium'
                                : 'text-[#1C1917] hover:bg-[#F2EFE9]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="rail-active-module"
                                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                                className="absolute inset-0 rounded-lg bg-[#1E4D3B]"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`relative z-10 font-tabular text-xs ${
                                active ? 'text-white/80' : 'text-[#57534E]'
                              }`}
                            >
                              {mod.index}
                            </span>
                            <span className="relative z-10">{mod.shortTitle}</span>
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
                      <span>שמרי סטטוס JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => railFileInputRef.current?.click()}
                      className="flex w-full items-center gap-2 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#1E4D3B]" aria-hidden="true" />
                      <span>העלי סטטוס JSON</span>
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
                      onClick={handleRailExportWord}
                      disabled={
                        totalNotes === 0 &&
                        state.favoriteCardIds.length === 0 &&
                        state.customPrompts.length === 0 &&
                        (state.selectedCoreValues?.length ?? 0) === 0 &&
                        !state.habits.some((h) => h.completedDates.length > 0)
                      }
                      className="flex w-full items-center gap-2 rounded-lg bg-[#8B5E34] px-3 py-2 text-xs font-medium text-white hover:bg-[#734D29] disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ייצאי הכול לדוקס (.docx)</span>
                    </button>
                    {railPendingImport && railPendingImport.state && (
                      <div className="rounded-lg border border-[#1E4D3B]/30 bg-[#FAF9F6] p-2.5 space-y-2 text-xs">
                        <p className="font-semibold text-[#1C1917]">
                          קובץ תקין: {countAllNotes(railPendingImport.state)} רשומות
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (!railPendingImport.state) return;
                              handleMergeState(railPendingImport.state);
                              setRailPendingImport(null);
                              setRailNotice('הרשומות מוזגו');
                              setTimeout(() => setRailNotice(null), 2500);
                            }}
                            className="rounded-md bg-[#1E4D3B] px-2.5 py-1 font-medium text-white"
                          >
                            מזגי
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!railPendingImport.state) return;
                              handleImportState(railPendingImport.state);
                              setRailPendingImport(null);
                              setRailNotice('הסטטוס הוחלף');
                              setTimeout(() => setRailNotice(null), 2500);
                            }}
                            className="rounded-md border border-[#D6CFC5] bg-white px-2.5 py-1 font-medium text-[#1C1917]"
                          >
                            החליפי
                          </button>
                          <button
                            type="button"
                            onClick={() => setRailPendingImport(null)}
                            className="rounded-md px-2 py-1 text-[#57534E] hover:underline"
                          >
                            ביטול
                          </button>
                        </div>
                      </div>
                    )}
                    {railNotice && <p className="text-xs font-medium text-[#1E4D3B]">{railNotice}</p>}
                  </div>
                </div>
              </aside>

              {/* Active Module Viewport */}
              <div className="lg:col-span-9">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeModule}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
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
                    onNavigateModule={handleJumpModule}
                    onViewResearch={() => handleJumpResearch('daily')}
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
                    onExportWord={() => {
                      void exportNotesToWordDocx(state, 'expressive');
                    }}
                    onViewResearch={() => handleJumpResearch('expressive')}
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
                    onExportWord={() => {
                      void exportNotesToWordDocx(state, 'cbt');
                    }}
                    onViewResearch={() => handleJumpResearch('cbt')}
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
                    onViewResearch={() => handleJumpResearch('somatic')}
                  />
                )}

                {activeModule === 'act' && (
                  <ActValuesModule
                    domains={state.actDomains}
                    selectedCoreValues={state.selectedCoreValues ?? []}
                    onToggleCoreValue={(value) =>
                      setState((prev) => {
                        const current = prev.selectedCoreValues ?? [];
                        const next = current.includes(value)
                          ? current.filter((v) => v !== value)
                          : current.length < 5
                            ? [...current, value]
                            : current;
                        return { ...prev, selectedCoreValues: next };
                      })
                    }
                    onUpdateDomain={(updated) =>
                      setState((prev) => ({
                        ...prev,
                        actDomains: prev.actDomains.map((d) =>
                          d.id === updated.id ? updated : d
                        ),
                      }))
                    }
                    onViewResearch={() => handleJumpResearch('act')}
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
                    onViewResearch={() => handleJumpResearch('compassion')}
                  />
                )}

                {activeModule === 'cards' && (
                  <CardsAndCommunicationModule
                    favoriteCardIds={state.favoriteCardIds}
                    scripts={state.dearManScripts}
                    customPrompts={state.customPrompts}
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
                    onAddCustomCard={(card) =>
                      setState((prev) => ({
                        ...prev,
                        customPrompts: [...prev.customPrompts, card],
                      }))
                    }
                    onViewResearch={() => handleJumpResearch('cards')}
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
                    onViewResearch={() => handleJumpResearch('habits')}
                  />
                )}

                {activeModule === 'research' && (
                  <ResearchAndGroundingModule
                    highlightedResearchId={highlightedResearchId}
                    onSelectModule={handleJumpModule}
                  />
                )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E5E0D8] bg-[#FAF9F6] pt-8 pb-24 md:pb-8 no-print">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-4 sm:px-6 text-xs text-[#57534E] sm:flex-row sm:items-center lg:px-10">
          <p className="inline-flex items-start sm:items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-[#1E4D3B] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>
              היומן האישי · כלי כתיבה, בהירות וויסות עצמי · כל המידע נשמר מקומית במכשיר
              עם גיבוי JSON והפקת מסמך (.docx) ל-Google Docs ול-Word.
            </span>
          </p>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="font-medium text-[#1E4D3B] hover:underline whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-0 flex items-center"
          >
            גיבוי JSON וייצוא מסמך
          </button>
        </div>
      </footer>

      <MobileBottomNav
        activeSection={activeSection}
        activeModule={activeModule}
        unsavedBackupCount={unsavedBackupCount}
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
        lastMirrorAt={lastMirrorAt}
        onClose={() => setExportOpen(false)}
        onUpdateUserName={(userName) => setState((prev) => ({ ...prev, userName }))}
        onImportState={handleImportState}
        onMergeState={handleMergeState}
        onMarkBackedUp={handleMarkBackedUp}
        onResetAll={() => {
          void clearIndexedDB();
          setLastMirrorAt(null);
          setState(getInitialState());
        }}
      />
      </div>
    </MotionConfig>
  );
}
