export type ModuleId =
  | 'daily'
  | 'expressive'
  | 'cbt'
  | 'somatic'
  | 'act'
  | 'compassion'
  | 'cards'
  | 'habits'
  | 'research';

export interface DailyCheckinEntry {
  id: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
  timeOfDay: 'morning' | 'evening' | 'midday';
  emotion: string;
  intensity: number; // 1-10
  energy: number; // 1-10
  sleepHours: number;
  bodyLocation: string;
  emotionNuance?: string;
  intention: string;
  fallbackIntention?: string;
  threeGoodThings: [string, string, string];
  goodThingsMyPart?: string;
  note: string;
}

export interface ExpressiveEntry {
  id: string;
  date: string;
  createdAt: string;
  promptId: string;
  promptTitle: string;
  durationSeconds: number;
  wordCount: number;
  preMood: number; // 1-10
  postMood: number; // 1-10
  content: string;
}

export interface CbtThoughtRecord {
  id: string;
  createdAt: string;
  situation: string;
  emotion: string;
  initialIntensity: number; // 0-100
  automaticThought: string;
  distortions: string[];
  evidenceFor: string;
  evidenceAgainst: string;
  balancedThought: string;
  finalIntensity: number; // 0-100
  experimentPrediction?: string;
  behavioralExperiment?: string;
  experimentOutcome?: string;
}

export interface SomaticLogEntry {
  id: string;
  createdAt: string;
  protocolName: string;
  cyclesCompleted: number;
  preArousal: number; // 1-10
  postArousal: number; // 1-10
  notes: string;
}

export interface ActValueDomain {
  id: string;
  name: string;
  description: string;
  importance: number; // 1-10
  alignment: number; // 1-10
  committedAction: string;
}

export interface CompassionEntry {
  id: string;
  createdAt: string;
  type: 'self-compassion' | 'shadow-work';
  promptTitle: string;
  mindfulObservation: string;
  commonHumanity: string;
  kindResponse: string;
}

export interface DearManScript {
  id: string;
  createdAt: string;
  recipient: string;
  describe: string;
  express: string;
  assert: string;
  reinforce: string;
  mindfulAnchor: string;
  appearConfident?: string;
  negotiate: string;
}

export interface HabitItem {
  id: string;
  title: string;
  category: string;
  completedDates: string[]; // YYYY-MM-DD[]
}

export interface TriggerLogEntry {
  id: string;
  createdAt: string;
  trigger: string;
  reaction: string;
  copingUsed: string;
  outcomeRating: number; // 1-5
}

export interface CustomPrompt {
  id: string;
  module: 'expressive' | 'compassion' | 'cards';
  category: string;
  title: string;
  question: string;
  followUp?: string;
}

export interface JournalState {
  version: number;
  userName: string;
  activeModule: ModuleId;
  lastSection: 'overview' | 'workspace';
  lastUpdatedAt: string;
  lastBackupAt: string | null;
  notesCountAtLastBackup: number;
  dailyCheckins: DailyCheckinEntry[];
  expressiveEntries: ExpressiveEntry[];
  cbtRecords: CbtThoughtRecord[];
  somaticLogs: SomaticLogEntry[];
  actDomains: ActValueDomain[];
  compassionEntries: CompassionEntry[];
  dearManScripts: DearManScript[];
  habits: HabitItem[];
  triggerLogs: TriggerLogEntry[];
  customPrompts: CustomPrompt[];
  favoriteCardIds: string[];
  selectedCoreValues?: string[];
}
