import { DEFAULT_ACT_DOMAINS, DEFAULT_HABITS } from './journal-data';
import { JournalState, ModuleId } from './journal-types';

const STORAGE_KEY = 'sofipsico_journal_state_v1';

const VALID_MODULES: ModuleId[] = [
  'daily',
  'expressive',
  'cbt',
  'somatic',
  'act',
  'compassion',
  'cards',
  'habits',
  'research',
];

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getInitialState(): JournalState {
  return {
    version: 2,
    userName: '',
    activeModule: 'daily',
    lastSection: 'overview',
    lastUpdatedAt: new Date().toISOString(),
    dailyCheckins: [],
    expressiveEntries: [],
    cbtRecords: [],
    somaticLogs: [],
    actDomains: DEFAULT_ACT_DOMAINS,
    compassionEntries: [],
    dearManScripts: [],
    habits: DEFAULT_HABITS,
    triggerLogs: [],
    customPrompts: [],
    favoriteCardIds: [],
  };
}

export function normalizeJournalState(parsed: Partial<JournalState>): JournalState {
  const base = getInitialState();
  const activeModule =
    parsed.activeModule && VALID_MODULES.includes(parsed.activeModule)
      ? parsed.activeModule
      : base.activeModule;
  const lastSection =
    parsed.lastSection === 'workspace' || parsed.lastSection === 'overview'
      ? parsed.lastSection
      : base.lastSection;

  return {
    ...base,
    ...parsed,
    version: 2,
    userName: typeof parsed.userName === 'string' ? parsed.userName : '',
    activeModule,
    lastSection,
    lastUpdatedAt:
      typeof parsed.lastUpdatedAt === 'string' ? parsed.lastUpdatedAt : base.lastUpdatedAt,
    dailyCheckins: Array.isArray(parsed.dailyCheckins) ? parsed.dailyCheckins : [],
    expressiveEntries: Array.isArray(parsed.expressiveEntries) ? parsed.expressiveEntries : [],
    cbtRecords: Array.isArray(parsed.cbtRecords) ? parsed.cbtRecords : [],
    somaticLogs: Array.isArray(parsed.somaticLogs) ? parsed.somaticLogs : [],
    actDomains:
      Array.isArray(parsed.actDomains) && parsed.actDomains.length > 0
        ? parsed.actDomains
        : base.actDomains,
    compassionEntries: Array.isArray(parsed.compassionEntries) ? parsed.compassionEntries : [],
    dearManScripts: Array.isArray(parsed.dearManScripts) ? parsed.dearManScripts : [],
    habits:
      Array.isArray(parsed.habits) && parsed.habits.length > 0 ? parsed.habits : base.habits,
    triggerLogs: Array.isArray(parsed.triggerLogs) ? parsed.triggerLogs : [],
    customPrompts: Array.isArray(parsed.customPrompts) ? parsed.customPrompts : [],
    favoriteCardIds: Array.isArray(parsed.favoriteCardIds) ? parsed.favoriteCardIds : [],
  };
}

export function parseStatusJsonFile(rawText: string): {
  state: JournalState | null;
  error?: string;
} {
  try {
    const raw = JSON.parse(rawText) as unknown;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { state: null, error: 'מבנה הקובץ אינו תקין.' };
    }
    const candidate = raw as Record<string, unknown>;
    const payload =
      candidate.statusSnapshot && typeof candidate.statusSnapshot === 'object'
        ? (candidate.statusSnapshot as Partial<JournalState>)
        : (candidate as Partial<JournalState>);

    const hasRecognizedField =
      Array.isArray(payload.dailyCheckins) ||
      Array.isArray(payload.expressiveEntries) ||
      Array.isArray(payload.cbtRecords) ||
      Array.isArray(payload.actDomains) ||
      Array.isArray(payload.habits) ||
      typeof payload.userName === 'string';

    if (!hasRecognizedField) {
      return { state: null, error: 'הקובץ אינו מכיל נתוני סטטוס של SofiPsico Journal.' };
    }

    return { state: normalizeJournalState(payload) };
  } catch {
    return { state: null, error: 'לא ניתן לפענח את קובץ ה-JSON.' };
  }
}

export function createStatusJsonPayload(state: JournalState): string {
  const envelope = {
    schema: 'sofipsico-journal-status',
    exportedAt: new Date().toISOString(),
    statusSnapshot: {
      ...state,
      lastUpdatedAt: new Date().toISOString(),
    },
  };
  return JSON.stringify(envelope, null, 2);
}

export function loadJournalState(): JournalState {
  if (typeof window === 'undefined') return getInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<JournalState>;
    return normalizeJournalState(parsed);
  } catch {
    return getInitialState();
  }
}

export function saveJournalState(state: JournalState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function countAllNotes(state: JournalState): number {
  return (
    state.dailyCheckins.length +
    state.expressiveEntries.length +
    state.cbtRecords.length +
    state.compassionEntries.length +
    state.somaticLogs.length +
    state.dearManScripts.length +
    state.triggerLogs.length
  );
}

export function buildMarkdownExport(state: JournalState): string {
  const lines: string[] = [];
  lines.push('# SofiPsico Journal — ייצוא יומן ופתקים אישיים');
  if (state.userName) lines.push(`שם / פרופיל: ${state.userName}`);
  lines.push(`תאריך ייצוא: ${new Date().toLocaleDateString('he-IL')}`);
  lines.push('');

  lines.push(`## צ'ק-אין יומי (${state.dailyCheckins.length})`);
  for (const item of state.dailyCheckins) {
    lines.push(`### ${item.date} (${item.timeOfDay}) — ${item.emotion} (${item.intensity}/10)`);
    if (item.intention) lines.push(`- כוונה: ${item.intention}`);
    if (item.bodyLocation) lines.push(`- תחושה בגוף: ${item.bodyLocation}`);
    const goods = item.threeGoodThings.filter(Boolean);
    if (goods.length > 0) lines.push(`- דברים טובים: ${goods.join(' | ')}`);
    if (item.note) lines.push(`- הערה: ${item.note}`);
    lines.push('');
  }

  lines.push(`## כתיבה אקספרסיבית — פרוטוקול פנבייקר (${state.expressiveEntries.length})`);
  for (const exp of state.expressiveEntries) {
    lines.push(`### ${exp.date} — ${exp.promptTitle} (${exp.wordCount} מילים)`);
    lines.push(`מדד תחושה לפני/אחרי: ${exp.preMood} -> ${exp.postMood}`);
    lines.push(exp.content);
    lines.push('');
  }

  lines.push(`## תיעוד מחשבות CBT (${state.cbtRecords.length})`);
  for (const rec of state.cbtRecords) {
    lines.push(`### ${new Date(rec.createdAt).toLocaleDateString('he-IL')} — ${rec.emotion}`);
    lines.push(`- אירוע: ${rec.situation}`);
    lines.push(`- מחשבה אוטומטית: ${rec.automaticThought}`);
    if (rec.distortions.length) lines.push(`- עיוותים שזוהו: ${rec.distortions.join(', ')}`);
    lines.push(`- ראיות בעד: ${rec.evidenceFor}`);
    lines.push(`- ראיות נגד: ${rec.evidenceAgainst}`);
    lines.push(`- מחשבה מאוזנת: ${rec.balancedThought}`);
    lines.push(`- עוצמה: ${rec.initialIntensity}% -> ${rec.finalIntensity}%`);
    lines.push('');
  }

  lines.push(`## חמלה עצמית ועבודת צל (${state.compassionEntries.length})`);
  for (const comp of state.compassionEntries) {
    lines.push(`### ${comp.promptTitle}`);
    if (comp.mindfulObservation) lines.push(`- קשיבות: ${comp.mindfulObservation}`);
    if (comp.commonHumanity) lines.push(`- אנושיות משותפת: ${comp.commonHumanity}`);
    if (comp.kindResponse) lines.push(`- מענה מיטיב: ${comp.kindResponse}`);
    lines.push('');
  }

  lines.push('## מצפן ערכים ACT');
  for (const d of state.actDomains) {
    lines.push(
      `- **${d.name}**: חשיבות ${d.importance}/10, מימוש ${d.alignment}/10 — צעד מחויב: ${d.committedAction}`
    );
  }

  return lines.join('\n');
}
