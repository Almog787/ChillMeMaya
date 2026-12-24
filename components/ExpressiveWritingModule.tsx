'use client';

import React, { useEffect, useState } from 'react';
import { BookOpen, FileText, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { EXPRESSIVE_PROMPTS } from '@/lib/journal-data';
import { CustomPrompt, ExpressiveEntry } from '@/lib/journal-types';
import { getTodayISO } from '@/lib/storage';

interface ExpressiveWritingModuleProps {
  entries: ExpressiveEntry[];
  customPrompts: CustomPrompt[];
  onAddEntry: (entry: ExpressiveEntry) => void;
  onDeleteEntry: (id: string) => void;
  onAddCustomPrompt: (prompt: CustomPrompt) => void;
  onExportWord: () => void;
  onViewResearch?: () => void;
}

const PENNEBAKER_SECONDS = 15 * 60;

export default function ExpressiveWritingModule({
  entries,
  customPrompts,
  onAddEntry,
  onDeleteEntry,
  onAddCustomPrompt,
  onExportWord,
  onViewResearch,
}: ExpressiveWritingModuleProps) {
  const allPrompts = [
    ...EXPRESSIVE_PROMPTS,
    ...customPrompts
      .filter((p) => p.module === 'expressive')
      .map((p) => ({
        id: p.id,
        category: p.category,
        title: p.title,
        question: p.question,
        guidance: 'הנחיה אישית שהוספת לספריית הכתיבה שלך.',
      })),
  ];

  const [selectedPromptId, setSelectedPromptId] = useState(allPrompts[0].id);
  const [content, setContent] = useState('');
  const [preMood, setPreMood] = useState(5);
  const [postMood, setPostMood] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(PENNEBAKER_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [showAddPrompt, setShowAddPrompt] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedPrompt =
    allPrompts.find((p) => p.id === selectedPromptId) ?? allPrompts[0];

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const wordCount = content
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const uniqueDaysCompleted = new Set(entries.map((e) => e.date)).size;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const elapsed = PENNEBAKER_SECONDS - secondsLeft;
    onAddEntry({
      id: `exp-${Date.now()}`,
      date: getTodayISO(),
      createdAt: new Date().toISOString(),
      promptId: selectedPrompt.id,
      promptTitle: selectedPrompt.title,
      durationSeconds: elapsed > 0 ? elapsed : 60,
      wordCount,
      preMood,
      postMood,
      content: content.trim(),
    });
    setContent('');
    setIsRunning(false);
    setSecondsLeft(PENNEBAKER_SECONDS);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleCreatePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newQuestion.trim()) return;
    const created: CustomPrompt = {
      id: `cust-exp-${Date.now()}`,
      module: 'expressive',
      category: 'הנחיה אישית',
      title: newTitle.trim(),
      question: newQuestion.trim(),
    };
    onAddCustomPrompt(created);
    setSelectedPromptId(created.id);
    setNewTitle('');
    setNewQuestion('');
    setShowAddPrompt(false);
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            02 · פנבייקר וביל (1986) · Frattaroli (2006) · Reinhold et al. (2018)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            כתיבה אקספרסיבית חופשית (פרוטוקול 4 הימים)
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            כתיבה רציפה של 15 דקות ללא עריכה עצמית על עובדות ורגשות. במחקר המקורי (1986) ניתנה אותה
            הנחיה זהה בכל 4 הימים; ההשפעה הממוצעת במטא-אנליזות היא קטנה ומציאותית (r = 0.075), ולא
            נמצא אפקט ארוך-טווח מובהק על תסמיני דיכאון בכתיבה קצרה עצמאית בלבד.
          </p>
        </div>

        {/* 4-day protocol indicator */}
        <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
          {onViewResearch && (
            <button
              type="button"
              onClick={onViewResearch}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E4D3B] hover:underline whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>למקור בספריית המחקר ←</span>
            </button>
          )}
          <div className="rounded-lg border border-[#E5E0D8] bg-white px-4 py-3">
            <p className="text-xs text-[#57534E]">התקדמות במחזור 4 ימים</p>
            <div className="mt-1.5 flex items-center gap-2">
              {[1, 2, 3, 4].map((day) => (
                <span
                  key={day}
                  className={`h-2.5 w-7 rounded-sm ${
                    uniqueDaysCompleted >= day ? 'bg-[#1E4D3B]' : 'bg-[#E5E0D8]'
                  }`}
                />
              ))}
              <span className="font-tabular text-xs font-semibold text-[#1C1917] mr-1">
                {Math.min(uniqueDaysCompleted, 4)}/4
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Prompt Library Column */}
        <div className="space-y-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
              מאגר אישי ({allPrompts.length} הנחיות)
            </h3>
            <button
              type="button"
              onClick={() => setShowAddPrompt((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4D3B] hover:underline whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>הוספת הנחיה</span>
            </button>
          </div>

          {showAddPrompt && (
            <form
              onSubmit={handleCreatePrompt}
              className="space-y-3 rounded-xl border border-[#E5E0D8] bg-white p-4"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="כותרת ההנחיה"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="שאלת ההתבוננות"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-[#1E4D3B] px-3 py-1.5 text-xs font-medium text-white"
                >
                  שמירה לספרייה
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddPrompt(false)}
                  className="text-xs text-[#57534E]"
                >
                  ביטול
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-[#E5E0D8] rounded-xl border border-[#E5E0D8] bg-white">
            {allPrompts.map((prompt) => (
              <button
                key={prompt.id}
                type="button"
                onClick={() => setSelectedPromptId(prompt.id)}
                className={`w-full p-4 text-right transition-colors ${
                  selectedPromptId === prompt.id
                    ? 'bg-[#F2EFE9]'
                    : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <p className="text-xs text-[#57534E]">{prompt.category}</p>
                <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">{prompt.title}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Writing Canvas */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 lg:col-span-8"
        >
          {/* Timer & Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D8] pb-4">
            <div className="space-y-1">
              <p className="text-xs text-[#57534E]">{selectedPrompt.category}</p>
              <h3 className="font-editorial text-2xl font-bold text-[#1C1917]">
                {selectedPrompt.title}
              </h3>
            </div>

            <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-3 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3.5 py-2">
              <span className="font-tabular text-lg font-semibold text-[#1C1917]">
                {mins}:{secs}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-md bg-[#1E4D3B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#163A2C]"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>השהי</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>התחילי 15 דק׳</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setSecondsLeft(PENNEBAKER_SECONDS);
                  }}
                  aria-label="איפוס טיימר"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md text-[#57534E] hover:text-[#1C1917]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#F2EFE9]/70 p-4 space-y-1.5">
            <p className="text-sm font-medium text-[#1C1917]">{selectedPrompt.question}</p>
            <p className="text-xs leading-relaxed text-[#57534E]">{selectedPrompt.guidance}</p>
          </div>

          <div className="rounded-lg border border-[#8B5E34]/25 bg-[#FAF9F6] px-4 py-3 text-xs leading-relaxed text-[#57534E] space-y-1">
            <p className="font-semibold text-[#1C1917]">דגשי בטיחות לפני הכתיבה (Baikie &amp; Wilhelm, 2005)</p>
            <p>
              ירידה זמנית במצב הרוח מיד לאחר הכתיבה היא תגובה צפויה ומתועדת — עדיף לא לתרגל ממש
              לפני השינה. הכתיבה העצמית אינה מתאימה במצבי מצוקה אקוטית, טראומה טרייה מאוד או לופים
              של רומינציה קשה.
            </p>
          </div>

          <div className="space-y-2">
            <textarea
              rows={11}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="התחילי לכתוב כאן ברצף... בלי למחוק או לתקן ניסוחים. רק לעצמך."
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-4 text-base leading-relaxed text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
            />
            <div className="flex items-center justify-between text-xs text-[#57534E]">
              <span className="font-tabular">{wordCount} מילים</span>
              <span>הרשומות שלך נשמרות באופן פרטי בדפדפן בלבד</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-[#E5E0D8] pt-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="exp-pre">תחושה לפני הכתיבה</label>
                <span className="font-tabular font-semibold">{preMood}/10</span>
              </div>
              <input
                id="exp-pre"
                type="range"
                min={1}
                max={10}
                value={preMood}
                onChange={(e) => setPreMood(Number(e.target.value))}
                className="w-full accent-[#1E4D3B]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="exp-post">תחושה אחרי הכתיבה</label>
                <span className="font-tabular font-semibold">{postMood}/10</span>
              </div>
              <input
                id="exp-post"
                type="range"
                min={1}
                max={10}
                value={postMood}
                onChange={(e) => setPostMood(Number(e.target.value))}
                className="w-full accent-[#1E4D3B]"
              />
            </div>
          </div>

          <div className="rounded-lg border border-[#1E4D3B]/20 bg-[#F2EFE9]/50 px-4 py-3 text-xs leading-relaxed text-[#57534E]">
            <span className="font-semibold text-[#1E4D3B]">שלב סגירה מומלץ (2 דקות): </span>
            לפני החזרה לשגרה, קחי כמה נשיפות איטיות דרך הפה, הרפי את הכתפיים והתבונני סביבך בשלושה
            פריטים בחדר כדי לקרקע את הקשב להווה.
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              disabled={!content.trim()}
              className="w-full sm:w-auto min-h-[44px] rounded-lg bg-[#1E4D3B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#163A2C] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              שמרי כתיבה אקספרסיבית
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-[#1E4D3B]">הטקסט נשמר ביומן</span>
            )}
          </div>
        </form>
      </div>

      {/* Saved Expressive Entries */}
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
            ארכיון כתיבה אקספרסיבית ({entries.length})
          </h3>
          <button
            type="button"
            onClick={onExportWord}
            disabled={entries.length === 0}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5 text-[#8B5E34]" aria-hidden="true" />
            <span>ייצוא לדוקס (.docx)</span>
          </button>
        </div>
        {entries.length === 0 ? (
          <p className="text-sm text-[#57534E]">
            עדיין אין טקסטים שמורים. מומלץ לנסות את הפרוטוקול במשך 4 ימים רצופים.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E0D8]">
            {entries.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#57534E]">
                    <span className="font-tabular whitespace-nowrap">{item.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#1C1917]">{item.promptTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-tabular whitespace-nowrap">{item.wordCount} מילים</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-tabular whitespace-nowrap">
                      תחושה: {item.preMood} ← {item.postMood}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(item.id)}
                    aria-label="מחיקת כתיבה"
                    className="flex min-h-[44px] min-w-[44px] -ml-2 -mt-2 shrink-0 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#1C1917]">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
