'use client';

import React, { useRef, useState } from 'react';
import { Download, FileSpreadsheet, FileText, Printer, Trash2, Upload, X } from 'lucide-react';
import { JournalState } from '@/lib/journal-types';
import {
  buildMarkdownExport,
  countAllNotes,
  createStatusJsonPayload,
  parseStatusJsonFile,
} from '@/lib/storage';
import { exportNotesToWordDocx, WordExportScope } from '@/lib/word-export';
import PWAInstallButton from './PWAInstallButton';

interface ExportAndPagesModalProps {
  isOpen: boolean;
  state: JournalState;
  onClose: () => void;
  onUpdateUserName: (name: string) => void;
  onImportState: (nextState: JournalState) => void;
  onResetAll: () => void;
}

export default function ExportAndPagesModal({
  isOpen,
  state,
  onClose,
  onUpdateUserName,
  onImportState,
  onResetAll,
}: ExportAndPagesModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [wordScope, setWordScope] = useState<WordExportScope>('all');
  const [exportingWord, setExportingWord] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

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
    downloadFile(
      payload,
      `sofipsico-status-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    setErrorMsg(null);
    setStatusMsg('קובץ הסטטוס המלא (JSON) הורד למכשיר שלך. ניתן להעלות אותו בכל זמן לשחזור מלא.');
  };

  const handleDownloadWord = async () => {
    setExportingWord(true);
    setErrorMsg(null);
    try {
      await exportNotesToWordDocx(state, wordScope);
      setStatusMsg('קובץ ה-Word (.docx) הופק והורד בהצלחה.');
    } catch {
      setErrorMsg('אירעה שגיאה ביצירת קובץ ה-Word.');
    } finally {
      setExportingWord(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownExport(state);
    downloadFile(
      md,
      `sofipsico-notes-${new Date().toISOString().slice(0, 10)}.md`,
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
        setStatusMsg(null);
        setErrorMsg(result.error || 'קובץ הסטטוס אינו תקין.');
        return;
      }
      onImportState(result.state);
      setErrorMsg(null);
      setStatusMsg(
        `הסטטוס הועלה ושוחזר בהצלחה (${countAllNotes(result.state)} פתקים ורשומות, נשמר גם מקומית בדפדפן).`
      );
    };
    reader.readAsText(file);
    e.target.value = '';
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
              שמירת סטטוס (JSON), Word ואפליקציה
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              המידע נשמר אוטומטית בדפדפן, וניתן לשמור או להעלות קובץ סטטוס בין מכשירים.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור חלונית"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#F2EFE9] hover:text-[#1C1917]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Profile / Status Label */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 space-y-2">
          <label htmlFor="status-username" className="block text-xs font-medium text-[#57534E]">
            שם מזהה לקובץ הסטטוס ולמסמכי ה-Word (רשות)
          </label>
          <input
            id="status-username"
            type="text"
            value={state.userName}
            onChange={(e) => onUpdateUserName(e.target.value)}
            placeholder="לדוגמה: היומן האישי של דניאל"
            className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
          />
          <p className="text-xs text-[#57534E]">
            סיכום נוכחי בסטטוס:{' '}
            <span className="font-tabular font-semibold text-[#1C1917]">
              {countAllNotes(state)}
            </span>{' '}
            פתקים ורשומות ·{' '}
            <span className="font-tabular font-semibold text-[#1C1917]">
              {state.habits.length}
            </span>{' '}
            הרגלים במעקב
          </p>
        </div>

        {/* Section 1: JSON Status Save & Upload */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
          <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
            קובץ סטטוס משתמש (JSON)
          </h3>
          <p className="text-xs leading-relaxed text-[#57534E]">
            שומר את כל הפתקים, הרשומות, מצפן הערכים, ההרגלים והמודול הפעיל שלך בקובץ JSON אחד
            להעלאה ושחזור בכל עת.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleDownloadJsonStatus}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#1E4D3B] px-4 py-3 text-sm font-medium text-white hover:bg-[#163A2C]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>הורד קובץ סטטוס (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#1E4D3B] bg-[#FAF9F6] px-4 py-3 text-sm font-medium text-[#1E4D3B] hover:bg-[#F2EFE9]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>העלה קובץ סטטוס (JSON)</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Section 2: Export Notes to Word (.docx) & Other Formats */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
              ייצוא פתקים לקובץ Word (.docx)
            </h3>
            <p className="text-xs text-[#57534E]">
              מפיק מסמך Word מעוצב בעברית (RTL) מוכן לקריאה, עריכה או הדפסה.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              aria-label="בחר היקף ייצוא ל-Word"
              value={wordScope}
              onChange={(e) => setWordScope(e.target.value as WordExportScope)}
              className="flex-1 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#1C1917]"
            >
              <option value="all">כל הפתקים והמודולים יחד</option>
              <option value="expressive">פתקי כתיבה אקספרסיבית בלבד</option>
              <option value="cbt">תיעוד מחשבות CBT בלבד</option>
              <option value="daily">רשומות צ׳ק-אין יומי בלבד</option>
              <option value="compassion">פתקי חמלה עצמית ועבודת צל בלבד</option>
            </select>

            <button
              type="button"
              onClick={handleDownloadWord}
              disabled={exportingWord}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B5E34] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#734D29] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>{exportingWord ? 'מייצא...' : 'ייצא ל-Word (.docx)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-[#E5E0D8] pt-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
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
              התקנה כאפליקציית ווב (PWA)
            </h3>
            <p className="text-xs leading-relaxed text-[#57534E]">
              ניתן להתקין את היומן ישירות על מסך הבית בטלפון (iOS ואנדרואיד) או במחשב לעבודה במסך
              מלא ובמצב אופליין.
            </p>
          </div>
          <PWAInstallButton variant="full" alwaysShowGuideFallback />
        </div>

        {/* GitHub Pages Deployment Info */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 text-xs leading-relaxed text-[#57534E]">
          האתר פועל מקומית לחלוטין ללא שרת וללא AI, וכולל קובץ פריסה מוכן ל-GitHub Pages (
          <code className="font-mono bg-[#F2EFE9] px-1 py-0.5 rounded">
            .github/workflows/deploy-pages.yml
          </code>
          ).
        </div>

        {/* Inline Reset Confirmation */}
        <div className="border-t border-[#E5E0D8] pt-4 flex flex-wrap items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>איפוס מלא של נתוני היומן בדפדפן</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-[#9A3412]">
                האם למחוק את כל הרשומות המקומיות? פעולה זו אינה הפיכה.
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  setStatusMsg('כל הרשומות המקומיות נוקו.');
                }}
                className="rounded-md bg-[#9A3412] px-3 py-1.5 text-xs font-medium text-white"
              >
                כן, מחק הכול
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs text-[#57534E]"
              >
                ביטול
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
