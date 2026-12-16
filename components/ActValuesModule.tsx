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
            05 · Steven C. Hayes — Acceptance & Commitment Therapy (ACT Hexaflex)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            מצפן ערכים, פעולה מחויבת והפרדה קוגניטיבית
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            ב-ACT, המטרה אינה להיאבק במחשבות לא נעימות אלא לפעול בכיוון הערכים האישיים שלך גם לצד אי-נוחות.
            מפה כאן את הפער בין מה שחשוב לך למה שקורה בפועל.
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

          <div className="flex justify-center overflow-hidden">
            <svg viewBox="-12 -10 304 300" className="h-64 w-64 sm:h-72 sm:w-72 overflow-visible">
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
              הזן מחשבה טורדנית וראה כיצד שינוי הניסוח יוצר מרחק בריא ממנה:
            </p>
            <input
              type="text"
              value={stickyThought}
              onChange={(e) => setStickyThought(e.target.value)}
              placeholder="לדוגמה: אני לא מספיק טוב בזה"
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
            {stickyThought.trim() && (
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
                    עמדת המתבונן: ״אני שם/ה לב שהתודעה שלי מריצה עכשיו את הסיפור: ׳{stickyThought.trim()}׳״
                  </p>
                )}
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDefusionStep((s) => (s + 1) % 3)}
                    className="min-h-[44px] rounded-md bg-[#1E4D3B] px-4 py-2 text-xs font-medium text-white"
                  >
                    העבר לשלב הבא
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 6 Domains Sliders & Committed Actions */}
        <div className="space-y-4 lg:col-span-7">
          {domains.map((domain) => {
            const gap = domain.importance - domain.alignment;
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
                  <span className="font-tabular text-xs font-medium text-[#57534E]">
                    פער: {gap > 0 ? `+${gap}` : gap}
                  </span>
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
                        onUpdateDomain({ ...domain, importance: Number(e.target.value) })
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
                        onUpdateDomain({ ...domain, alignment: Number(e.target.value) })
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
                    פעולה מחויבת קטנה (Committed Action) לשבוע הקרוב
                  </label>
                  <input
                    id={`act-action-${domain.id}`}
                    type="text"
                    value={domain.committedAction}
                    onChange={(e) =>
                      onUpdateDomain({ ...domain, committedAction: e.target.value })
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
