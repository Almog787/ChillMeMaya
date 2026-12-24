'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BREATHING_PROTOCOLS,
  DBT_ACCEPTS_SKILLS,
  DBT_CRISIS_SKILLS,
  DBT_IMPROVE_SKILLS,
} from '@/lib/journal-data';
import { SomaticLogEntry } from '@/lib/journal-types';

interface SomaticRegulationModuleProps {
  logs: SomaticLogEntry[];
  onAddLog: (log: SomaticLogEntry) => void;
  onDeleteLog: (id: string) => void;
  onViewResearch?: () => void;
}

const SENSORY_STEPS = [
  { count: 5, sense: 'ראייה', prompt: '5 דברים שאני רואה סביבי כרגע' },
  { count: 4, sense: 'מגע', prompt: '4 תחושות מגע פיזיות (רגליים על הרצפה, בד הבגד, טמפרטורה)' },
  { count: 3, sense: 'שמיעה', prompt: '3 צלילים שאני מבחינה בהם בחדר או בחוץ' },
  { count: 2, sense: 'ריח', prompt: '2 ריחות או ניחוחות קיימים בסביבה' },
  { count: 1, sense: 'טעם / נשימה', prompt: 'טעם אחד בפה או תחושת האוויר בנחיריים' },
];

export default function SomaticRegulationModule({
  logs,
  onAddLog,
  onDeleteLog,
  onViewResearch,
}: SomaticRegulationModuleProps) {
  const [protocolId, setProtocolId] = useState(BREATHING_PROTOCOLS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseElapsed, setPhaseElapsed] = useState(0);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [preArousal, setPreArousal] = useState(7);
  const [postArousal, setPostArousal] = useState(4);
  const [notes, setNotes] = useState('');
  const [checkedSenses, setCheckedSenses] = useState<number[]>([]);
  const [toleranceTab, setToleranceTab] = useState<'accepts' | 'improve'>('accepts');
  const [checkedAccepts, setCheckedAccepts] = useState<number[]>([]);
  const [checkedImprove, setCheckedImprove] = useState<number[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);

  const activeToleranceItems =
    toleranceTab === 'accepts' ? DBT_ACCEPTS_SKILLS : DBT_IMPROVE_SKILLS;
  const activeToleranceChecked = toleranceTab === 'accepts' ? checkedAccepts : checkedImprove;

  const toggleToleranceItem = (index: number) => {
    if (toleranceTab === 'accepts') {
      setCheckedAccepts((prev) =>
        prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
      );
    } else {
      setCheckedImprove((prev) =>
        prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
      );
    }
  };

  const protocol =
    BREATHING_PROTOCOLS.find((p) => p.id === protocolId) ?? BREATHING_PROTOCOLS[0];
  const activePhase = protocol.phases[phaseIdx] ?? protocol.phases[0];
  const phaseElapsedRef = useRef(0);
  const phaseIdxRef = useRef(0);

  useEffect(() => {
    phaseIdxRef.current = phaseIdx;
  }, [phaseIdx]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      const currentIdx = phaseIdxRef.current;
      const currentPhase = protocol.phases[currentIdx] ?? protocol.phases[0];
      const next = phaseElapsedRef.current + 0.1;
      if (next >= currentPhase.seconds) {
        phaseElapsedRef.current = 0;
        const nextPhaseIdx = (currentIdx + 1) % protocol.phases.length;
        phaseIdxRef.current = nextPhaseIdx;
        setPhaseElapsed(0);
        setPhaseIdx(nextPhaseIdx);
        if (nextPhaseIdx === 0) {
          setCyclesCompleted((c) => c + 1);
        }
      } else {
        phaseElapsedRef.current = next;
        setPhaseElapsed(next);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, protocol.phases]);

  const handleSelectProtocol = (id: string) => {
    setProtocolId(id);
    setIsPlaying(false);
    phaseIdxRef.current = 0;
    phaseElapsedRef.current = 0;
    setPhaseIdx(0);
    setPhaseElapsed(0);
    setCyclesCompleted(0);
  };

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog({
      id: `som-${Date.now()}`,
      createdAt: new Date().toISOString(),
      protocolName: protocol.name,
      cyclesCompleted: Math.max(cyclesCompleted, 1),
      preArousal,
      postArousal,
      notes: notes.trim(),
    });
    setNotes('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const toggleSense = (count: number) => {
    setCheckedSenses((prev) =>
      prev.includes(count) ? prev.filter((c) => c !== count) : [...prev, count]
    );
  };

  const remainingPhaseSeconds = Math.max(0, activePhase.seconds - phaseElapsed).toFixed(1);

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#57534E]">
            04 · בלבן, הוברמן ועמיתים (סטנפורד 2023) · מרשה לינהן (DBT TIPP & STOP)
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            ויסות סומטי, נשימה מונחית ומיומנויות DBT
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            כאשר העוררות הגופנית גבוהה, ויסות מלמטה-למעלה דרך הנשימה, הטמפרטורה והחושים מרגיע את
            מערכת העצבים מהר יותר מניתוח מחשבתי בלבד.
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
        {/* Interactive Breathwork Pacer */}
        <div className="space-y-6 rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap gap-2">
            {BREATHING_PROTOCOLS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectProtocol(item.id)}
                className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  protocolId === item.id
                    ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                    : 'border-[#E5E0D8] bg-[#FAF9F6] text-[#1C1917] hover:border-[#1E4D3B]/50'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs text-[#57534E]">{protocol.source}</p>
            <p className="text-sm leading-relaxed text-[#1C1917]">{protocol.description}</p>
            <p className="rounded-lg bg-[#F2EFE9]/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#57534E]">
              {protocol.evidenceNote}
            </p>
          </div>

          {/* Breathing Circle Canvas */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E0D8] bg-[#FAF9F6] py-10 px-4 space-y-6">
            <div className="relative flex h-44 w-44 items-center justify-center">
              <motion.div
                aria-hidden="true"
                animate={{
                  scale: isPlaying ? activePhase.scale * 1.18 : 1,
                  opacity: isPlaying ? 0.35 : 0.14,
                }}
                transition={{
                  duration: isPlaying ? Math.max(0.4, activePhase.seconds) : 0.4,
                  ease: [0.37, 0, 0.63, 1],
                }}
                className="absolute h-28 w-28 rounded-full bg-[#1E4D3B]/15"
              />
              <motion.div
                animate={{
                  scale: isPlaying ? activePhase.scale : 1,
                }}
                transition={{
                  duration: isPlaying ? Math.max(0.4, activePhase.seconds) : 0.3,
                  ease: [0.37, 0, 0.63, 1],
                }}
                className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#1E4D3B] bg-[#1E4D3B]/10"
              >
                <span className="font-tabular text-lg font-bold text-[#1E4D3B]">
                  {remainingPhaseSeconds} ש׳
                </span>
              </motion.div>
            </div>

            <div className="text-center space-y-1">
              <p className="font-editorial text-2xl font-bold text-[#1C1917]">
                {activePhase.label}
              </p>
              <p className="text-sm text-[#57534E]">{activePhase.instruction}</p>
              <p className="font-tabular text-xs text-[#57534E] pt-1">
                מחזורים שהושלמו: {cyclesCompleted}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#163A2C] transition-colors"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>השהי</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>התחילי תרגול</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  phaseIdxRef.current = 0;
                  phaseElapsedRef.current = 0;
                  setPhaseIdx(0);
                  setPhaseElapsed(0);
                  setCyclesCompleted(0);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D6CFC5] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>איפוס</span>
              </button>
            </div>
          </div>

          {/* Save Session Form */}
          <form onSubmit={handleSaveSession} className="space-y-4 border-t border-[#E5E0D8] pt-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="som-pre">עוררות / מתח לפני התרגול</label>
                  <span className="font-tabular font-semibold">{preArousal}/10</span>
                </div>
                <input
                  id="som-pre"
                  type="range"
                  min={1}
                  max={10}
                  value={preArousal}
                  onChange={(e) => setPreArousal(Number(e.target.value))}
                  className="w-full accent-[#8B5E34]"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="som-post">עוררות / מתח אחרי התרגול</label>
                  <span className="font-tabular font-semibold">{postArousal}/10</span>
                </div>
                <input
                  id="som-post"
                  type="range"
                  min={1}
                  max={10}
                  value={postArousal}
                  onChange={(e) => setPostArousal(Number(e.target.value))}
                  className="w-full accent-[#1E4D3B]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="מה השתנה בנשימה או בכתפיים?"
                className="flex-1 min-h-[44px] rounded-lg border border-[#D6CFC5] bg-[#FAF9F6] px-3.5 py-2 text-sm focus:border-[#1E4D3B] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-lg bg-[#1E4D3B] px-5 py-2 text-sm font-medium text-white hover:bg-[#163A2C] whitespace-nowrap shrink-0"
              >
                תעדי תרגול
              </button>
            </div>
            {savedNotice && (
              <p className="text-xs font-medium text-[#1E4D3B]">התרגול הסומטי תועד בהצלחה</p>
            )}
          </form>
        </div>

        {/* 5-4-3-2-1 Sensory Grounding + DBT Skills */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                  קרקוע חושי 5-4-3-2-1
                </h3>
                <button
                  type="button"
                  onClick={() => setCheckedSenses([])}
                  className="text-xs text-[#57534E] hover:text-[#1C1917]"
                >
                  איפוס
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[#57534E]">
                פרקטיקת קשב קלינית נפוצה בסיכון נמוך (ללא ניסוי אקראי מבוקר ייעודי המאמת את
                5-4-3-2-1 כפרוטוקול עצמאי).
              </p>
            </div>
            <div className="divide-y divide-[#E5E0D8]">
              {SENSORY_STEPS.map((step) => {
                const done = checkedSenses.includes(step.count);
                return (
                  <button
                    key={step.count}
                    type="button"
                    onClick={() => toggleSense(step.count)}
                    className="flex w-full items-start gap-3 py-3 text-right transition-colors hover:bg-[#FAF9F6]"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        done
                          ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                          : 'border-[#D6CFC5] bg-white'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#1E4D3B]">
                        <span className="font-tabular">{step.count}</span> · {step.sense}
                      </p>
                      <p
                        className={`text-sm ${
                          done ? 'line-through text-[#8C857B]' : 'text-[#1C1917]'
                        }`}
                      >
                        {step.prompt}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DBT Crisis Cards */}
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-5">
            {DBT_CRISIS_SKILLS.map((group) => (
              <div key={group.group} className="space-y-3">
                <h3 className="font-editorial text-lg font-bold text-[#1C1917]">{group.group}</h3>
                {'safetyNote' in group && group.safetyNote && (
                  <p className="rounded-lg border border-[#8B5E34]/30 bg-[#FAF9F6] px-3.5 py-2.5 text-xs leading-relaxed text-[#57534E]">
                    {group.safetyNote}
                  </p>
                )}
                <div className="space-y-2.5">
                  {group.items.map((item, idx) => (
                    <div key={`${item.code}-${idx}`} className="flex items-start gap-3 text-sm">
                      <span className="font-tabular mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#E5E0D8] bg-[#FAF9F6] text-xs font-bold text-[#1E4D3B]">
                        {item.code}
                      </span>
                      <div>
                        <p className="font-semibold text-[#1C1917]">{item.title}</p>
                        <p className="text-xs leading-relaxed text-[#57534E]">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive DBT ACCEPTS & IMPROVE Checklists */}
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                  עמידות במצוקה · ACCEPTS ו-IMPROVE
                </h3>
                <p className="text-xs text-[#57534E] mt-0.5">
                  מיומנויות DBT מוכרות (לינהן, 2015) לסיכון נמוך ולוויסות רגשי רגעי.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  toleranceTab === 'accepts' ? setCheckedAccepts([]) : setCheckedImprove([])
                }
                className="min-h-[36px] text-xs text-[#57534E] hover:text-[#1C1917]"
              >
                איפוס
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#F2EFE9] p-1">
              <button
                type="button"
                onClick={() => setToleranceTab('accepts')}
                className={`relative min-h-[44px] rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  toleranceTab === 'accepts'
                    ? 'text-[#1E4D3B]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {toleranceTab === 'accepts' && (
                  <motion.span
                    layoutId="dbt-tolerance-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-white shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  ACCEPTS · הסחה ({checkedAccepts.length}/{DBT_ACCEPTS_SKILLS.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setToleranceTab('improve')}
                className={`relative min-h-[44px] rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  toleranceTab === 'improve'
                    ? 'text-[#1E4D3B]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {toleranceTab === 'improve' && (
                  <motion.span
                    layoutId="dbt-tolerance-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-white shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  IMPROVE · שיפור הרגע ({checkedImprove.length}/{DBT_IMPROVE_SKILLS.length})
                </span>
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={toleranceTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="divide-y divide-[#E5E0D8]"
              >
              {activeToleranceItems.map((item, idx) => {
                const done = activeToleranceChecked.includes(idx);
                return (
                  <button
                    key={`${toleranceTab}-${item.code}-${idx}`}
                    type="button"
                    onClick={() => toggleToleranceItem(idx)}
                    className="flex min-h-[44px] w-full items-start gap-3 py-3 text-right transition-colors hover:bg-[#FAF9F6]"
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
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-tabular text-xs font-bold text-[#1E4D3B]">
                          {item.code}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            done ? 'line-through text-[#8C857B]' : 'text-[#1C1917]'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#57534E]">{item.detail}</p>
                    </div>
                  </button>
                );
              })}
              </motion.div>
            </AnimatePresence>
          </div>

          {logs.length > 0 && (
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-3">
              <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
                תרגולים אחרונים ({logs.length})
              </h3>
              <div className="divide-y divide-[#E5E0D8]">
                {logs.slice(0, 5).map((l) => (
                  <div key={l.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-semibold text-[#1C1917]">{l.protocolName}</span>
                      <span className="text-[#57534E]">
                        {' '}
                        · עוררות {l.preArousal} ← {l.postArousal}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(l.id)}
                      aria-label="מחיקת תיעוד"
                      className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-lg text-[#8C857B] hover:text-[#9A3412]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
