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
    framework: 'Seligman 2005 · Gollwitzer 1999/2006',
    summary: 'שיום ודיוק רגש, מיפוי גוף, שלוש נקודות אור וכוונת יישום ״אם–אז״ עם תוכנית גיבוי.',
    targetCount: 20,
  },
  {
    id: 'expressive',
    index: '02',
    title: 'כתיבה אקספרסיבית חופשית',
    shortTitle: 'פרוטוקול פנבייקר',
    framework: 'Pennebaker & Beall 1986 · Frattaroli 2006',
    summary: 'טיימר 15 דקות לכתיבה רציפה עם סגירת קרקוע קצרה והנחיות בטיחות.',
    targetCount: 20,
  },
  {
    id: 'cbt',
    index: '03',
    title: 'תיעוד והבניית מחשבות CBT',
    shortTitle: 'יומן מחשבות CBT',
    framework: 'Beck 1979 · Cuijpers 2023',
    summary: '10 עיוותי חשיבה, בחינת ראיות, מחשבה מאוזנת וניסוי התנהגותי (שלב 8 אופציונלי).',
    targetCount: 20,
  },
  {
    id: 'somatic',
    index: '04',
    title: 'ויסות סומטי, נשימה ו-DBT',
    shortTitle: 'ויסות וקרקוע',
    framework: 'Balban 2023 · Fincham 2023 · Linehan 2015',
    summary: 'אנחה פיזיולוגית, נשימה קצובה, 5-4-3-2-1 ומיומנויות TIPP ו-STOP עם דגשי בטיחות.',
    targetCount: 20,
  },
  {
    id: 'act',
    index: '05',
    title: 'מצפן ערכים והפרדה קוגניטיבית',
    shortTitle: 'מצפן ערכים ACT',
    framework: 'Hayes et al. 1999/2012 · Gloster 2020',
    summary: 'מיפוי פערים בין חשיבות למימוש ב-6 תחומי חיים ותרגול הפרדה קוגניטיבית.',
    targetCount: 20,
  },
  {
    id: 'compassion',
    index: '06',
    title: 'חמלה עצמית ועבודת צל',
    shortTitle: 'חמלה ועבודת צל',
    framework: 'Neff 2003a/b · Ferrari 2019 · Jung 1951/1959',
    summary: 'שלושת עמודי החמלה עם הגנת Backdraft וחקירת טריגרים והשלכות.',
    targetCount: 20,
  },
  {
    id: 'cards',
    index: '07',
    title: 'קלפי התבוננות ובניית שיחה DEAR MAN',
    shortTitle: 'קלפים ותקשורת',
    framework: 'Linehan 2015 (DBT)',
    summary: 'חפיסת קלפי עומק ומחולל תסריטי שיחה אסרטיביים מלא בן 7 שלבים (DEAR MAN).',
    targetCount: 20,
  },
  {
    id: 'habits',
    index: '08',
    title: 'מעקב הרגלי ויסות וטריגרים',
    shortTitle: 'הרגלים וטריגרים',
    framework: 'Harkin 2016 · Lally 2010',
    summary: 'מטריצה שבועית עם סקירת עומק ותיעוד דפוסי תגובה לטריגרים.',
    targetCount: 20,
  },
  {
    id: 'research',
    index: '09',
    title: 'ספריית המחקר ודירוג הראיות',
    shortTitle: 'ספריית מחקר',
    framework: 'Oxford CEBM 2011 · APA Tolin 2015',
    summary: '20 מקורות אקדמיים מדורגים ב-5 מדרגות ראיה, כולל גודלי אפקט ו-DOI.',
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

// 10 classic distortions popularized by David Burns (Feeling Good, 1980, bibliotherapy) alongside Beck's CBT framework (1979)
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
    name: 'מסנן מנטלי (ראיית מנהרה)',
    englishName: 'Mental Filter / Tunnel Vision',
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
    name: 'קפיצה למסקנות (קריאת מחשבות / ניבוי עתיד)',
    englishName: 'Jumping to Conclusions (Mind Reading / Fortune Telling)',
    definition:
      'שני תתי-סוגים מקוריים אצל ברנס: (1) קריאת מחשבות — הנחה שאת יודעת מה האחר חושב בלי לבדוק; (2) ניבוי עתיד — התייחסות לתחזית שלילית כאל עובדה ודאית.',
    example: 'קריאת מחשבות: ״היא לא ענתה כי היא כועסת עליי״ · ניבוי עתיד: ״ברור שהפגישה תיכשל״.',
    challengeQuestion:
      'האם מדובר בקריאת מחשבות או בניבוי עתיד? אילו עובדות נצפות יש לי בפועל, ומהן שתי פרשנויות חלופיות סבירות?',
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
    guidance:
      'כתבי ברצף מבלי לעצור לתקן שגיאות כתיב או סגנון. במחקר המקורי (1986) ניתנה אותה הנחיה זהה בכל 4 הימים — עירוב עובדות ורגשות.',
  },
  {
    id: 'exp-2',
    category: 'עיבוד אירוע',
    title: 'סיפור עם התחלה, אמצע וסגירה',
    question: 'בחרי אירוע לא פתור שממשיך לחזור למחשבותיך. תארי אותו כסיפור: מה קרה, מה הרגשת בגוף, ומה השתנה בתפיסה שלך מאז?',
    guidance:
      'התאמה מאוחרת של הפרוטוקול משלבת התבוננות במשמעות; מומלץ לעקוב אם עולות תובנות ("כי", "הבנתי") בלי ללחוץ על סגירה בכוח.',
  },
  {
    id: 'exp-3',
    category: 'מכתב שלא נשלח',
    title: 'הדברים שלא נאמרו בזמן אמת',
    question: 'אם היית יכולה לכתוב מכתב כן לחלוטין לאדם קרוב — או לעצמך מתקופה קודמת — בלי שאף אחד יקרא אותו לעולם, מה היית כותבת?',
    guidance: 'שמרי על פרטיות מלאה. הכתיבה נועדה רק עבורך, ולאחריה מומלצות 2 דקות קרקוע ונשימה.',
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
  evidenceNote: string;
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
    name: 'אנחה פיזיולוגית (מומלץ כברירת מחדל)',
    source: 'Balban, Huberman, Spiegel et al., Stanford 2023 (Cell Reports Medicine)',
    evidenceNote:
      'התאמת ממשק: במחקר המקורי הנשימה נעשתה בקצב עצמי (שאיפה כפולה למילוי מרבי ונשיפה איטית ומלאה). השעון הוויזואלי (2.5 + 1.2 + 6.0 ש׳) הוא עזר קצב נוח בלבד — התאימי אותו לקיבולת הריאות שלך.',
    description:
      'שאיפה כפולה דרך האף לפתיחת נאדיות הריאה, ואחריה נשיפה ארוכה ואיטית דרך הפה. בניסוי המבוקר שיפרה את מצב הרוח והורידה קצב נשימה במנוחה (ללא שינוי מובהק ב-HRV או דופק מנוחה).',
    phases: [
      { label: 'שאיפה ראשונה (אף)', instruction: 'שאפי עמוק דרך האף', seconds: 2.5, scale: 1.25 },
      { label: 'שאיפה שנייה קצרה (אף)', instruction: 'הוסיפי שאיפה חדה נוספת למילוי מלא', seconds: 1.2, scale: 1.45 },
      { label: 'נשיפה ארוכה (פה)', instruction: 'נשפי לאט וברכות דרך הפה עד ריקון', seconds: 6.0, scale: 0.9 },
    ],
  },
  {
    id: 'dbt-paced',
    name: 'נשימה קצובה DBT (נשיפה איטית משאיפה)',
    source: 'Marsha Linehan — DBT Skills Training Handouts (2015) · Lehrer et al. (2020)',
    evidenceNote:
      'הנחיית לינהן (2015): 5–6 נשימות בדקה עם נשיפה איטית מהשאיפה — אין חיוב קשיח ל-4/7. התזמון 5 ש׳ / 7 ש׳ כאן הוא דוגמה נפוצה בלבד (~5 נשימות לדקה).',
    description:
      'נשימת תהודה איטית שבה הנשיפה ארוכה מהשאיפה, להורדת עוררות גופנית במצבי מתח או הצפה.',
    phases: [
      { label: 'שאיפה רגועה (דוגמה)', instruction: 'שאפי בנחת דרך האף בקצב נוח (למשל 5 ש׳)', seconds: 5, scale: 1.35 },
      { label: 'נשיפה ממושכת', instruction: 'נשפי לאט יותר מהשאיפה (למשל 7 ש׳)', seconds: 7, scale: 0.9 },
    ],
  },
  {
    id: 'box-breathing',
    name: 'נשימת קופסה (4-4-4-4)',
    source: 'Autonomic Pacing Practice · ראיות מעורבות ומוגבלות (8 RCTs)',
    evidenceNote:
      'הערת ראיות ובטיחות: לעצירות נשימה קיימות ראיות מעורבות, ולאחר מאמץ גופני נשימה רציפה ללא עצירות נמצאה נוחה יותר. אם מופיעה סחרחורת או תחושת חוסר אוויר — דלגי על העצירות ועברי לנשיפה ממושכת.',
    description:
      'ארבעה שלבים שווים למיקוד קשב והאטת קצב. מתאים רק אם עצירות הנשימה מרגישות נינוחות לחלוטין.',
    phases: [
      { label: 'שאיפה', instruction: 'שאפי דרך האף (4 ש׳)', seconds: 4, scale: 1.35 },
      { label: 'החזקה מלאה', instruction: 'השהי בנינוחות (4 ש׳ — דלגי אם לא נוח)', seconds: 4, scale: 1.35 },
      { label: 'נשיפה', instruction: 'שחררי בהדרגה (4 ש׳)', seconds: 4, scale: 0.92 },
      { label: 'החזקה ריקה', instruction: 'מנוחה רכה (4 ש׳ — דלגי אם לא נוח)', seconds: 4, scale: 0.92 },
    ],
  },
];

export const DBT_CRISIS_SKILLS = [
  {
    group: 'TIPP — ויסות פיזיולוגי מהיר (Marsha Linehan, 2015)',
    safetyNote:
      'התוויות נגד חשובות: לפני מים קרים לפנים (רפלקס הצלילה) יש להימנע או להתייעץ רפואית במצבי מחלת לב/הפרעות קצב, שימוש בחוסמי בטא, הפרעות אכילה, תסמונת ריינו או לחץ דם לא מאוזן. לפני עצירות נשימה יש להימנע בהיריון, אפילפסיה, אסתמה חמורה או גלאוקומה.',
    items: [
      {
        code: 'T',
        title: 'טמפרטורה (Temperature)',
        detail: 'שטיפת פנים במים קרים או הצמדת קומפרס קר ללחיים ולמצח למשך עד 30 שניות להפעלת רפלקס הצלילה והאטת דופק (בכפוף להערת הבטיחות לעיל).',
      },
      {
        code: 'I',
        title: 'תנועה אינטנסיבית קצרה (Intense Exercise)',
        detail: 'דקה עד שתיים של קפיצות, עלייה במדרגות או הליכה נמרצת לפריקת עוררות גופנית עודפת.',
      },
      {
        code: 'P',
        title: 'נשימה קצובה (Paced Breathing)',
        detail: '5–6 נשימות בדקה כאשר הנשיפה איטית מהשאיפה (לדוגמה: 5 ש׳ שאיפה, 7 ש׳ נשיפה).',
      },
      {
        code: 'P',
        title: 'הרפיית שרירים זוגית (Paired Muscle Relaxation)',
        detail: 'כיווץ עדין של קבוצת שרירים (כתפיים/ידיים) בזמן שאיפה ושחרור מלא בזמן הנשיפה.',
      },
    ],
  },
  {
    group: 'STOP — עצירת תגובה אימפולסיבית (Marsha Linehan, 2015)',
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
    committedAction: 'שיחת טלפון יזומה לבן משפחה או לחברה שחשוב לשמור על קשר.',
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
    subtitle: 'חקר תגובות חריפות · מסגרת פרשנית',
    prompt: 'איזו התנהגות של אדם אחר עוררה בך השבוע תגובה רגשית חזקה במיוחד? איזה צורך לא מסופק או חלק מוחבא בך התעורר מולה?',
  },
  {
    id: 'shadow-2',
    type: 'shadow-work',
    title: 'איכויות שוויתרתי עליהן כדי להשתלב',
    subtitle: 'זהות והסתגלות · מסגרת פרשנית',
    prompt: 'אילו צדדים בך (עוצמה, רגישות, אסרטיביות, כעס לגיטימי, שובבות) למדת להסתיר כדי לא לאבד שייכות?',
  },
  {
    id: 'shadow-3',
    type: 'shadow-work',
    title: 'מה מסתתר מתחת לקנאה או השוואה',
    subtitle: 'מפת תשוקות חסומות · מסגרת פרשנית',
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

export type EvidenceTier = 1 | 2 | 3 | 4 | 5;

export type ResearchEvidenceType =
  | 'דרגה 1 · מטא-אנליזה / סקירת-על'
  | 'דרגה 2 · ניסוי אקראי מבוקר (RCT)'
  | 'דרגה 3 · מעבדה / רכיבים / מתאמי'
  | 'דרגה 4 · תיקוף כלי מדידה'
  | 'דרגה 5 · ספר קליני / מסגרת תיאורטית';

export const EVIDENCE_TIER_LABELS: Record<EvidenceTier, ResearchEvidenceType> = {
  1: 'דרגה 1 · מטא-אנליזה / סקירת-על',
  2: 'דרגה 2 · ניסוי אקראי מבוקר (RCT)',
  3: 'דרגה 3 · מעבדה / רכיבים / מתאמי',
  4: 'דרגה 4 · תיקוף כלי מדידה',
  5: 'דרגה 5 · ספר קליני / מסגרת תיאורטית',
};

export interface ResearchReference {
  id: string;
  evidenceTier: EvidenceTier;
  evidenceType: ResearchEvidenceType;
  topic: string;
  authors: string;
  year: string;
  publication: string;
  identifier: string;
  effectSizeSummary: string;
  keyFinding: string;
  applicationInJournal: string;
  lastReviewed: string;
  targetModule: Exclude<ModuleId, 'research'>;
  targetLabel: string;
}

export const MODULE_RESEARCH_MAP: Record<Exclude<ModuleId, 'research'>, string> = {
  daily: 'res-seligman-2005',
  expressive: 'res-pennebaker-1986',
  cbt: 'res-cuijpers-2023',
  somatic: 'res-balban-2023',
  act: 'res-gloster-2020',
  compassion: 'res-ferrari-2019',
  cards: 'res-linehan-2015',
  habits: 'res-harkin-2016',
};

// 20 verified academic references graded by Oxford CEBM (2011) & APA (Tolin et al., 2015, doi:10.1111/cpsp.12122)
export const VERIFIED_RESEARCH_LIBRARY: ResearchReference[] = [
  {
    id: 'res-cuijpers-2023',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'מטא-אנליזה עדכנית ל-CBT (כולל הנחיה עצמית)',
    authors: 'Cuijpers et al.',
    year: '2023',
    publication: 'World Psychiatry (409 ניסויים, N = 52,702)',
    identifier: 'doi:10.1002/wps.21069',
    effectSizeSummary: 'CBT מול ביקורת: g = 0.79 · CBT בהנחיה עצמית ללא מלווה: g = 0.45',
    keyFinding:
      'תמיכה רחבת היקף ב-CBT בדיכאון. בהקשר של אפליקציה עצמאית, מדד הייחוס הרלוונטי הוא CBT ללא מלווה (g = 0.45), ולפי Karyotaki et al. (2021, N = 9,751, doi:10.1001/jamapsychiatry.2020.4364) במצוקה בינונית–קשה קיים יתרון ברור לליווי אנושי.',
    applicationInJournal: 'מודול 03 — יומן מחשבות CBT בן 7 שלבים + שלב 8 ניסוי התנהגותי (McManus et al., 2012).',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'cbt',
    targetLabel: 'מעבר ליומן מחשבות CBT (03)',
  },
  {
    id: 'res-gloster-2020',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'סקירת-על של מטא-אנליזות על ACT',
    authors: 'Gloster et al.',
    year: '2020',
    publication: 'Journal of Contextual Behavioral Science (20 מטא-אנליזות, k = 133, N = 12,477)',
    identifier: 'doi:10.1016/j.jcbs.2020.09.009',
    effectSizeSummary: 'דיכאון: g = 0.33 · חרדה: g = 0.24 · כאב כרוני: g = 0.44 מול המתנה/פלצבו',
    keyFinding:
      'ACT מראה יתרון מובהק על המתנה ופלצבו במדדי תפקוד ומצוקה, אך חשוב לציין בשקיפות כי אינה עולה סטטיסטית על CBT פעיל.',
    applicationInJournal: 'מודול 05 — מצפן ערכים ופעולה מחויבת (ACT).',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'act',
    targetLabel: 'מעבר למצפן ערכים ACT (05)',
  },
  {
    id: 'res-fincham-2023',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'מטא-אנליזה על תרגולי נשימה מודרכת',
    authors: 'Fincham et al.',
    year: '2023',
    publication: 'Scientific Reports (מתח k = 12, N = 785; חרדה k = 20; דיכאון k = 18)',
    identifier: 'doi:10.1038/s41598-022-27247-y',
    effectSizeSummary: 'מתח: g = −0.35 · חרדה: g = −0.32 · דיכאון: g = −0.40 מול ביקורת',
    keyFinding:
      'תרגולי נשימה איטית ומכוונת מפחיתים מתח, חרדה ודכדוך ברמה קטנה–בינונית. נתמך גם בסקירת נשימת תהודה (~5.5–6/דקה) של Lehrer et al. (2020, 58 RCTs, doi:10.1007/s10484-020-09466-z).',
    applicationInJournal: 'מודול 04 — נגן הנשימה המונחה ונשיפה איטית משאיפה.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'somatic',
    targetLabel: 'מעבר לוויסות ונשימה (04)',
  },
  {
    id: 'res-ferrari-2019',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'מטא-אנליזה של התערבויות חמלה עצמית',
    authors: 'Ferrari et al.',
    year: '2019',
    publication: 'Mindfulness (k = 27 RCTs, N = 1,480)',
    identifier: 'doi:10.1007/s12671-019-01134-6',
    effectSizeSummary: 'חמלה: g = 0.75 · מתח: g = 0.67 · דיכאון: g = 0.66 · חרדה: g = 0.57 · ביקורת עצמית: g = 0.56',
    keyFinding:
      'תרגולי חמלה עצמית מפחיתים ביקורת עצמית ומחזקים ויסות רגשי. עדכון מתון יותר — Póka et al. (2024, doi:10.1007/s12144-023-04834-4) — מצא g = 0.49 לחמלה ו-g = 0.28 לרגש שלילי, עם יתרון לפנים-אל-פנים על אונליין עצמאי.',
    applicationInJournal: 'מודול 06 — מבנה התרגול התלת-שלבי + אזהרת Backdraft (Germer & Neff, 2015).',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'compassion',
    targetLabel: 'מעבר לחמלה עצמית (06)',
  },
  {
    id: 'res-harkin-2016',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'מטא-אנליזה על מעקב אחר התקדמות ויעדים',
    authors: 'Harkin et al.',
    year: '2016',
    publication: 'Psychological Bulletin (k = 138 ניסויים, N = 19,951)',
    identifier: 'doi:10.1037/bul0000025',
    effectSizeSummary: 'כללי: d+ = 0.40 · מעקב פרטי: d+ = 0.19 · מדווח: d+ = 0.47 · פומבי: d+ = 0.55',
    keyFinding:
      'רישום התקדמות מגביר השגת יעדים. כיוון שביומן פרטי האפקט צנוע יותר (d+ = 0.19), רישום קבוע וסקירה שבועית מובנית מסייעים לצמצם את הפער. מבוסס גם על טקסונומיית Michie et al. (2009 / 2013).',
    applicationInJournal: 'מודול 08 — מטריצת מעקב ההרגלים וסקירת 7 הימים.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'habits',
    targetLabel: 'מעבר להרגלים וטריגרים (08)',
  },
  {
    id: 'res-gollwitzer-sheeran-2006',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'כוונות יישום ותכנון ״אם–אז״ (כולל 1999)',
    authors: 'Gollwitzer (1999); Gollwitzer & Sheeran (2006)',
    year: '1999 / 2006',
    publication: 'American Psychologist (54, 493–503) · Advances in Experimental Social Psychology (k = 94, N > 8,000)',
    identifier: 'doi:10.1016/S0065-2601(06)38002-1',
    effectSizeSummary: 'השגת יעד: d = 0.65 · הגנה מהסחות: d = 0.77 מול מטרה כללית',
    keyFinding:
      'חיבור מפורש בין רמז מצבי לפעולה מוגדרת (״אם יקרה X, אבחר ב-Y״) מגדיל משמעותית את הסיכוי לביצוע פעולות והרגלים. שדרוג מומלץ: הוספת תוכנית גיבוי למצבי הפרעה.',
    applicationInJournal: 'מודול 01 — כוונה התנהגותית ״אם–אז״ ותבנית גיבוי קצרה.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'daily',
    targetLabel: 'מעבר לצ׳ק-אין יומי (01)',
  },
  {
    id: 'res-frattaroli-2006',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'מטא-אנליזה לכתיבה אקספרסיבית (כולל מגבלות)',
    authors: 'Frattaroli (2006); Reinhold, Bürkner & Holling (2018)',
    year: '2006 / 2018',
    publication: 'Psychological Bulletin (k = 146, N = 10,994) · Clinical Psychology: Science and Practice (k = 39 RCTs)',
    identifier: 'doi:10.1037/0033-2909.132.6.823',
    effectSizeSummary: 'Frattaroli: r = 0.075 (d = 0.151) · Smyth 1998: d = 0.47 (התנהגות בריאות d = 0.02)',
    keyFinding:
      'האפקט הממוצע של כתיבה אקספרסיבית קטן ומציאותי, וחזק יותר מ-3 מפגשים של 15 דק׳ ומעלה. ב-Reinhold (2018, doi:10.1111/cpsp.12224) לא נמצא אפקט ארוך-טווח מובהק על תסמיני דיכאון בכתיבה קצרה עצמאית.',
    applicationInJournal: 'מודול 02 — מסגור ריאלי, טיימר 15 דק׳ והנחיית סגירה (Baikie & Wilhelm, 2005).',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'expressive',
    targetLabel: 'מעבר לכתיבה אקספרסיבית (02)',
  },
  {
    id: 'res-cregg-cheavens-2021',
    evidenceTier: 1,
    evidenceType: EVIDENCE_TIER_LABELS[1],
    topic: 'מטא-אנליזה על תרגולי הכרת תודה',
    authors: 'Cregg & Cheavens (2021); Diniz et al. (2023)',
    year: '2021 / 2023',
    publication: 'Journal of Happiness Studies (k = 27, N = 3,675) · Einstein (64 מחקרים)',
    identifier: 'doi:10.1007/s10902-020-00236-6',
    effectSizeSummary: 'חרדה/דיכאון בסיום: g = −0.29 · במעקב: g = −0.23 (ודאות GRADE נמוכה)',
    keyFinding:
      'תרגולי הכרת תודה מניבים אפקט קטן על חרדה, דיכאון ורווחה (Diniz et al., 2023, PMC10393216, doi:10.31744/einstein_journal/2023RW0371). לפי Lyubomirsky et al. (2005, doi:10.1037/1089-2680.9.2.111) עדיפה תדירות גמישה (1–3/שבוע) למניעת הסתגלות הדונית.',
    applicationInJournal: 'מודול 01 — שלוש נקודות אור בגמישות תדירות ושאלת החלק האישי.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'daily',
    targetLabel: 'מעבר לצ׳ק-אין יומי (01)',
  },
  {
    id: 'res-seligman-2005',
    evidenceTier: 2,
    evidenceType: EVIDENCE_TIER_LABELS[2],
    topic: 'ניסוי ״שלושה דברים טובים״ ושחזור מאוחר',
    authors: 'Seligman, Steen, Park & Peterson',
    year: '2005',
    publication: 'American Psychologist (6 זרועות; 577 נרשמו, 411 השלימו 6 חודשים)',
    identifier: 'doi:10.1037/0003-066X.60.5.410',
    effectSizeSummary: 'שחזור Mongrain & Anselmo-Matthews (2012): d = 0.15–0.22 באושר בלבד',
    keyFinding:
      'בניסוי המקורי נרשם שיפור במדדי אושר (SHI) ודכדוך (CES-D) לאורך חצי שנה. עם זאת, שחזור Mongrain (2012, doi:10.1002/jclp.21839) לא מצא יתרון על ״זיכרונות חיוביים״ או על הביקורת בדיכאון.',
    applicationInJournal: 'מודול 01 — טקס סגירת ערב עם ציון חלק אישי בדברים שהצליחו.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'daily',
    targetLabel: 'מעבר לצ׳ק-אין יומי (01)',
  },
  {
    id: 'res-pennebaker-1986',
    evidenceTier: 2,
    evidenceType: EVIDENCE_TIER_LABELS[2],
    topic: 'פרוטוקול הכתיבה האקספרסיבית המקורי',
    authors: 'James W. Pennebaker & Sandra K. Beall',
    year: '1986',
    publication: 'Journal of Abnormal Psychology (N = 46, 4 קבוצות, 15 דק׳ × 4 ערבים)',
    identifier: 'doi:10.1037/0021-843X.95.3.274',
    effectSizeSummary: 'תוצאה גבולית בפניות למרפאה (p = .055) בקבוצת עובדות + רגשות בלבד',
    keyFinding:
      'סטודנטים בריאים שכתבו עובדות ורגשות יחד נמנעו מעלייה בביקורים במרפאה בחצי השנה שלאחר מכן. ההנחיה המקורית הייתה זהה בכל 4 הימים; הרצף התמטי ימים 1–4 הוא עיבוד מאוחר.',
    applicationInJournal: 'מודול 02 — טיימר 15 דק׳, שקיפות לגבי ירידה זמנית במצב הרוח ומעקב 4 ימים.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'expressive',
    targetLabel: 'מעבר לכתיבה אקספרסיבית (02)',
  },
  {
    id: 'res-balban-2023',
    evidenceTier: 2,
    evidenceType: EVIDENCE_TIER_LABELS[2],
    topic: 'אנחה פיזיולוגית מול מדיטציית קשיבות',
    authors: 'Balban, Neri, Kogon, Weed, Nouriani, Jo, Holl, Zeitzer, Spiegel & Huberman',
    year: '2023',
    publication: 'Cell Reports Medicine (108 הוגרלו; ניתוח 28 יום: n = 27 מול n = 22)',
    identifier: 'doi:10.1016/j.xcrm.2022.100895',
    effectSizeSummary: 'יתרון מובהק במצב רוח חיובי וקצב נשימה; אין הבדל מובהק ב-HRV/דופק/שינה/חרדה תכונתית',
    keyFinding:
      '5 דקות יומיות של אנחה פיזיולוגית בקצב עצמי (שאיפה כפולה ונשיפה ממושכת) הפיקו שיפור גדול יותר ברגש חיובי והורידו קצב נשימה במנוחה לעומת קשיבות בלבד.',
    applicationInJournal: 'מודול 04 — אנחה פיזיולוגית (שעון הקצב המוצג הוא עזר חזותי ולא תזמון קשיח מהמחקר).',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'somatic',
    targetLabel: 'מעבר לוויסות ונשימה (04)',
  },
  {
    id: 'res-neff-germer-2013',
    evidenceTier: 2,
    evidenceType: EVIDENCE_TIER_LABELS[2],
    topic: 'ניסוי אקראי מבוקר לתוכנית MSC (חמלה עצמית)',
    authors: 'Kristin D. Neff & Christopher K. Germer',
    year: '2013',
    publication: 'Journal of Clinical Psychology (RCT: n = 25 מול n = 27 המתנה)',
    identifier: 'doi:10.1002/jclp.21923',
    effectSizeSummary: 'שיפור מובהק בחמלה עצמית, קשיבות ורווחה מול רשימת המתנה (מדגם קטן)',
    keyFinding:
      'תוכנית Mindful Self-Compassion העלתה חמלה עצמית והפחיתה חרדה ודכדוך במדגם קטן ברובו של נשים משכילות. לתרגול עצמי מומלץ לשלב הגנה מפני תופעת Backdraft (Germer & Neff, 2015).',
    applicationInJournal: 'מודול 06 — שלושת עמודי החמלה והנחיית האטה/קרקוע במקרה של הצפה.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'compassion',
    targetLabel: 'מעבר לחמלה עצמית (06)',
  },
  {
    id: 'res-linehan-2015',
    evidenceTier: 2,
    evidenceType: EVIDENCE_TIER_LABELS[2],
    topic: 'אימון מיומנויות DBT והתאמה טרנס-אבחונית',
    authors: 'Marsha M. Linehan et al. (2015); Neacsiu et al. (2014)',
    year: '2014 / 2015',
    publication: 'JAMA Psychiatry (N = 99) · Behaviour Research and Therapy (N = 44)',
    identifier: 'doi:10.1001/jamapsychiatry.2014.3039',
    effectSizeSummary: 'שיפור בוויסות רגשי ובהפחתת מצוקה (Neacsiu: doi:10.1016/j.brat.2014.05.005)',
    keyFinding:
      'מיומנויות TIPP, STOP ו-DEAR MAN משולבות בספר ההנחיות המלא של לינהן (2015, ISBN 978-1-4625-1699-5). נוסחת DEAR MAN הרשמית כוללת 7 שלבים (כולל A — Appear confident).',
    applicationInJournal: 'מודולים 04 ו-07 — כרטיסיות TIPP/STOP ומחולל DEAR MAN בן 7 שלבים.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'cards',
    targetLabel: 'מעבר ל-DEAR MAN (07)',
  },
  {
    id: 'res-jamison-scogin-1995',
    evidenceTier: 2,
    evidenceType: EVIDENCE_TIER_LABELS[2],
    topic: 'ביבליותרפיה קוגניטיבית (תמיכה ב-Feeling Good)',
    authors: 'Jamison & Scogin (1995); David D. Burns (1980)',
    year: '1980 / 1995',
    publication: 'Journal of Consulting and Clinical Psychology (ספר ביבליותרפיה + RCT)',
    identifier: 'doi:10.1037/0022-006X.63.4.644',
    effectSizeSummary: 'ירידה מובהקת בתסמיני דיכאון בביבליותרפיה עצמית מול המתנה',
    keyFinding:
      'הספר Feeling Good של ברנס (1980) הוא ספר ביבליותרפיה פופולרי ולא מאמר שפיט; ה-RCT של Jamison & Scogin (1995) בודק בפועל ביבליותרפיה קוגניטיבית ככלי עצמאי ומציג יעילות מול קבוצת המתנה.',
    applicationInJournal: 'מודול 03 — רשימת 10 עיוותי החשיבה (כולל הפרדת קריאת מחשבות/ניבוי עתיד).',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'cbt',
    targetLabel: 'מעבר ליומן מחשבות CBT (03)',
  },
  {
    id: 'res-lieberman-2007',
    evidenceTier: 3,
    evidenceType: EVIDENCE_TIER_LABELS[3],
    topic: 'שיום רגש, גרנולריות ומיפוי סומטי',
    authors: 'Lieberman et al. (2007); Torre & Lieberman (2018); Kashdan et al. (2015)',
    year: '2007–2018',
    publication: 'Psychological Science (n = 30) · Emotion Review · Current Directions',
    identifier: 'doi:10.1111/j.1467-9280.2007.01916.x',
    effectSizeSummary: 'מנגנון ויסות מרומז עדין (לא "מתג כיבוי") · נתמך במחקרי גרנולריות ואינטרוספציה',
    keyFinding:
      'שיום מילולי של רגש מפחית מעט תגובתיות אמיגדלה (Torre & Lieberman, 2018, doi:10.1177/1754073917742706). דיוק ניואנס רגשי (Kashdan et al., 2015, doi:10.1177/0963721414550708) ומיפוי גוף (Craig 2002, Farb 2013, Nummenmaa 2014) תורמים לוויסות יעיל.',
    applicationInJournal: 'מודול 01 — בחירת רגש, שדה דיוק ניואנס רגשי ומיפוי תחושת גוף.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'daily',
    targetLabel: 'מעבר לצ׳ק-אין יומי (01)',
  },
  {
    id: 'res-levin-2012',
    evidenceTier: 3,
    evidenceType: EVIDENCE_TIER_LABELS[3],
    topic: 'הפרדה קוגניטיבית (Defusion) ותהליכי ACT',
    authors: 'Levin et al. (2012); Hayes et al. (2006); Larsson et al. (2016)',
    year: '2006–2016',
    publication: 'Behavior Therapy (k = 66 ניסויי מעבדה) · Behaviour Research and Therapy (44, 1–25)',
    identifier: 'doi:10.1016/j.beth.2012.05.003',
    effectSizeSummary: 'תמיכה מעבדתית בתהליך; Larsson (2016): ללא עליונות בין-קבוצתית מובהקת מול הבניה לאחר תיקון Bonferroni',
    keyFinding:
      'המאמר הנפרד של Hayes, Luoma, Bond, Masuda & Lillis (2006, doi:10.1016/j.brat.2005.06.006) ומחקרי מעבדה מציגים תמיכה במנגנון הדה-פיוז׳ן להפחתת הזדהות עם מחשבות שליליות.',
    applicationInJournal: 'מודול 05 — מעבדת ההפרדה הקוגניטיבית התלת-שלבית.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'act',
    targetLabel: 'מעבר למצפן ערכים ACT (05)',
  },
  {
    id: 'res-lally-2010',
    evidenceTier: 3,
    evidenceType: EVIDENCE_TIER_LABELS[3],
    topic: 'משך היווצרות הרגלים וגמישות בפספוס יום',
    authors: 'Lally, van Jaarsveld, Potts & Wardle (2010); Singh et al. (2024)',
    year: '2010 / 2024',
    publication: 'European Journal of Social Psychology (n = 96; 82 נותחו) · Healthcare (20 מחקרים, N = 2,601)',
    identifier: 'doi:10.1002/ejsp.674',
    effectSizeSummary: 'חציון 66 ימים (טווח 18–254; Singh 2024: חציון 59–66 ימים) — לא ״21 יום״',
    keyFinding:
      'בניית אוטומטיות של הרגל אורכת בממוצע כחודשיים–שלושה עם שונות בין-אישית גדולה. פספוס של יום בודד לא פוגע באופן מהותי במסלול בניית ההרגל (Singh 2024, doi:10.3390/healthcare12232488).',
    applicationInJournal: 'מודול 08 — מיתון ציפיות וגמישות במטריצת ההרגלים.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'habits',
    targetLabel: 'מעבר להרגלים וטריגרים (08)',
  },
  {
    id: 'res-neff-2003b',
    evidenceTier: 4,
    evidenceType: EVIDENCE_TIER_LABELS[4],
    topic: 'תיקוף שאלון החמלה העצמית (SCS)',
    authors: 'Kristin D. Neff (2003b)',
    year: '2003',
    publication: 'Self and Identity, 2(3), 223–250 (נפרד מהמאמר התיאורטי 2003a)',
    identifier: 'doi:10.1080/15298860309027',
    effectSizeSummary: 'תיקוף פסיכומטרי (לא RCT) · המאמר התיאורטי: Neff 2003a, 2(2), 85–101, doi:10.1080/15298860309032',
    keyFinding:
      'בנייה ותיקוף של סולם שלושת צירי החמלה העצמית (טוב-לב, אנושיות משותפת וקשיבות מול המקבילות השיפוטיות). משמש בסיס למדידת התהליך במחקרים המאוחרים.',
    applicationInJournal: 'מודול 06 — מבנה שלוש השאלות בתרגול החמלה העצמית.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'compassion',
    targetLabel: 'מעבר לחמלה עצמית (06)',
  },
  {
    id: 'res-lundgren-2012',
    evidenceTier: 4,
    evidenceType: EVIDENCE_TIER_LABELS[4],
    topic: 'תיקוף כלי מיפוי הערכים (BEVS / VLQ)',
    authors: 'Lundgren et al. (2012); Wilson et al. (2010)',
    year: '2010 / 2012',
    publication: 'Cognitive and Behavioral Practice · The Psychological Record',
    identifier: 'doi:10.1016/j.cbpra.2012.01.004',
    effectSizeSummary: 'תיקוף פסיכומטרי של לוח המטרה Bull’s-Eye (BEVS) ושאלון VLQ (doi:10.1007/BF03395706)',
    keyFinding:
      'תיקוף של כלים חזותיים ומילוליים להערכת פערים בין חשיבות אישית לבין מימוש בפועל בתחומי חיים מרכזיים — הבסיס למדד הפער הממוצע במצפן.',
    applicationInJournal: 'מודול 05 — מצפן הערכים האינטראקטיבי ב-6 תחומי חיים.',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'act',
    targetLabel: 'מעבר למצפן ערכים ACT (05)',
  },
  {
    id: 'res-clinical-books-jung',
    evidenceTier: 5,
    evidenceType: EVIDENCE_TIER_LABELS[5],
    topic: 'ספרים קליניים ומסגרות תיאורטיות (ללא RCT ישיר)',
    authors: 'Beck, Rush, Shaw & Emery (1979) · Hayes, Strosahl & Wilson (1999/2012) · C. G. Jung (1951/1959)',
    year: '1951–2012',
    publication: 'Guilford Press (CBT & ACT) · Aion, CW Vol. 9ii, Princeton Univ. Press (Jung)',
    identifier: 'ISBN 978-0-89862-919-4',
    effectSizeSummary: 'דרגה 5: מדריכים קליניים ומסגרת פרשנית סמלית (לא ניסוי מבוקר)',
    keyFinding:
      'שלושה מקורות יסוד נפרדים: מדריך CBT הקליני (Beck 1979), ספר היסוד של ACT (Hayes, Strosahl & Wilson 1999/2012 — ללא Luoma), ועבודת הצל של יונג (Aion, גרמנית 1951 / אנגלית 1959) המשמשת להתבוננות סמלית בלבד.',
    applicationInJournal: 'מודולים 03, 05 ו-06 (עבודת צל מסומנת במפורש כמסגרת פרשנית משלימה).',
    lastReviewed: 'דצמבר 2026',
    targetModule: 'compassion',
    targetLabel: 'מעבר לעבודת צל וחמלה (06)',
  },
];

// ================================================================
// Module 03 — CBT Detective Work Guiding Questions (CCI-inspired)
// ================================================================
export interface DetectivePrompt {
  id: string;
  target: 'for' | 'against';
  label: string;
  starter: string;
}

export const CBT_DETECTIVE_PROMPTS: DetectivePrompt[] = [
  {
    id: 'det-fact',
    target: 'for',
    label: 'עובדה או פרשנות?',
    starter: 'העובדה המצולמת בלבד ללא השערה: ',
  },
  {
    id: 'det-friend',
    target: 'against',
    label: 'מה הייתי אומרת לחברה?',
    starter: 'אילו חברה קרובה הייתה חווה זאת, הייתי מזכירה לה ש',
  },
  {
    id: 'det-odds',
    target: 'against',
    label: 'מה הסיכוי הריאלי?',
    starter: 'מתוך פעמים קודמות שבהן חששתי כך, התוצאה בפועל הייתה: ',
  },
  {
    id: 'det-missing',
    target: 'against',
    label: 'איזה מידע חסר לי?',
    starter: 'עובדה שעדיין איני יודעת או שהייתה עשויה להסביר אחרת: ',
  },
];

// ================================================================
// Module 05 — Expanded ACT Defusion, Dropping Anchor & Values Sort
// ================================================================
export interface DefusionSample {
  theme: string;
  thought: string;
}

export const ACT_DEFUSION_SAMPLES: DefusionSample[] = [
  { theme: 'עומס', thought: 'אני לא עומדת בעומס' },
  { theme: 'השוואה', thought: 'כולם מתקדמים מהר ממני' },
  { theme: 'פרפקציוניזם', thought: 'אם זה לא מושלם אין טעם לנסות' },
  { theme: 'פחד מדחייה', thought: 'אם אגיד לא, יכעסו או יתרחקו ממני' },
];

export interface DefusionTechnique {
  id: string;
  title: string;
  buildText: (thought: string) => string;
  prompt: string;
}

export const ACT_DEFUSION_TECHNIQUES: DefusionTechnique[] = [
  {
    id: 'thank-mind',
    title: 'תודה למוח שמנסה להגן',
    buildText: (t) => `״תודה מוח, אני רואה שאתה מנסה להזהיר אותי דרך המחשבה ׳${t}׳.״`,
    prompt: 'ההתייחסות למוח כמנגנון הגנה חרוץ מפחיתה את הדחיפות להיאבק בו.',
  },
  {
    id: 'name-story',
    title: 'שם הסיפור החוזר',
    buildText: (t) => `״הנה שוב הסיפור המוכר שלי עולה ברקע — הסיפור על ׳${t}׳.״`,
    prompt: 'כשמזהים מחשבה כ״פרק חוזר״ קל יותר להמשיך בפעולה משמעותית.',
  },
  {
    id: 'leaves-stream',
    title: 'כמו עלה בזרם',
    buildText: (t) => `הניחי את המשפט ״${t}״ על עלה דמיוני וצפי בו נסחף לאט עם המים.`,
    prompt: 'אינך צריכה לגרש את העלה או לתפוס אותו — רק לתת לו לחלוף.',
  },
  {
    id: 'workability',
    title: 'שאלת היעילות (לא אמת/שקר)',
    buildText: (t) => `״אם אחזיק חזק במחשבה ׳${t}׳ עכשיו — האם היא עוזרת לי לחיות כפי שחשוב לי?״`,
    prompt: 'ב-ACT בודקים פחות אם המחשבה ״נכונה״ ויותר אם היא מועילה ברגע הזה.',
  },
];

export interface AnchorStep {
  code: string;
  title: string;
  detail: string;
}

export const ACT_ANCHOR_STEPS: AnchorStep[] = [
  {
    code: 'A',
    title: 'הכרה (Acknowledge)',
    detail: 'הכירי בשקט במחשבות וברגשות שנוכחים עכשיו, בלי לנסות לדחוף אותם החוצה.',
  },
  {
    code: 'C',
    title: 'חזרה לגוף (Come back into body)',
    detail: 'דחפי בעדינות את כפות הרגליים לרצפה, יישרי את הגב והניעי קלות את הכתפיים והאצבעות.',
  },
  {
    code: 'E',
    title: 'התחברות לסביבה (Engage)',
    detail: 'פתחי את המבט אל החדר — הבחיני בחמישה דברים נראים, בצליל אחד ובמה שאת עושה כרגע.',
  },
];

export const ACT_CORE_VALUES_BANK: string[] = [
  'כנות',
  'חמלה',
  'חופש ואוטונומיה',
  'סקרנות ולמידה',
  'חיבור ואינטימיות',
  'אומץ',
  'מנוחה ואיזון',
  'יצירתיות',
  'בריאות וחיוניות',
  'הגינות',
  'הוקרת תודה',
  'שייכות וקהילה',
  'התמדה',
  'הומור וקלילות',
  'קבלה עצמית',
  'משמעות ותרומה',
  'אחריות אישית',
  'נוכחות והקשבה',
  'גבולות ברורים',
  'אסתטיקה ויופי',
];

// ================================================================
// Module 04 — DBT Distress Tolerance: ACCEPTS & IMPROVE (Linehan)
// ================================================================
export interface AcronymSkillItem {
  code: string;
  title: string;
  detail: string;
}

export const DBT_ACCEPTS_SKILLS: AcronymSkillItem[] = [
  {
    code: 'A',
    title: 'פעילויות (Activities)',
    detail: 'עיסוק ממוקד בתחביב, הליכה קצרה, סידור מגירה או שיחת חולין רגועה.',
  },
  {
    code: 'C',
    title: 'נתינה / תרומה (Contributing)',
    detail: 'הודעת אכפתיות למישהו, עזרה קטנה או הסטת הקשב ממעגל הכאב אל הזולת.',
  },
  {
    code: 'C',
    title: 'השוואה מווסתת (Comparisons)',
    detail: 'השוואה לרגע קשה יותר שכבר הצלחת לעבור, להזכיר לעצמך שיש בך יכולת עמידה.',
  },
  {
    code: 'E',
    title: 'רגש נגדי (Emotions)',
    detail: 'צפייה בקטע מצחיק, האזנה למוזיקה קצבית או קריאת סיפור שמעורר רגש אחר.',
  },
  {
    code: 'P',
    title: 'הנחה זמנית בצד (Pushing away)',
    detail: 'בחירה מודעת לשים את הנושא ב״מגירה סגורה״ לשעה הקרובה עד שהעוררות תרד.',
  },
  {
    code: 'T',
    title: 'מחשבות מעסיקות (Thoughts)',
    detail: 'תשבץ, ספירה לאחור בקפיצות של 7, פתרון חידה או שינון מילים משיר מוכר.',
  },
  {
    code: 'S',
    title: 'תחושות פיזיות בטוחות (Sensations)',
    detail: 'החזקת קוביות קרח ביד, כוס תה חמימה, מרקם נעים או שמיעת צליל חד וברור.',
  },
];

export const DBT_IMPROVE_SKILLS: AcronymSkillItem[] = [
  {
    code: 'I',
    title: 'דמיון מיטיב (Imagery)',
    detail: 'דמייני מקום שקט ובטוח לפרטי פרטים — אור, ריח, טמפרטורה ותחושת קרקע יציבה.',
  },
  {
    code: 'M',
    title: 'משמעות (Meaning)',
    detail: 'מציאת ערך או למידה קטנה בתוך הרגע המאתגר, בלי להקטין את הכאב.',
  },
  {
    code: 'P',
    title: 'כוונה / תפילה / מנטרה (Prayer)',
    detail: 'היפתחות לרגע הזה דרך משפט מיקוד, תפילה אישית או קבלה שקטה.',
  },
  {
    code: 'R',
    title: 'הרפיה (Relaxation)',
    detail: 'נשיפה איטית וממושכת, הרפיית לסת וכתפיים, מתיחה עדינה או מקלחת חמימה.',
  },
  {
    code: 'O',
    title: 'דבר אחד ברגע (One thing)',
    detail: 'מיקוד מלא בפעולה יחידה וקטנה כאן ועכשיו — שטיפת כוס, נשימה או צעד אחד.',
  },
  {
    code: 'V',
    title: 'חופשה קצרצרה (Vacation)',
    detail: 'הפסקת 10 דקות ללא מסכים, דרישות או פתרון בעיות — פסק זמן נשימתי מוצהר.',
  },
  {
    code: 'E',
    title: 'עידוד עצמי (Encouragement)',
    detail: 'דיבור פנימי יציב וריאלי: ״אני עוברת רגע קשה, גם זה ישתנה״.',
  },
];

// ================================================================
// Module 07 — DBT Interpersonal Effectiveness: GIVE & FAST
// ================================================================
export const DBT_GIVE_SKILLS: AcronymSkillItem[] = [
  {
    code: 'G',
    title: 'עדינות (Gentle)',
    detail: 'שמירה על כבוד הדדי: ללא תקיפה, איומים, זלזול או שפיטה.',
  },
  {
    code: 'I',
    title: 'התעניינות אמיתית (Interested)',
    detail: 'הקשבה לצד השני עד הסוף, קשר עין והימנעות מקטיעת דבריו.',
  },
  {
    code: 'V',
    title: 'תיקוף (Validate)',
    detail: 'הכרה ברגשות, בצרכים ובנקודת המבט של האחר — גם אם אינך מסכימה עם המסקנה.',
  },
  {
    code: 'E',
    title: 'נימה קלילה ונינוחה (Easy manner)',
    detail: 'חיוך עדין כשמתאים, טון רגוע והורדת מתח מיותר בשיחה.',
  },
];

export const DBT_FAST_SKILLS: AcronymSkillItem[] = [
  {
    code: 'F',
    title: 'הוגנות (Fair)',
    detail: 'שמירה על הוגנות גם כלפי עצמך וגם כלפי האדם שמולך.',
  },
  {
    code: 'A',
    title: 'ללא התנצלות יתר (no Apologies)',
    detail: 'לא להתנצל על עצם הבקשה, הרגש או ההצבה של גבול סביר.',
  },
  {
    code: 'S',
    title: 'נאמנות לערכים (Stick to values)',
    detail: 'לא לוותר על היושרה והערכים החשובים לך רק כדי לרצות או להימנע מאי-נוחות.',
  },
  {
    code: 'T',
    title: 'כנות (Truthful)',
    detail: 'דיבור ישיר ומדויק — ללא הגזמות, הסתרות או הצגת חוסר אונים מלאכותי.',
  },
];

