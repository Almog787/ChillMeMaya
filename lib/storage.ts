import { DEFAULT_ACT_DOMAINS, DEFAULT_HABITS } from './journal-data';
import { JournalState, ModuleId } from './journal-types';

const STORAGE_KEY = 'maya_journal_state_v1';
const LEGACY_STORAGE_KEY = 'sofipsico_journal_state_v1';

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
    lastBackupAt: null,
    notesCountAtLastBackup: 0,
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
    selectedCoreValues: [],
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
    lastBackupAt: typeof parsed.lastBackupAt === 'string' ? parsed.lastBackupAt : null,
    notesCountAtLastBackup:
      typeof parsed.notesCountAtLastBackup === 'number' ? parsed.notesCountAtLastBackup : 0,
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
    selectedCoreValues: Array.isArray(parsed.selectedCoreValues) ? parsed.selectedCoreValues : [],
  };
}

export interface ParsedStatusPreview {
  state: JournalState | null;
  exportedAt?: string;
  schemaVersion?: number;
  error?: string;
}

export function parseStatusJsonFile(rawText: string): ParsedStatusPreview {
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
      return { state: null, error: 'הקובץ אינו מכיל נתוני סטטוס תקינים של היומן.' };
    }

    const exportedAt =
      typeof candidate.exportedAt === 'string'
        ? candidate.exportedAt
        : typeof payload.lastUpdatedAt === 'string'
          ? payload.lastUpdatedAt
          : undefined;
    const schemaVersion =
      typeof candidate.schemaVersion === 'number'
        ? candidate.schemaVersion
        : typeof payload.version === 'number'
          ? payload.version
          : 1;

    return {
      state: normalizeJournalState(payload),
      exportedAt,
      schemaVersion,
    };
  } catch {
    return { state: null, error: 'לא ניתן לפענח את קובץ ה-JSON.' };
  }
}

export function buildJsonBackupFilename(userName?: string): string {
  const dateTag = getTodayISO();
  const cleanName = (userName || '')
    .trim()
    .replace(/[^\u0590-\u05FFa-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  return cleanName
    ? `maya-journal-backup-${cleanName}-${dateTag}.json`
    : `maya-journal-backup-${dateTag}.json`;
}

export function createStatusJsonPayload(state: JournalState): string {
  const nowIso = new Date().toISOString();
  const totalNotes = countAllNotes(state);
  const envelope = {
    schema: 'maya-journal-status',
    schemaVersion: 2,
    exportedAt: nowIso,
    totalNotes,
    statusSnapshot: {
      ...state,
      lastUpdatedAt: nowIso,
      lastBackupAt: nowIso,
      notesCountAtLastBackup: totalNotes,
    },
  };
  return JSON.stringify(envelope, null, 2);
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const seen = new Set<string>();
  const merged: T[] = [];
  for (const item of [...incoming, ...current]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function mergeJournalStates(current: JournalState, incoming: JournalState): JournalState {
  const habitsMap = new Map(current.habits.map((h) => [h.id, h]));
  for (const incHabit of incoming.habits) {
    const existing = habitsMap.get(incHabit.id);
    if (existing) {
      habitsMap.set(incHabit.id, {
        ...existing,
        completedDates: Array.from(
          new Set([...existing.completedDates, ...incHabit.completedDates])
        ).sort(),
      });
    } else {
      habitsMap.set(incHabit.id, incHabit);
    }
  }

  return {
    ...current,
    userName: current.userName.trim() || incoming.userName.trim(),
    lastUpdatedAt: new Date().toISOString(),
    dailyCheckins: mergeById(current.dailyCheckins, incoming.dailyCheckins),
    expressiveEntries: mergeById(current.expressiveEntries, incoming.expressiveEntries),
    cbtRecords: mergeById(current.cbtRecords, incoming.cbtRecords),
    somaticLogs: mergeById(current.somaticLogs, incoming.somaticLogs),
    compassionEntries: mergeById(current.compassionEntries, incoming.compassionEntries),
    dearManScripts: mergeById(current.dearManScripts, incoming.dearManScripts),
    triggerLogs: mergeById(current.triggerLogs, incoming.triggerLogs),
    customPrompts: mergeById(current.customPrompts, incoming.customPrompts),
    favoriteCardIds: Array.from(new Set([...current.favoriteCardIds, ...incoming.favoriteCardIds])),
    selectedCoreValues: Array.from(
      new Set([...(current.selectedCoreValues ?? []), ...(incoming.selectedCoreValues ?? [])])
    ).slice(0, 5),
    habits: Array.from(habitsMap.values()),
    actDomains: incoming.actDomains.length > 0 ? incoming.actDomains : current.actDomains,
  };
}

export function loadJournalState(): JournalState {
  if (typeof window === 'undefined') return getInitialState();
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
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

export function getBackupReminderStatus(state: JournalState): {
  shouldRemind: boolean;
  unsavedCount: number;
  daysSinceBackup: number | null;
} {
  const total = countAllNotes(state);
  const unsavedCount = Math.max(0, total - (state.notesCountAtLastBackup || 0));
  let daysSinceBackup: number | null = null;
  if (state.lastBackupAt) {
    const diffMs = Date.now() - new Date(state.lastBackupAt).getTime();
    if (!Number.isNaN(diffMs)) {
      daysSinceBackup = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    }
  }
  const shouldRemind =
    total >= 5 &&
    (unsavedCount >= 5 || (daysSinceBackup !== null && daysSinceBackup >= 7 && unsavedCount > 0));

  return { shouldRemind, unsavedCount, daysSinceBackup };
}

export function buildMarkdownExport(state: JournalState): string {
  const lines: string[] = [];
  lines.push('# היומן של מאיה שקד — ייצוא יומן ופתקים אישיים');
  if (state.userName) lines.push(`שם / פרופיל: ${state.userName}`);
  lines.push(`תאריך ייצוא: ${new Date().toLocaleDateString('he-IL')}`);
  lines.push('');

  lines.push(`## צ'ק-אין יומי (${state.dailyCheckins.length})`);
  for (const item of state.dailyCheckins) {
    lines.push(`### ${item.date} (${item.timeOfDay}) — ${item.emotion} (${item.intensity}/10)`);
    if (item.emotionNuance) lines.push(`- ניואנס רגשי: ${item.emotionNuance}`);
    if (item.intention) lines.push(`- כוונה: ${item.intention}`);
    if (item.fallbackIntention) lines.push(`- תוכנית גיבוי: ${item.fallbackIntention}`);
    if (item.bodyLocation) lines.push(`- תחושה בגוף: ${item.bodyLocation}`);
    const goods = item.threeGoodThings.filter(Boolean);
    if (goods.length > 0) lines.push(`- דברים טובים: ${goods.join(' | ')}`);
    if (item.goodThingsMyPart) lines.push(`- החלק שלי בכך: ${item.goodThingsMyPart}`);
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
    if (rec.behavioralExperiment) lines.push(`- ניסוי התנהגותי: ${rec.behavioralExperiment}`);
    if (rec.experimentPrediction) lines.push(`- ניבוי מוקדם: ${rec.experimentPrediction}`);
    if (rec.experimentOutcome) lines.push(`- תוצאה במציאות: ${rec.experimentOutcome}`);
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
  if (state.selectedCoreValues && state.selectedCoreValues.length > 0) {
    lines.push(`ערכי ליבה שנבחרו: ${state.selectedCoreValues.join(', ')}`);
  }
  for (const d of state.actDomains) {
    lines.push(
      `- **${d.name}**: חשיבות ${d.importance}/10, מימוש ${d.alignment}/10 — צעד מחויב: ${d.committedAction}`
    );
  }

  return lines.join('\n');
}
