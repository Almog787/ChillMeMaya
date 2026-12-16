import { ActValueDomain, HabitItem, ModuleId } from './journal-types';

export interface ModuleMeta {
  id: ModuleId;
  index: string;
  title: string;
  shortTitle: string;
  framework: string;
  summary: string;
  targetCount: number;
}

export const MODULES_META: ModuleMeta[] = [
  {
    id: 'daily',
    index: '01',
    title: 'צ׳ק-אין יומי וטקס בוקר/ערב',
    shortTitle: 'צ׳ק-אין יומי',
    framework: 'Seligman 2005 · Gollwitzer 1999',
    summary: 'מיפוי רגש וגוף, שלוש נקודות אור וכוונה התנהגותית אחת.',
    targetCount: 20,
  },
  {
    id: 'expressive',
    index: '02',
    title: 'כתיבה אקספרסיבית חופשית',
    shortTitle: 'פרוטוקול פנבייקר',
    framework: 'Pennebaker & Beall 1986',
    summary: 'טיימר 15 דקות לכתיבה רציפה ללא צנזורה במשך 4 ימים.',
    targetCount: 20,
  },
  {
    id: 'cbt',
    index: '03',
    title: 'תיעוד והבניית מחשבות CBT',
    shortTitle: 'יומן מחשבות CBT',
    framework: 'Beck 1979 · Burns 1980',
    summary: 'זיהוי 10 עיוותי חשיבה, בחינת ראיות ובניית מחשבה מאוזנת.',
    targetCount: 20,
  },
  {
    id: 'somatic',
    index: '04',
    title: 'ויסות סומטי, נשימה ו-DBT',
    shortTitle: 'ויסות וקרקוע',
    framework: 'Linehan DBT · Stanford 2023',
    summary: 'אנחה פיזיולוגית בזמן אמת, קרקוע 5-4-3-2-1 ומיומנויות משבר TIPP ו-STOP.',
    targetCount: 20,
  },
  {
    id: 'act',
    index: '05',
    title: 'מצפן ערכים והפרדה קוגניטיבית',
    shortTitle: 'מצפן ערכים ACT',
    framework: 'Hayes ACT Hexaflex',
    summary: 'מיפוי פערים בין חשיבות למימוש ב-6 תחומי חיים ותרגול דה-פיוז׳ן.',
    targetCount: 20,
  },
  {
    id: 'compassion',
    index: '06',
    title: 'חמלה עצמית ועבודת צל',
    shortTitle: 'חמלה ועבודת צל',
    framework: 'Kristin Neff 2003 · Jung',
    summary: 'תרגול שלושת עמודי החמלה העצמית וחקירת טריגרים והשלכות.',
    targetCount: 20,
  },
  {
    id: 'cards',
    index: '07',
    title: 'קלפי התבוננות ובניית שיחה DEAR MAN',
    shortTitle: 'קלפים ותקשורת',
    framework: 'Linehan Interpersonal Skills',
    summary: 'חפיסת קלפי עומק לפי נושאים ומחולל תסריטי שיחה אסרטיביים.',
    targetCount: 20,
  },
  {
    id: 'habits',
    index: '08',
    title: 'מעקב הרגלי ויסות וטריגרים',
    shortTitle: 'הרגלים וטריגרים',
    framework: 'Behavioral Tracking',
    summary: 'מטריצה שבועית של עוגני יציבות ותיעוד דפוסי תגובה לטריגרים.',
    targetCount: 20,
  },
  {
    id: 'research',
    index: '09',
    title: 'ספריית המחקר והמקורות המאומתים',
    shortTitle: 'ספריית מחקר',
    framework: 'Clinical Evidence Base',
    summary: 'מאגר מחקרים קליניים מאומתים בפסיכולוגיה וכלים ליישום יומיומי.',
    targetCount: 20,
  },
];

export const EMOTIONS_LIST = [
  { id: 'calm', label: 'שלווה', tone: 'נעים' },
  { id: 'gratitude', label: 'הכרת תודה', tone: 'נעים' },
  { id: 'curiosity', label: 'סקרנות', tone: 'נעים' },
  { id: 'hope', label: 'תקווה', tone: 'נעים' },
  { id: 'fatigue', label: 'עייפות', tone: 'מאותגר' },
  { id: 'anxiety', label: 'מתח / דאגה', tone: 'מאותגר' },
  { id: 'sadness', label: 'עצב', tone: 'מאותגר' },
  { id: 'anger', label: 'כעס / תסכול', tone: 'מאותגר' },
  { id: 'overwhelm', label: 'הצפה', tone: 'מאותגר' },
  { id: 'loneliness', label: 'בדידות', tone: 'מאותגר' },
];

export const BODY_LOCATIONS = [
  'כתפיים וצוואר',
  'בית החזה והנשימה',
  'בטן ומערכת העיכול',
  'לסת ומצח',
  'תחושה מפושטת של קלילות',
  'לא מורגשת תחושה מובחנת',
];

export interface CognitiveDistortion {
  id: string;
  name: string;
  englishName: string;
  definition: string;
  example: string;
  challengeQuestion: string;
}

// All 10 classic cognitive distortions popularized by Dr. David Burns (Feeling Good, 1980) from Aaron Beck's CBT framework
export const COGNITIVE_DISTORTIONS: CognitiveDistortion[] = [
  {
    id: 'all-or-nothing',
    name: 'חשיבת הכל או כלום',
    englishName: 'All-or-Nothing Thinking',
    definition: 'ראיית מצבים בקטגוריות קיצוניות של שחור או לבן, בלי גווני ביניים.',
    example: '״אם לא ביצעתי את כל המשימות בצורה מושלמת, כל היום הזה הוא כישלון.״',
    challengeQuestion: 'איזה מרחב קיים בין 0% הצלחה ל-100% שלמות?',
  },
  {
    id: 'overgeneralization',
    name: 'הכללת יתר',
    englishName: 'Overgeneralization',
    definition: 'הסקת מסקנה גורפת ונצחית מתוך אירוע שלילי יחיד.',
    example: '״השיחה הזו לא הסתדרה, זה תמיד קורה לי ואף פעם לא אצליח.״',
    challengeQuestion: 'האם האירוע הבודד הזה באמת מעיד על כלל קבוע בכל הזמנים?',
  },
  {
    id: 'mental-filter',
    name: 'מסנן מנטלי',
    englishName: 'Mental Filter',
    definition: 'התמקדות בלעדית בפרט שלילי אחד והתעלמות מכל שאר התמונה.',
    example: '״קיבלתי תשע מחמאות והערה אחת — וכל מה שאני חושבת עליו הוא ההערה.״',
    challengeQuestion: 'מה אני מסננת החוצה כרגע כדי להוכיח את התחושה הקשה?',
  },
  {
    id: 'disqualifying-positive',
    name: 'פסילת החיובי',
    englishName: 'Disqualifying the Positive',
    definition: 'דחיית חוויות או הישגים חיוביים בטענה שהם ״מקריים״ או ״לא נחשבים״.',
    example: '״הצלחתי בפרויקט רק כי היה לי מזל, זה לא אומר עליי שום דבר.״',
    challengeQuestion: 'אם חברה קרובה הייתה מגיעה לאותה תוצאה, האם הייתי מבטלת את חלקה כך?',
  },
  {
    id: 'jumping-to-conclusions',
    name: 'קפיצה למסקנות',
    englishName: 'Jumping to Conclusions',
    definition: 'פרשנות שלילית נחרצת ללא עובדות — בקריאת מחשבות או בניבוי עתידות.',
    example: '״היא לא ענתה להודעה כי היא כועסת עליי״ או ״ברור שהפגישה תיכשל״.',
    challengeQuestion: 'אילו עובדות נצפות יש לי בפועל, ומהן שתי פרשנויות סבירות אחרות?',
  },
  {
    id: 'magnification',
    name: 'העצמה והמזעור',
    englishName: 'Magnification / Catastrophizing',
    definition: 'ניפוח הטעויות והסכנות מעבר לפרופורציה, והקטנת החוזקות האישיות.',
    example: '״הטעות הקטנה הזו תהרוס לי את כל הקריירה.״',
    challengeQuestion: 'כמה משקל יהיה לאירוע הזה בעוד שבוע, חודש או שנה?',
  },
  {
    id: 'emotional-reasoning',
    name: 'הנמקה רגשית',
    englishName: 'Emotional Reasoning',
    definition: 'הנחה שהרגש השלילי משקף בהכרח עובדה אובייקטיבית במציאות.',
    example: '״אני מרגישה חסרת ערך היום, ולכן אני באמת חסרת ערך.״',
    challengeQuestion: 'הרגש אמיתי וחשוב — אבל האם התחושה היא הוכחה לעובדה חיצונית?',
  },
  {
    id: 'should-statements',
    name: 'הצהרות ״חייבת״ ו״צריכה״',
    englishName: 'Should Statements',
    definition: 'הפעלת נוקשות פנימית דרך כללים מוחלטים שמייצרים אשמה ותסכול.',
    example: '״אני חייבת להיות תמיד בשליטה ולא להרגיש פחד אף פעם.״',
    challengeQuestion: 'מה יקרה אם אחליף את המילה ״חייבת״ ב״הייתי מעדיפה״ או ״אנושי ש...״?',
  },
  {
    id: 'labeling',
    name: 'תיוג עצמי או אחר',
    englishName: 'Labeling',
    definition: 'צורה קיצונית של הכללה שבה מדביקים תווית זהות קבועה במקום לתאר התנהגות.',
    example: 'במקום ״שכחתי להתקשר״ — ״אני אדם אגואיסטי וכושל״.',
    challengeQuestion: 'איזו התנהגות ספציפית קרתה כאן, בנפרד מהזהות השלמה שלי?',
  },
  {
    id: 'personalization',
    name: 'פרסונליזציה (ייחוס עצמי)',
    englishName: 'Personalization',
    definition: 'נטילת אחריות או אשמה מלאה על אירוע שאינו בשליטתך הבלעדית.',
    example: '״האווירה בערב הייתה מתוחה — בטוח זה בגלל משהו שעשיתי.״',
    challengeQuestion: 'אילו גורמים ונסיבות של אנשים אחרים השפיעו גם הם על המצב?',
  },
];

export interface WritingPromptItem {
  id: string;
  category: string;
  title: string;
  question: string;
  guidance: string;
}

export const EXPRESSIVE_PROMPTS: WritingPromptItem[] = [
  {
    id: 'exp-1',
    category: 'פריקת עומס',
    title: 'מה יושב מתחת לפני השטח השבוע',
    question: 'מהו הדבר שגוזל ממך הכי הרבה אנרגיה נפשית בימים האחרונים, ושאת נמנעת מלבטא בקול?',
    guidance: 'כתבי ברצף מבלי לעצור לתקן שגיאות כתיב או סגנון. שימי לב למעבר מתיאור עובדתי להבנת המשמעות האישית.',
  },
  {
    id: 'exp-2',
    category: 'עיבוד אירוע',
    title: 'סיפור עם התחלה, אמצע וסגירה',
    question: 'בחרי אירוע לא פתור שממשיך לחזור למחשבותיך. תארי אותו כסיפור: מה קרה, מה הרגשת בגוף, ומה השתנה בתפיסה שלך מאז?',
    guidance: 'מחקרו של פנבייקר מצא ששימוש במילים סיבתיות ותובנה ("כי", "הבנתי", "המשמעות") תומך בעיבוד רגשי יעיל.',
  },
  {
    id: 'exp-3',
    category: 'מכתב שלא נשלח',
    title: 'הדברים שלא נאמרו בזמן אמת',
    question: 'אם היית יכולה לכתוב מכתב כן לחלוטין לאדם קרוב — או לעצמך מתקופה קודמת — בלי שאף אחד יקרא אותו לעולם, מה היית כותבת?',
    guidance: 'שמרי על פרטיות מלאה. הכתיבה נועדה רק עבורך כדי לשחרר עומס רגשי ממושך.',
  },
  {
    id: 'exp-4',
    category: 'שינוי ומעברים',
    title: 'הפחד שמאחורי ההחלטה הבאה',
    question: 'איזו בחירה או צעד חשוב את דוחה כרגע? תארי את התרחיש שממנו את חוששת ואת הצורך האנושי שמסתתר בתוך החשש הזה.',
    guidance: 'התבונני בפחד כסימן למה שחשוב לך, לא כהוראה לעצור.',
  },
  {
    id: 'exp-5',
    category: 'גבולות ואנרגיה',
    title: 'איפה ויתרתי על הקול שלי',
    question: 'היזכרי ברגע מהחודש האחרון שבו אמרת ״כן״ כשהתכוונת ל״לא״. מה פחדת שיקרה אילו היית מציבה גבול ברור?',
    guidance: 'זהי את האמונה הפנימית שהובילה לוויתור — ריצוי, פחד מדחייה או הימנעות מקונפליקט.',
  },
  {
    id: 'exp-6',
    category: 'הווה ועתיד',
    title: 'שיחה עם העצמי בעוד שנה',
    question: 'דמייני שאת בעוד שנה במצב רגוע ויציב יותר. מה היה הצעד הקטן והמדויק שעזר לך לעבור את התקופה הנוכחית?',
    guidance: 'התמקדי בהרגל יומיומי בר-ביצוע ולא במהפכה דרמטית.',
  },
];

export interface BreathingProtocol {
  id: string;
  name: string;
  source: string;
  description: string;
  phases: Array<{
    label: string;
    instruction: string;
    seconds: number;
    scale: number;
  }>;
}

export const BREATHING_PROTOCOLS: BreathingProtocol[] = [
  {
    id: 'physiological-sigh',
    name: 'אנחה פיזיולוגית (Physiological Sigh)',
    source: 'Balban, Huberman et al., Stanford 2023 (Cell Reports Medicine)',
    description:
      'שאיפה כפולה דרך האף לפתיחת נאדיות הריאה, ואחריה נשיפה ארוכה ואיטית דרך הפה להורדת עוררות סימפתטית תוך 1–3 דקות.',
    phases: [
      { label: 'שאיפה ראשונה (אף)', instruction: 'שאפי עמוק דרך האף', seconds: 2.5, scale: 1.25 },
      { label: 'שאיפה שנייה קצרה (אף)', instruction: 'הוסיפי שאיפה חדה נוספת למילוי מלא', seconds: 1.2, scale: 1.45 },
      { label: 'נשיפה ארוכה (פה)', instruction: 'נשפי לאט וברכות דרך הפה עד ריקון', seconds: 6.0, scale: 0.9 },
    ],
  },
  {
    id: 'dbt-paced',
    name: 'נשימה קצובה DBT (הארכת נשיפה)',
    source: 'Marsha Linehan — DBT TIPP Paced Breathing',
    description:
      'קצב שבו הנשיפה ארוכה מהשאיפה מפעיל את עצב הוואגוס ומסייע בהורדת דופק ולחץ במצבי מצוקה.',
    phases: [
      { label: 'שאיפה רגועה', instruction: 'שאפי דרך האף לספירה של 4', seconds: 4, scale: 1.35 },
      { label: 'נשיפה ממושכת', instruction: 'נשפי באטיות לספירה של 7', seconds: 7, scale: 0.9 },
    ],
  },
  {
    id: 'box-breathing',
    name: 'נשימת קופסה (4-4-4-4)',
    source: 'Autonomic Pacing Practice',
    description:
      'ארבעה שלבים שווים לייצוב קשב, מיקוד נשימה והפחתת מחשבות דוהרות לפני פעולה חשובה.',
    phases: [
      { label: 'שאיפה', instruction: 'שאפי דרך האף (4 שניות)', seconds: 4, scale: 1.35 },
      { label: 'החזקה מלאה', instruction: 'השהי את האוויר בנינוחות (4 שניות)', seconds: 4, scale: 1.35 },
      { label: 'נשיפה', instruction: 'שחררי בהדרגה (4 שניות)', seconds: 4, scale: 0.92 },
      { label: 'החזקה ריקה', instruction: 'מנוחה לפני המחזור הבא (4 שניות)', seconds: 4, scale: 0.92 },
    ],
  },
];

export const DBT_CRISIS_SKILLS = [
  {
    group: 'TIPP — ויסות פיזיולוגי מהיר (Marsha Linehan)',
    items: [
      {
        code: 'T',
        title: 'טמפרטורה (Temperature)',
        detail: 'שטיפת פנים במים קרים או הצמדת קומפרס קר ללחיים ולמצח למשך 30 שניות להפעלת רפלקס הצלילה והאטת דופק.',
      },
      {
        code: 'I',
        title: 'תנועה אינטנסיבית קצרה (Intense Exercise)',
        detail: 'דקה עד שתיים של קפיצות, עלייה במדרגות או הליכה נמרצת לפריקת אדרנלין וקורטיזול עודפים.',
      },
      {
        code: 'P',
        title: 'נשימה קצובה (Paced Breathing)',
        detail: 'נשיפה ארוכה משמעותית מהשאיפה (למשל 4 שניות שאיפה, 7 שניות נשיפה).',
      },
      {
        code: 'P',
        title: 'הרפיית שרירים זוגית (Paired Muscle Relaxation)',
        detail: 'כיווץ מכוון של קבוצת שרירים (כתפיים/ידיים) בזמן שאיפה ושחרור מלא בזמן הנשיפה.',
      },
    ],
  },
  {
    group: 'STOP — עצירת תגובה אימפולסיבית (Marsha Linehan)',
    items: [
      { code: 'S', title: 'עצרי (Stop)', detail: 'קפאי לרגע. אל תגיבי, אל תשלחי הודעה ואל תקבלי החלטה מתוך סערה.' },
      { code: 'T', title: 'קחי צעד אחורה (Take a step back)', detail: 'התרחקי פיזית או מנטלית. קחי נשימה עמוקה אחת ליצירת מרווח.' },
      { code: 'O', title: 'התבונני (Observe)', detail: 'שימי לב מה קורה בגוף, אילו מחשבות עוברות ומהו הטריגר החיצוני — כעובדות בלבד.' },
      { code: 'P', title: 'פעלי מתוך מודעות (Proceed mindfully)', detail: 'בחרי תגובה שמשרתת את הערכים ארוכי הטווח שלך, לא את הדחף הרגעי.' },
    ],
  },
];

export const DEFAULT_ACT_DOMAINS: ActValueDomain[] = [
  {
    id: 'relationships',
    name: 'קשרים וזוגיות',
    description: 'כנות, הקשבה, קרבה רגשית ונוכחות בקשרים קרובים.',
    importance: 9,
    alignment: 6,
    committedAction: 'הודעה קצרה של אכפתיות או שיחה ללא מסכים ל-20 דקות השבוע.',
  },
  {
    id: 'purpose',
    name: 'עבודה, יצירה וייעוד',
    description: 'משמעות, תרומה, מקצועיות ועקביות במלאכה שלך.',
    importance: 8,
    alignment: 7,
    committedAction: 'בלוק עבודה עמוקה אחד של 45 דקות ביום על הדבר החשוב באמת.',
  },
  {
    id: 'health',
    name: 'בריאות וגוף',
    description: 'שינה, תנועה, תזונה והקשבה לאיתותים סומטיים.',
    importance: 9,
    alignment: 5,
    committedAction: 'הליכה של 15 דקות באור יום טבעי לפני שעות הצהריים.',
  },
  {
    id: 'growth',
    name: 'צמיחה ולמידה',
    description: 'סקרנות, התפתחות תודעתית, קריאה והתמודדות אמיצה עם אי-ודאות.',
    importance: 8,
    alignment: 6,
    committedAction: 'קריאת 10 עמודים או כתיבת רפלקציה שבועית קבועה.',
  },
  {
    id: 'community',
    name: 'משפחה וקהילה',
    description: 'שייכות, תמיכה הדדית ונתינה בסביבה הקרובה.',
    importance: 7,
    alignment: 6,
    committedAction: 'שיחת טלפון יזומה לבן משפחה או לחבר שחשוב לשמור איתו על קשר.',
  },
  {
    id: 'rest',
    name: 'פנאי, משחק ומנוחה',
    description: 'הנאה ללא מטרה תועלתית, טבע, אמנות והתאוששות.',
    importance: 8,
    alignment: 4,
    committedAction: 'שעה אחת של פעילות שאינה נמדדת בהישג או בפרודוקטיביות.',
  },
];

export interface CompassionPrompt {
  id: string;
  type: 'self-compassion' | 'shadow-work';
  title: string;
  subtitle: string;
  prompt: string;
}

export const COMPASSION_PROMPTS: CompassionPrompt[] = [
  {
    id: 'comp-1',
    type: 'self-compassion',
    title: 'שלושת עמודי החמלה של קריסטין נף',
    subtitle: 'קשיבות · אנושיות משותפת · טוב-לב עצמי',
    prompt: 'תארי רגע שבו שפטת את עצמך בחומרה השבוע. נסחי שלושה משפטים: הכרה בכאב בלי הגזמה, תזכורת שזו חוויה אנושית משותפת, ומילים חמות כפי שהיית אומרת לחברה.',
  },
  {
    id: 'comp-2',
    type: 'self-compassion',
    title: 'מכתב מהקול המיטיב שבך',
    subtitle: 'ויסות אשמה ובושה',
    prompt: 'כתבי פסקה קצרה מעמדה של דמות תומכת ומפוכחת שרואה גם את המאמץ שלך וגם את הפגיעות שלך — מה היא רוצה שתזכרי היום?',
  },
  {
    id: 'comp-3',
    type: 'self-compassion',
    title: 'כשביקורת פנימית מנסה להגן',
    subtitle: 'זיהוי כוונה חיובית מתחת לביקורת',
    prompt: 'ממה הקול הביקורתי בראשך מנסה להגן עליך (כישלון, דחייה, הפתעה)? איך אפשר לשמור על ההגנה הזו בלי להכאיב לעצמך?',
  },
  {
    id: 'shadow-1',
    type: 'shadow-work',
    title: 'השתקפות בטריגר (עבודת צל)',
    subtitle: 'חקר תגובות חריפות',
    prompt: 'איזו התנהגות של אדם אחר עוררה בך השבוע תגובה רגשית חזקה במיוחד? איזה צורך לא מסופק או חלק מוחבא בך התעורר מולה?',
  },
  {
    id: 'shadow-2',
    type: 'shadow-work',
    title: 'איכויות שוויתרתי עליהן כדי להשתלב',
    subtitle: 'זהות והסתגלות',
    prompt: 'אילו צדדים בך (עוצמה, רגישות, אסרטיביות, כעס לגיטימי, שובבות) למדת להסתיר כדי לא לאבד שייכות?',
  },
  {
    id: 'shadow-3',
    type: 'shadow-work',
    title: 'מה מסתתר מתחת לקנאה או השוואה',
    subtitle: 'מפת תשוקות חסומות',
    prompt: 'כאשר את מרגישה צביטה של קנאה כלפי מישהו, איזו כמיהה אותנטית שלך מבקשת ממך תשומת לב?',
  },
];

export interface ReflectionCard {
  id: string;
  category: string;
  title: string;
  question: string;
  followUp: string;
}

export const REFLECTION_CARDS: ReflectionCard[] = [
  {
    id: 'card-1',
    category: 'גבולות',
    title: 'המחיר של הימנעות מקונפליקט',
    question: 'איפה אני משלמת מחיר שקט של טינה פנימית רק כדי לשמור על שלום חיצוני מדומה?',
    followUp: 'מהי האמירה הקטנה והמכבדת ביותר שאוכל לומר השבוע?',
  },
  {
    id: 'card-2',
    category: 'מערכות יחסים',
    title: 'בקשה ישירה במקום רמזים',
    question: 'איזה צורך שלי אני מצפה שאנשים קרובים ינחשו לבד מבלי שביטאתי אותו בבהירות?',
    followUp: 'נסחי אותו כבקשה חיובית ומעשית (״יעזור לי אם...״).',
  },
  {
    id: 'card-3',
    category: 'ויסות וחרדה',
    title: 'מעגל השליטה',
    question: 'מתוך מה שמעסיק אותי כרגע — מה נמצא בידיי היום, ומהו ניסיון לשלוט בתוצאה שאינה בשליטתי?',
    followUp: 'בחרי פעולה אחת שבתוך מעגל השליטה המיידי.',
  },
  {
    id: 'card-4',
    category: 'זהות',
    title: 'נרטיב ישן שכבר קטן עליי',
    question: 'איזה תפקיד ישן במשפחה או בעבודה (״המצילה״, ״החזקה שלא צריכה עזרה״, ״המוותרת״) כבר אינו מתאים למי שאני היום?',
    followUp: 'איזו התנהגות אחת תחליף את התפקיד הזה השבוע?',
  },
  {
    id: 'card-5',
    category: 'שחרור',
    title: 'רשות להיות בתהליך',
    question: 'באיזה תחום בחיי אני דורשת מעצמי תוצאה סופית במקום לכבד שלב ביניים של למידה?',
    followUp: 'מה ייחשב היום כהתקדמות מספקת דיה?',
  },
  {
    id: 'card-6',
    category: 'חיוניות',
    title: 'מקור האנרגיה השקט',
    question: 'מתי בפעם האחרונה הרגשתי נוכחות מלאה בלי צורך להוכיח דבר? מה היה שם?',
    followUp: 'איך ניתן להקצות לזה 20 דקות ביומן השבוע?',
  },
];

export const DEFAULT_HABITS: HabitItem[] = [
  { id: 'hab-sleep', title: 'שינה קבועה (7+ שעות)', category: 'בסיס גופני', completedDates: [] },
  { id: 'hab-move', title: 'תנועה / הליכה 20 דקות', category: 'בסיס גופני', completedDates: [] },
  { id: 'hab-breath', title: 'תרגול נשימה / ויסות סומטי', category: 'ויסות עצבי', completedDates: [] },
  { id: 'hab-write', title: 'כתיבה או צ׳ק-אין יומי', category: 'בהירות רגשית', completedDates: [] },
  { id: 'hab-screen', title: 'שעה ללא מסכים לפני שינה', category: 'היגיינת קשב', completedDates: [] },
  { id: 'hab-connect', title: 'שיחה או מפגש אנושי משמעותי', category: 'חיבור ושייכות', completedDates: [] },
];

export type ResearchEvidenceType =
  | 'מחקר אמפירי מבוקר'
  | 'מסגרת קלינית ותיאורטית משלימה';

export interface ResearchReference {
  id: string;
  evidenceType: ResearchEvidenceType;
  topic: string;
  authors: string;
  year: string;
  publication: string;
  keyFinding: string;
  applicationInJournal: string;
  targetModule: Exclude<ModuleId, 'research'>;
  targetLabel: string;
}

export const MODULE_RESEARCH_MAP: Record<Exclude<ModuleId, 'research'>, string> = {
  daily: 'res-seligman',
  expressive: 'res-pennebaker',
  cbt: 'res-beck-burns',
  somatic: 'res-stanford-sigh',
  act: 'res-hayes-act',
  compassion: 'res-neff',
  cards: 'res-linehan-dbt',
  habits: 'res-gollwitzer',
};

export const VERIFIED_RESEARCH_LIBRARY: ResearchReference[] = [
  {
    id: 'res-beck-burns',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'הבניה קוגניטיבית ו-10 עיוותי חשיבה (CBT)',
    authors: 'Dr. Aaron T. Beck; Dr. David D. Burns',
    year: '1979 / 1980',
    publication: 'Cognitive Therapy of Depression · Feeling Good: The New Mood Therapy',
    keyFinding:
      'המצוקה הרגשית אינה נובעת רק מהאירוע עצמו אלא מהמחשבות האוטומטיות והפרשנות הקוגניטיבית. מתן שם מדויק לעיוות חשיבה (כגון הכללת יתר או חשיבת שחור-לבן) מאפשר לבחון ראיות ולהפחית תסמיני חרדה ודיכאון.',
    applicationInJournal: 'מודול 03 — טופס תיעוד המחשבות בן 7 השלבים ורשימת 10 עיוותי החשיבה.',
    targetModule: 'cbt',
    targetLabel: 'מעבר ליומן מחשבות CBT (03)',
  },
  {
    id: 'res-pennebaker',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'פרוטוקול הכתיבה האקספרסיבית (4 ימים × 15 דקות)',
    authors: 'Dr. James W. Pennebaker & Sandra K. Beall',
    year: '1986',
    publication: 'Journal of Abnormal Psychology (University of Texas at Austin)',
    keyFinding:
      'משתתפים שכתבו במשך 15 דקות ליום לאורך 4 ימים רצופים על חוויות רגשיות עמוקות הפגינו בטווח הארוך ירידה מובהקת בפניות למרכז הבריאות ושיפור במדדים חיסוניים, במיוחד כאשר פיתחו נרטיב סיבתי ותובנתי.',
    applicationInJournal: 'מודול 02 — טיימר 15 דקות מובנה, מעקב 4 ימים ודירוג תחושה לפני ואחרי.',
    targetModule: 'expressive',
    targetLabel: 'מעבר לכתיבה אקספרסיבית (02)',
  },
  {
    id: 'res-neff',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'שלושת מרכיבי החמלה העצמית',
    authors: 'Dr. Kristin Neff',
    year: '2003',
    publication: 'Self and Identity · Self-Compassion Scale',
    keyFinding:
      'חמלה עצמית מורכבת משלושה צירים: טוב-לב עצמי מול שיפוטיות עצמית, אנושיות משותפת מול בידוד, וקשיבות מאוזנת מול הזדהות יתר. נמצא שהיא מנבאת חוסן נפשי יציב יותר מהערכה עצמית מותנית הצלחה.',
    applicationInJournal: 'מודול 06 — מבנה התרגול התלת-שלבי ומכתב מהקול המיטיב.',
    targetModule: 'compassion',
    targetLabel: 'מעבר לחמלה עצמית ועבודת צל (06)',
  },
  {
    id: 'res-stanford-sigh',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'האנחה הפיזיולוגית והארכת נשיפה',
    authors: 'Melis Yilmaz Balban, Andrew Huberman, David Spiegel et al.',
    year: '2023',
    publication: 'Cell Reports Medicine (Stanford University School of Medicine)',
    keyFinding:
      'ניסוי מבוקר אקראי הראה שתרגול יומי קצר של 5 דקות נשימה מחזורית עם אנחה פיזיולוגית (שאיפה כפולה ונשיפה ממושכת) הפיק שיפור גדול יותר במצב הרוח והפחתת קצב נשימה במנוחה לעומת מדיטציית קשיבות בלבד.',
    applicationInJournal: 'מודול 04 — נגן הנשימה המונחה בקצב שאיפה כפולה ונשיפה איטית.',
    targetModule: 'somatic',
    targetLabel: 'מעבר לוויסות ונשימה (04)',
  },
  {
    id: 'res-linehan-dbt',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'מיומנויות ויסות מצוקה TIPP, STOP ו-DEAR MAN',
    authors: 'Dr. Marsha M. Linehan',
    year: '1993 / 2015',
    publication: 'DBT Skills Training Manual',
    keyFinding:
      'במצבי הצפה רגשית גבוהה, כלים התנהגותיים-פיזיולוגיים (שינוי טמפרטורה, נשימה קצובה, עצירה מבוקרת) מורידים עוררות גופנית לפני ניסיון פתרון קוגניטיבי, ומסגרות תקשורת מובנות משפרות אסרטיביות והצבת גבולות.',
    applicationInJournal: 'מודולים 04 ו-07 — כרטיסיות TIPP/STOP ומחולל שיחות DEAR MAN.',
    targetModule: 'cards',
    targetLabel: 'מעבר לקלפים ושיחות DEAR MAN (07)',
  },
  {
    id: 'res-seligman',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'שלושה דברים טובים וייחוס יומיומי (פסיכולוגיה חיובית)',
    authors: 'Dr. Martin E. P. Seligman, Tracy A. Steen, Nansook Park & Christopher Peterson',
    year: '2005',
    publication: 'American Psychologist',
    keyFinding:
      'כתיבה יומית של שלושה דברים שהלכו כשורה והסבר מדוע הם קרו (Three Good Things) במשך שבוע נמצאה קשורה לעלייה ממושכת ברווחה הנפשית ולירידה בתסמיני דכדוך במעקב של חצי שנה.',
    applicationInJournal: 'מודול 01 — טקס הערב היומי עם שלוש נקודות האור.',
    targetModule: 'daily',
    targetLabel: 'מעבר לצ׳ק-אין יומי (01)',
  },
  {
    id: 'res-gollwitzer',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'כוונות יישום ותכנון "אם-אז" (Implementation Intentions)',
    authors: 'Dr. Peter M. Gollwitzer',
    year: '1999',
    publication: 'American Psychologist (Vol. 54, No. 7, pp. 493–503)',
    keyFinding:
      'קישור מפורש בין רמז מצבי צפוי לבין פעולה מוגדרת ("אם יקרה מצב X, אפעל בדרך Y") יוצר אוטומציה אסטרטגית ומגדיל משמעותית את הסיכוי לביצוע הרגלים ופעולות יחסית להצבת מטרה כללית בלבד.',
    applicationInJournal: 'מודולים 01 ו-08 — שדה הכוונה ההתנהגותית בבוקר ומעקב עוגני השגרה.',
    targetModule: 'habits',
    targetLabel: 'מעבר להרגלים וטריגרים (08)',
  },
  {
    id: 'res-hayes-act',
    evidenceType: 'מחקר אמפירי מבוקר',
    topic: 'תרפיית קבלה ומחויבות וגמישות פסיכולוגית (ACT Hexaflex)',
    authors: 'Dr. Steven C. Hayes, Kirk D. Strosahl, Kelly G. Wilson & Jason B. Luoma',
    year: '1999 / 2006',
    publication: 'Behaviour Research and Therapy (2006) · Guilford Press (1999)',
    keyFinding:
      'במקום מאבק בתוכן המחשבות, יצירת הפרדה קוגניטיבית (Defusion), קבלה של אי-נוחות ופעולה מחויבת לאור ערכים אישיים מגבירות גמישות פסיכולוגית ומשפרות מדדי תפקוד ורווחה נפשית.',
    applicationInJournal: 'מודול 05 — מצפן תחומי החיים ומעבדת ההפרדה הקוגניטיבית התלת-שלבית.',
    targetModule: 'act',
    targetLabel: 'מעבר למצפן ערכים ACT (05)',
  },
  {
    id: 'res-jung-shadow',
    evidenceType: 'מסגרת קלינית ותיאורטית משלימה',
    topic: 'עבודת צל, השלכות ואינטגרציה אישית',
    authors: 'Carl Gustav Jung',
    year: '1951',
    publication: 'Aion: Researches into the Phenomenology of the Self (Collected Works Vol. 9ii)',
    keyFinding:
      'מודל עומק פסיכולוגי המתמקד בחלקים באישיות שהודחקו לצורך הסתגלות חברתית ונוטים להתבטא כהשלכה או כתגובה רגשית חריפה כלפי הזולת. ההכרה בהם משמשת כלי רפלקטיבי משלים (לא ניסוי קליני מבוקר).',
    applicationInJournal: 'מודול 06 — שאלות עבודת צל לחקר טריגרים, השלכות וקנאה.',
    targetModule: 'compassion',
    targetLabel: 'מעבר לעבודת צל וחמלה (06)',
  },
];
