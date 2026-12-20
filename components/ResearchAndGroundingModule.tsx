'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import {
  EVIDENCE_TIER_LABELS,
  EvidenceTier,
  VERIFIED_RESEARCH_LIBRARY,
} from '@/lib/journal-data';
import { ModuleId } from '@/lib/journal-types';

interface ResearchAndGroundingModuleProps {
  highlightedResearchId?: string | null;
  onSelectModule?: (module: ModuleId) => void;
}

const TIER_OPTIONS: Array<{ value: 'הכול' | EvidenceTier; label: string }> = [
  { value: 'הכול', label: `כל הדרגות (${VERIFIED_RESEARCH_LIBRARY.length})` },
  { value: 1, label: 'דרגה 1 · מטא-אנליזה' },
  { value: 2, label: 'דרגה 2 · RCT בודד' },
  { value: 3, label: 'דרגה 3 · מעבדה / רכיבים' },
  { value: 4, label: 'דרגה 4 · תיקוף מדדים' },
  { value: 5, label: 'דרגה 5 · ספר / תיאוריה' },
];

export default function ResearchAndGroundingModule({
  highlightedResearchId = null,
  onSelectModule,
}: ResearchAndGroundingModuleProps) {
  const [filterText, setFilterText] = useState('');
  const [tierFilter, setTierFilter] = useState<'הכול' | EvidenceTier>('הכול');

  useEffect(() => {
    if (!highlightedResearchId) return;
    const el = document.getElementById(`research-${highlightedResearchId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedResearchId]);

  const normalized = filterText.trim().toLowerCase();
  const filteredLibrary = VERIFIED_RESEARCH_LIBRARY.filter((item) => {
    const matchesTier = tierFilter === 'הכול' || item.evidenceTier === tierFilter;
    if (!matchesTier) return false;
    if (!normalized) return true;
    return (
      item.topic.toLowerCase().includes(normalized) ||
      item.authors.toLowerCase().includes(normalized) ||
      item.publication.toLowerCase().includes(normalized) ||
      item.identifier.toLowerCase().includes(normalized) ||
      item.effectSizeSummary.toLowerCase().includes(normalized) ||
      item.keyFinding.toLowerCase().includes(normalized) ||
      item.year.toLowerCase().includes(normalized)
    );
  });

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E5E0D8] pb-5 space-y-2.5">
        <p className="text-xs text-[#57534E]">
          09 · סולם 5 מדרגות ראיה · Oxford CEBM (2011) &amp; APA (Tolin et al., 2015) · עדכון סקירה: דצמבר 2026
        </p>
        <h2 className="font-editorial text-3xl font-bold text-[#1C1917]">
          ספריית המחקר ודירוג הראיות ({VERIFIED_RESEARCH_LIBRARY.length} מקורות)
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-[#57534E]">
          כל מקור מדורג ב-5 מדרגות ראיה (ממטא-אנליזה ו-RCT בודד ועד מחקרי מעבדה, תיקוף כלים
          וספרים קליניים/מסגרות פרשניות), בצירוף גודל אפקט מול קבוצת הביקורת ו-DOI/ISBN. הגרסה
          הדיגיטלית העברית הזו לא נבדקה בנפרד בניסוי אקראי מבוקר (RCT).
        </p>
      </div>

      {/* 5-Tier Grading Legend */}
      <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] p-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
        {([1, 2, 3, 4, 5] as const).map((tier) => {
          const count = VERIFIED_RESEARCH_LIBRARY.filter((r) => r.evidenceTier === tier).length;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter((prev) => (prev === tier ? 'הכול' : tier))}
              className={`rounded-lg border px-3 py-2 text-right transition-colors ${
                tierFilter === tier
                  ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                  : 'border-[#E5E0D8] bg-white text-[#1C1917] hover:border-[#1E4D3B]/40'
              }`}
            >
              <span className="block font-semibold">{EVIDENCE_TIER_LABELS[tier]}</span>
              <span
                className={`font-tabular mt-0.5 block ${
                  tierFilter === tier ? 'text-white/85' : 'text-[#57534E]'
                }`}
              >
                {count} מקורות
              </span>
            </button>
          );
        })}
      </div>

      {/* Local Search & Quick Filter Buttons */}
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C857B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="סנני לפי חוקר, DOI, שנה או כלי (לדוגמה: Cuijpers, Balban, 2023, ACT)..."
              className="w-full min-h-[44px] rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] pr-10 pl-4 py-2.5 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>
          <span className="font-tabular text-xs text-[#57534E] whitespace-nowrap shrink-0">
            מציג {filteredLibrary.length} מתוך {VERIFIED_RESEARCH_LIBRARY.length} מקורות
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {TIER_OPTIONS.map((opt) => (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => setTierFilter(opt.value)}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tierFilter === opt.value
                  ? 'bg-[#1E4D3B] text-white'
                  : 'bg-[#F2EFE9] text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Graded Library Grid (2 symmetric columns on md+ for 20 items) */}
      {filteredLibrary.length === 0 ? (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center space-y-3">
          <p className="text-sm text-[#57534E]">לא נמצאו מקורות התואמים לסינון הנוכחי.</p>
          <button
            type="button"
            onClick={() => {
              setFilterText('');
              setTierFilter('הכול');
            }}
            className="text-xs font-medium text-[#1E4D3B] hover:underline"
          >
            הציגי את כל המקורות
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredLibrary.map((ref) => {
            const isHighlighted = highlightedResearchId === ref.id;
            return (
              <article
                id={`research-${ref.id}`}
                key={ref.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 sm:p-6 space-y-4 transition-colors ${
                  isHighlighted
                    ? 'border-[#1E4D3B] ring-2 ring-[#1E4D3B]/15'
                    : 'border-[#E5E0D8]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1E4D3B]">{ref.evidenceType}</span>
                    <span className="font-tabular text-[#57534E]">
                      עדכון: {ref.lastReviewed}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-editorial text-xl font-bold text-[#1C1917]">{ref.topic}</h3>
                    <p className="text-xs text-[#57534E]">
                      {ref.authors} · <span className="font-tabular">{ref.year}</span>
                    </p>
                    <p className="text-xs font-medium text-[#8B5E34]">{ref.publication}</p>
                    <p dir="ltr" className="text-right font-mono text-[11px] text-[#57534E] break-all">
                      {ref.identifier}
                    </p>
                  </div>

                  <p className="rounded-lg bg-[#F2EFE9]/75 px-3 py-2 text-xs font-medium leading-relaxed text-[#1C1917]">
                    {ref.effectSizeSummary}
                  </p>

                  <p className="text-sm leading-relaxed text-[#1C1917]">{ref.keyFinding}</p>
                </div>

                <div className="border-t border-[#E5E0D8] pt-3 space-y-2">
                  <p className="text-xs text-[#57534E]">{ref.applicationInJournal}</p>
                  {onSelectModule && (
                    <button
                      type="button"
                      onClick={() => onSelectModule(ref.targetModule)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#1E4D3B] hover:underline"
                    >
                      <span>{ref.targetLabel}</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="border-t border-[#E5E0D8] pt-4 text-xs leading-relaxed text-[#57534E]">
        קריטריוני דירוג: מותאם לסולם Oxford CEBM (2011) ולהנחיות APA (Tolin et al., 2015,
        doi:10.1111/cpsp.12122). מקור השראה למבנה הכלים: SofiPsico Journal
        (journal-il.sofipsico.com).
      </p>
    </div>
  );
}
