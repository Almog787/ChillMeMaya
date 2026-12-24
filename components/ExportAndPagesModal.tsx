'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  Eye,
  FileText,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { JournalState } from '@/lib/journal-types';
import {
  getStorageHealth,
  requestPersistentStorage,
  StorageHealth,
} from '@/lib/persistent-storage';
import {
  buildJsonBackupFilename,
  countAllNotes,
  createStatusJsonPayload,
  getBackupReminderStatus,
  ParsedStatusPreview,
  parseStatusJsonFile,
} from '@/lib/storage';
import {
  buildWordDocumentModel,
  countMatchingWordRecords,
  exportNotesToWordDocx,
  WORD_EXPORT_MODULE_LABELS,
  WordDateRange,
  WordExportModuleKey,
} from '@/lib/word-export';
import DocxLivePreview from './DocxLivePreview';
import PWAInstallButton from './PWAInstallButton';

interface ExportAndPagesModalProps {
  isOpen: boolean;
  state: JournalState;
  lastMirrorAt?: string | null;
  onClose: () => void;
  onUpdateUserName: (name: string) => void;
  onImportState: (nextState: JournalState) => void;
  onMergeState: (incomingState: JournalState) => void;
  onMarkBackedUp: () => void;
  onResetAll: () => void;
}

const ALL_WORD_MODULES: WordExportModuleKey[] = WORD_EXPORT_MODULE_LABELS.map((m) => m.id);

export default function ExportAndPagesModal({
  isOpen,
  state,
  lastMirrorAt,
  onClose,
  onUpdateUserName,
  onImportState,
  onMergeState,
  onMarkBackedUp,
  onResetAll,
}: ExportAndPagesModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [jsonFeedback, setJsonFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingImport, setPendingImport] = useState<ParsedStatusPreview | null>(null);
  const [selectedModules, setSelectedModules] = useState<WordExportModuleKey[]>(ALL_WORD_MODULES);
  const [dateRange, setDateRange] = useState<WordDateRange>('all');
  const [exportingWord, setExportingWord] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [storageHealth, setStorageHealth] = useState<StorageHealth | null>(null);
  const [requestingPersist, setRequestingPersist] = useState(false);
  const [mobileTab, setMobileTab] = useState<'controls' | 'preview'>('controls');

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void getStorageHealth(lastMirrorAt).then((health) => {
      if (active) setStorageHealth(health);
    });
    return () => {
      active = false;
    };
  }, [isOpen, lastMirrorAt]);

  const formatBytes = (bytes: number | null): string => {
    if (bytes === null || Number.isNaN(bytes)) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleRequestPersist = async () => {
    setRequestingPersist(true);
    try {
      const granted = await requestPersistentStorage();
      const updated = await getStorageHealth(lastMirrorAt);
      setStorageHealth(updated);
      setErrorMsg(null);
      setStatusMsg(
        granted
          ? 'אחסון קבוע אושר על ידי הדפדפן — הנתונים מוגנים יותר מפני ניקוי אוטומטי.'
          : 'הדפדפן לא אישר כרגע אחסון קבוע אוטומטי. מומלץ להוריד גיבוי JSON מדי פעם.'
      );
    } finally {
      setRequestingPersist(false);
    }
  };

  const totalNotes = countAllNotes(state);
  const reminder = getBackupReminderStatus(state);
  const wordModel = buildWordDocumentModel(state, {
    modules: selectedModules,
    dateRange,
  });
  const matchingWordCount = countMatchingWordRecords(state, {
    modules: selectedModules,
    dateRange,
  });
  const canExportWord = wordModel.tocSections.length > 0;

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadJsonStatus = () => {
    const payload = createStatusJsonPayload(state);
    downloadFile(payload, buildJsonBackupFilename(state.userName), 'application/json');
    onMarkBackedUp();
    setErrorMsg(null);
    setStatusMsg(null);
    setJsonFeedback({
      type: 'success',
      text: 'קובץ הגיבוי המקומי (JSON) הורד למכשיר. מומלץ לשמור אותו בתיקייה נגישה או בענן האישי.',
    });
  };

  const handleDownloadWord = async () => {
    if (!canExportWord) return;
    setExportingWord(true);
    setErrorMsg(null);
    setJsonFeedback(null);
    try {
      const ok = await exportNotesToWordDocx(state, {
        modules: selectedModules,
        dateRange,
      });
      if (ok) {
        setStatusMsg('המסמך (.docx) הופק והורד בהצלחה — נפתח ב-Google Docs וב-Word.');
      } else {
        setErrorMsg('אין רשומות בטווח ובחלקים שנבחרו.');
      }
    } catch {
      setErrorMsg('אירעה שגיאה ביצירת המסמך (.docx).');
    } finally {
      setExportingWord(false);
    }
  };

  const handleImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = parseStatusJsonFile(String(reader.result));
      if (!result.state) {
        setPendingImport(null);
        setStatusMsg(null);
        setErrorMsg(null);
        setJsonFeedback({
          type: 'error',
          text: result.error || 'קובץ הגיבוי אינו תקין.',
        });
        return;
      }
      setErrorMsg(null);
      setStatusMsg(null);
      setJsonFeedback(null);
      setPendingImport(result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const toggleWordModule = (id: WordExportModuleKey) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="export-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 backdrop-blur-xs no-print"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl sm:rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#D6CFC5] sm:hidden shrink-0" />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E0D8] px-5 py-4 sm:px-6 shrink-0">
          <div>
            <h2
              id="export-modal-title"
              className="font-editorial text-xl sm:text-2xl font-bold text-[#1C1917]"
            >
              גיבוי מקומי (JSON) והפקת מסמך (.docx)
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              בחרי אילו חלקים לכלול וצפי בתצוגה מקדימה חיה של המסמך לפני ההורדה.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת חלונית"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#F2EFE9] hover:text-[#1C1917]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile View Switcher (Controls vs Live Preview) */}
        <div className="grid grid-cols-2 gap-1.5 border-b border-[#E5E0D8] bg-[#F2EFE9] p-1.5 lg:hidden shrink-0">
          <button
            type="button"
            onClick={() => setMobileTab('controls')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
              mobileTab === 'controls'
                ? 'bg-white text-[#1E4D3B] shadow-xs'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>הגדרות וגיבוי</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
              mobileTab === 'preview'
                ? 'bg-white text-[#1E4D3B] shadow-xs'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>תצוגה מקדימה ({selectedModules.length})</span>
          </button>
        </div>

        {/* Main Split Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Controls Column (Right side in RTL) */}
            <div
              className={`space-y-4 lg:col-span-5 ${
                mobileTab === 'preview' ? 'hidden lg:block' : 'block'
              }`}
            >
              {/* Section 1: Word (.docx) Export Builder */}
              <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
                      הפקת מסמך דוקס (.docx)
                    </h3>
                    <p className="text-xs text-[#57534E]">
                      כל סימון או הסרה מתעדכנים מיד בתצוגה המקדימה.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedModules(
                        selectedModules.length === ALL_WORD_MODULES.length ? [] : ALL_WORD_MODULES
                      )
                    }
                    className="text-xs font-medium text-[#1E4D3B] hover:underline whitespace-nowrap"
                  >
                    {selectedModules.length === ALL_WORD_MODULES.length ? 'נקי בחירה' : 'בחרי הכול'}
                  </button>
                </div>

                {/* User Name */}
                <div className="space-y-1">
                  <label htmlFor="status-username" className="block text-xs font-medium text-[#57534E]">
                    שם מזהה לשער המסמך ולקבצים (רשות)
                  </label>
                  <input
                    id="status-username"
                    type="text"
                    value={state.userName}
                    onChange={(e) => onUpdateUserName(e.target.value)}
                    placeholder="לדוגמה: השם הפרטי שלך"
                    className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
                  />
                </div>

                {/* Date Range Filter */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#57534E]">טווח תאריכים:</span>
                  <div className="flex items-center gap-1 rounded-lg bg-[#F2EFE9] p-1">
                    {[
                      { id: '7d', label: 'שבוע אחרון' },
                      { id: '30d', label: 'חודש אחרון' },
                      { id: 'all', label: 'הכול' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setDateRange(r.id as WordDateRange)}
                        className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                          dateRange === r.id
                            ? 'bg-white text-[#1C1917] shadow-sm'
                            : 'text-[#57534E] hover:text-[#1C1917]'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Multi-Module Checkboxes */}
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {WORD_EXPORT_MODULE_LABELS.map((mod) => {
                    const checked = selectedModules.includes(mod.id);
                    return (
                      <label
                        key={mod.id}
                        className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          checked
                            ? 'border-[#1E4D3B]/45 bg-[#EEF3F0]/60 text-[#1C1917]'
                            : 'border-[#E5E0D8] bg-[#FAF9F6] text-[#57534E]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleWordModule(mod.id)}
                          className="h-4 w-4 accent-[#1E4D3B]"
                        />
                        <span className="leading-snug">{mod.label}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadWord}
                    disabled={exportingWord || !canExportWord}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#8B5E34] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#734D29] disabled:opacity-40"
                  >
                    <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {exportingWord
                        ? 'מפיק מסמך...'
                        : matchingWordCount > 0
                          ? `הורידי מסמך דוקס (.docx) · ${matchingWordCount}`
                          : canExportWord
                            ? 'הורידי מסמך דוקס (.docx) · מצפן ערכים'
                            : 'אין רשומות זמינות להורדה'}
                    </span>
                  </button>

                  <p className="text-[11px] leading-relaxed text-[#57534E] text-center">
                    פורמט ‎.docx‎ תקני — נפתח ישירות ב-Google Docs, ב-Microsoft Word ובכל עורך מסמכים.
                  </p>

                  <button
                    type="button"
                    onClick={() => setMobileTab('preview')}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#1E4D3B] hover:bg-[#F2EFE9] lg:hidden"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>פתחי תצוגה מקדימה של המסמך</span>
                  </button>
                </div>
              </div>

              {/* Section 2: Local JSON Backup & Restore */}
              <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-5 space-y-3.5">
                <div className="space-y-0.5">
                  <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
                    גיבוי ושחזור מקומי (JSON)
                  </h3>
                  <p className="text-xs leading-relaxed text-[#57534E]">
                    קובץ גיבוי מלא לשחזור או העברה בין מכשירים ({totalNotes} רשומות ·{' '}
                    {state.habits.length} הרגלים
                    {state.lastBackupAt
                      ? ` · גיבוי אחרון ${new Date(state.lastBackupAt).toLocaleDateString('he-IL')}`
                      : ''}
                    ).
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleDownloadJsonStatus}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1E4D3B] px-3.5 py-2.5 text-xs font-medium text-white hover:bg-[#163A2C]"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>הורידי גיבוי (JSON)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#1E4D3B] bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-medium text-[#1E4D3B] hover:bg-[#F2EFE9]"
                  >
                    <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>העלי גיבוי (JSON)</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportChange}
                    className="hidden"
                  />
                </div>

                {jsonFeedback && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${
                      jsonFeedback.type === 'success'
                        ? 'border border-[#1E4D3B]/25 bg-[#F2EFE9] text-[#1E4D3B]'
                        : 'border border-[#9A3412]/25 bg-[#F2EFE9] text-[#9A3412]'
                    }`}
                  >
                    {jsonFeedback.text}
                  </p>
                )}

                {pendingImport?.state && (
                  <div className="rounded-xl border border-[#1E4D3B]/40 bg-[#FAF9F6] p-3.5 space-y-2.5">
                    <p className="text-xs font-semibold text-[#1C1917]">
                      תצוגה מקדימה לפני טעינה (סכמה {pendingImport.schemaVersion || 1})
                    </p>
                    <p className="text-xs leading-relaxed text-[#57534E]">
                      בקובץ קיימות{' '}
                      <span className="font-tabular font-semibold text-[#1C1917]">
                        {countAllNotes(pendingImport.state)}
                      </span>{' '}
                      רשומות
                      {pendingImport.exportedAt
                        ? ` מתאריך ${new Date(pendingImport.exportedAt).toLocaleDateString('he-IL')}`
                        : ''}
                      {pendingImport.state.userName ? ` (${pendingImport.state.userName})` : ''}.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!pendingImport.state) return;
                          onMergeState(pendingImport.state);
                          setJsonFeedback({
                            type: 'success',
                            text: `הקובץ מוזג בהצלחה (${countAllNotes(pendingImport.state)} רשומות בקובץ).`,
                          });
                          setPendingImport(null);
                        }}
                        className="min-h-[38px] rounded-lg bg-[#1E4D3B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#163A2C]"
                      >
                        מזגי עם הקיימות
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!pendingImport.state) return;
                          onImportState(pendingImport.state);
                          setJsonFeedback({
                            type: 'success',
                            text: 'כל הנתונים הקיימים הוחלפו בתוכן הקובץ.',
                          });
                          setPendingImport(null);
                        }}
                        className="min-h-[38px] rounded-lg border border-[#9A3412]/50 bg-white px-3 py-1.5 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/5"
                      >
                        החליפי הכול
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingImport(null)}
                        className="min-h-[38px] px-2 text-xs text-[#57534E] hover:text-[#1C1917]"
                      >
                        ביטול
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 3: Upgraded Local Storage & Installed PWA Protection */}
              <div className="rounded-xl border border-[#1E4D3B]/25 bg-[#EEF3F0]/65 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E4D3B]">
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>מצב השמירה המקומית במכשיר</span>
                  </div>
                  {storageHealth && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#1E4D3B]/20 bg-white px-2 py-0.5 text-[11px] font-medium text-[#1E4D3B]">
                      <Smartphone className="h-3 w-3" aria-hidden="true" />
                      {storageHealth.isStandalone ? 'אפליקציה מותקנת' : 'דפדפן רגיל'}
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2 rounded-lg border border-[#E5E0D8] bg-white px-3 py-2">
                    <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E4D3B]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#1C1917]">גיבוי מקומי כפול (IndexedDB)</p>
                      <p className="text-[#57534E]">
                        {storageHealth?.hasIndexedDB === false
                          ? 'לא זמין בדפדפן זה'
                          : storageHealth?.lastMirrorAt
                            ? `סונכרן לאחרונה: ${new Date(storageHealth.lastMirrorAt).toLocaleDateString('he-IL')} · ${new Date(storageHealth.lastMirrorAt).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`
                            : 'פעיל — מסתנכרן אוטומטית עם כל שינוי'}
                        {storageHealth?.usageBytes !== null && storageHealth?.usageBytes !== undefined
                          ? ` · ${formatBytes(storageHealth.usageBytes)}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-[#E5E0D8] bg-white px-3 py-2">
                    <ShieldCheck
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        storageHealth?.isPersisted ? 'text-[#1E4D3B]' : 'text-[#8B5E34]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-[#1C1917]">
                        {storageHealth?.isPersisted
                          ? 'אחסון קבוע מופעל'
                          : 'הגנה מפני ניקוי אוטומטי'}
                      </p>
                      {storageHealth?.isPersisted ? (
                        <p className="text-[#57534E]">הדפדפן סימן את נתוני היומן כקבועים ומוגנים.</p>
                      ) : storageHealth?.canRequestPersist ? (
                        <button
                          type="button"
                          disabled={requestingPersist}
                          onClick={handleRequestPersist}
                          className="font-medium text-[#1E4D3B] hover:underline disabled:opacity-50"
                        >
                          {requestingPersist ? 'מבקש הרשאה...' : 'הפעילי אחסון קבוע במכשיר ←'}
                        </button>
                      ) : (
                        <p className="text-[#57534E]">התקיני כאפליקציה לשיפור היציבות המקומית.</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-[11px] leading-relaxed text-[#57534E]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 text-[#8B5E34] shrink-0" aria-hidden="true" />
                  <span>
                    בגלישה פרטית (Incognito), ניקוי ידני של נתוני גלישה או מעבר למכשיר אחר — רק
                    קובץ JSON שמור מאפשר שחזור מלא.
                  </span>
                </div>

                {reminder.shouldRemind && (
                  <p className="text-xs font-semibold text-[#8B5E34]">
                    תזכורת: הצטברו {reminder.unsavedCount} רשומות חדשות מאז הגיבוי האחרון.
                  </p>
                )}
              </div>

              {/* Feedback Messages */}
              {statusMsg && (
                <p className="rounded-lg bg-[#F2EFE9] px-4 py-2.5 text-xs font-medium text-[#1E4D3B]">
                  {statusMsg}
                </p>
              )}
              {errorMsg && (
                <p className="rounded-lg bg-[#F2EFE9] px-4 py-2.5 text-xs font-medium text-[#9A3412]">
                  {errorMsg}
                </p>
              )}

              {/* Install PWA */}
              <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 space-y-2.5">
                <h3 className="font-editorial text-base font-bold text-[#1C1917]">
                  התקנה כאפליקציה בטלפון ובמחשב
                </h3>
                <PWAInstallButton variant="full" alwaysShowGuideFallback />
              </div>

              {/* Danger Zone */}
              <div className="rounded-xl border border-[#9A3412]/30 bg-[#9A3412]/5 p-3.5 space-y-2.5">
                <p className="text-xs font-semibold text-[#9A3412]">
                  אזור זהירות — ניקוי נתונים מהמכשיר
                </p>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>איפוס מלא של נתוני היומן במכשיר</span>
                  </button>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs leading-relaxed text-[#1C1917]">
                      מחיקת כל {totalNotes} הרשומות מהמכשיר אינה הפיכה. מומלץ להוריד גיבוי JSON לפני
                      אישור המחיקה.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {totalNotes > 0 && (
                        <button
                          type="button"
                          onClick={handleDownloadJsonStatus}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#1E4D3B] bg-white px-3 py-1.5 text-xs font-medium text-[#1E4D3B]"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>גיבוי JSON לפני מחיקה</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          setConfirmReset(false);
                          setStatusMsg('כל הרשומות המקומיות נוקו.');
                        }}
                        className="min-h-[38px] rounded-md bg-[#9A3412] px-3 py-1.5 text-xs font-medium text-white"
                      >
                        אשרי מחיקה מלאה
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[38px] px-2 text-xs text-[#57534E]"
                      >
                        ביטול
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Live Word Preview Column (Left side in RTL) */}
            <div
              className={`lg:col-span-7 lg:sticky lg:top-0 ${
                mobileTab === 'controls' ? 'hidden lg:block' : 'block'
              }`}
            >
              <DocxLivePreview
                state={state}
                selectedModules={selectedModules}
                dateRange={dateRange}
              />
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
