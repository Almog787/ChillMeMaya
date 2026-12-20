import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { JournalState } from './journal-types';

function rtlParagraph(
  text: string,
  options?: {
    bold?: boolean;
    italics?: boolean;
    size?: number;
    color?: string;
    heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel];
    spacingBefore?: number;
    spacingAfter?: number;
  }
): Paragraph {
  return new Paragraph({
    heading: options?.heading,
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    spacing: {
      before: options?.spacingBefore ?? 80,
      after: options?.spacingAfter ?? 120,
    },
    children: [
      new TextRun({
        text,
        bold: options?.bold,
        italics: options?.italics,
        size: options?.size ?? 22,
        color: options?.color ?? '1C1917',
        font: 'Arial',
        rightToLeft: true,
      }),
    ],
  });
}

function sectionHeader(title: string): Paragraph {
  return rtlParagraph(title, {
    bold: true,
    size: 30,
    color: '1E4D3B',
    heading: HeadingLevel.HEADING_2,
    spacingBefore: 280,
    spacingAfter: 140,
  });
}

function subHeader(title: string): Paragraph {
  return rtlParagraph(title, {
    bold: true,
    size: 24,
    color: '1C1917',
    heading: HeadingLevel.HEADING_3,
    spacingBefore: 180,
    spacingAfter: 80,
  });
}

export type WordDateRange = 'all' | '7d' | '30d';
export type WordExportModuleKey =
  | 'daily'
  | 'expressive'
  | 'cbt'
  | 'somatic'
  | 'act'
  | 'compassion'
  | 'cards'
  | 'habits';

export interface WordExportOptions {
  modules: WordExportModuleKey[];
  dateRange: WordDateRange;
}

export const WORD_EXPORT_MODULE_LABELS: Array<{ id: WordExportModuleKey; label: string }> = [
  { id: 'daily', label: '01. צ׳ק-אין יומי' },
  { id: 'expressive', label: '02. כתיבה אקספרסיבית' },
  { id: 'cbt', label: '03. תיעוד מחשבות CBT' },
  { id: 'somatic', label: '04. ויסות סומטי ונשימה' },
  { id: 'act', label: '05. מצפן ערכים ACT' },
  { id: 'compassion', label: '06. חמלה עצמית ועבודת צל' },
  { id: 'cards', label: '07. תסריטי DEAR MAN' },
  { id: 'habits', label: '08. הרגלים וטריגרים' },
];

function isWithinRange(isoOrDate: string, range: WordDateRange): boolean {
  if (range === 'all') return true;
  const ts = new Date(isoOrDate).getTime();
  if (Number.isNaN(ts)) return true;
  const days = range === '7d' ? 7 : 30;
  return Date.now() - ts <= days * 24 * 60 * 60 * 1000;
}

function getFilteredData(state: JournalState, options: WordExportOptions) {
  const { modules, dateRange } = options;
  return {
    daily: modules.includes('daily')
      ? state.dailyCheckins.filter((d) => isWithinRange(d.createdAt || d.date, dateRange))
      : [],
    expressive: modules.includes('expressive')
      ? state.expressiveEntries.filter((e) => isWithinRange(e.createdAt || e.date, dateRange))
      : [],
    cbt: modules.includes('cbt')
      ? state.cbtRecords.filter((c) => isWithinRange(c.createdAt, dateRange))
      : [],
    somatic: modules.includes('somatic')
      ? state.somaticLogs.filter((s) => isWithinRange(s.createdAt, dateRange))
      : [],
    act: modules.includes('act') ? state.actDomains : [],
    compassion: modules.includes('compassion')
      ? state.compassionEntries.filter((c) => isWithinRange(c.createdAt, dateRange))
      : [],
    cards: modules.includes('cards')
      ? state.dearManScripts.filter((s) => isWithinRange(s.createdAt, dateRange))
      : [],
    triggers: modules.includes('habits')
      ? state.triggerLogs.filter((t) => isWithinRange(t.createdAt, dateRange))
      : [],
    habits: modules.includes('habits') ? state.habits : [],
  };
}

export function countMatchingWordRecords(
  state: JournalState,
  options: WordExportOptions
): number {
  const filtered = getFilteredData(state, options);
  const noteEntries =
    filtered.daily.length +
    filtered.expressive.length +
    filtered.cbt.length +
    filtered.somatic.length +
    filtered.compassion.length +
    filtered.cards.length +
    filtered.triggers.length;

  const hasActSelected = options.modules.includes('act') && noteEntries > 0;
  const hasHabitsChecks =
    options.modules.includes('habits') &&
    filtered.habits.some((h) => h.completedDates.length > 0);

  if (noteEntries > 0) return noteEntries;
  if (hasHabitsChecks) return filtered.habits.filter((h) => h.completedDates.length > 0).length;
  if (hasActSelected) return filtered.act.length;
  // Allow exporting ACT specifically if user explicitly selected ONLY 'act'
  if (options.modules.length === 1 && options.modules[0] === 'act') return state.actDomains.length;
  return 0;
}

export async function exportNotesToWordDocx(
  state: JournalState,
  optionsOrScope: WordExportOptions | 'all' | 'expressive' | 'cbt' = 'all'
): Promise<boolean> {
  const options: WordExportOptions =
    typeof optionsOrScope === 'string'
      ? {
          modules:
            optionsOrScope === 'all'
              ? ['daily', 'expressive', 'cbt', 'somatic', 'act', 'compassion', 'cards', 'habits']
              : [optionsOrScope],
          dateRange: 'all',
        }
      : optionsOrScope;

  if (countMatchingWordRecords(state, options) === 0) {
    return false;
  }

  const filtered = getFilteredData(state, options);
  const children: Paragraph[] = [];

  const rangeLabel =
    options.dateRange === '7d'
      ? '7 הימים האחרונים'
      : options.dateRange === '30d'
        ? '30 הימים האחרונים'
        : 'כל הזמנים';

  children.push(
    rtlParagraph('היומן של מאיה שקד — סיכום פתקים ורשומות', {
      bold: true,
      size: 38,
      color: '1E4D3B',
      heading: HeadingLevel.HEADING_1,
      spacingBefore: 0,
      spacingAfter: 120,
    })
  );

  const metaLine = [
    state.userName ? `פרופיל: ${state.userName}` : '',
    `טווח: ${rangeLabel}`,
    `תאריך הפקה: ${new Date().toLocaleDateString('he-IL')}`,
  ]
    .filter(Boolean)
    .join(' · ');

  children.push(
    rtlParagraph(metaLine, {
      size: 20,
      color: '57534E',
      spacingBefore: 0,
      spacingAfter: 240,
    })
  );

  if (options.modules.includes('daily') && filtered.daily.length > 0) {
    children.push(sectionHeader(`צ׳ק-אין יומי ופתקי בוקר/ערב (${filtered.daily.length})`));
    for (const item of filtered.daily) {
      children.push(
        subHeader(`${item.date} · ${item.emotion} (עוצמה ${item.intensity}/10, אנרגיה ${item.energy}/10)`)
      );
      if (item.emotionNuance) {
        children.push(rtlParagraph(`ניואנס רגשי מדויק: ${item.emotionNuance}`));
      }
      if (item.bodyLocation) {
        children.push(rtlParagraph(`תחושה בגוף: ${item.bodyLocation}`));
      }
      if (item.intention) {
        children.push(rtlParagraph(`כוונה יומית: ${item.intention}`));
      }
      if (item.fallbackIntention) {
        children.push(rtlParagraph(`תוכנית גיבוי (אם לא הצלחתי): ${item.fallbackIntention}`));
      }
      const goods = item.threeGoodThings.filter(Boolean);
      if (goods.length > 0) {
        children.push(rtlParagraph(`שלושה דברים טובים: ${goods.join(' | ')}`));
      }
      if (item.goodThingsMyPart) {
        children.push(rtlParagraph(`מה היה החלק שלי בכך: ${item.goodThingsMyPart}`));
      }
      if (item.note) {
        children.push(rtlParagraph(`פתק אישי: ${item.note}`));
      }
    }
  }

  if (options.modules.includes('expressive') && filtered.expressive.length > 0) {
    children.push(
      sectionHeader(`כתיבה אקספרסיבית — פרוטוקול פנבייקר (${filtered.expressive.length})`)
    );
    for (const exp of filtered.expressive) {
      children.push(
        subHeader(`${exp.date} — ${exp.promptTitle} (${exp.wordCount} מילים)`)
      );
      children.push(
        rtlParagraph(`מדד תחושה: לפני ${exp.preMood}/10 | אחרי ${exp.postMood}/10`, {
          size: 20,
          color: '57534E',
        })
      );
      for (const para of exp.content.split(/\n+/)) {
        if (para.trim()) children.push(rtlParagraph(para.trim()));
      }
    }
  }

  if (options.modules.includes('cbt') && filtered.cbt.length > 0) {
    children.push(sectionHeader(`תיעוד מחשבות CBT (${filtered.cbt.length})`));
    for (const rec of filtered.cbt) {
      children.push(
        subHeader(
          `${new Date(rec.createdAt).toLocaleDateString('he-IL')} — ${rec.emotion} (${rec.initialIntensity}% ← ${rec.finalIntensity}%)`
        )
      );
      children.push(rtlParagraph(`אירוע מפעיל: ${rec.situation}`));
      children.push(rtlParagraph(`מחשבה אוטומטית: ${rec.automaticThought}`));
      if (rec.distortions.length > 0) {
        children.push(rtlParagraph(`עיוותי חשיבה: ${rec.distortions.join(', ')}`));
      }
      if (rec.evidenceFor) {
        children.push(rtlParagraph(`ראיות בעד: ${rec.evidenceFor}`));
      }
      if (rec.evidenceAgainst) {
        children.push(rtlParagraph(`ראיות נגד: ${rec.evidenceAgainst}`));
      }
      if (rec.balancedThought) {
        children.push(rtlParagraph(`מחשבה מאוזנת: ${rec.balancedThought}`, { bold: true }));
      }
      if (rec.behavioralExperiment) {
        children.push(rtlParagraph(`שלב 8 · ניסוי התנהגותי: ${rec.behavioralExperiment}`));
      }
      if (rec.experimentPrediction) {
        children.push(rtlParagraph(`ניבוי לבדיקה: ${rec.experimentPrediction}`));
      }
      if (rec.experimentOutcome) {
        children.push(rtlParagraph(`מה קרה בפועל: ${rec.experimentOutcome}`));
      }
    }
  }

  if (options.modules.includes('somatic') && filtered.somatic.length > 0) {
    children.push(sectionHeader(`תרגולי ויסות סומטי ונשימה (${filtered.somatic.length})`));
    for (const log of filtered.somatic) {
      children.push(
        subHeader(
          `${new Date(log.createdAt).toLocaleDateString('he-IL')} — ${log.protocolName} (${log.cyclesCompleted} מחזורים)`
        )
      );
      children.push(
        rtlParagraph(`מדד עוררות: לפני ${log.preArousal}/10 | אחרי ${log.postArousal}/10`)
      );
      if (log.notes) children.push(rtlParagraph(`הערות גוף: ${log.notes}`));
    }
  }

  if (options.modules.includes('compassion') && filtered.compassion.length > 0) {
    children.push(sectionHeader(`חמלה עצמית ועבודת צל (${filtered.compassion.length})`));
    for (const comp of filtered.compassion) {
      children.push(
        subHeader(`${new Date(comp.createdAt).toLocaleDateString('he-IL')} — ${comp.promptTitle}`)
      );
      if (comp.mindfulObservation) {
        children.push(rtlParagraph(`קשיבות מאוזנת: ${comp.mindfulObservation}`));
      }
      if (comp.commonHumanity) {
        children.push(rtlParagraph(`אנושיות משותפת: ${comp.commonHumanity}`));
      }
      if (comp.kindResponse) {
        children.push(rtlParagraph(`מענה מיטיב: ${comp.kindResponse}`));
      }
    }
  }

  if (options.modules.includes('cards') && filtered.cards.length > 0) {
    children.push(sectionHeader(`תסריטי תקשורת DEAR MAN (${filtered.cards.length})`));
    for (const s of filtered.cards) {
      children.push(subHeader(s.recipient));
      const body = [s.describe, s.express, s.assert, s.reinforce, s.negotiate]
        .filter(Boolean)
        .join(' ');
      if (body) children.push(rtlParagraph(body));
      if (s.mindfulAnchor) children.push(rtlParagraph(`M — עוגן מיקוד: ${s.mindfulAnchor}`));
      if (s.appearConfident) children.push(rtlParagraph(`A — נוכחות וביטחון: ${s.appearConfident}`));
    }
  }

  if (options.modules.includes('habits') && (filtered.triggers.length > 0 || filtered.habits.some((h) => h.completedDates.length > 0))) {
    if (filtered.triggers.length > 0) {
      children.push(sectionHeader(`יומן טריגרים (${filtered.triggers.length})`));
      for (const t of filtered.triggers) {
        children.push(subHeader(`${t.trigger} (יעילות ${t.outcomeRating}/5)`));
        if (t.reaction) children.push(rtlParagraph(`תגובה: ${t.reaction}`));
        if (t.copingUsed) children.push(rtlParagraph(`כלי ויסות: ${t.copingUsed}`));
      }
    }
    const activeHabits = filtered.habits.filter((h) => h.completedDates.length > 0);
    if (activeHabits.length > 0) {
      children.push(sectionHeader('סיכום מעקב הרגלים'));
      for (const h of activeHabits) {
        children.push(
          rtlParagraph(`${h.title} (${h.category}) — ${h.completedDates.length} ימי ביצוע מתועדים`)
        );
      }
    }
  }

  if (options.modules.includes('act')) {
    children.push(sectionHeader('מצפן ערכים ACT'));
    if (state.selectedCoreValues && state.selectedCoreValues.length > 0) {
      children.push(
        rtlParagraph(`ערכי ליבה שנבחרו: ${state.selectedCoreValues.join(', ')}`, { bold: true })
      );
    }
    for (const d of filtered.act) {
      children.push(
        rtlParagraph(
          `${d.name}: חשיבות ${d.importance}/10 | מימוש ${d.alignment}/10 — צעד מחויב: ${d.committedAction}`
        )
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `maya-journal-notes-${options.dateRange}-${dateTag}.docx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return true;
}
