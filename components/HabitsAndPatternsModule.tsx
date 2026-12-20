'use client';

import React, { useState } from 'react';
import { BookOpen, Check, Plus, Trash2 } from 'lucide-react';
import { HabitItem, TriggerLogEntry } from '@/lib/journal-types';

interface HabitsAndPatternsModuleProps {
  habits: HabitItem[];
  triggerLogs: TriggerLogEntry[];
  onToggleHabitDate: (habitId: string, date: string) => void;
  onAddHabit: (title: string, category: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onAddTriggerLog: (entry: TriggerLogEntry) => void;
  onDeleteTriggerLog: (id: string) => void;
  onViewResearch?: () => void;
}

function getLast7Days(): Array<{ iso: string; label: string }> {
  const days: Array<{ iso: string; label: string }> = [];
  const weekdayNames = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    days.push({
      iso: `${y}-${m}-${d}`,
      label: `${weekdayNames[dt.getDay()]} ${d}/${m}`,
    });
  }
  return days;
}

export default function HabitsAndPatternsModule({
  habits,
  triggerLogs,
  onToggleHabitDate,
  onAddHabit,
  onDeleteHabit,
  onAddTriggerLog,
  onDeleteTriggerLog,
  onViewResearch,
}: HabitsAndPatternsModuleProps) {
  const days = getLast7Days();
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCat, setNewHabitCat] = useState('ויסות עצבי');

  const [trigger, setTrigger] = useState('');
  const [reaction, setReaction] = useState('');
  const [copingUsed, setCopingUsed] = useState('');
  const [outcomeRating, setOutcomeRating] = useState(4);

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    onAddHabit(newHabitTitle.trim(), newHabitCat);
    setNewHabitTitle('');
  };

  const handleCreateTrigger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger.trim()) return;
    onAddTriggerLog({
      id: `trg-${Date.now()}`,
      createdAt: new Date().toISOString(),
      trigger: trigger.trim(),
      reaction: reaction.trim(),
      copingUsed: copingUsed.trim(),
      outcomeRating,
    });
    setTrigger('');
    setReaction('');
    setCopingUsed('');
  };

  const totalChecks = habits.reduce((acc, h) => {
    const hits = days.filter((d) => h.completedDates.includes(d.iso)).length;
    return acc + hits;
  }, 0);
  const maxChecks = Math.max(1, habits.length * 7);
  const weeklyRate = Math.round((totalChecks / maxChecks) * 100);

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            08 · Harkin et al. (2016) · Lally et al. (2010) · Singh et al. (2024)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            מעקב הרגלי ויסות ומיפוי טריגרים
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            זיהוי עוגני השגרה שמייצבים את מערכת העצבים לצד תיעוד מצבים שהפעילו תגובה חזקה ומה עזר
            לווסת אותם.
          </p>
        </div>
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
          <div className="rounded-lg border border-[#E5E0D8] bg-white px-4 py-2.5">
            <p className="text-xs text-[#57534E]">השלמה שבועית</p>
            <p className="font-tabular text-xl font-bold text-[#1E4D3B]">{weeklyRate}%</p>
          </div>
        </div>
      </div>

      {/* 7-Day Habit Matrix */}
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
            מאגר ההרגלים האישי — 7 הימים האחרונים ({habits.length}/20)
          </h3>

          <form onSubmit={handleCreateHabit} className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <input
              type="text"
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              placeholder="הרגל ויסות חדש..."
              className="rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#1E4D3B] focus:outline-none min-h-[44px]"
            />
            <select
              value={newHabitCat}
              onChange={(e) => setNewHabitCat(e.target.value)}
              className="rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-2.5 py-2 text-xs min-h-[44px]"
            >
              <option value="בסיס גופני">בסיס גופני</option>
              <option value="ויסות עצבי">ויסות עצבי</option>
              <option value="בהירות רגשית">בהירות רגשית</option>
              <option value="חיבור ושייכות">חיבור ושייכות</option>
            </select>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-[#1E4D3B] px-4 py-2 text-xs font-medium text-white hover:bg-[#163A2C]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>הוסיפי</span>
            </button>
          </form>
        </div>

        {/* Mobile Thumb-Friendly Habit Cards */}
        <div className="space-y-3 md:hidden">
          {habits.map((habit) => {
            const weekHits = days.filter((d) => habit.completedDates.includes(d.iso)).length;
            const todayIso = days[days.length - 1].iso;
            const doneToday = habit.completedDates.includes(todayIso);

            return (
              <div
                key={habit.id}
                className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#1C1917]">{habit.title}</p>
                    <p className="text-xs text-[#57534E]">
                      {habit.category} ·{' '}
                      <span className="font-tabular font-semibold text-[#1E4D3B]">
                        {weekHits}/7 ימים
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    aria-label={`מחיקת ${habit.title}`}
                    className="flex min-h-[44px] min-w-[44px] -ml-2 -mt-2 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleHabitDate(habit.id, todayIso)}
                  className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border text-xs font-semibold transition-colors ${
                    doneToday
                      ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                      : 'border-[#1E4D3B] bg-white text-[#1E4D3B]'
                  }`}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{doneToday ? 'בוצע היום' : 'סמני כהושלם היום'}</span>
                </button>

                <div className="grid grid-cols-7 gap-1 pt-1">
                  {days.map((d) => {
                    const checked = habit.completedDates.includes(d.iso);
                    const shortDay = d.label.split(' ')[0];
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => onToggleHabitDate(habit.id, d.iso)}
                        aria-label={`${habit.title} ${d.label}`}
                        className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-md border text-[11px] font-medium transition-colors ${
                          checked
                            ? 'border-[#1E4D3B] bg-[#1E4D3B]/15 text-[#1E4D3B]'
                            : 'border-[#E5E0D8] bg-white text-[#57534E]'
                        }`}
                      >
                        <span>{shortDay}</span>
                        <span className="h-3.5 flex items-center">
                          {checked ? <Check className="h-3 w-3" /> : '·'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop 7-Day Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-right">
            <thead>
              <tr className="border-b border-[#E5E0D8] text-xs text-[#57534E]">
                <th className="py-2.5 font-medium">הרגל</th>
                {days.map((d) => (
                  <th key={d.iso} className="py-2.5 text-center font-tabular font-medium">
                    {d.label}
                  </th>
                ))}
                <th className="py-2.5 text-center font-medium">סיכום</th>
                <th className="py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {habits.map((habit) => {
                const weekHits = days.filter((d) => habit.completedDates.includes(d.iso)).length;
                return (
                  <tr key={habit.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 pr-1">
                      <p className="text-sm font-medium text-[#1C1917]">{habit.title}</p>
                      <p className="text-xs text-[#57534E]">{habit.category}</p>
                    </td>
                    {days.map((d) => {
                      const checked = habit.completedDates.includes(d.iso);
                      return (
                        <td key={d.iso} className="py-3 text-center">
                          <button
                            type="button"
                            onClick={() => onToggleHabitDate(habit.id, d.iso)}
                            aria-label={`${habit.title} ${d.label}`}
                            className={`mx-auto flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                              checked
                                ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                                : 'border-[#D6CFC5] bg-white hover:border-[#1E4D3B]'
                            }`}
                          >
                            {checked && <Check className="h-4 w-4" />}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-3 text-center font-tabular text-xs font-semibold text-[#1E4D3B]">
                      {weekHits}/7
                    </td>
                    <td className="py-3 text-left">
                      <button
                        type="button"
                        onClick={() => onDeleteHabit(habit.id)}
                        aria-label="מחיקת הרגל"
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="rounded-lg bg-[#F2EFE9]/70 px-4 py-3 text-xs leading-relaxed text-[#57534E]">
          <span className="font-semibold text-[#1C1917]">ממצא מעודד מהמחקר: </span>
          היווצרות הרגל אורכת בממוצע כ-66 ימים (חציון 59–66, טווח 18–254) ולא ״21 יום״ — ופספוס של
          יום בודד אינו פוגע במסלול (Lally et al., 2010; Singh et al., 2024). מאחר שמעקב פרטי בלבד
          מניב אפקט צנוע יותר ממעקב מדווח (Harkin et al., 2016: d+ = 0.19 לעומת 0.47), סקירה שבועית
          קצרה עוזרת לשמר עקביות.
        </p>
      </div>

      {/* Trigger & Response Log */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleCreateTrigger}
          className="space-y-4 rounded-xl border border-[#E5E0D8] bg-white p-6 lg:col-span-5"
        >
          <h3 className="font-editorial text-xl font-bold text-[#1C1917]">תיעוד טריגר ותגובה</h3>
          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              מה הפעיל את התגובה? (טריגר)
            </label>
            <input
              type="text"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              placeholder="ביקורת פתאומית, עומס או חוסר שינה"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              התגובה האוטומטית (בגוף או בהתנהגות)
            </label>
            <input
              type="text"
              value={reaction}
              onChange={(e) => setReaction(e.target.value)}
              placeholder="התכווצות בבטן, הסתגרות או תגובה חדה"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1C1917] mb-1">
              כלי הוויסות שהופעל
            </label>
            <input
              type="text"
              value={copingUsed}
              onChange={(e) => setCopingUsed(e.target.value)}
              placeholder="עצירת STOP, אנחה פיזיולוגית או כתיבה"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>מידת היעילות של הכלי</span>
              <span className="font-tabular font-semibold text-[#1E4D3B]">{outcomeRating}/5</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={outcomeRating}
              onChange={(e) => setOutcomeRating(Number(e.target.value))}
              className="w-full accent-[#1E4D3B]"
            />
          </div>
          <button
            type="submit"
            disabled={!trigger.trim()}
            className="min-h-[44px] rounded-lg bg-[#1E4D3B] px-5 py-2 text-sm font-medium text-white hover:bg-[#163A2C] disabled:opacity-40"
          >
            תעדי טריגר
          </button>
        </form>

        <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4 lg:col-span-7">
          <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
            יומן טריגרים ודפוסים ({triggerLogs.length})
          </h3>
          {triggerLogs.length === 0 ? (
            <p className="text-sm text-[#57534E]">
              תיעוד עקבי של טריגרים חושף תוך שבועיים אילו מצבים דורשים הכנה מוקדמת ואיזה כלי
              עובד עבורך הכי מהר.
            </p>
          ) : (
            <div className="divide-y divide-[#E5E0D8]">
              {triggerLogs.map((t) => (
                <div key={t.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#57534E]">
                      <span className="font-semibold text-[#1C1917]">{t.trigger}</span> · יעילות{' '}
                      <span className="font-tabular">{t.outcomeRating}/5</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteTriggerLog(t.id)}
                      aria-label="מחיקת טריגר"
                      className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {t.reaction && <p className="text-xs text-[#57534E]">תגובה: {t.reaction}</p>}
                  {t.copingUsed && (
                    <p className="text-sm text-[#1E4D3B]">כלי שנמצא מועיל: {t.copingUsed}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
