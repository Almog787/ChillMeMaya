'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { VERIFIED_RESEARCH_LIBRARY } from '@/lib/journal-data';

export default function ResearchAndGroundingModule() {
  const [filterText, setFilterText] = useState('');

  const normalized = filterText.trim().toLowerCase();
  const filteredLibrary = normalized
    ? VERIFIED_RESEARCH_LIBRARY.filter(
        (item) =>
          item.topic.toLowerCase().includes(normalized) ||
          item.authors.toLowerCase().includes(normalized) ||
          item.publication.toLowerCase().includes(normalized) ||
          item.keyFinding.toLowerCase().includes(normalized) ||
          item.year.toLowerCase().includes(normalized)
      )
    : VERIFIED_RESEARCH_LIBRARY;

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5">
        <p className="text-xs text-[#57534E]">
          09 · Evidence-Based Clinical Psychology · Verified Citations
        </p>
        <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
          ספריית המחקר והמקורות המאומתים
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
          כל פרוטוקול ותרגול ביומן מבוסס על מחקר פסיכולוגי ונוירו-פיזיולוגי מאומת. הספרייה פועלת
          מקומית במלואה ללא חיבורי AI או מעקב חיצוני.
        </p>
      </div>

      {/* Local Client-Side Search Filter */}
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-5">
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
              placeholder="סינון מקומי לפי חוקר, שנה או שיטה (לדוגמה: בק, פנבייקר, נף, 2023)..."
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] pr-10 pl-4 py-2.5 text-sm text-[#1C1917] focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>
          <span className="font-tabular text-xs text-[#57534E] whitespace-nowrap shrink-0">
            מציג {filteredLibrary.length} מתוך {VERIFIED_RESEARCH_LIBRARY.length} מחקרים
          </span>
        </div>
      </div>

      {/* Verified Peer-Reviewed Library */}
      {filteredLibrary.length === 0 ? (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center space-y-3">
          <p className="text-sm text-[#57534E]">לא נמצאו מחקרים התואמים לחיפוש ״{filterText}״.</p>
          <button
            type="button"
            onClick={() => setFilterText('')}
            className="text-xs font-medium text-[#1E4D3B] hover:underline"
          >
            הצג את כל המקורות
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredLibrary.map((ref) => (
            <article
              key={ref.id}
              className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-3"
            >
              <div className="text-xs text-[#57534E]">
                <span>{ref.authors}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-tabular">{ref.year}</span>
              </div>
              <h3 className="font-editorial text-xl font-bold text-[#1C1917]">{ref.topic}</h3>
              <p className="text-xs font-medium text-[#8B5E34]">{ref.publication}</p>
              <p className="text-sm leading-relaxed text-[#1C1917]">{ref.keyFinding}</p>
              <p className="border-t border-[#E5E0D8] pt-3 text-xs text-[#1E4D3B]">
                יישום במערכת: {ref.applicationInJournal}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
