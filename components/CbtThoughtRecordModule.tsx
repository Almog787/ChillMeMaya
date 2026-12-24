'use client';

import React, { useState } from 'react';
import { BookOpen, FileText, Search, Trash2 } from 'lucide-react';
import { CBT_DETECTIVE_PROMPTS, COGNITIVE_DISTORTIONS } from '@/lib/journal-data';
import { CbtThoughtRecord } from '@/lib/journal-types';

interface CbtThoughtRecordModuleProps {
  records: CbtThoughtRecord[];
  onAddRecord: (record: CbtThoughtRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportWord: () => void;
  onViewResearch?: () => void;
}

export default function CbtThoughtRecordModule({
  records,
  onAddRecord,
  onDeleteRecord,
  onExportWord,
  onViewResearch,
}: CbtThoughtRecordModuleProps) {
  const [mode, setMode] = useState<'quick' | 'full'>('full');
  const [situation, setSituation] = useState('');
  const [emotion, setEmotion] = useState('');
  const [initialIntensity, setInitialIntensity] = useState(75);
  const [automaticThought, setAutomaticThought] = useState('');
  const [selectedDistortions, setSelectedDistortions] = useState<string[]>([]);
  const [evidenceFor, setEvidenceFor] = useState('');
  const [evidenceAgainst, setEvidenceAgainst] = useState('');
  const [balancedThought, setBalancedThought] = useState('');
  const [finalIntensity, setFinalIntensity] = useState(40);
  const [behavioralExperiment, setBehavioralExperiment] = useState('');
  const [experimentPrediction, setExperimentPrediction] = useState('');
  const [experimentOutcome, setExperimentOutcome] = useState('');
  const [activeDistortionInfo, setActiveDistortionInfo] = useState(COGNITIVE_DISTORTIONS[0].id);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleDistortion = (name: string) => {
    setSelectedDistortions((prev) =>
      prev.includes(name) ? prev.filter((d) => d !== name) : [...prev, name]
    );
  };

  const applyDetectivePrompt = (target: 'for' | 'against', starter: string) => {
    if (target === 'for') {
      setEvidenceFor((prev) => (prev.trim() ? `${prev.trimEnd()}\n${starter}` : starter));
    } else {
      setEvidenceAgainst((prev) => (prev.trim() ? `${prev.trimEnd()}\n${starter}` : starter));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!situation.trim() || !automaticThought.trim()) return;
    const isQuick = mode === 'quick';
    onAddRecord({
      id: `cbt-${Date.now()}`,
      createdAt: new Date().toISOString(),
      situation: situation.trim(),
      emotion: emotion.trim() || 'מתח / אי-נוחות',
      initialIntensity,
      automaticThought: automaticThought.trim(),
      distortions: isQuick ? [] : selectedDistortions,
      evidenceFor: isQuick ? '' : evidenceFor.trim(),
      evidenceAgainst: isQuick ? '' : evidenceAgainst.trim(),
      balancedThought: isQuick ? '' : balancedThought.trim(),
      finalIntensity: isQuick ? initialIntensity : finalIntensity,
      behavioralExperiment: isQuick ? undefined : behavioralExperiment.trim() || undefined,
      experimentPrediction: isQuick ? undefined : experimentPrediction.trim() || undefined,
      experimentOutcome: isQuick ? undefined : experimentOutcome.trim() || undefined,
    });
    setSituation('');
    setEmotion('');
    setAutomaticThought('');
    setSelectedDistortions([]);
    setEvidenceFor('');
    setEvidenceAgainst('');
    setBalancedThought('');
    setBehavioralExperiment('');
    setExperimentPrediction('');
    setExperimentOutcome('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const currentDistortion =
    COGNITIVE_DISTORTIONS.find((d) => d.id === activeDistortionInfo) ?? COGNITIVE_DISTORTIONS[0];

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            03 · בק (1979) · ברנס ביבליותרפיה (1980; RCT Jamison &amp; Scogin, 1995) · Cuijpers et al. (2023)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            תיעוד והבניית מחשבות CBT (7+1 שלבים)
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            יצירת מרווח בין האירוע לפרשנות האוטומטית: זיהוי עיוותי חשיבה, שקילת ראיות עובדתיות,
            ניסוח מחשבה מאוזנת ואפשרות לניסוי התנהגותי קטן במציאות. (CBT עצמאי ללא מלווה: g = 0.45.)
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* 7-Step CBT Thought Record Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 lg:col-span-7"
        >
          {/* Mode Toggle: Quick ABC vs Full ABCDE + Behavioral Experiment */}
          <div className="space-y-2 border-b border-[#E5E0D8] pb-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 rounded-lg bg-[#F2EFE9] p-1">
              <button
                type="button"
                onClick={() => setMode('quick')}
                className={`min-h-[44px] rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  mode === 'quick'
                    ? 'bg-white text-[#1E4D3B] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                מצב מהיר (ABC · 3 שלבים)
              </button>
              <button
                type="button"
                onClick={() => setMode('full')}
                className={`min-h-[44px] rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  mode === 'full'
                    ? 'bg-white text-[#1E4D3B] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                מצב מלא (ABCDE + ניסוי התנהגותי)
              </button>
            </div>
            <p className="text-xs text-[#57534E]">
              {mode === 'quick'
                ? 'לרגעים שבהם אין פנאי לניתוח ארוך: תפסי רק את האירוע, הרגש והמחשבה האוטומטית (ABC).'
                : 'תהליך מלא לבחינת ראיות, עיוותי חשיבה, ניסוח מאוזן ואפשרות לניסוי במציאות.'}
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cbt-sit" className="block text-sm font-medium text-[#1C1917]">
              1. האירוע המפעיל (מי, מה, מתי — כעובדות יבשות)
            </label>
            <textarea
              id="cbt-sit"
              rows={2}
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="לדוגמה: שלחתי מייל חשוב בבוקר ולא קיבלתי מענה עד הערב."
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="cbt-emo" className="block text-sm font-medium text-[#1C1917]">
                2. הרגש שעלה
              </label>
              <input
                id="cbt-emo"
                type="text"
                value={emotion}
                onChange={(e) => setEmotion(e.target.value)}
                placeholder="לדוגמה: חרדה, אשמה, דחייה"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2.5 text-sm focus:border-[#1E4D3B] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label htmlFor="cbt-init" className="font-medium text-[#1C1917]">
                  עוצמה ראשונית
                </label>
                <span className="font-tabular font-semibold text-[#8B5E34]">
                  {initialIntensity}%
                </span>
              </div>
              <input
                id="cbt-init"
                type="range"
                min={0}
                max={100}
                step={5}
                value={initialIntensity}
                onChange={(e) => setInitialIntensity(Number(e.target.value))}
                className="w-full accent-[#8B5E34]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cbt-auto" className="block text-sm font-medium text-[#1C1917]">
              3. המחשבה האוטומטית שעברה בראש
            </label>
            <textarea
              id="cbt-auto"
              rows={2}
              value={automaticThought}
              onChange={(e) => setAutomaticThought(e.target.value)}
              placeholder="לדוגמה: עשיתי טעות גורלית והם מתעלמים ממני בכוונה."
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          {mode === 'full' && (
            <>
              <div className="space-y-2">
                <span className="block text-sm font-medium text-[#1C1917]">
                  4. אילו מעיוותי החשיבה (לפי ברנס) מופיעים כאן?
                </span>
                <div className="flex flex-wrap gap-2">
                  {COGNITIVE_DISTORTIONS.map((dist) => {
                    const active = selectedDistortions.includes(dist.name);
                    return (
                      <button
                        key={dist.id}
                        type="button"
                        onClick={() => {
                          toggleDistortion(dist.name);
                          setActiveDistortionInfo(dist.id);
                        }}
                        className={`min-h-[40px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                            : 'border-[#E5E0D8] bg-[#FAF9F6] text-[#1C1917] hover:border-[#1E4D3B]/50'
                        }`}
                      >
                        {dist.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E4D3B]">
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>עבודת בילוש על המחשבה (לחצי להוספת פתיח שאלה)</span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="cbt-for" className="block text-sm font-medium text-[#1C1917]">
                      5א. עובדות שתומכות במחשבה
                    </label>
                    <textarea
                      id="cbt-for"
                      rows={3}
                      value={evidenceFor}
                      onChange={(e) => setEvidenceFor(e.target.value)}
                      placeholder="רק עובדות נצפות, ללא השערות..."
                      className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {CBT_DETECTIVE_PROMPTS.filter((p) => p.target === 'for').map((prompt) => (
                        <button
                          key={prompt.id}
                          type="button"
                          onClick={() => applyDetectivePrompt(prompt.target, prompt.starter)}
                          className="min-h-[38px] rounded-md border border-[#D6CFC5] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
                        >
                          + {prompt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="cbt-against" className="block text-sm font-medium text-[#1C1917]">
                      5ב. עובדות שסותרות או מרחיבות את התמונה
                    </label>
                    <textarea
                      id="cbt-against"
                      rows={3}
                      value={evidenceAgainst}
                      onChange={(e) => setEvidenceAgainst(e.target.value)}
                      placeholder="מקרים קודמים, עומס של הצד השני, הסברים חלופיים..."
                      className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {CBT_DETECTIVE_PROMPTS.filter((p) => p.target === 'against').map((prompt) => (
                        <button
                          key={prompt.id}
                          type="button"
                          onClick={() => applyDetectivePrompt(prompt.target, prompt.starter)}
                          className="min-h-[38px] rounded-md border border-[#D6CFC5] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
                        >
                          + {prompt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cbt-bal" className="block text-sm font-medium text-[#1C1917]">
                  6. מחשבה חלופית ומאוזנת (ריאליסטית, לא חיובית מאולצת)
                </label>
                <textarea
                  id="cbt-bal"
                  rows={2}
                  value={balancedThought}
                  onChange={(e) => setBalancedThought(e.target.value)}
                  placeholder="לדוגמה: העובדה שלא ענו עד הערב אינה מעידה על כעס; ייתכן עומס עבודה, ואוכל לבדוק בעדינות מחר."
                  className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
                />
              </div>

              <div className="space-y-2 border-t border-[#E5E0D8] pt-4">
                <div className="flex justify-between text-xs">
                  <label htmlFor="cbt-final" className="font-medium text-[#1C1917]">
                    7. עוצמת הרגש לאחר ההבניה מחדש
                  </label>
                  <span className="font-tabular font-semibold text-[#1E4D3B]">{finalIntensity}%</span>
                </div>
                <input
                  id="cbt-final"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={finalIntensity}
                  onChange={(e) => setFinalIntensity(Number(e.target.value))}
                  className="w-full accent-[#1E4D3B]"
                />
              </div>

              {/* Optional Step 8: Behavioral Experiment (McManus et al., 2012) */}
              <div className="space-y-3 rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-[#1E4D3B]">
                    שלב 8 (רשות) · ניסוי התנהגותי קטן (McManus et al., 2012)
                  </p>
                  <p className="text-xs text-[#57534E]">
                    בדיקה קטנה במציאות מביאה לעיתים לשינוי אמונות עמוק ומהיר יותר מניתוח בכתב בלבד.
                  </p>
                </div>
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={experimentPrediction}
                    onChange={(e) => setExperimentPrediction(e.target.value)}
                    placeholder="הניבוי לבדיקה (לדוגמה: אם אשלח הודעת המשך קצרה, יכעסו עליי)"
                    className="w-full rounded-lg border border-[#D6CFC5] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={behavioralExperiment}
                    onChange={(e) => setBehavioralExperiment(e.target.value)}
                    placeholder="פעולה קטנה לניסוי (לדוגמה: לשלוח הודעה עניינית מחר בבוקר)"
                    className="w-full rounded-lg border border-[#D6CFC5] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={experimentOutcome}
                    onChange={(e) => setExperimentOutcome(e.target.value)}
                    placeholder="מה קרה בפועל? (ניתן למלא לאחר הביצוע)"
                    className="w-full rounded-lg border border-[#D6CFC5] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <p className="rounded-lg bg-[#F2EFE9]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[#57534E]">
            <span className="font-semibold text-[#1C1917]">שומר מפני רומינציה (Watkins, 2008): </span>
            אם את מוצאת את עצמך מנתחת מעל 10 דקות ללא ירידה במצוקה, עצרי ועברי לניסוי התנהגותי קטן
            או למודול 04 (ויסות סומטי ונשימה).
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              disabled={!situation.trim() || !automaticThought.trim()}
              className="w-full sm:w-auto min-h-[44px] rounded-lg bg-[#1E4D3B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#163A2C] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              שמרי תיעוד CBT
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-[#1E4D3B]">התיעוד נשמר בהצלחה</span>
            )}
          </div>
        </form>

        {/* Reference Guide for Burns' 10 Distortions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#57534E]">
              <BookOpen className="h-4 w-4 text-[#1E4D3B]" aria-hidden="true" />
              <span>מדריך עיוותי החשיבה · 10 מתוך 10 (דיוויד ברנס)</span>
            </div>

            <select
              aria-label="בחרי עיוות חשיבה לעיון"
              value={activeDistortionInfo}
              onChange={(e) => setActiveDistortionInfo(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm font-medium text-[#1C1917]"
            >
              {COGNITIVE_DISTORTIONS.map((d, i) => (
                <option key={d.id} value={d.id}>
                  {i + 1}. {d.name}
                </option>
              ))}
            </select>

            <div className="space-y-3 border-t border-[#E5E0D8] pt-4">
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                  {currentDistortion.name}
                </h3>
                <p className="text-xs text-[#57534E]">{currentDistortion.englishName}</p>
              </div>
              <p className="text-sm leading-relaxed text-[#1C1917]">
                {currentDistortion.definition}
              </p>
              <div className="rounded-lg bg-[#F2EFE9] p-3.5 space-y-1">
                <p className="text-xs font-semibold text-[#57534E]">דוגמה נפוצה</p>
                <p className="text-sm text-[#1C1917]">{currentDistortion.example}</p>
              </div>
              <div className="rounded-lg border border-[#E5E0D8] p-3.5 space-y-1">
                <p className="text-xs font-semibold text-[#1E4D3B]">שאלה סוקרטית להפרכה</p>
                <p className="text-sm text-[#1C1917]">{currentDistortion.challengeQuestion}</p>
              </div>
            </div>
          </div>

          {/* Saved CBT Records */}
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                תיעודים קודמים ({records.length})
              </h3>
              <button
                type="button"
                onClick={onExportWord}
                disabled={records.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <FileText className="h-3.5 w-3.5 text-[#8B5E34]" aria-hidden="true" />
                <span>ייצוא לדוקס (.docx)</span>
              </button>
            </div>
            {records.length === 0 ? (
              <p className="text-sm text-[#57534E]">
                טרם נשמרו תיעודי CBT. השלמת טופס אחד כבר מספקת נתונים להשוואת עוצמת הרגש.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E0D8] max-h-[380px] overflow-y-auto pl-1">
                {records.map((rec) => (
                  <div key={rec.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#57534E]">
                        <span className="font-semibold text-[#1C1917]">{rec.emotion}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-tabular">
                          {rec.initialIntensity}% ← {rec.finalIntensity}%
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label="מחיקת תיעוד CBT"
                        className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#57534E]">מחשבה: {rec.automaticThought}</p>
                    {rec.balancedThought && (
                      <p className="text-sm text-[#1E4D3B]">איזון: {rec.balancedThought}</p>
                    )}
                    {rec.behavioralExperiment && (
                      <p className="text-xs text-[#8B5E34]">
                        ניסוי: {rec.behavioralExperiment}
                        {rec.experimentOutcome ? ` · בפועל: ${rec.experimentOutcome}` : ''}
                      </p>
                    )}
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
