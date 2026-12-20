'use client';

import React, { useState } from 'react';
import { Anchor, BookOpen, Check, Compass, RotateCcw } from 'lucide-react';
import {
  ACT_ANCHOR_STEPS,
  ACT_CORE_VALUES_BANK,
  ACT_DEFUSION_SAMPLES,
  ACT_DEFUSION_TECHNIQUES,
} from '@/lib/journal-data';
import { ActValueDomain } from '@/lib/journal-types';

interface ActValuesModuleProps {
  domains: ActValueDomain[];
  selectedCoreValues: string[];
  onUpdateDomain: (updated: ActValueDomain) => void;
  onToggleCoreValue: (value: string) => void;
  onViewResearch?: () => void;
}

export default function ActValuesModule({
  domains,
  selectedCoreValues,
  onUpdateDomain,
  onToggleCoreValue,
  onViewResearch,
}: ActValuesModuleProps) {
  const [stickyThought, setStickyThought] = useState('');
  const [defusionStep, setDefusionStep] = useState(0);
  const [activeTechniqueId, setActiveTechniqueId] = useState(ACT_DEFUSION_TECHNIQUES[0].id);
  const [checkedAnchorCodes, setCheckedAnchorCodes] = useState<string[]>([]);
  const [cpSituation, setCpSituation] = useState('');
  const [cpAwayMove, setCpAwayMove] = useState('');
  const [cpTowardMove, setCpTowardMove] = useState('');
  const [cpTinyStep, setCpTinyStep] = useState('');
  const [lastSavedDomainId, setLastSavedDomainId] = useState<string | null>(null);

  const activeTechnique =
    ACT_DEFUSION_TECHNIQUES.find((t) => t.id === activeTechniqueId) ?? ACT_DEFUSION_TECHNIQUES[0];

  const toggleAnchorStep = (code: string) => {
    setCheckedAnchorCodes((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const handleDomainChange = (updated: ActValueDomain) => {
    onUpdateDomain(updated);
    setLastSavedDomainId(updated.id);
  };

  // Build SVG Radar polygon points for 6 domains
  const center = 140;
  const maxRadius = 100;

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / domains.length - Math.PI / 2;
    const r = (value / 10) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const importancePoints = domains
    .map((d, i) => {
      const pt = getPoint(i, d.importance);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const alignmentPoints = domains
    .map((d, i) => {
      const pt = getPoint(i, d.alignment);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const avgGap = (
    domains.reduce((acc, d) => acc + Math.max(0, d.importance - d.alignment), 0) /
    domains.length
  ).toFixed(1);

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            05 · הייז, סטרוסל ווילסון (1999/2012) · הייז, לואומה ועמיתים (2006) · Gloster et al. (2020)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            מצפן ערכים, פעולה מחויבת והפרדה קוגניטיבית
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            מפי כאן את הפער בין חשיבות למימוש ב-6 תחומי חיים (BEVS / VLQ). סקירות-על מראות יתרון של
            ACT על המתנה ופלצבו, ללא עדיפות סטטיסטית על CBT פעיל.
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
        {/* SVG Values Compass Chart */}
        <div className="space-y-5 rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-bold text-[#1C1917]">מצפן תחומי החיים</h3>
            <span className="font-tabular text-xs text-[#57534E]">
              פער ממוצע: {avgGap} נק׳
            </span>
          </div>

          <div className="flex justify-center overflow-visible px-2 py-1">
            <svg viewBox="-46 -22 372 324" className="h-auto w-full max-w-[330px] overflow-visible">
              {[2, 4, 6, 8, 10].map((ring) => (
                <circle
                  key={ring}
                  cx={center}
                  cy={center}
                  r={(ring / 10) * maxRadius}
                  fill="none"
                  stroke="#E5E0D8"
                  strokeWidth="1"
                />
              ))}
              {domains.map((d, i) => {
                const outer = getPoint(i, 10);
                const labelPt = getPoint(i, 12.1);
                return (
                  <g key={d.id}>
                    <line
                      x1={center}
                      y1={center}
                      x2={outer.x}
                      y2={outer.y}
                      stroke="#E5E0D8"
                      strokeWidth="1"
                    />
                    <text
                      x={labelPt.x}
                      y={labelPt.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-[#1C1917] text-[10px] font-medium"
                    >
                      {d.name.split(',')[0]}
                    </text>
                  </g>
                );
              })}

              {/* Importance Polygon */}
              <polygon
                points={importancePoints}
                fill="rgba(139, 94, 52, 0.12)"
                stroke="#8B5E34"
                strokeWidth="2"
                strokeDasharray="4 3"
              />

              {/* Alignment Polygon */}
              <polygon
                points={alignmentPoints}
                fill="rgba(30, 77, 59, 0.2)"
                stroke="#1E4D3B"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-[#57534E]">
            <span className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#1E4D3B]" />
              <span>יישום בפועל</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-sm border border-dashed border-[#8B5E34] bg-[#8B5E34]/20" />
              <span>מידת חשיבות</span>
            </span>
          </div>

          {/* Cognitive Defusion Lab */}
          <div className="border-t border-[#E5E0D8] pt-5 space-y-3">
            <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
              מעבדת הפרדה קוגניטיבית (Defusion)
            </h3>
            <p className="text-xs text-[#57534E]">
              הזיני מחשבה טורדנית וראי כיצד שינוי הניסוח יוצר מרחק בריא ממנה:
            </p>
            <input
              type="text"
              value={stickyThought}
              onChange={(e) => setStickyThought(e.target.value)}
              placeholder="לדוגמה: אני לא מספיקה הכול"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
            {!stickyThought.trim() ? (
              <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-4 space-y-2.5 text-xs text-[#57534E]">
                <p className="font-medium text-[#1C1917]">איך התרגול עובד?</p>
                <p className="leading-relaxed">
                  במקום להתווכח עם המחשבה, המעבדה מעבירה אותה 3 שלבי ניסוח: מהיטמעות מוחלטת ←
                  ״יש לי כרגע מחשבה ש...״ ← עמדת המתבוננת.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ACT_DEFUSION_SAMPLES.map((sample) => (
                    <button
                      key={sample.thought}
                      type="button"
                      onClick={() => {
                        setStickyThought(sample.thought);
                        setDefusionStep(0);
                      }}
                      className="min-h-[38px] rounded-md border border-[#D6CFC5] bg-white px-2.5 py-1.5 text-xs text-[#1C1917] hover:bg-[#F2EFE9]"
                    >
                      <span className="font-semibold text-[#1E4D3B]">{sample.theme}:</span> ״{sample.thought}״
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2 rounded-lg bg-[#F2EFE9] p-4 text-sm">
                  <p className="text-xs text-[#57534E]">שלב {defusionStep + 1} מתוך 3</p>
                  {defusionStep === 0 && (
                    <p className="font-medium text-[#1C1917]">
                      המיזוג המחשבתי: ״{stickyThought.trim()}״
                    </p>
                  )}
                  {defusionStep === 1 && (
                    <p className="font-medium text-[#1C1917]">
                      הפרדה ראשונה: ״יש לי כרגע מחשבה ש{stickyThought.trim()}״
                    </p>
                  )}
                  {defusionStep === 2 && (
                    <p className="font-medium text-[#1E4D3B]">
                      עמדת המתבוננת: ״אני שמה לב שהתודעה שלי מריצה עכשיו את הסיפור: ׳{stickyThought.trim()}׳״
                    </p>
                  )}
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setDefusionStep((s) => (s + 1) % 3)}
                      className="min-h-[44px] rounded-md bg-[#1E4D3B] px-4 py-2 text-xs font-medium text-white"
                    >
                      העבירי לשלב הבא
                    </button>
                  </div>
                </div>

                {/* 4 Additional Defusion Techniques Switcher */}
                <div className="space-y-2.5 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-3.5">
                  <p className="text-xs font-semibold text-[#1C1917]">
                    עוד 4 טכניקות הפרדה על אותה מחשבה:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ACT_DEFUSION_TECHNIQUES.map((tech) => (
                      <button
                        key={tech.id}
                        type="button"
                        onClick={() => setActiveTechniqueId(tech.id)}
                        className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          activeTechniqueId === tech.id
                            ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                            : 'border-[#D6CFC5] bg-white text-[#1C1917] hover:bg-[#F2EFE9]'
                        }`}
                      >
                        {tech.title}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-1 rounded-md bg-white p-3 border border-[#E5E0D8]">
                    <p className="text-sm font-medium text-[#1C1917]">
                      {activeTechnique.buildText(stickyThought.trim())}
                    </p>
                    <p className="text-xs leading-relaxed text-[#57534E]">
                      {activeTechnique.prompt}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dropping Anchor (ACE) */}
          <div className="border-t border-[#E5E0D8] pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Anchor className="h-4 w-4 text-[#1E4D3B]" aria-hidden="true" />
                <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
                  הטלת עוגן (ACE) לרגעי סערה
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckedAnchorCodes([])}
                className="inline-flex min-h-[36px] items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>איפוס</span>
              </button>
            </div>
            <p className="text-xs text-[#57534E]">
              תרגול קצר בן דקה לעצירת סחף רגשי וחזרה לנוכחות גופנית יציבה (בהשראת Russ Harris / ACT).
            </p>
            <div className="divide-y divide-[#E5E0D8] rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-3">
              {ACT_ANCHOR_STEPS.map((step) => {
                const done = checkedAnchorCodes.includes(step.code);
                return (
                  <button
                    key={step.code}
                    type="button"
                    onClick={() => toggleAnchorStep(step.code)}
                    className="flex min-h-[44px] w-full items-start gap-3 py-3 text-right"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        done
                          ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                          : 'border-[#D6CFC5] bg-white'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    <div className="space-y-0.5">
                      <p
                        className={`text-xs font-semibold ${
                          done ? 'line-through text-[#8C857B]' : 'text-[#1E4D3B]'
                        }`}
                      >
                        {step.code} — {step.title}
                      </p>
                      <p className="text-xs leading-relaxed text-[#57534E]">{step.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 6 Domains Sliders & Committed Actions */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] px-4 py-2.5 text-xs text-[#57534E]">
            <span>כל הזזה של הסליידר או שינוי פעולה מחויבת נשמרים אוטומטית בדפדפן.</span>
            {lastSavedDomainId && (
              <span className="font-medium text-[#1E4D3B] whitespace-nowrap">נשמר אוטומטית ✓</span>
            )}
          </div>

          {domains.map((domain) => {
            const gap = domain.importance - domain.alignment;
            const isRecentlySaved = lastSavedDomainId === domain.id;
            return (
              <div
                key={domain.id}
                className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                      {domain.name}
                    </h3>
                    <p className="text-xs text-[#57534E]">{domain.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {isRecentlySaved && (
                      <span className="text-xs font-medium text-[#1E4D3B]">נשמר</span>
                    )}
                    <span className="font-tabular text-xs font-medium text-[#57534E]">
                      פער: {gap > 0 ? `+${gap}` : gap}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>חשיבות עבורי</span>
                      <span className="font-tabular font-semibold text-[#8B5E34]">
                        {domain.importance}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={domain.importance}
                      onChange={(e) =>
                        handleDomainChange({ ...domain, importance: Number(e.target.value) })
                      }
                      className="w-full accent-[#8B5E34]"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>מימוש בפועל החודש</span>
                      <span className="font-tabular font-semibold text-[#1E4D3B]">
                        {domain.alignment}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={domain.alignment}
                      onChange={(e) =>
                        handleDomainChange({ ...domain, alignment: Number(e.target.value) })
                      }
                      className="w-full accent-[#1E4D3B]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`act-action-${domain.id}`}
                    className="block text-xs font-medium text-[#57534E]"
                  >
                    פעולה מחויבת קטנה לשבוע הקרוב
                  </label>
                  <input
                    id={`act-action-${domain.id}`}
                    type="text"
                    value={domain.committedAction}
                    onChange={(e) =>
                      handleDomainChange({ ...domain, committedAction: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Choice Point & Quick Values Card Sort */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Choice Point (quick interactive map, local session state) */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4 lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#8B5E34]" aria-hidden="true" />
                <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                  נקודת בחירה (Choice Point)
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-[#57534E]">
                מיפוי מהיר לרגע מאתגר: לאילו פעולות המצב מושך אותך — להתרחק ממי שחשוב לך להיות, או
                להתקרב אליו? (תרגיל חשיבה מקומי וזמני.)
              </p>
            </div>
            {(cpSituation || cpAwayMove || cpTowardMove || cpTinyStep) && (
              <button
                type="button"
                onClick={() => {
                  setCpSituation('');
                  setCpAwayMove('');
                  setCpTowardMove('');
                  setCpTinyStep('');
                }}
                className="min-h-[36px] text-xs text-[#57534E] hover:text-[#1C1917] shrink-0"
              >
                ניקוי
              </button>
            )}
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="cp-sit" className="block text-xs font-medium text-[#1C1917]">
                המצב המפעיל / המחשבה המורכבת
              </label>
              <input
                id="cp-sit"
                type="text"
                value={cpSituation}
                onChange={(e) => setCpSituation(e.target.value)}
                placeholder="לדוגמה: ביקורת בעבודה או עייפות גדולה בערב"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#1E4D3B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1 rounded-lg border border-[#8B5E34]/25 bg-[#FAF9F6] p-3">
                <label htmlFor="cp-away" className="block text-xs font-semibold text-[#8B5E34]">
                  ← מתרחקת מהערכים
                </label>
                <textarea
                  id="cp-away"
                  rows={2}
                  value={cpAwayMove}
                  onChange={(e) => setCpAwayMove(e.target.value)}
                  placeholder="דחיינות, הסתגרות, גלילה אוטומטית..."
                  className="w-full rounded-md border border-[#D6CFC5] bg-white p-2 text-xs focus:border-[#8B5E34] focus:outline-none"
                />
              </div>
              <div className="space-y-1 rounded-lg border border-[#1E4D3B]/25 bg-[#FAF9F6] p-3">
                <label htmlFor="cp-toward" className="block text-xs font-semibold text-[#1E4D3B]">
                  ← מתקרבת לערכים
                </label>
                <textarea
                  id="cp-toward"
                  rows={2}
                  value={cpTowardMove}
                  onChange={(e) => setCpTowardMove(e.target.value)}
                  placeholder="שיחה כנה, נשימה קצרה, הפסקה מודעת..."
                  className="w-full rounded-md border border-[#D6CFC5] bg-white p-2 text-xs focus:border-[#1E4D3B] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="cp-step" className="block text-xs font-medium text-[#1E4D3B]">
                צעד קטן אחד שאני בוחרת לעשות ב-10 הדקות הקרובות
              </label>
              <input
                id="cp-step"
                type="text"
                value={cpTinyStep}
                onChange={(e) => setCpTinyStep(e.target.value)}
                placeholder="לדוגמה: לשתות כוס מים ולכתוב שורה אחת למשימה"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#1E4D3B] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Quick Values Card Sort (persisted up to 5) */}
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                מיון ערכים מהיר (20 ערכי ליבה)
              </h3>
              <p className="text-xs leading-relaxed text-[#57534E]">
                בחרי עד 5 ערכים שמהווים עבורך מצפן אישי בתקופה הנוכחית. הבחירה נשמרת אוטומטית ביומן
                ונכללת בייצוא ל-Word ול-Markdown.
              </p>
            </div>
            <span className="font-tabular rounded-md border border-[#E5E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-[#1E4D3B] whitespace-nowrap shrink-0">
              {selectedCoreValues.length}/5 נבחרו
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {ACT_CORE_VALUES_BANK.map((value) => {
              const isSelected = selectedCoreValues.includes(value);
              const atLimit = selectedCoreValues.length >= 5 && !isSelected;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={atLimit}
                  onClick={() => onToggleCoreValue(value)}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                      : atLimit
                        ? 'border-[#E5E0D8] bg-[#FAF9F6] text-[#8C857B] opacity-50 cursor-not-allowed'
                        : 'border-[#E5E0D8] bg-[#FAF9F6] text-[#1C1917] hover:border-[#1E4D3B]/60 hover:bg-[#F2EFE9]'
                  }`}
                >
                  {isSelected ? `✓ ${value}` : value}
                </button>
              );
            })}
          </div>

          {selectedCoreValues.length > 0 && (
            <div className="rounded-lg bg-[#F2EFE9] px-4 py-3 text-xs text-[#1C1917]">
              <span className="font-semibold text-[#1E4D3B]">המצפן הנוכחי שלך: </span>
              <span>{selectedCoreValues.join(' · ')}</span>
              {selectedCoreValues.length === 5 && (
                <span className="block mt-1 text-[#57534E]">
                  הגעת ל-5 ערכים מרכזיים. להחלפת ערך, לחצי תחילה על אחד הערכים הנבחרים כדי להסיר
                  אותו.
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
