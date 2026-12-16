'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Download,
  FileText,
  Upload,
} from 'lucide-react';
import { MODULES_META } from '@/lib/journal-data';
import { JournalState, ModuleId } from '@/lib/journal-types';
import { countAllNotes, createStatusJsonPayload, parseStatusJsonFile } from '@/lib/storage';
import { exportNotesToWordDocx } from '@/lib/word-export';
import PWAInstallButton from './PWAInstallButton';
import heroDeskImg from '@/src/assets/images/journal_hero_desk_1797417113856.jpg';
import cbtCoverImg from '@/src/assets/images/cover_cbt_reflection_1797417113582.jpg';
import somaticCoverImg from '@/src/assets/images/cover_somatic_grounding_1797417115594.jpg';
import valuesCoverImg from '@/src/assets/images/cover_values_compass_1797417114490.jpg';

interface HeroOverviewProps {
  state: JournalState;
  onSelectModule: (id: ModuleId) => void;
  onOpenExport: () => void;
  onImportState: (nextState: JournalState) => void;
}

export default function HeroOverview({
  state,
  onSelectModule,
  onOpenExport,
  onImportState,
}: HeroOverviewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [quickMsg, setQuickMsg] = useState<string | null>(null);
  const statusFileInputRef = useRef<HTMLInputElement>(null);

  const totalEntries = countAllNotes(state);

  const uniqueActiveDays = new Set([
    ...state.dailyCheckins.map((d) => d.date),
    ...state.expressiveEntries.map((e) => e.date),
  ]).size;

  const handleQuickDownloadJson = () => {
    const payload = createStatusJsonPayload(state);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sofipsico-status-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setQuickMsg('קובץ הסטטוס (JSON) הורד למכשיר.');
    setTimeout(() => setQuickMsg(null), 3500);
  };

  const handleQuickUploadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseStatusJsonFile(String(reader.result));
      if (!parsed.state) {
        setQuickMsg(parsed.error || 'קובץ לא תקין.');
        return;
      }
      onImportState(parsed.state);
      setQuickMsg(
        `סטטוס שוחזר בהצלחה (${countAllNotes(parsed.state)} פתקים ורשומות) ונשמר מקומית.`
      );
      setTimeout(() => setQuickMsg(null), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleQuickExportWord = async () => {
    await exportNotesToWordDocx(state, 'all');
    setQuickMsg('הפתקים והרשומות יוצאו לקובץ Word (.docx).');
    setTimeout(() => setQuickMsg(null), 3500);
  };

  const featuredCollections: Array<{
    moduleId: ModuleId;
    meta: string;
    title: string;
    description: string;
    image: typeof cbtCoverImg;
    alt: string;
  }> = [
    {
      moduleId: 'cbt',
      meta: 'CBT · ד״ר אהרון בק וד״ר דיוויד ברנס',
      title: 'תיעוד מחשבות ועיוותי חשיבה',
      description:
        'פירוק מחשבות אוטומטיות ב-7 שלבים, זיהוי 10 דפוסי עיוות קוגניטיבי ובניית פרספקטיבה מאוזנת.',
      image: cbtCoverImg,
      alt: 'מחברת נייר כותנה, אבני נחל חלקות ועט פליז על פשתן בהיר',
    },
    {
      moduleId: 'somatic',
      meta: 'DBT ומדעי המוח · לינהן וסטנפורד 2023',
      title: 'ויסות סומטי, נשימה ו-TIPP',
      description:
        'מדריך נשימה מונחה לאנחה פיזיולוגית בזמן אמת, תרגול קרקוע חושי 5-4-3-2-1 ומיומנויות עצירת משבר.',
      image: somaticCoverImg,
      alt: 'קערת אבן טבעית, ענפי זית וכרטיסי נייר עבודת יד באור בוקר רך',
    },
    {
      moduleId: 'act',
      meta: 'ACT · סטיבן הייז',
      title: 'מצפן ערכים והפרדה קוגניטיבית',
      description:
        'מיפוי חזותי של חשיבות מול מימוש ב-6 תחומי חיים ותרגול התבוננות במחשבות מבלי להיבלע בתוכן.',
      image: valuesCoverImg,
      alt: 'מצפן פליז מונח על ספר סקיצות מבד בהיר על משטח אבן גיר',
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-16 pb-10 sm:pb-16">
      {/* Editorial Hero Split */}
      <section className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-10 lg:px-10 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-6 py-1 sm:py-2">
            <div className="space-y-4 sm:space-y-6">
              <p className="text-xs font-medium tracking-wide text-[#57534E]">
                מרחב תרגול וכתיבה טיפולית מבוסס ראיות · פועל מקומית ואופליין ללא AI
              </p>
              <h1 className="font-editorial text-3xl font-bold leading-[1.18] text-[#1C1917] sm:text-5xl">
                היומן הטיפולי השלם לעבודה רגשית וקוגניטיבית יומיומית
              </h1>
              <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#57534E]">
                כל כלי הכתיבה, הוויסות הסומטי, ה-CBT, ה-ACT והחמלה העצמית במקום אחד נקי ופרטי.
                כל רשומה נשמרת מקומית בדפדפן, עם טעינה ושמירה של קובץ סטטוס JSON וייצוא מלא ל-Word.
              </p>
            </div>

            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onSelectModule('daily')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#163A2C] transition-colors whitespace-nowrap shrink-0"
              >
                <span>התחל צ׳ק-אין יומי</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <PWAInstallButton variant="subtle" alwaysShowGuideFallback />
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('modules-directory');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6CFC5] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
              >
                <span>סקור את 9 המודולים</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 w-full overflow-hidden rounded-xl border border-[#E5E0D8] bg-[#EBE6DF] sm:h-96 lg:h-full lg:min-h-[380px]">
              {!heroImgFailed ? (
                <Image
                  src={heroDeskImg}
                  alt="יומן כתיבה פתוח בכריכת בד עם עט נובע וכוס תה על שולחן עץ אלון באור בוקר"
                  fill
                  priority
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center text-[#57534E]">
                  <BookOpen className="h-8 w-8 text-[#1E4D3B]" />
                  <span className="font-editorial text-xl text-[#1C1917]">SofiPsico Journal</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-column workspace status strip below hero split */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-y border-[#E5E0D8] py-6 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs text-[#57534E]">מגוון מערכות במוצר</p>
            <p className="font-editorial text-2xl font-bold text-[#1C1917]">
              <span className="font-tabular">{MODULES_META.length}</span> מודולים מלאים
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-[#57534E]">רשומות ופתקים אצלך</p>
            <p className="font-editorial text-2xl font-bold text-[#1C1917]">
              <span className="font-tabular">{totalEntries}</span> פתקים
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-[#57534E]">ימי תרגול פעילים</p>
            <p className="font-editorial text-2xl font-bold text-[#1C1917]">
              <span className="font-tabular">{uniqueActiveDays}</span> ימים
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-[#57534E]">מצב שמירה וניידות</p>
            <button
              type="button"
              onClick={onOpenExport}
              className="font-editorial text-xl font-bold text-[#1E4D3B] hover:underline text-right"
            >
              דפדפן + קובץ JSON + Word
            </button>
          </div>
        </div>

        {/* Direct User Status JSON & Word Export Strip */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white px-4 py-4 sm:px-5">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#1C1917]">
              ניהול סטטוס אישי וייצוא פתקים
              {state.userName ? ` · ${state.userName}` : ''}
            </p>
            <p className="text-xs text-[#57534E]">
              {quickMsg ||
                'בנוסף לשמירה האוטומטית בדפדפן, ניתן לשמור ולהעלות קובץ סטטוס JSON או לייצא פתקים ל-Word.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <button
              type="button"
              onClick={() => statusFileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1E4D3B] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1E4D3B] hover:bg-[#F2EFE9] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>העלה סטטוס (JSON)</span>
            </button>
            <input
              ref={statusFileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleQuickUploadJson}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleQuickDownloadJson}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>שמור סטטוס (JSON)</span>
            </button>

            <button
              type="button"
              onClick={handleQuickExportWord}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#8B5E34] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#734D29] whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ייצא פתקים ל-Word</span>
            </button>
          </div>
        </div>
      </section>

      {/* Featured Pillars with Editorial Photography */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs text-[#57534E]">עוגנים קליניים מאומתים</p>
            <h2 className="font-editorial text-3xl font-bold text-[#1C1917]">
              שלושה צירי עבודה מרכזיים
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectModule('research')}
            className="text-sm font-medium text-[#1E4D3B] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            לספריית המקורות המחקריים ←
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {featuredCollections.map((card) => (
            <button
              key={card.moduleId}
              type="button"
              onClick={() => onSelectModule(card.moduleId)}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E0D8] bg-white text-right transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#1E4D3B]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF]">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6 space-y-3">
                <div className="space-y-2">
                  <p className="text-xs text-[#57534E]">{card.meta}</p>
                  <h3 className="font-editorial text-xl font-bold text-[#1C1917] group-hover:text-[#1E4D3B] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#57534E]">{card.description}</p>
                </div>
                <div className="pt-2 text-xs font-medium text-[#1E4D3B]">פתיחת סביבת העבודה ←</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Full 9-Module Directory */}
      <section id="modules-directory" className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8 border-b border-[#E5E0D8] pb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs text-[#57534E]">
              אדריכלות המוצר המלאה · מבנה מוכן להשלמת 20 פריטים לקטגוריה
            </p>
            <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
              כל {MODULES_META.length} המודולים במוצר
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
            <Compass className="h-4 w-4 text-[#1E4D3B]" aria-hidden="true" />
            <span>לחץ על כל מודול לכניסה ישירה לכלי הפעיל</span>
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E5E0D8] border-b border-[#E5E0D8] md:grid-cols-2 md:divide-y-0 md:gap-x-10">
          {MODULES_META.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule(mod.id)}
              className="group flex items-start justify-between gap-4 border-t border-[#E5E0D8] py-5 text-right transition-colors hover:bg-[#F2EFE9]/60 px-3 -mx-3 rounded-lg"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-tabular font-medium text-[#1E4D3B]">{mod.index}.</span>
                  <span>{mod.framework}</span>
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#1C1917] group-hover:text-[#1E4D3B] transition-colors">
                  {mod.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#57534E]">{mod.summary}</p>
              </div>
              <ArrowLeft
                className="mt-2 h-4 w-4 shrink-0 text-[#57534E] transition-transform group-hover:-translate-x-1 group-hover:text-[#1E4D3B]"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
