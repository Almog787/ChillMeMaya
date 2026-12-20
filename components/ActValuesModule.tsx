'use client';

import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { ActValueDomain } from '@/lib/journal-types';

interface ActValuesModuleProps {
  domains: ActValueDomain[];
  onUpdateDomain: (updated: ActValueDomain) => void;
  onViewResearch?: () => void;
}

export default function ActValuesModule({
  domains,
  onUpdateDomain,
  onViewResearch,
}: ActValuesModuleProps) {
  const [stickyThought, setStickyThought] = useState('');
  const [defusionStep, setDefusionStep] = useState(0);
  const [lastSavedDomainId, setLastSavedDomainId] = useState<string | null>(null);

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
                  {['אני לא עומדת בעומס', 'כולם מתקדמים מהר ממני'].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setStickyThought(sample);
                        setDefusionStep(0);
                      }}
                      className="rounded-md border border-[#D6CFC5] bg-white px-2.5 py-1.5 text-xs text-[#1C1917] hover:bg-[#F2EFE9]"
                    >
                      נסי: ״{sample}״
                    </button>
                  ))}
                </div>
              </div>
            ) : (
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
            )}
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
    </div>
  );
}
