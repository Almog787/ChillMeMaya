'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { ResearchEvidenceType, VERIFIED_RESEARCH_LIBRARY } from '@/lib/journal-data';
import { ModuleId } from '@/lib/journal-types';

interface ResearchAndGroundingModuleProps {
  highlightedResearchId?: string | null;
  onSelectModule?: (module: ModuleId) => void;
}

export default function ResearchAndGroundingModule({
  highlightedResearchId = null,
  onSelectModule,
}: ResearchAndGroundingModuleProps) {
  const [filterText, setFilterText] = useState('');
  const [evidenceFilter, setEvidenceFilter] = useState<'הכול' | ResearchEvidenceType>('הכול');

  useEffect(() => {
    if (!highlightedResearchId) return;
    const el = document.getElementById(`research-${highlightedResearchId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedResearchId]);

  const normalized = filterText.trim().toLowerCase();
  const filteredLibrary = VERIFIED_RESEARCH_LIBRARY.filter((item) => {
    const matchesEvidence =
      evidenceFilter === 'הכול' || item.evidenceType === evidenceFilter;
    if (!matchesEvidence) return false;
    if (!normalized) return true;
    return (
      item.topic.toLowerCase().includes(normalized) ||
      item.authors.toLowerCase().includes(normalized) ||
      item.publication.toLowerCase().includes(normalized) ||
      item.keyFinding.toLowerCase().includes(normalized) ||
      item.year.toLowerCase().includes(normalized)
    );
  });

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5">
        <p className="text-xs text-[#57534E]">
          09 · פסיכולוגיה מבוססת ראיות · מקורות מאומתים
        </p>
        <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
          ספריית המחקר והמקורות המאומתים
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
          כל כלי ביומן מבוסס על ספרות קלינית ונוירו-פיזיולוגית מובחנת — עם הפרדה ברורה בין מחקרים
          אמפיריים מבוקרים לבין מסגרות תיאורטיות ופרקטיות משלימות.
        </p>
      </div>

      {/* Local Client-Side Search & Evidence Tier Filter */}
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
              placeholder="סינון מקומי לפי חוקר, שנה או שיטה (לדוגמה: גולוויצר, הייז, בק, פנבייקר)..."
              className="w-full min-h-[44px] rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] pr-10 pl-4 py-2.5 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>
          <span className="font-tabular text-xs text-[#57534E] whitespace-nowrap shrink-0">
            מציג {filteredLibrary.length} מתוך {VERIFIED_RESEARCH_LIBRARY.length} מקורות
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['הכול', 'מחקר אמפירי מבוקר', 'מסגרת קלינית ותיאורטית משלימה'] as const).map(
            (tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setEvidenceFilter(tier)}
                className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  evidenceFilter === tier
                    ? 'bg-[#1E4D3B] text-white'
                    : 'bg-[#F2EFE9] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tier}
              </button>
            )
          )}
        </div>
      </div>

      {/* Verified Peer-Reviewed Library */}
      {filteredLibrary.length === 0 ? (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center space-y-3">
          <p className="text-sm text-[#57534E]">לא נמצאו מקורות התואמים לסינון הנוכחי.</p>
          <button
            type="button"
            onClick={() => {
              setFilterText('');
              setEvidenceFilter('הכול');
            }}
            className="text-xs font-medium text-[#1E4D3B] hover:underline"
          >
            הצג את כל המקורות
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                } ${filteredLibrary.length === 9 ? 'md:last:col-span-2 lg:last:col-span-1' : ''}`}
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#57534E]">
                    <span className="font-medium text-[#1E4D3B]">{ref.evidenceType}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ref.authors}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-tabular">{ref.year}</span>
                  </div>
                  <h3 className="font-editorial text-xl font-bold text-[#1C1917]">{ref.topic}</h3>
                  <p className="text-xs font-medium text-[#8B5E34]">{ref.publication}</p>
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

      <p className="border-t border-[#E5E0D8] pt-4 text-xs text-[#57534E]">
        מקור השראה למבנה הכלים: SofiPsico Journal (journal-il.sofipsico.com), לצד הספרות המחקרית
        והקלינית המצוטטת לעיל.
      </p>
    </div>
  );
}
