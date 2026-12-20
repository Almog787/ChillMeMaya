'use client';

import React, { useMemo, useRef } from 'react';
import { Eye } from 'lucide-react';
import { JournalState } from '@/lib/journal-types';
import {
  buildWordDocumentModel,
  formatDuration,
  formatHebrewDate,
  formatTimeOfDay,
  WordDateRange,
  WordExportModuleKey,
} from '@/lib/word-export';

interface DocxLivePreviewProps {
  state: JournalState;
  selectedModules: WordExportModuleKey[];
  dateRange: WordDateRange;
}

function SheetChrome({
  rangeLabel,
  pageNumber,
  totalPages,
  generatedAt,
  isCover = false,
  sectionId,
  children,
}: {
  rangeLabel: string;
  pageNumber: number;
  totalPages: number;
  generatedAt: string;
  isCover?: boolean;
  sectionId?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      id={sectionId}
      className="mx-auto w-full max-w-[680px] rounded-sm border border-[#D6CFC5] bg-white shadow-sm overflow-hidden text-[#1C1917]"
      dir="rtl"
    >
      {!isCover && (
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-5 py-2.5 text-[10px] text-[#57534E]">
          <span>
            <strong className="text-[#1E4D3B]">היומן של מאיה שקד</strong> · אוגדן רשומות אישי (
            {rangeLabel})
          </span>
          <span className="font-tabular">תצוגת Word (.docx)</span>
        </div>
      )}

      <div className={isCover ? 'p-0' : 'p-5 sm:p-6 space-y-4'}>{children}</div>

      {!isCover && (
        <div className="flex items-center justify-center gap-2 border-t border-[#E5E0D8] px-5 py-2 text-[10px] text-[#57534E]">
          <span>
            עמוד <strong className="font-tabular text-[#1E4D3B]">{pageNumber}</strong> מתוך{' '}
            <span className="font-tabular">{totalPages}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>הופק בתאריך {generatedAt}</span>
        </div>
      )}
    </article>
  );
}

function SectionBannerPreview({
  indexLabel,
  title,
  subtitle,
  countText,
}: {
  indexLabel: string;
  title: string;
  subtitle: string;
  countText: string;
}) {
  return (
    <div className="border-t border-b-2 border-[#1E4D3B] bg-[#EEF3F0] px-4 py-3 space-y-0.5">
      <div className="flex flex-wrap items-baseline gap-1.5">
        <span className="text-xs font-bold text-[#8B5E34]">{indexLabel} ·</span>
        <h4 className="font-editorial text-lg font-bold text-[#1E4D3B]">{title}</h4>
        <span className="text-[11px] text-[#57534E]">({countText})</span>
      </div>
      <p className="text-[11px] text-[#57534E]">{subtitle}</p>
    </div>
  );
}

function EntryCardPreview({
  headerLeft,
  headerBadge,
  accent = 'forest',
  children,
}: {
  headerLeft: string;
  headerBadge?: string;
  accent?: 'forest' | 'bronze';
  children: React.ReactNode;
}) {
  const borderClass = accent === 'bronze' ? 'border-r-[#8B5E34]' : 'border-r-[#1E4D3B]';
  const badgeClass = accent === 'bronze' ? 'text-[#8B5E34]' : 'text-[#1E4D3B]';

  return (
    <div className="overflow-hidden rounded-[2px] border border-[#E5E0D8]">
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D8] border-r-4 ${borderClass} bg-[#FAF9F6] px-3.5 py-2 text-xs`}
      >
        <span className="font-bold text-[#1C1917]">{headerLeft}</span>
        {headerBadge && <span className={`font-semibold ${badgeClass}`}>{headerBadge}</span>}
      </div>
      <div className="bg-white px-3.5 py-3 space-y-2 text-[11px] leading-relaxed">{children}</div>
    </div>
  );
}

function CalloutPreview({
  label,
  text,
  accent = 'forest',
}: {
  label: string;
  text: string;
  accent?: 'forest' | 'bronze';
}) {
  const classes =
    accent === 'bronze'
      ? 'border-r-[#8B5E34] bg-[#F8F3EC] text-[#8B5E34]'
      : 'border-r-[#1E4D3B] bg-[#EEF3F0] text-[#1E4D3B]';

  return (
    <div className={`border border-[#E5E0D8] border-r-4 px-3 py-2 space-y-0.5 ${classes}`}>
      <p className="text-[10px] font-bold">{label}</p>
      <p className="whitespace-pre-line text-[11px] text-[#1C1917] leading-relaxed">{text}</p>
    </div>
  );
}

function LabelValue({
  label,
  value,
  valueClass = 'text-[#1C1917]',
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <p className="text-[11px] leading-relaxed">
      <strong className="text-[#57534E]">{label}: </strong>
      <span className={valueClass}>{value}</span>
    </p>
  );
}

export default function DocxLivePreview({
  state,
  selectedModules,
  dateRange,
}: DocxLivePreviewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const model = useMemo(
    () =>
      buildWordDocumentModel(state, {
        modules: selectedModules,
        dateRange,
      }),
    [state, selectedModules, dateRange]
  );

  const {
    filtered,
    rangeLabel,
    generatedAt,
    activeHabits,
    totalNotesCount,
    tocSections,
    sectionCountLabels,
  } = model;

  const hasAnySection = tocSections.length > 0;
  // Cover + TOC + each active section sheet
  const totalPages = hasAnySection ? 2 + tocSections.length : 1;

  const pageBySectionId = useMemo(() => {
    const map: Record<string, number> = {};
    tocSections.forEach((sec, idx) => {
      map[sec.id] = 3 + idx;
    });
    return map;
  }, [tocSections]);

  const jumpToSection = (sectionId: string) => {
    const container = scrollRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#preview-${sectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const moduleHebrew: Record<string, string> = {
    expressive: 'כתיבה אקספרסיבית (02)',
    compassion: 'חמלה עצמית ועבודת צל (06)',
    cards: 'קלפי התבוננות (07)',
  };

  return (
    <div className="flex flex-col rounded-xl border border-[#D6CFC5] bg-[#EAE5DC]/60 overflow-hidden h-full">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6CFC5] bg-[#FAF9F6] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4D3B]">
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>תצוגה מקדימה חיה של קובץ ה-Word</span>
        </div>
        <span className="font-tabular text-[11px] text-[#57534E]">
          {hasAnySection
            ? `${tocSections.length} פרקים פעילים · ${totalPages} עמודים משוערים`
            : 'לא נבחרו פרקים עם תוכן'}
        </span>
      </div>

      {/* Scrollable A4 Sheets */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-5 max-h-[65vh] lg:max-h-[70vh]"
      >
        {/* COVER PAGE */}
        <SheetChrome
          rangeLabel={rangeLabel}
          pageNumber={1}
          totalPages={totalPages}
          generatedAt={generatedAt}
          isCover
        >
          <div className="bg-[#1E4D3B] px-4 py-2 text-center text-[10px] text-[#F2EFE9]">
            אוגדן אישי מסודר · תצוגת יומן לקריאה ושמירה
          </div>

          <div className="px-6 py-8 sm:py-10 space-y-5 text-center">
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-[#8B5E34]">
                יומן כתיבה, בהירות וויסות עצמי
              </p>
              <h3 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E4D3B]">
                היומן של מאיה שקד
              </h3>
              <div className="mx-auto my-2 h-0.5 w-24 bg-[#8B5E34]" />
              <p className="text-xs text-[#57534E]">
                סיכום מרוכז ומעוצב של כלל הרשומות, התובנות, התרגולים ומצפן הערכים
              </p>
            </div>

            {/* KPI Strip */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 pt-2">
              {[
                { value: totalNotesCount, label: 'רשומות מתועדות' },
                { value: tocSections.length, label: 'פרקים באוגדן' },
                { value: activeHabits.length, label: 'הרגלים פעילים' },
                { value: filtered.favoriteCards.length, label: 'קלפים שמורים' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="border border-[#E5E0D8] border-t-2 border-t-[#1E4D3B] bg-[#FAF9F6] px-2 py-3"
                >
                  <p className="font-tabular text-xl font-bold text-[#1E4D3B]">{kpi.value}</p>
                  <p className="text-[10px] text-[#57534E]">{kpi.label}</p>
                </div>
              ))}
            </div>

            {/* Metadata Table */}
            <div className="overflow-hidden border border-[#E5E0D8] text-right text-[11px]">
              {[
                ['פרופיל / שם', state.userName.trim() || 'היומן של מאיה שקד'],
                ['טווח תאריכים', rangeLabel],
                ['תאריך הפקה', generatedAt],
                ['פרטיות ואחסון', 'המסמך הופק מקומית במכשירך בלבד — ללא שליחת מידע לשרת חיצוני'],
              ].map(([k, v], i) => (
                <div
                  key={k}
                  className="grid grid-cols-12 border-b last:border-b-0 border-[#E5E0D8]"
                >
                  <div
                    className={`col-span-4 px-3 py-2 font-bold text-[#1E4D3B] ${
                      i % 2 === 0 ? 'bg-[#F2EFE9]' : 'bg-[#FAF9F6]'
                    }`}
                  >
                    {k}
                  </div>
                  <div className="col-span-8 bg-white px-3 py-2 text-[#1C1917]">{v}</div>
                </div>
              ))}
            </div>

            <p className="text-[10px] italic text-[#57534E] pt-2">
              {selectedModules.length === 0
                ? 'בחרי לפחות חלק אחד מהרשימה כדי לראות את הפרקים מתווספים למסמך בזמן אמת.'
                : 'סמני או הסירי חלקים כדי לראות את תוכן העניינים והעמודים מתעדכנים מיידית.'}
            </p>
          </div>
        </SheetChrome>

        {/* EMPTY STATE OR TABLE OF CONTENTS */}
        {!hasAnySection ? (
          <div className="mx-auto max-w-[680px] rounded-sm border border-dashed border-[#D6CFC5] bg-white/85 px-6 py-8 text-center text-xs text-[#57534E] space-y-1.5">
            <p className="font-semibold text-[#1C1917]">אין כרגע פרקים להצגה בבחירה הנוכחית</p>
            <p>
              {selectedModules.length === 0
                ? 'סמני את החלקים שתרצי לכלול במסמך ה-Word כדי שיופיעו כאן בזמן אמת.'
                : 'לא נמצאו רשומות בטווח התאריכים שנבחר. נסי לבחור ״הכול״ או לתעד רשומה ראשונה.'}
            </p>
          </div>
        ) : (
          <>
            {/* TOC SHEET */}
            <SheetChrome
              rangeLabel={rangeLabel}
              pageNumber={2}
              totalPages={totalPages}
              generatedAt={generatedAt}
            >
              <div className="space-y-1">
                <h4 className="font-editorial text-xl font-bold text-[#1E4D3B]">
                  תוכן עניינים וניווט מהיר
                </h4>
                <p className="text-[11px] text-[#57534E]">
                  לחצי על שם כל פרק כדי לקפוץ ישירות אליו בתוך התצוגה המקדימה:
                </p>
              </div>

              <div className="overflow-hidden border border-[#E5E0D8] text-[11px]">
                <div className="grid grid-cols-12 bg-[#1E4D3B] text-white font-bold px-3 py-2">
                  <div className="col-span-2 text-center">פרק</div>
                  <div className="col-span-7">נושא</div>
                  <div className="col-span-3 text-center">היקף תיעוד</div>
                </div>
                {tocSections.map((sec, idx) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToSection(sec.id)}
                    className={`grid w-full grid-cols-12 items-center border-t border-[#E5E0D8] px-3 py-2 text-right transition-colors hover:bg-[#EEF3F0]/60 ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="col-span-2 text-center font-bold text-[#8B5E34]">
                      {sec.index}
                    </div>
                    <div className="col-span-7 font-bold text-[#1E4D3B] underline">
                      {sec.title}
                    </div>
                    <div className="col-span-3 text-center text-[#57534E]">{sec.countLabel}</div>
                  </button>
                ))}
              </div>

              {filtered.coreValues.length > 0 && (
                <CalloutPreview
                  label="מצפן ערכי הליבה הנוכחי (מודול 05)"
                  text={filtered.coreValues.join('  ·  ')}
                />
              )}
            </SheetChrome>

            {/* 01. DAILY CHECK-IN */}
            {selectedModules.includes('daily') && filtered.daily.length > 0 && (
              <SheetChrome
                sectionId="preview-sec-daily"
                rangeLabel={rangeLabel}
                pageNumber={pageBySectionId['sec-daily'] ?? 3}
                totalPages={totalPages}
                generatedAt={generatedAt}
              >
                <SectionBannerPreview
                  indexLabel="01"
                  title="צ׳ק-אין יומי ופתקי בוקר/ערב"
                  subtitle="מעקב מצב רגשי, אנרגיה, שינה, תחושות גוף והוקרת תודה."
                  countText={`${filtered.daily.length} רשומות`}
                />
                <div className="space-y-3">
                  {filtered.daily.map((item) => {
                    const goods = item.threeGoodThings.filter((g) => g && g.trim());
                    return (
                      <EntryCardPreview
                        key={item.id}
                        headerLeft={`${formatHebrewDate(item.date)} · ${formatTimeOfDay(item.timeOfDay)}`}
                        headerBadge={item.emotion}
                      >
                        <LabelValue
                          label="מדדים"
                          value={`עוצמת רגש: ${item.intensity}/10 · אנרגיה: ${item.energy}/10 · שינה: ${item.sleepHours} שע׳`}
                        />
                        {item.emotionNuance && (
                          <LabelValue label="ניואנס רגשי מדויק" value={item.emotionNuance} />
                        )}
                        {item.bodyLocation && (
                          <LabelValue label="מיקום תחושה בגוף" value={item.bodyLocation} />
                        )}
                        {item.intention && (
                          <LabelValue
                            label="כוונה יומית"
                            value={item.intention}
                            valueClass="text-[#1E4D3B]"
                          />
                        )}
                        {item.fallbackIntention && (
                          <LabelValue
                            label="תוכנית גיבוי (למקרה של עומס)"
                            value={item.fallbackIntention}
                          />
                        )}
                        {goods.length > 0 && (
                          <LabelValue label="שלושה דברים טובים" value={goods.join(' | ')} />
                        )}
                        {item.goodThingsMyPart && (
                          <LabelValue label="מה היה החלק שלי בכך" value={item.goodThingsMyPart} />
                        )}
                        {item.note.trim() && (
                          <CalloutPreview label="פתק אישי" text={item.note} accent="bronze" />
                        )}
                      </EntryCardPreview>
                    );
                  })}
                </div>
              </SheetChrome>
            )}

            {/* 02. EXPRESSIVE WRITING */}
            {selectedModules.includes('expressive') && filtered.expressive.length > 0 && (
              <SheetChrome
                sectionId="preview-sec-expressive"
                rangeLabel={rangeLabel}
                pageNumber={pageBySectionId['sec-expressive'] ?? 3}
                totalPages={totalPages}
                generatedAt={generatedAt}
              >
                <SectionBannerPreview
                  indexLabel="02"
                  title="כתיבה אקספרסיבית (פרוטוקול פנבייקר)"
                  subtitle="כתיבה חופשית ומעמיקה לעיבוד רגשי וסידור מחשבות."
                  countText={`${filtered.expressive.length} רשומות`}
                />
                <div className="space-y-3">
                  {filtered.expressive.map((exp) => (
                    <EntryCardPreview
                      key={exp.id}
                      headerLeft={exp.promptTitle}
                      headerBadge={formatHebrewDate(exp.date || exp.createdAt)}
                      accent="bronze"
                    >
                      <LabelValue
                        label="נתוני מפגש"
                        value={`משך כתיבה: ${formatDuration(exp.durationSeconds)} · אורך: ${exp.wordCount} מילים · מדד תחושה: לפני ${exp.preMood}/10 ← אחרי ${exp.postMood}/10`}
                      />
                      <p className="whitespace-pre-line text-[#1C1917] leading-relaxed">
                        {exp.content}
                      </p>
                    </EntryCardPreview>
                  ))}
                </div>
              </SheetChrome>
            )}

            {/* 03. CBT */}
            {selectedModules.includes('cbt') && filtered.cbt.length > 0 && (
              <SheetChrome
                sectionId="preview-sec-cbt"
                rangeLabel={rangeLabel}
                pageNumber={pageBySectionId['sec-cbt'] ?? 3}
                totalPages={totalPages}
                generatedAt={generatedAt}
              >
                <SectionBannerPreview
                  indexLabel="03"
                  title="תיעוד והבניית מחשבות CBT"
                  subtitle="פירוק אירועים, בחינת ראיות מאוזנת וניסויים התנהגותיים."
                  countText={`${filtered.cbt.length} רשומות`}
                />
                <div className="space-y-3">
                  {filtered.cbt.map((rec) => {
                    const isQuickAbc =
                      !rec.balancedThought &&
                      rec.distortions.length === 0 &&
                      !rec.evidenceFor &&
                      !rec.evidenceAgainst;
                    const badge = isQuickAbc
                      ? `ABC מהיר · עוצמה ${rec.initialIntensity}%`
                      : `${rec.initialIntensity}% ← ${rec.finalIntensity}%`;

                    const expLines = [
                      rec.experimentPrediction ? `ניבוי מוקדם: ${rec.experimentPrediction}` : '',
                      rec.behavioralExperiment ? `הפעולה שבוצעה: ${rec.behavioralExperiment}` : '',
                      rec.experimentOutcome ? `מה קרה בפועל: ${rec.experimentOutcome}` : '',
                    ]
                      .filter(Boolean)
                      .join('\n');

                    return (
                      <EntryCardPreview
                        key={rec.id}
                        headerLeft={`${formatHebrewDate(rec.createdAt)} · ${rec.emotion}`}
                        headerBadge={badge}
                      >
                        <LabelValue label="אירוע מפעיל (A)" value={rec.situation} />
                        <LabelValue label="מחשבה אוטומטית (B)" value={rec.automaticThought} />
                        {rec.distortions.length > 0 && (
                          <LabelValue
                            label="דפוסי חשיבה שזוהו"
                            value={rec.distortions.join(' · ')}
                          />
                        )}
                        {(rec.evidenceFor || rec.evidenceAgainst) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#E5E0D8] text-[10px]">
                            <div className="border-b sm:border-b-0 sm:border-l border-[#E5E0D8]">
                              <div className="bg-[#F2EFE9] px-2.5 py-1.5 font-bold text-[#57534E]">
                                ראיות שתומכות במחשבה
                              </div>
                              <div className="bg-white px-2.5 py-2">{rec.evidenceFor || '—'}</div>
                            </div>
                            <div>
                              <div className="bg-[#EEF3F0] px-2.5 py-1.5 font-bold text-[#1E4D3B]">
                                ראיות שסותרות / מרחיבות
                              </div>
                              <div className="bg-white px-2.5 py-2">
                                {rec.evidenceAgainst || '—'}
                              </div>
                            </div>
                          </div>
                        )}
                        {rec.balancedThought && (
                          <CalloutPreview
                            label="מחשבה מאוזנת וחלופית"
                            text={rec.balancedThought}
                          />
                        )}
                        {expLines && (
                          <CalloutPreview
                            label="שלב 8 · ניסוי התנהגותי"
                            text={expLines}
                            accent="bronze"
                          />
                        )}
                      </EntryCardPreview>
                    );
                  })}
                </div>
              </SheetChrome>
            )}

            {/* 04. SOMATIC */}
            {selectedModules.includes('somatic') && filtered.somatic.length > 0 && (
              <SheetChrome
                sectionId="preview-sec-somatic"
                rangeLabel={rangeLabel}
                pageNumber={pageBySectionId['sec-somatic'] ?? 3}
                totalPages={totalPages}
                generatedAt={generatedAt}
              >
                <SectionBannerPreview
                  indexLabel="04"
                  title="תרגולי ויסות סומטי ונשימה"
                  subtitle="תיעוד מחזורי נשימה, השפעה על עוררות גופנית ותחושות קרקוע."
                  countText={`${filtered.somatic.length} תרגולים`}
                />
                <div className="overflow-x-auto border border-[#E5E0D8]">
                  <table className="w-full text-[11px] text-right border-collapse">
                    <thead>
                      <tr className="bg-[#1E4D3B] text-white">
                        <th className="px-2.5 py-2 font-bold">תאריך</th>
                        <th className="px-2.5 py-2 font-bold">פרוטוקול נשימה</th>
                        <th className="px-2.5 py-2 font-bold text-center">מחזורים</th>
                        <th className="px-2.5 py-2 font-bold text-center">עוררות</th>
                        <th className="px-2.5 py-2 font-bold">הערות</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.somatic.map((log, i) => (
                        <tr
                          key={log.id}
                          className={`border-t border-[#E5E0D8] ${
                            i % 2 === 0 ? 'bg-white' : 'bg-[#FAF9F6]'
                          }`}
                        >
                          <td className="px-2.5 py-2 whitespace-nowrap">
                            {formatHebrewDate(log.createdAt)}
                          </td>
                          <td className="px-2.5 py-2 font-semibold">{log.protocolName}</td>
                          <td className="px-2.5 py-2 text-center font-tabular">
                            {log.cyclesCompleted}
                          </td>
                          <td
                            className={`px-2.5 py-2 text-center font-tabular whitespace-nowrap ${
                              log.postArousal < log.preArousal
                                ? 'font-bold text-[#1E4D3B]'
                                : 'text-[#1C1917]'
                            }`}
                          >
                            {log.preArousal}/10 ← {log.postArousal}/10
                          </td>
                          <td className="px-2.5 py-2 text-[#57534E]">{log.notes || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SheetChrome>
            )}

            {/* 05. ACT */}
            {selectedModules.includes('act') && (
              <SheetChrome
                sectionId="preview-sec-act"
                rangeLabel={rangeLabel}
                pageNumber={pageBySectionId['sec-act'] ?? 3}
                totalPages={totalPages}
                generatedAt={generatedAt}
              >
                <SectionBannerPreview
                  indexLabel="05"
                  title="מצפן ערכים ACT וערכי ליבה"
                  subtitle="מיפוי הפער בין חשיבות למימוש בפועל בשישה תחומי חיים וצעדים מחויבים."
                  countText={
                    filtered.coreValues.length > 0
                      ? `${filtered.act.length} תחומים · ${filtered.coreValues.length} ערכי ליבה`
                      : `${filtered.act.length} תחומים`
                  }
                />
                {filtered.coreValues.length > 0 && (
                  <CalloutPreview
                    label="ערכי הליבה שנבחרו כמצפן אישי"
                    text={filtered.coreValues.join('  ·  ')}
                  />
                )}
                <div className="overflow-x-auto border border-[#E5E0D8]">
                  <table className="w-full text-[11px] text-right border-collapse">
                    <thead>
                      <tr className="bg-[#1E4D3B] text-white">
                        <th className="px-2.5 py-2 font-bold">תחום חיים</th>
                        <th className="px-2.5 py-2 font-bold text-center">חשיבות</th>
                        <th className="px-2.5 py-2 font-bold text-center">מימוש</th>
                        <th className="px-2.5 py-2 font-bold text-center">פער</th>
                        <th className="px-2.5 py-2 font-bold">צעד מחויב לשבוע הקרוב</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.act.map((d, i) => {
                        const gap = d.importance - d.alignment;
                        return (
                          <tr
                            key={d.id}
                            className={`border-t border-[#E5E0D8] ${
                              i % 2 === 0 ? 'bg-white' : 'bg-[#FAF9F6]'
                            }`}
                          >
                            <td className="px-2.5 py-2 font-semibold">{d.name}</td>
                            <td className="px-2.5 py-2 text-center font-tabular text-[#8B5E34]">
                              {d.importance}/10
                            </td>
                            <td className="px-2.5 py-2 text-center font-tabular font-bold text-[#1E4D3B]">
                              {d.alignment}/10
                            </td>
                            <td
                              className={`px-2.5 py-2 text-center font-tabular ${
                                gap >= 4 ? 'font-bold text-[#8B5E34]' : 'text-[#57534E]'
                              }`}
                            >
                              {gap > 0 ? `+${gap}` : gap}
                            </td>
                            <td className="px-2.5 py-2">{d.committedAction || '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </SheetChrome>
            )}

            {/* 06. COMPASSION */}
            {selectedModules.includes('compassion') && filtered.compassion.length > 0 && (
              <SheetChrome
                sectionId="preview-sec-compassion"
                rangeLabel={rangeLabel}
                pageNumber={pageBySectionId['sec-compassion'] ?? 3}
                totalPages={totalPages}
                generatedAt={generatedAt}
              >
                <SectionBannerPreview
                  indexLabel="06"
                  title="חמלה עצמית ועבודת צל"
                  subtitle="קשיבות מאוזנת, אנושיות משותפת, מענה מיטיב והתבוננות סמלית."
                  countText={`${filtered.compassion.length} רשומות`}
                />
                <div className="space-y-3">
                  {filtered.compassion.map((comp) => (
                    <EntryCardPreview
                      key={comp.id}
                      headerLeft={`${comp.promptTitle} · ${formatHebrewDate(comp.createdAt)}`}
                      headerBadge={
                        comp.type === 'shadow-work'
                          ? 'עבודת צל (התבוננות סמלית)'
                          : 'חמלה עצמית (MSC)'
                      }
                      accent={comp.type === 'shadow-work' ? 'bronze' : 'forest'}
                    >
                      {comp.mindfulObservation && (
                        <LabelValue label="קשיבות מאוזנת" value={comp.mindfulObservation} />
                      )}
                      {comp.commonHumanity && (
                        <LabelValue label="אנושיות משותפת" value={comp.commonHumanity} />
                      )}
                      {comp.kindResponse && (
                        <CalloutPreview label="מענה מיטיב ומכבד" text={comp.kindResponse} />
                      )}
                    </EntryCardPreview>
                  ))}
                </div>
              </SheetChrome>
            )}

            {/* 07. CARDS & DEAR MAN */}
            {selectedModules.includes('cards') &&
              (filtered.cards.length > 0 || filtered.favoriteCards.length > 0) && (
                <SheetChrome
                  sectionId="preview-sec-cards"
                  rangeLabel={rangeLabel}
                  pageNumber={pageBySectionId['sec-cards'] ?? 3}
                  totalPages={totalPages}
                  generatedAt={generatedAt}
                >
                  <SectionBannerPreview
                    indexLabel="07"
                    title="קלפי התבוננות ותסריטי DEAR MAN"
                    subtitle="תסריטי שיחה אסרטיבית ב-7 שלבים וקלפי עומק שנשמרו למועדפים."
                    countText={
                      sectionCountLabels['sec-cards'] ||
                      `${filtered.cards.length} תסריטים · ${filtered.favoriteCards.length} קלפים שמורים`
                    }
                  />

                  {filtered.cards.length > 0 && (
                    <div className="space-y-2.5">
                      <h5 className="font-editorial text-sm font-bold text-[#1E4D3B]">
                        תסריטי שיחה אסרטיבית (DEAR MAN)
                      </h5>
                      {filtered.cards.map((s) => {
                        const steps = [
                          ['D — תיאור עובדתי (Describe)', s.describe],
                          ['E — ביטוי רגש (Express)', s.express],
                          ['A — בקשה מפורשת (Assert)', s.assert],
                          ['R — תועלת הדדית (Reinforce)', s.reinforce],
                          ['M — עוגן מיקוד (Mindful)', s.mindfulAnchor],
                          ['A — הפגנת ביטחון (Appear confident)', s.appearConfident || ''],
                          ['N — משא ומתן (Negotiate)', s.negotiate],
                        ].filter(([, val]) => Boolean(val && val.trim()));

                        const compiled = [s.describe, s.express, s.assert, s.reinforce, s.negotiate]
                          .filter((x) => Boolean(x && x.trim()))
                          .join(' ');

                        return (
                          <EntryCardPreview
                            key={s.id}
                            headerLeft={s.recipient}
                            headerBadge={formatHebrewDate(s.createdAt)}
                          >
                            {steps.length > 0 && (
                              <div className="overflow-hidden border border-[#E5E0D8] text-[10px]">
                                {steps.map(([label, val], idx) => (
                                  <div
                                    key={label}
                                    className="grid grid-cols-12 border-b last:border-b-0 border-[#E5E0D8]"
                                  >
                                    <div
                                      className={`col-span-4 px-2.5 py-1.5 font-bold text-[#1E4D3B] ${
                                        idx % 2 === 0 ? 'bg-[#F2EFE9]' : 'bg-[#FAF9F6]'
                                      }`}
                                    >
                                      {label}
                                    </div>
                                    <div className="col-span-8 bg-white px-2.5 py-1.5">{val}</div>
                                  </div>
                                ))}
                              </div>
                            )}
                            {compiled && (
                              <CalloutPreview label="טיוטת השיחה המלאה" text={compiled} />
                            )}
                          </EntryCardPreview>
                        );
                      })}
                    </div>
                  )}

                  {filtered.favoriteCards.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      <h5 className="font-editorial text-sm font-bold text-[#8B5E34]">
                        קלפי התבוננות שמורים במועדפים
                      </h5>
                      {filtered.favoriteCards.map((card) => (
                        <EntryCardPreview
                          key={card.id}
                          headerLeft={card.title}
                          headerBadge={card.category}
                          accent="bronze"
                        >
                          <p className="font-semibold text-[#1C1917]">{card.question}</p>
                          {card.followUp && (
                            <LabelValue
                              label="צעד המשך מוצע"
                              value={card.followUp}
                              valueClass="text-[#57534E]"
                            />
                          )}
                        </EntryCardPreview>
                      ))}
                    </div>
                  )}
                </SheetChrome>
              )}

            {/* 08. HABITS & TRIGGERS */}
            {selectedModules.includes('habits') &&
              (activeHabits.length > 0 || filtered.triggers.length > 0) && (
                <SheetChrome
                  sectionId="preview-sec-habits"
                  rangeLabel={rangeLabel}
                  pageNumber={pageBySectionId['sec-habits'] ?? 3}
                  totalPages={totalPages}
                  generatedAt={generatedAt}
                >
                  <SectionBannerPreview
                    indexLabel="08"
                    title="מעקב הרגלים ויומן טריגרים"
                    subtitle="סיכום עקביות בביצוע הרגלים וניתוח טריגרים עם יעילות כלי הוויסות."
                    countText={
                      sectionCountLabels['sec-habits'] ||
                      `${activeHabits.length} הרגלים · ${filtered.triggers.length} טריגרים`
                    }
                  />

                  {activeHabits.length > 0 && (
                    <div className="space-y-2">
                      <h5 className="font-editorial text-sm font-bold text-[#1E4D3B]">
                        סיכום הרגלים פעילים
                      </h5>
                      <div className="overflow-x-auto border border-[#E5E0D8]">
                        <table className="w-full text-[11px] text-right border-collapse">
                          <thead>
                            <tr className="bg-[#1E4D3B] text-white">
                              <th className="px-2.5 py-2 font-bold">הרגל</th>
                              <th className="px-2.5 py-2 font-bold">קטגוריה</th>
                              <th className="px-2.5 py-2 font-bold text-center">ימי ביצוע</th>
                              <th className="px-2.5 py-2 font-bold">תאריכים אחרונים</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeHabits.map((h, i) => {
                              const sorted = [...h.completedDates].sort().reverse();
                              const recent = sorted
                                .slice(0, 6)
                                .map((d) => formatHebrewDate(d))
                                .join(' · ');
                              const suffix =
                                sorted.length > 6 ? ` (+${sorted.length - 6} נוספים)` : '';
                              return (
                                <tr
                                  key={h.id}
                                  className={`border-t border-[#E5E0D8] ${
                                    i % 2 === 0 ? 'bg-white' : 'bg-[#FAF9F6]'
                                  }`}
                                >
                                  <td className="px-2.5 py-2 font-semibold">{h.title}</td>
                                  <td className="px-2.5 py-2 text-[#57534E]">{h.category}</td>
                                  <td className="px-2.5 py-2 text-center font-tabular font-bold text-[#1E4D3B]">
                                    {h.completedDates.length}
                                  </td>
                                  <td className="px-2.5 py-2 text-[10px]">
                                    {recent}
                                    {suffix}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {filtered.triggers.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      <h5 className="font-editorial text-sm font-bold text-[#8B5E34]">
                        יומן טריגרים וכלים שנמצאו יעילים
                      </h5>
                      {filtered.triggers.map((t) => (
                        <EntryCardPreview
                          key={t.id}
                          headerLeft={`${t.trigger} · ${formatHebrewDate(t.createdAt)}`}
                          headerBadge={`יעילות ${t.outcomeRating}/5`}
                          accent="bronze"
                        >
                          {t.reaction && <LabelValue label="תגובה אוטומטית" value={t.reaction} />}
                          {t.copingUsed && (
                            <LabelValue
                              label="כלי ויסות שנבחר"
                              value={t.copingUsed}
                              valueClass="text-[#1E4D3B]"
                            />
                          )}
                        </EntryCardPreview>
                      ))}
                    </div>
                  )}
                </SheetChrome>
              )}

            {/* APPENDIX: CUSTOM PROMPTS */}
            {filtered.customPrompts.length > 0 && (
              <SheetChrome
                sectionId="preview-sec-custom"
                rangeLabel={rangeLabel}
                pageNumber={pageBySectionId['sec-custom'] ?? 3}
                totalPages={totalPages}
                generatedAt={generatedAt}
              >
                <SectionBannerPreview
                  indexLabel="נספח"
                  title="פרומפטים וקלפים מותאמים אישית"
                  subtitle="שאלות וקלפים אישיים שהוספת לשימוש חוזר בתוך היומן."
                  countText={`${filtered.customPrompts.length} פריטים`}
                />
                <div className="space-y-2.5">
                  {filtered.customPrompts.map((p) => (
                    <EntryCardPreview
                      key={p.id}
                      headerLeft={p.title}
                      headerBadge={`${moduleHebrew[p.module] || p.module} · ${p.category}`}
                    >
                      <p className="text-[#1C1917]">{p.question}</p>
                      {p.followUp && (
                        <LabelValue
                          label="צעד המשך"
                          value={p.followUp}
                          valueClass="text-[#57534E]"
                        />
                      )}
                    </EntryCardPreview>
                  ))}
                </div>
              </SheetChrome>
            )}
          </>
        )}
      </div>
    </div>
  );
}
