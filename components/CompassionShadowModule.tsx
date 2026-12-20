'use client';

import React, { useState } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { COMPASSION_PROMPTS } from '@/lib/journal-data';
import { CompassionEntry, CustomPrompt } from '@/lib/journal-types';

interface CompassionShadowModuleProps {
  entries: CompassionEntry[];
  customPrompts: CustomPrompt[];
  onAddEntry: (entry: CompassionEntry) => void;
  onDeleteEntry: (id: string) => void;
  onAddCustomPrompt: (prompt: CustomPrompt) => void;
  onViewResearch?: () => void;
}

export default function CompassionShadowModule({
  entries,
  customPrompts,
  onAddEntry,
  onDeleteEntry,
  onAddCustomPrompt,
  onViewResearch,
}: CompassionShadowModuleProps) {
  const [filterType, setFilterType] = useState<'all' | 'self-compassion' | 'shadow-work'>('all');

  const combinedPrompts = [
    ...COMPASSION_PROMPTS,
    ...customPrompts
      .filter((p) => p.module === 'compassion')
      .map((p) => ({
        id: p.id,
        type: 'self-compassion' as const,
        title: p.title,
        subtitle: p.category,
        prompt: p.question,
      })),
  ];

  const filteredPrompts =
    filterType === 'all'
      ? combinedPrompts
      : combinedPrompts.filter((p) => p.type === filterType);

  const [selectedId, setSelectedId] = useState(combinedPrompts[0].id);
  const [mindfulObservation, setMindfulObservation] = useState('');
  const [commonHumanity, setCommonHumanity] = useState('');
  const [kindResponse, setKindResponse] = useState('');
  const [showAddPrompt, setShowAddPrompt] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const activePrompt =
    combinedPrompts.find((p) => p.id === selectedId) ?? combinedPrompts[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mindfulObservation.trim() && !kindResponse.trim()) return;
    onAddEntry({
      id: `comp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      type: activePrompt.type,
      promptTitle: activePrompt.title,
      mindfulObservation: mindfulObservation.trim(),
      commonHumanity: commonHumanity.trim(),
      kindResponse: kindResponse.trim(),
    });
    setMindfulObservation('');
    setCommonHumanity('');
    setKindResponse('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleAddPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newQuestion.trim()) return;
    const p: CustomPrompt = {
      id: `cust-comp-${Date.now()}`,
      module: 'compassion',
      category: 'התבוננות אישית',
      title: newTitle.trim(),
      question: newQuestion.trim(),
    };
    onAddCustomPrompt(p);
    setSelectedId(p.id);
    setNewTitle('');
    setNewQuestion('');
    setShowAddPrompt(false);
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            06 · נף (2003a/b) · Ferrari et al. (2019) · יונג (1951/1959, מסגרת פרשנית ללא RCT)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            חמלה עצמית ועבודת צל
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            תרגול שלושת עמודי החמלה של נף (נתמך ב-RCT ומטא-אנליזות; אפקט מתון יותר בתרגול עצמי
            אונליין — Póka et al., 2024) לצד חקר טריגרים והשלכות כמסגרת פסיכודינמית/סמלית משלימה.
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
        {/* Prompt Library */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-[#F2EFE9] p-1">
              {[
                { id: 'all', label: 'הכול' },
                { id: 'self-compassion', label: 'חמלה עצמית' },
                { id: 'shadow-work', label: 'עבודת צל' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setFilterType(t.id as 'all' | 'self-compassion' | 'shadow-work')
                  }
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    filterType === t.id
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-[#57534E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowAddPrompt((v) => !v)}
              className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-medium text-[#1E4D3B] hover:underline whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>הוסיפי ({combinedPrompts.length}/20 אישי)</span>
            </button>
          </div>

          {showAddPrompt && (
            <form
              onSubmit={handleAddPrompt}
              className="space-y-3 rounded-xl border border-[#E5E0D8] bg-white p-4"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="כותרת"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="שאלת עומק"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-[#1E4D3B] px-3.5 py-1.5 text-xs font-medium text-white"
              >
                שמרי שאלה
              </button>
            </form>
          )}

          <div className="divide-y divide-[#E5E0D8] rounded-xl border border-[#E5E0D8] bg-white">
            {filteredPrompts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full p-4 text-right transition-colors ${
                  selectedId === p.id ? 'bg-[#F2EFE9]' : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <p className="text-xs text-[#57534E]">{p.subtitle}</p>
                <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">{p.title}</p>
              </button>
            ))}
          </div>
        </div>

        {/* 3-Pillar Guided Reflection Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 lg:col-span-7"
        >
          <div className="border-b border-[#E5E0D8] pb-4 space-y-1.5">
            <p className="text-xs text-[#57534E]">{activePrompt.subtitle}</p>
            <h3 className="font-editorial text-2xl font-bold text-[#1C1917]">
              {activePrompt.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E]">{activePrompt.prompt}</p>
          </div>

          {activePrompt.type === 'self-compassion' && (
            <div className="rounded-lg border border-[#8B5E34]/25 bg-[#FAF9F6] px-4 py-3 text-xs leading-relaxed text-[#57534E] space-y-1">
              <p className="font-semibold text-[#1C1917]">
                הכרה בתופעת Backdraft (Germer &amp; Neff, 2015)
              </p>
              <p>
                לעיתים, במיוחד מול ביקורת עצמית חריפה או זיכרונות פגיעים, מפגש עם חום וחמלה עצמית
                עשוי להציף זמנית כעס או אבל. אם עולה הצפה — עצרי, עברי לנשיפה איטית או לקרקוע חושי
                במודול 04, וחזרי בקצב איטי ומווסת יותר.
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="comp-mindful" className="block text-sm font-medium text-[#1C1917]">
              {activePrompt.type === 'shadow-work'
                ? '1. הטריגר או ההשלכה (מה עורר בך תגובה חריפה או בלט אצל האחר?)'
                : '1. קשיבות מאוזנת (תיאור הכאב בלי להקטין ובלי להעצים)'}
            </label>
            <textarea
              id="comp-mindful"
              rows={3}
              value={mindfulObservation}
              onChange={(e) => setMindfulObservation(e.target.value)}
              placeholder={
                activePrompt.type === 'shadow-work'
                  ? 'תארי את הסיטואציה או ההתנהגות שעוררו תגובה חזקה...'
                  : 'מה כואב או מעורר בך ביקורת עצמית כרגע?'
              }
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="comp-humanity" className="block text-sm font-medium text-[#1C1917]">
              {activePrompt.type === 'shadow-work'
                ? '2. החלק המוסתר או הצורך הסמוי (איזה צורך או איכות ביקשו הכרה?)'
                : '2. אנושיות משותפת (איך הקושי הזה מחבר לחוויה האנושית המשותפת?)'}
            </label>
            <textarea
              id="comp-humanity"
              rows={2}
              value={commonHumanity}
              onChange={(e) => setCommonHumanity(e.target.value)}
              placeholder={
                activePrompt.type === 'shadow-work'
                  ? 'איזו תכונה, גבול או כמיהה אותנטית התעוררו מתחת לפני השטח...'
                  : 'רבות חוות רגע כזה של טעות, עומס או פגיעות...'
              }
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="comp-kind" className="block text-sm font-medium text-[#1C1917]">
              {activePrompt.type === 'shadow-work'
                ? '3. אינטגרציה וביטוי מאוזן (איך תתני לצורך הזה מקום בריא בחייך?)'
                : '3. טוב-לב עצמי / תובנה מחבקת (מה היית אומרת לחברה טובה במצב הזה?)'}
            </label>
            <textarea
              id="comp-kind"
              rows={3}
              value={kindResponse}
              onChange={(e) => setKindResponse(e.target.value)}
              placeholder={
                activePrompt.type === 'shadow-work'
                  ? 'נסחי לעצמך משפט אינטגרציה בהיר, ללא שיפוטיות...'
                  : 'כתבי לעצמך משפט תמיכה כן, בגובה העיניים...'
              }
              className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-3 text-sm focus:border-[#1E4D3B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              disabled={!mindfulObservation.trim() && !kindResponse.trim()}
              className="w-full sm:w-auto min-h-[44px] rounded-lg bg-[#1E4D3B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#163A2C] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              {activePrompt.type === 'shadow-work' ? 'שמרי עבודת צל' : 'שמרי תרגול חמלה'}
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-[#1E4D3B]">התרגול נשמר ביומן</span>
            )}
          </div>
        </form>
      </div>

      {/* Saved Compassion Entries */}
      {entries.length > 0 && (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4">
          <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
            רשומות חמלה ועבודת צל ({entries.length})
          </h3>
          <div className="divide-y divide-[#E5E0D8]">
            {entries.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1C1917]">
                    {item.promptTitle} ·{' '}
                    <span className="font-normal text-[#57534E]">
                      {new Date(item.createdAt).toLocaleDateString('he-IL')}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(item.id)}
                    aria-label="מחיקת רשומה"
                    className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {item.mindfulObservation && (
                  <p className="text-sm text-[#57534E]">
                    {item.type === 'shadow-work' ? 'טריגר / השלכה: ' : 'תצפית: '}
                    {item.mindfulObservation}
                  </p>
                )}
                {item.kindResponse && (
                  <p className="text-sm text-[#1E4D3B]">
                    {item.type === 'shadow-work' ? 'אינטגרציה: ' : 'מענה מיטיב: '}
                    {item.kindResponse}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
