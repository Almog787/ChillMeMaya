import {
  AlignmentType,
  Bookmark,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  InternalHyperlink,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { REFLECTION_CARDS } from './journal-data';
import { JournalState } from './journal-types';

// Editorial palette matching the web journal
const COLORS = {
  forest: '1E4D3B',
  forestSoft: 'EEF3F0',
  bronze: '8B5E34',
  bronzeSoft: 'F8F3EC',
  cream: 'FAF9F6',
  linen: 'F2EFE9',
  border: 'E5E0D8',
  borderDark: 'D6CFC5',
  ink: '1C1917',
  muted: '57534E',
  white: 'FFFFFF',
};

const FONT = 'Arial';
const CONTENT_WIDTH_DXA = 9746; // A4 (11906) - 2 * 1080 margins

const NO_BORDER = {
  style: BorderStyle.NONE,
  size: 0,
  color: COLORS.white,
};

const HAIRLINE_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: COLORS.border,
};

const STRONG_BORDER = {
  style: BorderStyle.SINGLE,
  size: 8,
  color: COLORS.borderDark,
};

function sanitizeText(raw: string | undefined | null): string {
  if (!raw) return '';
  // Remove illegal XML 1.0 control characters while preserving newlines and tabs
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
}

export function formatHebrewDate(isoOrDate: string): string {
  if (!isoOrDate) return '';
  const dt = new Date(isoOrDate);
  if (Number.isNaN(dt.getTime())) return isoOrDate;
  return dt.toLocaleDateString('he-IL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatTimeOfDay(tod: 'morning' | 'evening' | 'midday'): string {
  if (tod === 'morning') return 'בוקר';
  if (tod === 'midday') return 'צהריים';
  return 'ערב';
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '—';
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  if (mins === 0) return `${rem} ש׳`;
  if (rem === 0) return `${mins} דק׳`;
  return `${mins} דק׳ ו-${rem} ש׳`;
}

function rtlRun(
  text: string,
  options?: {
    bold?: boolean;
    italics?: boolean;
    size?: number;
    color?: string;
    underline?: boolean;
  }
): TextRun {
  return new TextRun({
    text: sanitizeText(text),
    bold: options?.bold,
    italics: options?.italics,
    size: options?.size ?? 21,
    color: options?.color ?? COLORS.ink,
    font: FONT,
    rightToLeft: true,
    underline: options?.underline ? {} : undefined,
  });
}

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
    line?: number;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
    keepNext?: boolean;
    pageBreakBefore?: boolean;
  }
): Paragraph {
  return new Paragraph({
    heading: options?.heading,
    bidirectional: true,
    alignment: options?.alignment ?? AlignmentType.RIGHT,
    keepNext: options?.keepNext,
    pageBreakBefore: options?.pageBreakBefore,
    spacing: {
      before: options?.spacingBefore ?? 60,
      after: options?.spacingAfter ?? 90,
      line: options?.line ?? 300,
    },
    children: [
      rtlRun(text, {
        bold: options?.bold,
        italics: options?.italics,
        size: options?.size,
        color: options?.color,
      }),
    ],
  });
}

function labelValueParagraph(label: string, value: string, valueColor = COLORS.ink): Paragraph {
  return new Paragraph({
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    spacing: { before: 40, after: 55, line: 290 },
    children: [
      rtlRun(`${label}: `, { bold: true, size: 20, color: COLORS.muted }),
      rtlRun(value, { size: 20, color: valueColor }),
    ],
  });
}

function multiLineParagraphs(text: string, size = 21, color = COLORS.ink): Paragraph[] {
  const lines = sanitizeText(text)
    .split(/\r?\n/)
    .map((l) => l.trimEnd());
  if (lines.length === 0) return [];
  const result: Paragraph[] = [];
  for (const line of lines) {
    if (line.trim().length === 0) {
      result.push(
        new Paragraph({
          bidirectional: true,
          spacing: { before: 20, after: 40 },
          children: [rtlRun('', { size })],
        })
      );
    } else {
      result.push(
        rtlParagraph(line, {
          size,
          color,
          spacingBefore: 25,
          spacingAfter: 65,
          line: 330,
        })
      );
    }
  }
  return result;
}

function calloutBox(
  label: string,
  text: string,
  accentColor: string,
  bgColor: string
): Table {
  return new Table({
    visuallyRightToLeft: true,
    layout: TableLayoutType.FIXED,
    width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
    columnWidths: [CONTENT_WIDTH_DXA],
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            shading: { fill: bgColor, type: ShadingType.CLEAR },
            margins: { top: 110, bottom: 110, left: 160, right: 180 },
            borders: {
              top: HAIRLINE_BORDER,
              bottom: HAIRLINE_BORDER,
              left: HAIRLINE_BORDER,
              right: { style: BorderStyle.SINGLE, size: 24, color: accentColor },
            },
            children: [
              rtlParagraph(label, {
                bold: true,
                size: 19,
                color: accentColor,
                spacingBefore: 0,
                spacingAfter: 40,
                line: 250,
              }),
              ...multiLineParagraphs(text, 21, COLORS.ink),
            ],
          }),
        ],
      }),
    ],
  });
}

function spacer(heightTwips = 120): Paragraph {
  return new Paragraph({
    bidirectional: true,
    spacing: { before: 0, after: heightTwips, line: 120 },
    children: [rtlRun('', { size: 12 })],
  });
}

function entryCard(
  headerLeft: string,
  headerBadge: string | undefined,
  bodyChildren: (Paragraph | Table)[],
  accentColor = COLORS.forest
): Table {
  const headerRuns: TextRun[] = [
    rtlRun(headerLeft, { bold: true, size: 22, color: COLORS.ink }),
  ];
  if (headerBadge) {
    headerRuns.push(rtlRun(`   ·   ${headerBadge}`, { bold: true, size: 19, color: accentColor }));
  }

  return new Table({
    visuallyRightToLeft: true,
    layout: TableLayoutType.FIXED,
    width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
    columnWidths: [CONTENT_WIDTH_DXA],
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            shading: { fill: COLORS.cream, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 90, left: 160, right: 180 },
            borders: {
              top: HAIRLINE_BORDER,
              bottom: HAIRLINE_BORDER,
              left: HAIRLINE_BORDER,
              right: { style: BorderStyle.SINGLE, size: 20, color: accentColor },
            },
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: AlignmentType.RIGHT,
                spacing: { before: 0, after: 0, line: 260 },
                children: headerRuns,
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
            shading: { fill: COLORS.white, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 170, right: 180 },
            borders: {
              top: NO_BORDER,
              bottom: HAIRLINE_BORDER,
              left: HAIRLINE_BORDER,
              right: HAIRLINE_BORDER,
            },
            children: bodyChildren,
          }),
        ],
      }),
    ],
  });
}

function sectionBanner(
  anchorId: string,
  indexLabel: string,
  title: string,
  subtitle: string,
  countText: string
): (Paragraph | Table)[] {
  return [
    new Table({
      visuallyRightToLeft: true,
      layout: TableLayoutType.FIXED,
      width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
      columnWidths: [CONTENT_WIDTH_DXA],
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
              shading: { fill: COLORS.forestSoft, type: ShadingType.CLEAR },
              margins: { top: 130, bottom: 120, left: 180, right: 200 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 6, color: COLORS.forest },
                bottom: { style: BorderStyle.SINGLE, size: 14, color: COLORS.forest },
                left: NO_BORDER,
                right: NO_BORDER,
              },
              children: [
                new Paragraph({
                  heading: HeadingLevel.HEADING_1,
                  bidirectional: true,
                  alignment: AlignmentType.RIGHT,
                  keepNext: true,
                  spacing: { before: 0, after: 40, line: 320 },
                  children: [
                    new Bookmark({
                      id: anchorId,
                      children: [
                        rtlRun(`${indexLabel}  ·  `, { bold: true, size: 22, color: COLORS.bronze }),
                        rtlRun(title, { bold: true, size: 30, color: COLORS.forest }),
                        rtlRun(`  (${countText})`, { bold: false, size: 20, color: COLORS.muted }),
                      ],
                    }),
                  ],
                }),
                rtlParagraph(subtitle, {
                  size: 19,
                  color: COLORS.muted,
                  spacingBefore: 0,
                  spacingAfter: 0,
                  line: 240,
                  keepNext: true,
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    spacer(140),
  ];
}

function styledTableCell(
  content: string | Paragraph[],
  options?: {
    width?: number;
    fill?: string;
    bold?: boolean;
    color?: string;
    size?: number;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
    isHeader?: boolean;
  }
): TableCell {
  const children =
    typeof content === 'string'
      ? [
          rtlParagraph(content, {
            bold: options?.bold ?? options?.isHeader,
            color: options?.color ?? (options?.isHeader ? COLORS.white : COLORS.ink),
            size: options?.size ?? (options?.isHeader ? 19 : 19),
            alignment: options?.alignment ?? AlignmentType.RIGHT,
            spacingBefore: 0,
            spacingAfter: 0,
            line: 250,
          }),
        ]
      : content;

  return new TableCell({
    width: options?.width ? { size: options.width, type: WidthType.DXA } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    shading: {
      fill: options?.fill ?? (options?.isHeader ? COLORS.forest : COLORS.white),
      type: ShadingType.CLEAR,
    },
    margins: { top: 85, bottom: 85, left: 110, right: 110 },
    borders: {
      top: HAIRLINE_BORDER,
      bottom: options?.isHeader
        ? { style: BorderStyle.SINGLE, size: 10, color: COLORS.forest }
        : HAIRLINE_BORDER,
      left: HAIRLINE_BORDER,
      right: HAIRLINE_BORDER,
    },
    children,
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
  { id: 'cards', label: '07. קלפים ותסריטי DEAR MAN' },
  { id: 'habits', label: '08. הרגלים וטריגרים' },
];

function isWithinRange(isoOrDate: string, range: WordDateRange): boolean {
  if (range === 'all') return true;
  const ts = new Date(isoOrDate).getTime();
  if (Number.isNaN(ts)) return true;
  const days = range === '7d' ? 7 : 30;
  return Date.now() - ts <= days * 24 * 60 * 60 * 1000;
}

function getResolvedFavoriteCards(state: JournalState) {
  const customCards = state.customPrompts
    .filter((p) => p.module === 'cards')
    .map((p) => ({
      id: p.id,
      category: p.category || 'קלף אישי',
      title: p.title,
      question: p.question,
      followUp: p.followUp || '',
    }));
  const allCards = [...REFLECTION_CARDS, ...customCards];
  return state.favoriteCardIds
    .map((id) => allCards.find((card) => card.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
}

function getFilteredData(state: JournalState, options: WordExportOptions) {
  const { modules, dateRange } = options;
  const byDateDesc = <T extends { createdAt?: string; date?: string }>(items: T[]) =>
    [...items].sort((a, b) => {
      const ta = new Date(a.createdAt || a.date || 0).getTime();
      const tb = new Date(b.createdAt || b.date || 0).getTime();
      return tb - ta;
    });

  return {
    daily: modules.includes('daily')
      ? byDateDesc(state.dailyCheckins.filter((d) => isWithinRange(d.createdAt || d.date, dateRange)))
      : [],
    expressive: modules.includes('expressive')
      ? byDateDesc(
          state.expressiveEntries.filter((e) => isWithinRange(e.createdAt || e.date, dateRange))
        )
      : [],
    cbt: modules.includes('cbt')
      ? byDateDesc(state.cbtRecords.filter((c) => isWithinRange(c.createdAt, dateRange)))
      : [],
    somatic: modules.includes('somatic')
      ? byDateDesc(state.somaticLogs.filter((s) => isWithinRange(s.createdAt, dateRange)))
      : [],
    act: modules.includes('act') ? state.actDomains : [],
    coreValues: modules.includes('act') ? state.selectedCoreValues ?? [] : [],
    compassion: modules.includes('compassion')
      ? byDateDesc(state.compassionEntries.filter((c) => isWithinRange(c.createdAt, dateRange)))
      : [],
    cards: modules.includes('cards')
      ? byDateDesc(state.dearManScripts.filter((s) => isWithinRange(s.createdAt, dateRange)))
      : [],
    favoriteCards: modules.includes('cards') ? getResolvedFavoriteCards(state) : [],
    triggers: modules.includes('habits')
      ? byDateDesc(state.triggerLogs.filter((t) => isWithinRange(t.createdAt, dateRange)))
      : [],
    habits: modules.includes('habits') ? state.habits : [],
    customPrompts: state.customPrompts.filter((p) => {
      if (p.module === 'expressive') return modules.includes('expressive');
      if (p.module === 'compassion') return modules.includes('compassion');
      if (p.module === 'cards') return modules.includes('cards');
      return false;
    }),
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

  const extraItems =
    filtered.favoriteCards.length +
    filtered.customPrompts.length +
    filtered.coreValues.length;

  const activeHabitsCount = filtered.habits.filter((h) => h.completedDates.length > 0).length;

  const total = noteEntries + extraItems + activeHabitsCount;
  if (total > 0) return total;
  if (options.modules.length === 1 && options.modules[0] === 'act') return state.actDomains.length;
  return 0;
}

function buildDocFilename(userName: string | undefined, dateRange: WordDateRange): string {
  const dateTag = new Date().toISOString().slice(0, 10);
  const cleanName = (userName || '')
    .trim()
    .replace(/[^\u0590-\u05FFa-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  return cleanName
    ? `personal-journal-${cleanName}-${dateRange}-${dateTag}.docx`
    : `personal-journal-${dateRange}-${dateTag}.docx`;
}

export interface WordTocSection {
  id: string;
  index: string;
  title: string;
  countLabel: string;
}

export function buildWordDocumentModel(state: JournalState, options: WordExportOptions) {
  const filtered = getFilteredData(state, options);
  const rangeLabel =
    options.dateRange === '7d'
      ? '7 הימים האחרונים'
      : options.dateRange === '30d'
        ? '30 הימים האחרונים'
        : 'כל הזמנים';
  const generatedAt = new Date().toLocaleDateString('he-IL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const activeHabits = filtered.habits.filter((h) => h.completedDates.length > 0);
  const totalNotesCount =
    filtered.daily.length +
    filtered.expressive.length +
    filtered.cbt.length +
    filtered.somatic.length +
    filtered.compassion.length +
    filtered.cards.length +
    filtered.triggers.length;

  const tocSections: WordTocSection[] = [];

  if (options.modules.includes('daily') && filtered.daily.length > 0) {
    tocSections.push({
      id: 'sec-daily',
      index: '01',
      title: 'צ׳ק-אין יומי ופתקי בוקר/ערב',
      countLabel: `${filtered.daily.length} רשומות`,
    });
  }
  if (options.modules.includes('expressive') && filtered.expressive.length > 0) {
    tocSections.push({
      id: 'sec-expressive',
      index: '02',
      title: 'כתיבה אקספרסיבית (פרוטוקול פנבייקר)',
      countLabel: `${filtered.expressive.length} רשומות`,
    });
  }
  if (options.modules.includes('cbt') && filtered.cbt.length > 0) {
    tocSections.push({
      id: 'sec-cbt',
      index: '03',
      title: 'תיעוד והבניית מחשבות CBT',
      countLabel: `${filtered.cbt.length} רשומות`,
    });
  }
  if (options.modules.includes('somatic') && filtered.somatic.length > 0) {
    tocSections.push({
      id: 'sec-somatic',
      index: '04',
      title: 'תרגולי ויסות סומטי ונשימה',
      countLabel: `${filtered.somatic.length} תרגולים`,
    });
  }
  if (options.modules.includes('act')) {
    tocSections.push({
      id: 'sec-act',
      index: '05',
      title: 'מצפן ערכים ACT וערכי ליבה',
      countLabel:
        filtered.coreValues.length > 0
          ? `${filtered.act.length} תחומים · ${filtered.coreValues.length} ערכי ליבה`
          : `${filtered.act.length} תחומים`,
    });
  }
  if (options.modules.includes('compassion') && filtered.compassion.length > 0) {
    tocSections.push({
      id: 'sec-compassion',
      index: '06',
      title: 'חמלה עצמית ועבודת צל',
      countLabel: `${filtered.compassion.length} רשומות`,
    });
  }
  if (
    options.modules.includes('cards') &&
    (filtered.cards.length > 0 || filtered.favoriteCards.length > 0)
  ) {
    const parts = [
      filtered.cards.length > 0 ? `${filtered.cards.length} תסריטים` : '',
      filtered.favoriteCards.length > 0 ? `${filtered.favoriteCards.length} קלפים שמורים` : '',
    ].filter(Boolean);
    tocSections.push({
      id: 'sec-cards',
      index: '07',
      title: 'קלפי התבוננות ותסריטי DEAR MAN',
      countLabel: parts.join(' · '),
    });
  }
  if (
    options.modules.includes('habits') &&
    (activeHabits.length > 0 || filtered.triggers.length > 0)
  ) {
    const parts = [
      activeHabits.length > 0 ? `${activeHabits.length} הרגלים` : '',
      filtered.triggers.length > 0 ? `${filtered.triggers.length} טריגרים` : '',
    ].filter(Boolean);
    tocSections.push({
      id: 'sec-habits',
      index: '08',
      title: 'מעקב הרגלים ויומן טריגרים',
      countLabel: parts.join(' · '),
    });
  }
  if (filtered.customPrompts.length > 0) {
    tocSections.push({
      id: 'sec-custom',
      index: 'נספח',
      title: 'פרומפטים וקלפים מותאמים אישית',
      countLabel: `${filtered.customPrompts.length} פריטים`,
    });
  }

  const sectionCountLabels = Object.fromEntries(
    tocSections.map((s) => [s.id, s.countLabel])
  ) as Record<string, string>;

  return {
    filtered,
    rangeLabel,
    generatedAt,
    activeHabits,
    totalNotesCount,
    tocSections,
    sectionCountLabels,
  };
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

  const model = buildWordDocumentModel(state, options);
  if (model.tocSections.length === 0) {
    return false;
  }

  const {
    filtered,
    rangeLabel,
    generatedAt,
    activeHabits,
    totalNotesCount,
    tocSections,
    sectionCountLabels,
  } = model;

  const children: (Paragraph | Table)[] = [];

  // ================================================================
  // COVER PAGE
  // ================================================================
  children.push(
    new Table({
      visuallyRightToLeft: true,
      layout: TableLayoutType.FIXED,
      width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
      columnWidths: [CONTENT_WIDTH_DXA],
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
              shading: { fill: COLORS.forest, type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 160, right: 160 },
              borders: { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER },
              children: [
                rtlParagraph('אוגדן אישי מסודר  ·  תצוגת יומן לקריאה ושמירה', {
                  size: 18,
                  color: COLORS.linen,
                  spacingBefore: 0,
                  spacingAfter: 0,
                  alignment: AlignmentType.CENTER,
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  children.push(spacer(1600));

  children.push(
    rtlParagraph('יומן כתיבה, בהירות וויסות עצמי', {
      size: 22,
      bold: true,
      color: COLORS.bronze,
      alignment: AlignmentType.CENTER,
      spacingBefore: 0,
      spacingAfter: 160,
    })
  );

  children.push(
    rtlParagraph('היומן האישי', {
      size: 56,
      bold: true,
      color: COLORS.forest,
      alignment: AlignmentType.CENTER,
      spacingBefore: 0,
      spacingAfter: 200,
      line: 520,
    })
  );

  children.push(
    new Table({
      visuallyRightToLeft: true,
      layout: TableLayoutType.FIXED,
      width: { size: 3200, type: WidthType.DXA },
      columnWidths: [3200],
      alignment: AlignmentType.CENTER,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 3200, type: WidthType.DXA },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 12, color: COLORS.bronze },
                bottom: NO_BORDER,
                left: NO_BORDER,
                right: NO_BORDER,
              },
              margins: { top: 20, bottom: 20, left: 0, right: 0 },
              children: [rtlParagraph('', { size: 8, spacingBefore: 0, spacingAfter: 0 })],
            }),
          ],
        }),
      ],
    })
  );

  children.push(
    rtlParagraph('סיכום מרוכז ומעוצב של כלל הרשומות, התובנות, התרגולים ומצפן הערכים', {
      size: 24,
      color: COLORS.muted,
      alignment: AlignmentType.CENTER,
      spacingBefore: 180,
      spacingAfter: 900,
      line: 360,
    })
  );

  // KPI Summary Strip on Cover
  const kpiWidth = Math.floor(CONTENT_WIDTH_DXA / 4);
  const kpis = [
    { value: String(totalNotesCount), label: 'רשומות מתועדות' },
    { value: String(tocSections.length), label: 'פרקים באוגדן' },
    { value: String(activeHabits.length), label: 'הרגלים פעילים' },
    { value: String(filtered.favoriteCards.length), label: 'קלפים שמורים' },
  ];

  children.push(
    new Table({
      visuallyRightToLeft: true,
      layout: TableLayoutType.FIXED,
      width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
      columnWidths: [kpiWidth, kpiWidth, kpiWidth, CONTENT_WIDTH_DXA - kpiWidth * 3],
      rows: [
        new TableRow({
          cantSplit: true,
          children: kpis.map((kpi, idx) =>
            new TableCell({
              width: {
                size: idx === 3 ? CONTENT_WIDTH_DXA - kpiWidth * 3 : kpiWidth,
                type: WidthType.DXA,
              },
              shading: { fill: COLORS.cream, type: ShadingType.CLEAR },
              margins: { top: 180, bottom: 180, left: 100, right: 100 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 12, color: COLORS.forest },
                bottom: HAIRLINE_BORDER,
                left: HAIRLINE_BORDER,
                right: HAIRLINE_BORDER,
              },
              children: [
                rtlParagraph(kpi.value, {
                  bold: true,
                  size: 36,
                  color: COLORS.forest,
                  alignment: AlignmentType.CENTER,
                  spacingBefore: 0,
                  spacingAfter: 40,
                }),
                rtlParagraph(kpi.label, {
                  size: 18,
                  color: COLORS.muted,
                  alignment: AlignmentType.CENTER,
                  spacingBefore: 0,
                  spacingAfter: 0,
                }),
              ],
            })
          ),
        }),
      ],
    })
  );

  children.push(spacer(420));

  // Metadata Box
  const metaRows: Array<[string, string]> = [
    ['פרופיל / שם', state.userName.trim() || 'היומן האישי'],
    ['טווח תאריכים', rangeLabel],
    ['תאריך הפקה', generatedAt],
    ['פרטיות ואחסון', 'המסמך הופק מקומית במכשירך בלבד — ללא שליחת מידע לשרת חיצוני'],
  ];

  children.push(
    new Table({
      visuallyRightToLeft: true,
      layout: TableLayoutType.FIXED,
      width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
      columnWidths: [2600, CONTENT_WIDTH_DXA - 2600],
      rows: metaRows.map(([k, v], i) =>
        new TableRow({
          cantSplit: true,
          children: [
            styledTableCell(k, {
              width: 2600,
              fill: i % 2 === 0 ? COLORS.linen : COLORS.cream,
              bold: true,
              color: COLORS.forest,
              size: 19,
            }),
            styledTableCell(v, {
              width: CONTENT_WIDTH_DXA - 2600,
              fill: COLORS.white,
              color: COLORS.ink,
              size: 19,
            }),
          ],
        })
      ),
    })
  );

  children.push(spacer(900));
  children.push(
    rtlParagraph(
      'האוגדן מיועד למעקב אישי, כתיבה והתבוננות שקטה. ניתן לנווט בין הפרקים באמצעות תוכן העניינים בעמוד הבא או חלונית הניווט ב-Word וב-Google Docs.',
      {
        size: 18,
        italics: true,
        color: COLORS.muted,
        alignment: AlignmentType.CENTER,
        spacingBefore: 0,
        spacingAfter: 0,
        line: 280,
      }
    )
  );

  // ================================================================
  // PAGE 2: TABLE OF CONTENTS / QUICK NAVIGATION
  // ================================================================
  children.push(new Paragraph({ children: [new PageBreak()] }));

  children.push(
    rtlParagraph('תוכן עניינים וניווט מהיר', {
      heading: HeadingLevel.HEADING_1,
      size: 34,
      bold: true,
      color: COLORS.forest,
      spacingBefore: 60,
      spacingAfter: 80,
    })
  );
  children.push(
    rtlParagraph('לחצי על שם כל פרק כדי לקפוץ ישירות אליו בתוך המסמך:', {
      size: 20,
      color: COLORS.muted,
      spacingBefore: 0,
      spacingAfter: 180,
    })
  );

  children.push(
    new Table({
      visuallyRightToLeft: true,
      layout: TableLayoutType.FIXED,
      width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
      columnWidths: [1300, CONTENT_WIDTH_DXA - 3900, 2600],
      rows: [
        new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: [
            styledTableCell('פרק', { width: 1300, isHeader: true, alignment: AlignmentType.CENTER }),
            styledTableCell('נושא', { width: CONTENT_WIDTH_DXA - 3900, isHeader: true }),
            styledTableCell('היקף תיעוד', { width: 2600, isHeader: true, alignment: AlignmentType.CENTER }),
          ],
        }),
        ...tocSections.map((sec, idx) =>
          new TableRow({
            cantSplit: true,
            children: [
              styledTableCell(sec.index, {
                width: 1300,
                fill: idx % 2 === 0 ? COLORS.white : COLORS.cream,
                bold: true,
                color: COLORS.bronze,
                alignment: AlignmentType.CENTER,
              }),
              new TableCell({
                width: { size: CONTENT_WIDTH_DXA - 3900, type: WidthType.DXA },
                verticalAlign: VerticalAlign.CENTER,
                shading: {
                  fill: idx % 2 === 0 ? COLORS.white : COLORS.cream,
                  type: ShadingType.CLEAR,
                },
                margins: { top: 95, bottom: 95, left: 120, right: 120 },
                borders: {
                  top: HAIRLINE_BORDER,
                  bottom: HAIRLINE_BORDER,
                  left: HAIRLINE_BORDER,
                  right: HAIRLINE_BORDER,
                },
                children: [
                  new Paragraph({
                    bidirectional: true,
                    alignment: AlignmentType.RIGHT,
                    spacing: { before: 0, after: 0, line: 260 },
                    children: [
                      new InternalHyperlink({
                        anchor: sec.id,
                        children: [
                          rtlRun(sec.title, {
                            bold: true,
                            size: 20,
                            color: COLORS.forest,
                            underline: true,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              styledTableCell(sec.countLabel, {
                width: 2600,
                fill: idx % 2 === 0 ? COLORS.white : COLORS.cream,
                color: COLORS.muted,
                alignment: AlignmentType.CENTER,
              }),
            ],
          })
        ),
      ],
    })
  );

  // Brief values snapshot right under TOC if selected
  if (filtered.coreValues.length > 0) {
    children.push(spacer(260));
    children.push(
      calloutBox(
        'מצפן ערכי הליבה הנוכחי (מודול 05)',
        filtered.coreValues.join('  ·  '),
        COLORS.forest,
        COLORS.forestSoft
      )
    );
  }

  // ================================================================
  // 01. DAILY CHECK-IN
  // ================================================================
  if (options.modules.includes('daily') && filtered.daily.length > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-daily',
        '01',
        'צ׳ק-אין יומי ופתקי בוקר/ערב',
        'מעקב מצב רגשי, אנרגיה, שינה, תחושות גוף והוקרת תודה.',
        `${filtered.daily.length} רשומות`
      )
    );

    for (const item of filtered.daily) {
      const body: (Paragraph | Table)[] = [
        labelValueParagraph(
          'מדדים',
          `עוצמת רגש: ${item.intensity}/10  ·  אנרגיה: ${item.energy}/10  ·  שינה: ${item.sleepHours} שע׳`
        ),
      ];
      if (item.emotionNuance) {
        body.push(labelValueParagraph('ניואנס רגשי מדויק', item.emotionNuance));
      }
      if (item.bodyLocation) {
        body.push(labelValueParagraph('מיקום תחושה בגוף', item.bodyLocation));
      }
      if (item.intention) {
        body.push(labelValueParagraph('כוונה יומית', item.intention, COLORS.forest));
      }
      if (item.fallbackIntention) {
        body.push(labelValueParagraph('תוכנית גיבוי (למקרה של עומס)', item.fallbackIntention));
      }
      const goods = item.threeGoodThings.filter((g) => g && g.trim());
      if (goods.length > 0) {
        body.push(labelValueParagraph('שלושה דברים טובים', goods.join('  |  ')));
      }
      if (item.goodThingsMyPart) {
        body.push(labelValueParagraph('מה היה החלק שלי בכך', item.goodThingsMyPart));
      }
      if (item.note && item.note.trim()) {
        body.push(spacer(40));
        body.push(calloutBox('פתק אישי', item.note, COLORS.bronze, COLORS.bronzeSoft));
      }

      children.push(
        entryCard(
          `${formatHebrewDate(item.date)}  ·  ${formatTimeOfDay(item.timeOfDay)}`,
          item.emotion,
          body,
          COLORS.forest
        )
      );
      children.push(spacer(130));
    }
  }

  // ================================================================
  // 02. EXPRESSIVE WRITING
  // ================================================================
  if (options.modules.includes('expressive') && filtered.expressive.length > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-expressive',
        '02',
        'כתיבה אקספרסיבית (פרוטוקול פנבייקר)',
        'כתיבה חופשית ומעמיקה לעיבוד רגשי וסידור מחשבות.',
        `${filtered.expressive.length} רשומות`
      )
    );

    for (const exp of filtered.expressive) {
      const body: (Paragraph | Table)[] = [
        labelValueParagraph(
          'נתוני מפגש',
          `משך כתיבה: ${formatDuration(exp.durationSeconds)}  ·  אורך: ${exp.wordCount} מילים  ·  מדד תחושה: לפני ${exp.preMood}/10 ← אחרי ${exp.postMood}/10`
        ),
        spacer(50),
        ...multiLineParagraphs(exp.content, 21, COLORS.ink),
      ];

      children.push(
        entryCard(
          exp.promptTitle,
          formatHebrewDate(exp.date || exp.createdAt),
          body,
          COLORS.bronze
        )
      );
      children.push(spacer(160));
    }
  }

  // ================================================================
  // 03. CBT THOUGHT RECORDS
  // ================================================================
  if (options.modules.includes('cbt') && filtered.cbt.length > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-cbt',
        '03',
        'תיעוד והבניית מחשבות CBT',
        'פירוק אירועים, בחינת ראיות מאוזנת וניסויים התנהגותיים.',
        `${filtered.cbt.length} רשומות`
      )
    );

    for (const rec of filtered.cbt) {
      const isQuickAbc =
        !rec.balancedThought &&
        rec.distortions.length === 0 &&
        !rec.evidenceFor &&
        !rec.evidenceAgainst;

      const badge = isQuickAbc
        ? `ABC מהיר · עוצמה ${rec.initialIntensity}%`
        : `${rec.initialIntensity}% ← ${rec.finalIntensity}%`;

      const body: (Paragraph | Table)[] = [
        labelValueParagraph('אירוע מפעיל (A)', rec.situation),
        labelValueParagraph('מחשבה אוטומטית (B)', rec.automaticThought),
      ];

      if (rec.distortions.length > 0) {
        body.push(labelValueParagraph('דפוסי חשיבה שזוהו', rec.distortions.join(' · ')));
      }

      if (rec.evidenceFor || rec.evidenceAgainst) {
        body.push(spacer(60));
        const halfWidth = Math.floor((CONTENT_WIDTH_DXA - 360) / 2);
        body.push(
          new Table({
            visuallyRightToLeft: true,
            layout: TableLayoutType.FIXED,
            width: { size: CONTENT_WIDTH_DXA - 360, type: WidthType.DXA },
            columnWidths: [halfWidth, CONTENT_WIDTH_DXA - 360 - halfWidth],
            rows: [
              new TableRow({
                cantSplit: true,
                children: [
                  styledTableCell('ראיות שתומכות במחשבה', {
                    width: halfWidth,
                    fill: COLORS.linen,
                    bold: true,
                    color: COLORS.muted,
                    size: 18,
                  }),
                  styledTableCell('ראיות שסותרות / מרחיבות', {
                    width: CONTENT_WIDTH_DXA - 360 - halfWidth,
                    fill: COLORS.forestSoft,
                    bold: true,
                    color: COLORS.forest,
                    size: 18,
                  }),
                ],
              }),
              new TableRow({
                cantSplit: true,
                children: [
                  styledTableCell(rec.evidenceFor || '—', {
                    width: halfWidth,
                    fill: COLORS.white,
                    size: 19,
                  }),
                  styledTableCell(rec.evidenceAgainst || '—', {
                    width: CONTENT_WIDTH_DXA - 360 - halfWidth,
                    fill: COLORS.white,
                    size: 19,
                  }),
                ],
              }),
            ],
          })
        );
      }

      if (rec.balancedThought) {
        body.push(spacer(80));
        body.push(calloutBox('מחשבה מאוזנת וחלופית', rec.balancedThought, COLORS.forest, COLORS.forestSoft));
      }

      if (rec.behavioralExperiment || rec.experimentPrediction || rec.experimentOutcome) {
        body.push(spacer(80));
        const expLines = [
          rec.experimentPrediction ? `ניבוי מוקדם: ${rec.experimentPrediction}` : '',
          rec.behavioralExperiment ? `הפעולה שבוצעה: ${rec.behavioralExperiment}` : '',
          rec.experimentOutcome ? `מה קרה בפועל: ${rec.experimentOutcome}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        body.push(calloutBox('שלב 8 · ניסוי התנהגותי', expLines, COLORS.bronze, COLORS.bronzeSoft));
      }

      children.push(
        entryCard(
          `${formatHebrewDate(rec.createdAt)}  ·  ${rec.emotion}`,
          badge,
          body,
          COLORS.forest
        )
      );
      children.push(spacer(150));
    }
  }

  // ================================================================
  // 04. SOMATIC REGULATION
  // ================================================================
  if (options.modules.includes('somatic') && filtered.somatic.length > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-somatic',
        '04',
        'תרגולי ויסות סומטי ונשימה',
        'תיעוד מחזורי נשימה, השפעה על עוררות גופנית ותחושות קרקוע.',
        `${filtered.somatic.length} תרגולים`
      )
    );

    const wDate = 1400;
    const wProto = 2600;
    const wCycles = 1100;
    const wArousal = 1550;
    const wNotes = CONTENT_WIDTH_DXA - wDate - wProto - wCycles - wArousal;

    children.push(
      new Table({
        visuallyRightToLeft: true,
        layout: TableLayoutType.FIXED,
        width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
        columnWidths: [wDate, wProto, wCycles, wArousal, wNotes],
        rows: [
          new TableRow({
            tableHeader: true,
            cantSplit: true,
            children: [
              styledTableCell('תאריך', { width: wDate, isHeader: true }),
              styledTableCell('פרוטוקול נשימה', { width: wProto, isHeader: true }),
              styledTableCell('מחזורים', { width: wCycles, isHeader: true, alignment: AlignmentType.CENTER }),
              styledTableCell('עוררות (לפני←אחרי)', { width: wArousal, isHeader: true, alignment: AlignmentType.CENTER }),
              styledTableCell('הערות ותחושות גוף', { width: wNotes, isHeader: true }),
            ],
          }),
          ...filtered.somatic.map((log, i) => {
            const bg = i % 2 === 0 ? COLORS.white : COLORS.cream;
            return new TableRow({
              cantSplit: true,
              children: [
                styledTableCell(formatHebrewDate(log.createdAt), { width: wDate, fill: bg }),
                styledTableCell(log.protocolName, { width: wProto, fill: bg, bold: true }),
                styledTableCell(String(log.cyclesCompleted), {
                  width: wCycles,
                  fill: bg,
                  alignment: AlignmentType.CENTER,
                }),
                styledTableCell(`${log.preArousal}/10 ← ${log.postArousal}/10`, {
                  width: wArousal,
                  fill: bg,
                  color: log.postArousal < log.preArousal ? COLORS.forest : COLORS.ink,
                  bold: log.postArousal < log.preArousal,
                  alignment: AlignmentType.CENTER,
                }),
                styledTableCell(log.notes || '—', { width: wNotes, fill: bg, color: COLORS.muted }),
              ],
            });
          }),
        ],
      })
    );
  }

  // ================================================================
  // 05. ACT VALUES COMPASS
  // ================================================================
  if (options.modules.includes('act')) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-act',
        '05',
        'מצפן ערכים ACT וערכי ליבה',
        'מיפוי הפער בין חשיבות למימוש בפועל בשישה תחומי חיים וצעדים מחויבים.',
        filtered.coreValues.length > 0
          ? `${filtered.act.length} תחומים · ${filtered.coreValues.length} ערכי ליבה`
          : `${filtered.act.length} תחומים`
      )
    );

    if (filtered.coreValues.length > 0) {
      children.push(
        calloutBox(
          'ערכי הליבה שנבחרו כמצפן אישי',
          filtered.coreValues.join('  ·  '),
          COLORS.forest,
          COLORS.forestSoft
        )
      );
      children.push(spacer(160));
    }

    const wDomain = 2400;
    const wImp = 1100;
    const wAlign = 1100;
    const wGap = 950;
    const wAction = CONTENT_WIDTH_DXA - wDomain - wImp - wAlign - wGap;

    children.push(
      new Table({
        visuallyRightToLeft: true,
        layout: TableLayoutType.FIXED,
        width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
        columnWidths: [wDomain, wImp, wAlign, wGap, wAction],
        rows: [
          new TableRow({
            tableHeader: true,
            cantSplit: true,
            children: [
              styledTableCell('תחום חיים', { width: wDomain, isHeader: true }),
              styledTableCell('חשיבות', { width: wImp, isHeader: true, alignment: AlignmentType.CENTER }),
              styledTableCell('מימוש', { width: wAlign, isHeader: true, alignment: AlignmentType.CENTER }),
              styledTableCell('פער', { width: wGap, isHeader: true, alignment: AlignmentType.CENTER }),
              styledTableCell('צעד מחויב לשבוע הקרוב', { width: wAction, isHeader: true }),
            ],
          }),
          ...filtered.act.map((d, i) => {
            const bg = i % 2 === 0 ? COLORS.white : COLORS.cream;
            const gap = d.importance - d.alignment;
            return new TableRow({
              cantSplit: true,
              children: [
                styledTableCell(d.name, { width: wDomain, fill: bg, bold: true }),
                styledTableCell(`${d.importance}/10`, {
                  width: wImp,
                  fill: bg,
                  color: COLORS.bronze,
                  alignment: AlignmentType.CENTER,
                }),
                styledTableCell(`${d.alignment}/10`, {
                  width: wAlign,
                  fill: bg,
                  color: COLORS.forest,
                  bold: true,
                  alignment: AlignmentType.CENTER,
                }),
                styledTableCell(gap > 0 ? `+${gap}` : String(gap), {
                  width: wGap,
                  fill: bg,
                  color: gap >= 4 ? COLORS.bronze : COLORS.muted,
                  bold: gap >= 4,
                  alignment: AlignmentType.CENTER,
                }),
                styledTableCell(d.committedAction || '—', { width: wAction, fill: bg }),
              ],
            });
          }),
        ],
      })
    );
  }

  // ================================================================
  // 06. SELF-COMPASSION & SHADOW WORK
  // ================================================================
  if (options.modules.includes('compassion') && filtered.compassion.length > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-compassion',
        '06',
        'חמלה עצמית ועבודת צל',
        'קשיבות מאוזנת, אנושיות משותפת, מענה מיטיב והתבוננות סמלית.',
        `${filtered.compassion.length} רשומות`
      )
    );

    for (const comp of filtered.compassion) {
      const typeLabel =
        comp.type === 'shadow-work' ? 'עבודת צל (התבוננות סמלית)' : 'חמלה עצמית (MSC)';
      const body: (Paragraph | Table)[] = [];
      if (comp.mindfulObservation) {
        body.push(labelValueParagraph('קשיבות מאוזנת', comp.mindfulObservation));
      }
      if (comp.commonHumanity) {
        body.push(labelValueParagraph('אנושיות משותפת', comp.commonHumanity));
      }
      if (comp.kindResponse) {
        body.push(spacer(40));
        body.push(calloutBox('מענה מיטיב ומכבד', comp.kindResponse, COLORS.forest, COLORS.forestSoft));
      }

      children.push(
        entryCard(
          `${comp.promptTitle}  ·  ${formatHebrewDate(comp.createdAt)}`,
          typeLabel,
          body,
          comp.type === 'shadow-work' ? COLORS.bronze : COLORS.forest
        )
      );
      children.push(spacer(140));
    }
  }

  // ================================================================
  // 07. REFLECTION CARDS & DEAR MAN SCRIPTS
  // ================================================================
  if (
    options.modules.includes('cards') &&
    (filtered.cards.length > 0 || filtered.favoriteCards.length > 0)
  ) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-cards',
        '07',
        'קלפי התבוננות ותסריטי DEAR MAN',
        'תסריטי שיחה אסרטיבית ב-7 שלבים וקלפי עומק שנשמרו למועדפים.',
        sectionCountLabels['sec-cards'] ||
          `${filtered.cards.length} תסריטים · ${filtered.favoriteCards.length} קלפים שמורים`
      )
    );

    if (filtered.cards.length > 0) {
      children.push(
        rtlParagraph('תסריטי שיחה אסרטיבית (DEAR MAN)', {
          heading: HeadingLevel.HEADING_2,
          bold: true,
          size: 24,
          color: COLORS.forest,
          spacingBefore: 60,
          spacingAfter: 100,
          keepNext: true,
        })
      );

      for (const s of filtered.cards) {
        const steps: Array<[string, string]> = [
          ['D — תיאור עובדתי (Describe)', s.describe],
          ['E — ביטוי רגש (Express)', s.express],
          ['A — בקשה מפורשת (Assert)', s.assert],
          ['R — תועלת הדדית (Reinforce)', s.reinforce],
          ['M — עוגן מיקוד (Mindful)', s.mindfulAnchor],
          ['A — הפגנת ביטחון (Appear confident)', s.appearConfident || ''],
          ['N — משא ומתן (Negotiate)', s.negotiate],
        ].filter(([, val]) => Boolean(val && val.trim())) as Array<[string, string]>;

        const compiled = [s.describe, s.express, s.assert, s.reinforce, s.negotiate]
          .filter((x) => Boolean(x && x.trim()))
          .join(' ');

        const body: (Paragraph | Table)[] = [];
        if (steps.length > 0) {
          body.push(
            new Table({
              visuallyRightToLeft: true,
              layout: TableLayoutType.FIXED,
              width: { size: CONTENT_WIDTH_DXA - 360, type: WidthType.DXA },
              columnWidths: [3000, CONTENT_WIDTH_DXA - 3360],
              rows: steps.map(([label, val], idx) =>
                new TableRow({
                  cantSplit: true,
                  children: [
                    styledTableCell(label, {
                      width: 3000,
                      fill: idx % 2 === 0 ? COLORS.linen : COLORS.cream,
                      bold: true,
                      color: COLORS.forest,
                      size: 18,
                    }),
                    styledTableCell(val, {
                      width: CONTENT_WIDTH_DXA - 3360,
                      fill: COLORS.white,
                      size: 19,
                    }),
                  ],
                })
              ),
            })
          );
        }
        if (compiled) {
          body.push(spacer(80));
          body.push(calloutBox('טיוטת השיחה המלאה', compiled, COLORS.forest, COLORS.forestSoft));
        }

        children.push(
          entryCard(s.recipient, formatHebrewDate(s.createdAt), body, COLORS.forest)
        );
        children.push(spacer(140));
      }
    }

    if (filtered.favoriteCards.length > 0) {
      children.push(
        rtlParagraph('קלפי התבוננות שמורים במועדפים', {
          heading: HeadingLevel.HEADING_2,
          bold: true,
          size: 24,
          color: COLORS.bronze,
          spacingBefore: 140,
          spacingAfter: 100,
          keepNext: true,
        })
      );

      for (const card of filtered.favoriteCards) {
        const body: (Paragraph | Table)[] = [
          rtlParagraph(card.question, { size: 21, bold: true, color: COLORS.ink }),
        ];
        if (card.followUp) {
          body.push(labelValueParagraph('צעד המשך מוצע', card.followUp, COLORS.muted));
        }
        children.push(entryCard(card.title, card.category, body, COLORS.bronze));
        children.push(spacer(110));
      }
    }
  }

  // ================================================================
  // 08. HABITS & TRIGGERS
  // ================================================================
  if (
    options.modules.includes('habits') &&
    (activeHabits.length > 0 || filtered.triggers.length > 0)
  ) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-habits',
        '08',
        'מעקב הרגלים ויומן טריגרים',
        'סיכום עקביות בביצוע הרגלים וניתוח טריגרים עם יעילות כלי הוויסות.',
        sectionCountLabels['sec-habits'] ||
          `${activeHabits.length} הרגלים · ${filtered.triggers.length} טריגרים`
      )
    );

    if (activeHabits.length > 0) {
      children.push(
        rtlParagraph('סיכום הרגלים פעילים', {
          heading: HeadingLevel.HEADING_2,
          bold: true,
          size: 24,
          color: COLORS.forest,
          spacingBefore: 40,
          spacingAfter: 100,
          keepNext: true,
        })
      );

      const wTitle = 3200;
      const wCat = 1900;
      const wCount = 1300;
      const wDates = CONTENT_WIDTH_DXA - wTitle - wCat - wCount;

      children.push(
        new Table({
          visuallyRightToLeft: true,
          layout: TableLayoutType.FIXED,
          width: { size: CONTENT_WIDTH_DXA, type: WidthType.DXA },
          columnWidths: [wTitle, wCat, wCount, wDates],
          rows: [
            new TableRow({
              tableHeader: true,
              cantSplit: true,
              children: [
                styledTableCell('הרגל', { width: wTitle, isHeader: true }),
                styledTableCell('קטגוריה', { width: wCat, isHeader: true }),
                styledTableCell('ימי ביצוע', { width: wCount, isHeader: true, alignment: AlignmentType.CENTER }),
                styledTableCell('תאריכים אחרונים', { width: wDates, isHeader: true }),
              ],
            }),
            ...activeHabits.map((h, i) => {
              const bg = i % 2 === 0 ? COLORS.white : COLORS.cream;
              const sorted = [...h.completedDates].sort().reverse();
              const recent = sorted
                .slice(0, 6)
                .map((d) => formatHebrewDate(d))
                .join(' · ');
              const suffix = sorted.length > 6 ? ` (+${sorted.length - 6} נוספים)` : '';
              return new TableRow({
                cantSplit: true,
                children: [
                  styledTableCell(h.title, { width: wTitle, fill: bg, bold: true }),
                  styledTableCell(h.category, { width: wCat, fill: bg, color: COLORS.muted }),
                  styledTableCell(String(h.completedDates.length), {
                    width: wCount,
                    fill: bg,
                    color: COLORS.forest,
                    bold: true,
                    alignment: AlignmentType.CENTER,
                  }),
                  styledTableCell(`${recent}${suffix}`, { width: wDates, fill: bg, size: 18 }),
                ],
              });
            }),
          ],
        })
      );
      children.push(spacer(180));
    }

    if (filtered.triggers.length > 0) {
      children.push(
        rtlParagraph('יומן טריגרים וכלים שנמצאו יעילים', {
          heading: HeadingLevel.HEADING_2,
          bold: true,
          size: 24,
          color: COLORS.bronze,
          spacingBefore: 60,
          spacingAfter: 100,
          keepNext: true,
        })
      );

      for (const t of filtered.triggers) {
        const body: (Paragraph | Table)[] = [];
        if (t.reaction) body.push(labelValueParagraph('תגובה אוטומטית', t.reaction));
        if (t.copingUsed) body.push(labelValueParagraph('כלי ויסות שנבחר', t.copingUsed, COLORS.forest));

        children.push(
          entryCard(
            `${t.trigger}  ·  ${formatHebrewDate(t.createdAt)}`,
            `יעילות ${t.outcomeRating}/5`,
            body,
            COLORS.bronze
          )
        );
        children.push(spacer(110));
      }
    }
  }

  // ================================================================
  // APPENDIX: CUSTOM PROMPTS & CARDS
  // ================================================================
  if (filtered.customPrompts.length > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      ...sectionBanner(
        'sec-custom',
        'נספח',
        'פרומפטים וקלפים מותאמים אישית',
        'שאלות וקלפים אישיים שהוספת לשימוש חוזר בתוך היומן.',
        `${filtered.customPrompts.length} פריטים`
      )
    );

    const moduleHebrew: Record<string, string> = {
      expressive: 'כתיבה אקספרסיבית (02)',
      compassion: 'חמלה עצמית ועבודת צל (06)',
      cards: 'קלפי התבוננות (07)',
    };

    for (const p of filtered.customPrompts) {
      const body: (Paragraph | Table)[] = [
        rtlParagraph(p.question, { size: 21, color: COLORS.ink }),
      ];
      if (p.followUp) body.push(labelValueParagraph('צעד המשך', p.followUp, COLORS.muted));

      children.push(
        entryCard(
          p.title,
          `${moduleHebrew[p.module] || p.module} · ${p.category}`,
          body,
          COLORS.forest
        )
      );
      children.push(spacer(100));
    }
  }

  // ================================================================
  // DOCUMENT BUILD WITH RUNNING HEADER / FOOTER
  // ================================================================
  const doc = new Document({
    creator: state.userName.trim() || 'היומן האישי',
    title: 'היומן האישי — אוגדן רשומות מסודר',
    description: `אוגדן אישי (${rangeLabel}) הופק בתאריך ${generatedAt}`,
    features: {
      updateFields: true,
    },
    styles: {
      default: {
        document: {
          run: {
            font: FONT,
            size: 21,
            color: COLORS.ink,
            rightToLeft: true,
          },
          paragraph: {
            alignment: AlignmentType.RIGHT,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            size: {
              width: 11906,
              height: 16838,
            },
            margin: {
              top: 1080,
              bottom: 1080,
              left: 1080,
              right: 1080,
              header: 560,
              footer: 560,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: AlignmentType.RIGHT,
                border: {
                  bottom: {
                    style: BorderStyle.SINGLE,
                    size: 4,
                    color: COLORS.border,
                    space: 6,
                  },
                },
                spacing: { before: 0, after: 80 },
                children: [
                  rtlRun('היומן האישי', { bold: true, size: 18, color: COLORS.forest }),
                  rtlRun(`   ·   אוגדן רשומות אישי (${rangeLabel})`, {
                    size: 17,
                    color: COLORS.muted,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: AlignmentType.CENTER,
                border: {
                  top: {
                    style: BorderStyle.SINGLE,
                    size: 4,
                    color: COLORS.border,
                    space: 6,
                  },
                },
                spacing: { before: 80, after: 0 },
                children: [
                  rtlRun('עמוד ', { size: 17, color: COLORS.muted }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 17, color: COLORS.forest, bold: true }),
                  rtlRun(' מתוך ', { size: 17, color: COLORS.muted }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 17, color: COLORS.muted }),
                  rtlRun(`   ·   הופק בתאריך ${generatedAt}`, { size: 16, color: COLORS.muted }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const rawBlob = await Packer.toBlob(doc);
  const blob = rawBlob.type === DOCX_MIME ? rawBlob : new Blob([rawBlob], { type: DOCX_MIME });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildDocFilename(state.userName, options.dateRange);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
