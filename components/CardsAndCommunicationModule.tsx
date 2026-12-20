'use client';

import React, { useState } from 'react';
import { Bookmark, BookOpen, Check, Copy, Plus, Shuffle, Trash2 } from 'lucide-react';
import { DBT_FAST_SKILLS, DBT_GIVE_SKILLS, REFLECTION_CARDS } from '@/lib/journal-data';
import { CustomPrompt, DearManScript } from '@/lib/journal-types';

interface CardsAndCommunicationModuleProps {
  favoriteCardIds: string[];
  scripts: DearManScript[];
  customPrompts: CustomPrompt[];
  onToggleFavoriteCard: (id: string) => void;
  onAddScript: (script: DearManScript) => void;
  onDeleteScript: (id: string) => void;
  onAddCustomCard: (card: CustomPrompt) => void;
  onViewResearch?: () => void;
}

export default function CardsAndCommunicationModule({
  favoriteCardIds,
  scripts,
  customPrompts,
  onToggleFavoriteCard,
  onAddScript,
  onDeleteScript,
  onAddCustomCard,
  onViewResearch,
}: CardsAndCommunicationModuleProps) {
  const allCards = [
    ...REFLECTION_CARDS,
    ...customPrompts
      .filter((p) => p.module === 'cards')
      .map((p) => ({
        id: p.id,
        category: p.category || 'קלף אישי',
        title: p.title,
        question: p.question,
        followUp: p.followUp || 'בחרי פעולה קטנה אחת שנגזרת מההתבוננות הזו.',
      })),
  ];

  const categories = ['הכול', ...Array.from(new Set(allCards.map((c) => c.category)))];
  const [selectedCategory, setSelectedCategory] = useState('הכול');
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardQuestion, setNewCardQuestion] = useState('');
  const [newCardFollowUp, setNewCardFollowUp] = useState('');

  const visibleCards =
    selectedCategory === 'הכול'
      ? allCards
      : allCards.filter((c) => c.category === selectedCategory);
  const currentCard = visibleCards[activeCardIndex % visibleCards.length] ?? allCards[0];
  const isFavorite = favoriteCardIds.includes(currentCard.id);

  // DEAR MAN State
  const [recipient, setRecipient] = useState('');
  const [describe, setDescribe] = useState('');
  const [express, setExpress] = useState('');
  const [assert, setAssert] = useState('');
  const [reinforce, setReinforce] = useState('');
  const [mindfulAnchor, setMindfulAnchor] = useState('');
  const [appearConfident, setAppearConfident] = useState('');
  const [negotiate, setNegotiate] = useState('');
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [conversationGoal, setConversationGoal] = useState<'goal' | 'relationship' | 'selfRespect'>('goal');
  const [checkedGive, setCheckedGive] = useState<string[]>([]);
  const [checkedFast, setCheckedFast] = useState<string[]>([]);

  const toggleGiveItem = (code: string) => {
    setCheckedGive((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const toggleFastItem = (code: string) => {
    setCheckedFast((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const compiledScript = [
    describe ? `${describe.trim()}` : '',
    express ? `${express.trim()}` : '',
    assert ? `${assert.trim()}` : '',
    reinforce ? `${reinforce.trim()}` : '',
    negotiate ? `${negotiate.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleDrawRandom = () => {
    const nextIdx = (activeCardIndex + 1) % visibleCards.length;
    setActiveCardIndex(nextIdx);
  };

  const handleCopyScript = async () => {
    if (!compiledScript) return;
    try {
      await navigator.clipboard.writeText(compiledScript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleSaveScript = (e: React.FormEvent) => {
    e.preventDefault();
    if (!describe.trim() && !assert.trim()) return;
    onAddScript({
      id: `dm-${Date.now()}`,
      createdAt: new Date().toISOString(),
      recipient: recipient.trim() || 'שיחה חשובה',
      describe: describe.trim(),
      express: express.trim(),
      assert: assert.trim(),
      reinforce: reinforce.trim(),
      mindfulAnchor: mindfulAnchor.trim(),
      appearConfident: appearConfident.trim() || undefined,
      negotiate: negotiate.trim(),
    });
    setRecipient('');
    setDescribe('');
    setExpress('');
    setAssert('');
    setReinforce('');
    setMindfulAnchor('');
    setAppearConfident('');
    setNegotiate('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim() || !newCardQuestion.trim()) return;
    onAddCustomCard({
      id: `cust-card-${Date.now()}`,
      module: 'cards',
      category: 'קלף אישי',
      title: newCardTitle.trim(),
      question: newCardQuestion.trim(),
      followUp: newCardFollowUp.trim() || undefined,
    });
    setSelectedCategory('הכול');
    setActiveCardIndex(allCards.length);
    setNewCardTitle('');
    setNewCardQuestion('');
    setNewCardFollowUp('');
    setShowAddCard(false);
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            07 · חפיסת קלפי התבוננות · מרשה לינהן (2015) — תקשורת אסרטיבית בת 7 שלבים (DEAR MAN)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            קלפי עומק ותסריט שיחה אסרטיבית (DEAR MAN)
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            שליפת קלף מיקוד יומי והפיכת תובנה לתקשורת ישירה, ברורה ומכבדת בשיחות מאתגרות — כולל
            שבעת השלבים הרשמיים (D, E, A, R, M, A, N).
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
        {/* Interactive Reflection Card Deck */}
        <div className="space-y-5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
              מאגר אישי ({allCards.length}/20 קלפים)
            </h3>
            <div className="flex items-center gap-2">
              {allCards.length < 20 && (
                <button
                  type="button"
                  onClick={() => setShowAddCard((v) => !v)}
                  className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-medium text-[#1E4D3B] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>הוסיפי קלף</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleDrawRandom}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>שלפי קלף הבא</span>
              </button>
            </div>
          </div>

          {showAddCard && (
            <form
              onSubmit={handleCreateCard}
              className="space-y-3 rounded-xl border border-[#E5E0D8] bg-white p-4"
            >
              <input
                type="text"
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                placeholder="כותרת הקלף האישי"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={newCardQuestion}
                onChange={(e) => setNewCardQuestion(e.target.value)}
                placeholder="שאלת ההתבוננות"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newCardFollowUp}
                onChange={(e) => setNewCardFollowUp(e.target.value)}
                placeholder="צעד המשך מוצע (רשות)"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-[#1E4D3B] px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  שמרי לחפיסה
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCard(false)}
                  className="min-h-[40px] px-2 text-xs text-[#57534E]"
                >
                  ביטול
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveCardIndex(0);
                }}
                className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#1E4D3B] text-white'
                    : 'bg-[#F2EFE9] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex min-h-[300px] flex-col justify-between rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-6">
            <div className="flex items-center justify-between text-xs text-[#57534E]">
              <span>
                {currentCard.category} ·{' '}
                <span className="font-tabular">
                  {(activeCardIndex % visibleCards.length) + 1}/{visibleCards.length}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onToggleFavoriteCard(currentCard.id)}
                aria-label="שמירת קלף למועדפים"
                className={`inline-flex min-h-[36px] items-center gap-1 text-xs font-medium ${
                  isFavorite ? 'text-[#8B5E34]' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isFavorite ? 'נשמר' : 'שמרי'}</span>
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="font-editorial text-2xl font-bold text-[#1C1917]">
                {currentCard.title}
              </h4>
              <p className="text-base leading-relaxed text-[#1C1917]">{currentCard.question}</p>
            </div>

            <div className="border-t border-[#E5E0D8] pt-4">
              <p className="text-xs font-semibold text-[#1E4D3B]">צעד המשך מוצע</p>
              <p className="mt-1 text-sm text-[#57534E]">{currentCard.followUp}</p>
            </div>
          </div>
        </div>

        {/* Conversation Goal Switcher (DEAR MAN / GIVE / FAST) + Builder */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                מהי המטרה העיקרית של השיחה?
              </h3>
              <p className="text-xs text-[#57534E]">
                שלושת כלי היעילות הבין-אישית של DBT (לינהן, 2015): בחרי את המוקד המרכזי לרגע זה.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 rounded-lg bg-[#F2EFE9] p-1">
              <button
                type="button"
                onClick={() => setConversationGoal('goal')}
                className={`min-h-[44px] rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  conversationGoal === 'goal'
                    ? 'bg-white text-[#1E4D3B] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                השגת מטרה (DEAR MAN)
              </button>
              <button
                type="button"
                onClick={() => setConversationGoal('relationship')}
                className={`min-h-[44px] rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  conversationGoal === 'relationship'
                    ? 'bg-white text-[#1E4D3B] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                שמירה על הקשר (GIVE)
              </button>
              <button
                type="button"
                onClick={() => setConversationGoal('selfRespect')}
                className={`min-h-[44px] rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  conversationGoal === 'selfRespect'
                    ? 'bg-white text-[#1E4D3B] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                כבוד עצמי וגבולות (FAST)
              </button>
            </div>

            {conversationGoal === 'goal' && (
              <p className="rounded-lg bg-[#FAF9F6] border border-[#E5E0D8] px-3.5 py-2.5 text-xs leading-relaxed text-[#57534E]">
                <span className="font-semibold text-[#1E4D3B]">DEAR MAN מומלץ עכשיו: </span>
                כשהמטרה היא לבקש שינוי ברור, להציב גבול או לנהל משא ומתן — מלאי את 7 השלבים שלמטה.
              </p>
            )}

            {conversationGoal === 'relationship' && (
              <div className="space-y-3 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1E4D3B]">
                    צ׳ק-ליסט GIVE — שמירה על חיבור וכבוד הדדי ({checkedGive.length}/{DBT_GIVE_SKILLS.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => setCheckedGive([])}
                    className="text-xs text-[#57534E] hover:text-[#1C1917]"
                  >
                    איפוס
                  </button>
                </div>
                <div className="divide-y divide-[#E5E0D8]">
                  {DBT_GIVE_SKILLS.map((skill) => {
                    const done = checkedGive.includes(skill.code);
                    return (
                      <button
                        key={skill.code}
                        type="button"
                        onClick={() => toggleGiveItem(skill.code)}
                        className="flex min-h-[44px] w-full items-start gap-3 py-2.5 text-right"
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
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              done ? 'line-through text-[#8C857B]' : 'text-[#1C1917]'
                            }`}
                          >
                            {skill.code} — {skill.title}
                          </p>
                          <p className="text-xs text-[#57534E]">{skill.detail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {conversationGoal === 'selfRespect' && (
              <div className="space-y-3 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1E4D3B]">
                    צ׳ק-ליסט FAST — שמירה על כבוד עצמי ויושרה ({checkedFast.length}/{DBT_FAST_SKILLS.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => setCheckedFast([])}
                    className="text-xs text-[#57534E] hover:text-[#1C1917]"
                  >
                    איפוס
                  </button>
                </div>
                <div className="divide-y divide-[#E5E0D8]">
                  {DBT_FAST_SKILLS.map((skill) => {
                    const done = checkedFast.includes(skill.code);
                    return (
                      <button
                        key={skill.code}
                        type="button"
                        onClick={() => toggleFastItem(skill.code)}
                        className="flex min-h-[44px] w-full items-start gap-3 py-2.5 text-right"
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
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              done ? 'line-through text-[#8C857B]' : 'text-[#1C1917]'
                            }`}
                          >
                            {skill.code} — {skill.title}
                          </p>
                          <p className="text-xs text-[#57534E]">{skill.detail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSaveScript}
            className="space-y-4 rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6"
          >
            <div className="border-b border-[#E5E0D8] pb-3">
              <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                בונה שיחה אסרטיבית — DEAR MAN
              </h3>
              <p className="text-xs text-[#57534E]">
                ניסוח ברור של בקשה או גבול ללא התגוננות וללא האשמה.
              </p>
            </div>

          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="מול מי מתקיימת השיחה? (לדוגמה: מנהל, בת זוג, הורה)"
            className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-sm focus:border-[#1E4D3B] focus:outline-none"
          />

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                D — תיאור עובדתי (Describe)
              </label>
              <textarea
                rows={2}
                value={describe}
                onChange={(e) => setDescribe(e.target.value)}
                placeholder="כאשר השבוע הישיבות נקבעו אחרי 18:00..."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                E — ביטוי רגש (Express)
              </label>
              <textarea
                rows={2}
                value={express}
                onChange={(e) => setExpress(e.target.value)}
                placeholder="הרגשתי עומס ותסכול כי חשוב לי להיות נוכחת..."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                A — בקשה מפורשת (Assert)
              </label>
              <textarea
                rows={2}
                value={assert}
                onChange={(e) => setAssert(e.target.value)}
                placeholder="אבקש שנקבע את שיחות העדכון עד השעה 17:00."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                R — תועלת הדדית (Reinforce)
              </label>
              <textarea
                rows={2}
                value={reinforce}
                onChange={(e) => setReinforce(e.target.value)}
                placeholder="כך אוכל להגיע מרוכזת יותר ולסיים את המשימות בזמן."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                M — עוגן מיקוד מול הסחות (Mindful)
              </label>
              <textarea
                rows={2}
                value={mindfulAnchor}
                onChange={(e) => setMindfulAnchor(e.target.value)}
                placeholder="משפט לחזור אליו: ״אני מבינה, ועדיין חשוב לי ש...״"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                A — הפגנת ביטחון ונוכחות (Appear confident)
              </label>
              <textarea
                rows={2}
                value={appearConfident}
                onChange={(e) => setAppearConfident(e.target.value)}
                placeholder="טון דיבור יציב, קשר עין, ללא התנצלות מיותרת..."
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                N — הצעה למשא ומתן וגמישות (Negotiate)
              </label>
              <textarea
                rows={2}
                value={negotiate}
                onChange={(e) => setNegotiate(e.target.value)}
                placeholder="מה יעבוד עבור שנינו? (למשל פעם בשבוע בלבד או מענה בבוקר)"
                className="w-full rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] p-2.5 text-sm"
              />
            </div>
          </div>

          {compiledScript && (
            <div className="rounded-lg bg-[#F2EFE9] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1E4D3B]">תצוגת טיוטת השיחה</span>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1C1917] hover:underline"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'הועתק' : 'העתיקי טיוטה'}</span>
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#1C1917]">{compiledScript}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <button
              type="submit"
              disabled={!describe.trim() && !assert.trim()}
              className="w-full sm:w-auto min-h-[44px] rounded-lg bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#163A2C] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              שמרי תסריט שיחה
            </button>
            {savedNotice && <span className="text-xs font-medium text-[#1E4D3B]">נשמר ביומן</span>}
          </div>
          </form>
        </div>
      </div>

      {scripts.length > 0 && (
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4">
          <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
            תסריטי שיחה שמורים ({scripts.length})
          </h3>
          <div className="divide-y divide-[#E5E0D8]">
            {scripts.map((s) => (
              <div key={s.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1C1917]">{s.recipient}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteScript(s.id)}
                    aria-label="מחיקת תסריט"
                    className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-[#57534E]">
                  {[s.describe, s.express, s.assert].filter(Boolean).join(' · ')}
                </p>
                {s.appearConfident && (
                  <p className="text-xs text-[#1E4D3B]">נוכחות וביטחון: {s.appearConfident}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
