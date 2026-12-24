'use client';

import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Moon, Sun, Sunrise, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { BODY_LOCATIONS, EMOTIONS_LIST } from '@/lib/journal-data';
import { DailyCheckinEntry, ModuleId } from '@/lib/journal-types';
import { getTodayISO } from '@/lib/storage';

interface DailyCheckinModuleProps {
  entries: DailyCheckinEntry[];
  onAddEntry: (entry: DailyCheckinEntry) => void;
  onDeleteEntry: (id: string) => void;
  onNavigateModule?: (module: ModuleId) => void;
  onViewResearch?: () => void;
}

export default function DailyCheckinModule({
  entries,
  onAddEntry,
  onDeleteEntry,
  onNavigateModule,
  onViewResearch,
}: DailyCheckinModuleProps) {
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'midday' | 'evening'>('morning');
  const [emotion, setEmotion] = useState(EMOTIONS_LIST[0].label);
  const [emotionNuance, setEmotionNuance] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [energy, setEnergy] = useState(6);
  const [sleepHours, setSleepHours] = useState(7);
  const [bodyLocation, setBodyLocation] = useState(BODY_LOCATIONS[0]);
  const [intention, setIntention] = useState('');
  const [fallbackIntention, setFallbackIntention] = useState('');
  const [good1, setGood1] = useState('');
  const [good2, setGood2] = useState('');
  const [good3, setGood3] = useState('');
  const [goodThingsMyPart, setGoodThingsMyPart] = useState('');
  const [note, setNote] = useState('');
  const [savedEntry, setSavedEntry] = useState<DailyCheckinEntry | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: DailyCheckinEntry = {
      id: `chk-${Date.now()}`,
      date: getTodayISO(),
      createdAt: new Date().toISOString(),
      timeOfDay,
      emotion,
      emotionNuance: emotionNuance.trim() || undefined,
      intensity,
      energy,
      sleepHours,
      bodyLocation,
      intention: intention.trim(),
      fallbackIntention: fallbackIntention.trim() || undefined,
      threeGoodThings: [good1.trim(), good2.trim(), good3.trim()],
      goodThingsMyPart: goodThingsMyPart.trim() || undefined,
      note: note.trim(),
    };
    onAddEntry(newEntry);
    setEmotionNuance('');
    setIntention('');
    setFallbackIntention('');
    setGood1('');
    setGood2('');
    setGood3('');
    setGoodThingsMyPart('');
    setNote('');
    setSavedEntry(newEntry);
  };

  // Build clean SVG trend data from last 10 entries
  const trendEntries = [...entries].slice(0, 10).reverse();

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            01 · סליגמן (2005) · גולוויצר ושירן (1999 / 2006) · שיום וגרנולריות רגשית (Lieberman 2007 · Kashdan 2015)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            צ׳ק-אין יומי וטקס בוקר / ערב
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            שיום מדויק של מצב רגשי (וויסות מרומז עדין), מיפוי גוף וכוונת יישום ״אם–אז״ עם תוכנית
            גיבוי. למניעת שחיקה והסתגלות הדונית (Lyubomirsky, 2005), מומלץ למלא את שלוש נקודות האור
            בגמישות — 1–3 פעמים בשבוע או כספרינט של 7 ימים.
          </p>
        </div>
        {onViewResearch && (
          <button
            type="button"
            onClick={onViewResearch}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E4D3B] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>למקור בספריית המחקר ←</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-4">
            <span className="text-sm font-semibold text-[#1C1917]">זמן הצ׳ק-אין</span>
            <div className="grid grid-cols-3 w-full sm:w-auto items-center gap-1 rounded-lg bg-[#F2EFE9] p-1">
              {[
                { id: 'morning', label: 'טקס בוקר', Icon: Sunrise },
                { id: 'midday', label: 'אמצע יום', Icon: Sun },
                { id: 'evening', label: 'סגירת ערב', Icon: Moon },
              ].map((t) => {
                const active = timeOfDay === t.id;
                const Icon = t.Icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTimeOfDay(t.id as 'morning' | 'midday' | 'evening')}
                    className={`relative flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'text-[#1C1917]' : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="checkin-time-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-white shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-[#1E4D3B]' : 'text-[#8C857B]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="relative z-10">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emotion Grid */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-[#1C1917]">
              מהו הרגש המרכזי הנוכחי?
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {EMOTIONS_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setEmotion(item.label)}
                  className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-xs font-medium leading-snug transition-colors text-center ${
                    emotion === item.label
                      ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                      : 'border-[#E5E0D8] bg-[#FAF9F6] text-[#1C1917] hover:border-[#1E4D3B]/50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={emotionNuance}
              onChange={(e) => setEmotionNuance(e.target.value)}
              placeholder="דיוק ניואנס רגשי (רשות — לדוגמה: אכזבה שקטה, חוסר מנוחה, הקלה מעורבת)"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="chk-intensity" className="font-medium text-[#1C1917]">
                  עוצמת הרגש
                </label>
                <span className="font-tabular font-semibold text-[#1E4D3B] whitespace-nowrap shrink-0">
                  {intensity}/10
                </span>
              </div>
              <input
                id="chk-intensity"
                type="range"
                min={1}
                max={10}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-[#1E4D3B]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="chk-energy" className="font-medium text-[#1C1917]">
                  רמת אנרגיה
                </label>
                <span className="font-tabular font-semibold text-[#1E4D3B] whitespace-nowrap shrink-0">
                  {energy}/10
                </span>
              </div>
              <input
                id="chk-energy"
                type="range"
                min={1}
                max={10}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="w-full accent-[#1E4D3B]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="chk-sleep" className="font-medium text-[#1C1917]">
                  שעות שינה
                </label>
                <span className="font-tabular font-semibold text-[#1E4D3B] whitespace-nowrap shrink-0">
                  {sleepHours} שעות
                </span>
              </div>
              <input
                id="chk-sleep"
                type="range"
                min={2}
                max={12}
                step={0.5}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full accent-[#1E4D3B]"
              />
            </div>
          </div>

          {/* Body Location */}
          <div className="space-y-2">
            <label htmlFor="chk-body" className="block text-sm font-medium text-[#1C1917]">
              איפה זה מורגש בגוף כרגע?
            </label>
            <select
              id="chk-body"
              value={bodyLocation}
              onChange={(e) => setBodyLocation(e.target.value)}
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
            >
              {BODY_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Intention + Backup If-Then */}
          <div className="space-y-2.5">
            <label htmlFor="chk-intention" className="block text-sm font-medium text-[#1C1917]">
              כוונה התנהגותית להיום (״אם יקרה X, אבחר ב-Y״)
            </label>
            <input
              id="chk-intention"
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="לדוגמה: אם ארגיש לחץ לפני הישיבה, אקח 3 נשיפות ארוכות לפני שאגיב"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
            />
            <input
              type="text"
              value={fallbackIntention}
              onChange={(e) => setFallbackIntention(e.target.value)}
              placeholder="תוכנית גיבוי למצבי הפרעה (רשות): אם לא הצלחתי ב-X, אעשה Y"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          {/* Three Good Things */}
          <div className="space-y-2.5 border-t border-[#E5E0D8] pt-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-[#1C1917]">
                שלושה דברים טובים / ראויים להערכה (סליגמן, 2005)
              </p>
              <p className="text-xs text-[#57534E]">
                בתדירות גמישה (1–3 פעמים בשבוע או ספרינט של 7 ימים) כדי לשמר את ההשפעה.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              <input
                type="text"
                value={good1}
                onChange={(e) => setGood1(e.target.value)}
                placeholder="1. דבר אחד שהלך כשורה או העניק רגע של שקט..."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
              />
              <input
                type="text"
                value={good2}
                onChange={(e) => setGood2(e.target.value)}
                placeholder="2. פעולה קטנה שעשיתי למען עצמי או אחר..."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
              />
              <input
                type="text"
                value={good3}
                onChange={(e) => setGood3(e.target.value)}
                placeholder="3. למה זה קרה או מה אפשר להסיק מכך..."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
              />
              <input
                type="text"
                value={goodThingsMyPart}
                onChange={(e) => setGoodThingsMyPart(e.target.value)}
                placeholder="מה היה החלק שלי בכך? (שאלת המחקר של סליגמן — רשות)"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="chk-note" className="block text-sm font-medium text-[#1C1917]">
              הערה חופשית קצרה
            </label>
            <textarea
              id="chk-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="מה חשוב לי לזכור מנקודת הזמן הזו?"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#8C857B] focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] rounded-lg bg-[#1E4D3B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#163A2C] transition-colors whitespace-nowrap shrink-0"
            >
              שמרי צ׳ק-אין ביומן
            </button>
            {savedEntry && (
              <span className="text-xs font-medium text-[#1E4D3B]">הרשומה נשמרה מקומית בהצלחה</span>
            )}
          </div>

          {savedEntry && onNavigateModule && (
            <div className="rounded-xl border border-[#1E4D3B]/30 bg-[#F2EFE9]/70 p-4 space-y-3">
              <p className="text-xs font-semibold text-[#1C1917]">
                מעבר המשך ישיר מהצ׳ק-אין ({savedEntry.emotion}, עוצמה {savedEntry.intensity}/10):
              </p>
              <div className="flex flex-wrap gap-2">
                {(savedEntry.intensity >= 7 ||
                  ['מתח / דאגה', 'הצפה', 'כעס / תסכול'].includes(savedEntry.emotion)) && (
                  <button
                    type="button"
                    onClick={() => onNavigateModule('somatic')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E4D3B] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#163A2C]"
                  >
                    <span>המשך לוויסות נשימה ו-TIPP (04)</span>
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigateModule('cbt')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#FAF9F6]"
                >
                  <span>פירוק מחשבות CBT (03)</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateModule('expressive')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#FAF9F6]"
                >
                  <span>כתיבה אקספרסיבית (02)</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateModule('compassion')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#FAF9F6]"
                >
                  <span>חמלה עצמית (06)</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Trend & History */}
        <div className="space-y-6 lg:col-span-5">
          {/* SVG Trend Box */}
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                מגמת אנרגיה ועוצמת רגש
              </h3>
              <span className="font-tabular text-xs text-[#57534E]">
                {trendEntries.length} רשומות אחרונות
              </span>
            </div>

            {trendEntries.length < 2 ? (
              <p className="py-8 text-center text-sm text-[#57534E]">
                שמרי לפחות 2 צ׳ק-אינים כדי לראות עקומת מגמה לאורך זמן.
              </p>
            ) : (
              <div className="space-y-3">
                <svg
                  viewBox="0 0 360 140"
                  direction="ltr"
                  className="h-36 w-full overflow-visible"
                  role="img"
                  aria-label="גרף מגמת אנרגיה ועוצמת רגש"
                >
                  {/* Y-axis horizontal guide lines & numeric ticks (0, 5, 10) */}
                  <text x="10" y="20" textAnchor="start" className="fill-[#57534E] text-[10px]">
                    10
                  </text>
                  <line x1="34" y1="16" x2="348" y2="16" stroke="#E5E0D8" strokeDasharray="3 3" />

                  <text x="10" y="65" textAnchor="start" className="fill-[#57534E] text-[10px]">
                    5
                  </text>
                  <line x1="34" y1="61" x2="348" y2="61" stroke="#E5E0D8" strokeDasharray="3 3" />

                  <text x="10" y="110" textAnchor="start" className="fill-[#57534E] text-[10px]">
                    0
                  </text>
                  <line x1="34" y1="106" x2="348" y2="106" stroke="#E5E0D8" />

                  <polyline
                    fill="none"
                    stroke="#1E4D3B"
                    strokeWidth="2.5"
                    points={trendEntries
                      .map((entry, idx) => {
                        const x = 42 + (idx / (trendEntries.length - 1)) * 298;
                        const y = 106 - (entry.energy / 10) * 90;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#8B5E34"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    points={trendEntries
                      .map((entry, idx) => {
                        const x = 42 + (idx / (trendEntries.length - 1)) * 298;
                        const y = 106 - (entry.intensity / 10) * 90;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                  {trendEntries.map((entry, idx) => {
                    const x = 42 + (idx / (trendEntries.length - 1)) * 298;
                    const yEnergy = 106 - (entry.energy / 10) * 90;
                    const yIntensity = 106 - (entry.intensity / 10) * 90;
                    const showDateLabel =
                      idx === 0 ||
                      idx === trendEntries.length - 1 ||
                      (trendEntries.length >= 4 && idx === Math.floor((trendEntries.length - 1) / 2));
                    const shortDate = entry.date.slice(5).split('-').reverse().join('/');
                    return (
                      <g key={entry.id}>
                        <circle cx={x} cy={yIntensity} r="3" fill="#8B5E34" />
                        <circle cx={x} cy={yEnergy} r="3.5" fill="#1E4D3B" />
                        {showDateLabel && (
                          <text
                            x={x}
                            y="126"
                            textAnchor={
                              idx === 0
                                ? 'start'
                                : idx === trendEntries.length - 1
                                  ? 'end'
                                  : 'middle'
                            }
                            className="fill-[#57534E] text-[10px]"
                          >
                            {shortDate}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
                <div className="flex items-center gap-6 text-xs text-[#57534E]">
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-0.5 w-4 bg-[#1E4D3B]" />
                    <span>אנרגיה</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#8B5E34]" />
                    <span>עוצמת רגש</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Recent Entries */}
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-[#1C1917]">היסטוריית צ׳ק-אין</h3>
            {entries.length === 0 ? (
              <p className="text-sm text-[#57534E]">
                עדיין לא תועדו רשומות. הצ׳ק-אין הראשון שלך יופיע כאן מייד עם השמירה.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E0D8] max-h-[420px] overflow-y-auto pl-1">
                {entries.map((item) => (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#57534E]">
                        <span className="font-tabular whitespace-nowrap">{item.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1C1917] whitespace-nowrap">
                          {item.emotion}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-tabular whitespace-nowrap">
                          עוצמה {item.intensity}/10
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-tabular whitespace-nowrap">
                          אנרגיה {item.energy}/10
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(item.id)}
                        aria-label="מחיקת רשומה"
                        className="flex min-h-[44px] min-w-[44px] -ml-2 -mt-2 shrink-0 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412] transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {item.emotionNuance && (
                      <p className="text-xs text-[#57534E]">ניואנס: {item.emotionNuance}</p>
                    )}
                    {item.intention && (
                      <p className="text-xs text-[#1E4D3B]">כוונה: {item.intention}</p>
                    )}
                    {item.fallbackIntention && (
                      <p className="text-xs text-[#8B5E34]">גיבוי: {item.fallbackIntention}</p>
                    )}
                    {item.threeGoodThings.some(Boolean) && (
                      <p className="text-xs text-[#57534E]">
                        טוב היום: {item.threeGoodThings.filter(Boolean).join(' · ')}
                      </p>
                    )}
                    {item.goodThingsMyPart && (
                      <p className="text-xs text-[#1E4D3B]">החלק שלי: {item.goodThingsMyPart}</p>
                    )}
                    {item.note && <p className="text-sm text-[#1C1917]">{item.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
