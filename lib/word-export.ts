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

export type WordExportScope = 'all' | 'expressive' | 'cbt' | 'daily' | 'compassion';

export async function exportNotesToWordDocx(
  state: JournalState,
  scope: WordExportScope = 'all'
): Promise<void> {
  const children: Paragraph[] = [];

  const titleMap: Record<WordExportScope, string> = {
    all: 'SofiPsico Journal — כל הפתקים והרשומות',
    expressive: 'SofiPsico Journal — פתקי כתיבה אקספרסיבית',
    cbt: 'SofiPsico Journal — תיעוד מחשבות CBT',
    daily: 'SofiPsico Journal — רשומות צ׳ק-אין יומי',
    compassion: 'SofiPsico Journal — פתקי חמלה עצמית ועבודת צל',
  };

  children.push(
    rtlParagraph(titleMap[scope], {
      bold: true,
      size: 38,
      color: '1E4D3B',
      heading: HeadingLevel.HEADING_1,
      spacingBefore: 0,
      spacingAfter: 120,
    })
  );

  const metaLine = [
    state.userName ? `משתמש/ת: ${state.userName}` : '',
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

  if (scope === 'all' || scope === 'daily') {
    children.push(sectionHeader(`צ׳ק-אין יומי ופתקי בוקר/ערב (${state.dailyCheckins.length})`));
    if (state.dailyCheckins.length === 0) {
      children.push(rtlParagraph('אין רשומות צ׳ק-אין שמורות עדיין.', { color: '57534E' }));
    } else {
      for (const item of state.dailyCheckins) {
        children.push(
          subHeader(`${item.date} · ${item.emotion} (עוצמה ${item.intensity}/10, אנרגיה ${item.energy}/10)`)
        );
        if (item.bodyLocation) {
          children.push(rtlParagraph(`תחושה בגוף: ${item.bodyLocation}`));
        }
        if (item.intention) {
          children.push(rtlParagraph(`כוונה יומית: ${item.intention}`));
        }
        const goods = item.threeGoodThings.filter(Boolean);
        if (goods.length > 0) {
          children.push(rtlParagraph(`שלושה דברים טובים: ${goods.join(' | ')}`));
        }
        if (item.note) {
          children.push(rtlParagraph(`פתק אישי: ${item.note}`));
        }
      }
    }
  }

  if (scope === 'all' || scope === 'expressive') {
    children.push(
      sectionHeader(`כתיבה אקספרסיבית — פרוטוקול פנבייקר (${state.expressiveEntries.length})`)
    );
    if (state.expressiveEntries.length === 0) {
      children.push(rtlParagraph('אין פתקי כתיבה אקספרסיבית שמורים עדיין.', { color: '57534E' }));
    } else {
      for (const exp of state.expressiveEntries) {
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
  }

  if (scope === 'all' || scope === 'cbt') {
    children.push(sectionHeader(`תיעוד מחשבות CBT (${state.cbtRecords.length})`));
    if (state.cbtRecords.length === 0) {
      children.push(rtlParagraph('אין תיעודי CBT שמורים עדיין.', { color: '57534E' }));
    } else {
      for (const rec of state.cbtRecords) {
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
      }
    }
  }

  if (scope === 'all' || scope === 'compassion') {
    children.push(sectionHeader(`חמלה עצמית ועבודת צל (${state.compassionEntries.length})`));
    if (state.compassionEntries.length === 0) {
      children.push(rtlParagraph('אין פתקי חמלה עצמית שמורים עדיין.', { color: '57534E' }));
    } else {
      for (const comp of state.compassionEntries) {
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
  }

  if (scope === 'all') {
    if (state.dearManScripts.length > 0) {
      children.push(sectionHeader(`תסריטי תקשורת DEAR MAN (${state.dearManScripts.length})`));
      for (const s of state.dearManScripts) {
        children.push(subHeader(s.recipient));
        const body = [s.describe, s.express, s.assert, s.reinforce, s.negotiate]
          .filter(Boolean)
          .join(' ');
        if (body) children.push(rtlParagraph(body));
      }
    }

    if (state.triggerLogs.length > 0) {
      children.push(sectionHeader(`יומן טריגרים (${state.triggerLogs.length})`));
      for (const t of state.triggerLogs) {
        children.push(subHeader(`${t.trigger} (יעילות ${t.outcomeRating}/5)`));
        if (t.reaction) children.push(rtlParagraph(`תגובה: ${t.reaction}`));
        if (t.copingUsed) children.push(rtlParagraph(`כלי ויסות: ${t.copingUsed}`));
      }
    }

    children.push(sectionHeader('מצפן ערכים ACT'));
    for (const d of state.actDomains) {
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
  link.download = `sofipsico-notes-${scope}-${dateTag}.docx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
