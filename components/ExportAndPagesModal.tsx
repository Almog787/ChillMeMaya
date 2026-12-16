'use client';

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { JournalState } from '@/lib/journal-types';
import {
  buildJsonBackupFilename,
  buildMarkdownExport,
  countAllNotes,
  createStatusJsonPayload,
  getBackupReminderStatus,
  ParsedStatusPreview,
  parseStatusJsonFile,
} from '@/lib/storage';
import {
  countMatchingWordRecords,
  exportNotesToWordDocx,
  WORD_EXPORT_MODULE_LABELS,
  WordDateRange,
  WordExportModuleKey,
} from '@/lib/word-export';
import PWAInstallButton from './PWAInstallButton';

interface ExportAndPagesModalProps {
  isOpen: boolean;
  state: JournalState;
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

  if (!isOpen) return null;

  const totalNotes = countAllNotes(state);
  const reminder = getBackupReminderStatus(state);
  const matchingWordCount = countMatchingWordRecords(state, {
    modules: selectedModules,
    dateRange,
  });

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJsonStatus = () => {
    const payload = createStatusJsonPayload(state);
    downloadFile(payload, buildJsonBackupFilename(state.userName), 'application/json');
    onMarkBackedUp();
    setErrorMsg(null);
    setStatusMsg(null);
    setJsonFeedback({
      type: 'success',
      text: 'קובץ הגיבוי (JSON) הורד למכשיר. מומלץ לשמור אותו בתיקייה נגישה או בענן האישי.',
    });
  };

  const handleDownloadWord = async () => {
    if (matchingWordCount === 0) return;
    setExportingWord(true);
    setErrorMsg(null);
    try {
      const ok = await exportNotesToWordDocx(state, {
        modules: selectedModules,
        dateRange,
      });
      if (ok) {
        setStatusMsg('קובץ ה-Word (.docx) הופק והורד בהצלחה.');
      } else {
        setErrorMsg('אין רשומות בטווח ובמודולים שנבחרו.');
      }
    } catch {
      setErrorMsg('אירעה שגיאה ביצירת קובץ ה-Word.');
    } finally {
      setExportingWord(false);
    }
  };

  const handleDownloadMarkdown = () => {
    if (totalNotes === 0) return;
    const md = buildMarkdownExport(state);
    downloadFile(
      md,
      `maya-journal-notes-${new Date().toISOString().slice(0, 10)}.md`,
      'text/markdown;charset=utf-8'
    );
    setErrorMsg(null);
    setStatusMsg('קובץ ה-Markdown הורד בהצלחה.');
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl sm:rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-5 sm:p-6 space-y-5 sm:space-y-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-[#D6CFC5] sm:hidden" />
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E0D8] pb-4">
          <div>
            <h2
              id="export-modal-title"
              className="font-editorial text-xl sm:text-2xl font-bold text-[#1C1917]"
            >
              גיבוי סטטוס (JSON), הפקת מסמכים והתקנה
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              היומן נשמר מקומית בדפדפן, עם גיבוי בין מכשירים והפקה ל-Word, Markdown ו-PDF.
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

        {/* Local Storage Risk Notice */}
        <div className="rounded-xl border border-[#8B5E34]/30 bg-[#F2EFE9]/70 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
            <AlertTriangle className="h-4 w-4 text-[#8B5E34] shrink-0" aria-hidden="true" />
            <span>חשוב לדעת על שמירה מקומית בדפדפן</span>
          </div>
          <p className="text-xs leading-relaxed text-[#57534E]">
            כל הנתונים נשמרים על מכשירך בלבד ואינם נשלחים לשרת. ניקוי נתוני גלישה/מטמון, שימוש
            בחלון פרטי (Incognito) או מעבר למכשיר אחר ימחקו את היומן ללא גיבוי JSON שמור.
          </p>
          {reminder.shouldRemind && (
            <p className="text-xs font-semibold text-[#8B5E34]">
              תזכורת פעילות: הצטברו {reminder.unsavedCount} רשומות חדשות מאז הגיבוי האחרון.
            </p>
          )}
        </div>

        {/* User Profile / Status Label */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 space-y-2">
          <label htmlFor="status-username" className="block text-xs font-medium text-[#57534E]">
            שם מזהה לקובץ הגיבוי ולמסמכי ה-Word (רשות — אם יישאר ריק ייווצר שם אוטומטי עם תאריך)
          </label>
          <input
            id="status-username"
            type="text"
            value={state.userName}
            onChange={(e) => onUpdateUserName(e.target.value)}
            placeholder="לדוגמה: מאיה"
            className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
          />
          <p className="text-xs text-[#57534E]">
            סיכום נוכחי ביומן:{' '}
            <span className="font-tabular font-semibold text-[#1C1917]">{totalNotes}</span> פתקים
            ורשומות ·{' '}
            <span className="font-tabular font-semibold text-[#1C1917]">
              {state.habits.length}
            </span>{' '}
            הרגלים במעקב
            {state.lastBackupAt && (
              <>
                {' '}
                · גיבוי אחרון:{' '}
                <span className="font-tabular">
                  {new Date(state.lastBackupAt).toLocaleDateString('he-IL')}
                </span>
              </>
            )}
          </p>
        </div>

        {/* Section 1: JSON Status Save & Upload with Preview/Merge */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
              קובץ גיבוי ושחזור (JSON)
            </h3>
            <p className="text-xs leading-relaxed text-[#57534E]">
              הגיבוי שומר את כל הפתקים, הרשומות, מצפן הערכים וההרגלים בקובץ JSON מתוארך לשחזור או
              מיזוג בכל מכשיר.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleDownloadJsonStatus}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1E4D3B] px-4 py-3 text-sm font-medium text-white hover:bg-[#163A2C]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>הורידי קובץ גיבוי (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#1E4D3B] bg-[#FAF9F6] px-4 py-3 text-sm font-medium text-[#1E4D3B] hover:bg-[#F2EFE9]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>העלי קובץ גיבוי (JSON)</span>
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
              className={`rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-medium ${
                jsonFeedback.type === 'success'
                  ? 'border border-[#1E4D3B]/25 bg-[#F2EFE9] text-[#1E4D3B]'
                  : 'border border-[#9A3412]/25 bg-[#F2EFE9] text-[#9A3412]'
              }`}
            >
              {jsonFeedback.text}
            </p>
          )}

          {pendingImport?.state && (
            <div className="rounded-xl border border-[#1E4D3B]/40 bg-[#FAF9F6] p-4 space-y-3">
              <p className="text-xs font-semibold text-[#1C1917]">
                תצוגה מקדימה לפני טעינה (גרסת סכמה {pendingImport.schemaVersion || 1})
              </p>
              <p className="text-xs leading-relaxed text-[#57534E]">
                בקובץ זה קיימות{' '}
                <span className="font-tabular font-semibold text-[#1C1917]">
                  {countAllNotes(pendingImport.state)}
                </span>{' '}
                רשומות
                {pendingImport.exportedAt
                  ? ` מתאריך ${new Date(pendingImport.exportedAt).toLocaleDateString('he-IL')}`
                  : ''}
                {pendingImport.state.userName ? ` (${pendingImport.state.userName})` : ''}. כיצד
                תרצי לייבא אותן?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!pendingImport.state) return;
                    onMergeState(pendingImport.state);
                    setJsonFeedback({
                      type: 'success',
                      text: `הקובץ מוזג בהצלחה עם הרשומות הקיימות (${countAllNotes(pendingImport.state)} רשומות בקובץ).`,
                    });
                    setPendingImport(null);
                  }}
                  className="min-h-[40px] rounded-lg bg-[#1E4D3B] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#163A2C]"
                >
                  מזגי עם הקיימות (ללא מחיקה)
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
                  className="min-h-[40px] rounded-lg border border-[#9A3412]/50 bg-white px-3.5 py-2 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/5"
                >
                  החליפי את כל הנתונים
                </button>
                <button
                  type="button"
                  onClick={() => setPendingImport(null)}
                  className="min-h-[40px] px-3 py-2 text-xs text-[#57534E] hover:text-[#1C1917]"
                >
                  ביטול
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Export Notes to Word (.docx), Markdown & PDF */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
                ייצוא והפקת מסמכים (Word / Markdown / PDF)
              </h3>
              <p className="text-xs text-[#57534E]">
                בחירת מודולים וטווח תאריכים להפקת מסמך מסודר לשמירה או לסיכום תקופתי.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setSelectedModules(
                  selectedModules.length === ALL_WORD_MODULES.length ? [] : ALL_WORD_MODULES
                )
              }
              className="text-xs font-medium text-[#1E4D3B] hover:underline"
            >
              {selectedModules.length === ALL_WORD_MODULES.length ? 'נקי בחירה' : 'בחרי הכול'}
            </button>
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
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {WORD_EXPORT_MODULE_LABELS.map((mod) => {
              const checked = selectedModules.includes(mod.id);
              return (
                <label
                  key={mod.id}
                  className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleWordModule(mod.id)}
                    className="h-4 w-4 accent-[#1E4D3B]"
                  />
                  <span>{mod.label}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleDownloadWord}
              disabled={exportingWord || matchingWordCount === 0}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#8B5E34] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#734D29] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>
                {exportingWord
                  ? 'מפיק מסמך...'
                  : matchingWordCount > 0
                    ? `ייצאי ל-Word (${matchingWordCount} רשומות)`
                    : 'אין רשומות זמינות לייצוא'}
              </span>
            </button>

            {matchingWordCount === 0 && (
              <span className="text-xs text-[#57534E]">
                שמרי רשומה ראשונה או הרחיבי את הטווח כדי להפיק קובץ Word.
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-[#E5E0D8] pt-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              disabled={totalNotes === 0}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9] disabled:opacity-40"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>ייצוא טקסט Markdown (.md)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>הדפסה / שמירה כ-PDF</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <p className="rounded-lg bg-[#F2EFE9] px-4 py-2.5 text-sm font-medium text-[#1E4D3B]">
            {statusMsg}
          </p>
        )}
        {errorMsg && (
          <p className="rounded-lg bg-[#F2EFE9] px-4 py-2.5 text-sm font-medium text-[#9A3412]">
            {errorMsg}
          </p>
        )}

        {/* Section 3: Install as PWA Web App */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
          <div className="space-y-1">
            <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
              התקנה כאפליקציה בטלפון ובמחשב
            </h3>
            <p className="text-xs leading-relaxed text-[#57534E]">
              ניתן להוסיף את היומן למסך הבית (iOS ואנדרואיד) או למחשב לעבודה במסך מלא ובמצב
              אופליין.
            </p>
          </div>
          <PWAInstallButton variant="full" alwaysShowGuideFallback />
        </div>

        {/* Protected Danger Zone: Full Reset */}
        <div className="rounded-xl border border-[#9A3412]/30 bg-[#9A3412]/5 p-4 space-y-3">
          <p className="text-xs font-semibold text-[#9A3412]">אזור זהירות — ניקוי נתונים מהדפדפן</p>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>איפוס מלא של נתוני היומן בדפדפן</span>
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-[#1C1917]">
                מחיקת כל {totalNotes} הרשומות מהדפדפן אינה הפיכה. מומלץ להוריד גיבוי JSON לפני
                אישור המחיקה.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {totalNotes > 0 && (
                  <button
                    type="button"
                    onClick={handleDownloadJsonStatus}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#1E4D3B] bg-white px-3 py-1.5 text-xs font-medium text-[#1E4D3B]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>הורידי גיבוי JSON לפני מחיקה</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    setStatusMsg('כל הרשומות המקומיות נוקו.');
                  }}
                  className="min-h-[40px] rounded-md bg-[#9A3412] px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  אשרי מחיקה מלאה
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] px-2 text-xs text-[#57534E]"
                >
                  ביטול
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
