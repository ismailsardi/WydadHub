import { isolateDeep } from "../bidi";
import type { Messages } from "./en";

/**
 * Arabic plurals have six forms. Numbers stay in Western digits, as on Moroccan sites.
 * Forms: one (1), two (2), few (3-10), many (11-99), other (0, 100+).
 */
const rules = new Intl.PluralRules("ar");
type Forms = { one: string; two: string; few: (n: number) => string; many: (n: number) => string; other: (n: number) => string };
const plural = (n: number, f: Forms) => {
  switch (rules.select(n)) {
    case "one":
      return f.one;
    case "two":
      return f.two;
    case "few":
      return f.few(n);
    case "many":
      return f.many(n);
    default:
      return f.other(n);
  }
};
const titlesWord: Forms = {
  one: "لقب واحد",
  two: "لقبان",
  few: (n) => `${n} ألقاب`,
  many: (n) => `${n} لقبا`,
  other: (n) => `${n} لقب`,
};
const timesWord: Forms = {
  one: "مرة واحدة",
  two: "مرتين",
  few: (n) => `${n} مرات`,
  many: (n) => `${n} مرة`,
  other: (n) => `${n} مرة`,
};
const ordinal = (n: number) => `${n}`;
const DECADES: Record<number, string> = {
  1930: "الثلاثينيات",
  1940: "الأربعينيات",
  1950: "الخمسينيات",
  1960: "الستينيات",
  1970: "السبعينيات",
  1980: "الثمانينيات",
  1990: "التسعينيات",
};

// Number ranges are wrapped in left-to-right isolates so "2021–22" doesn't read "22–2021".
export const ar: Messages = isolateDeep<Messages>({
  meta: {
    siteTitle: "WydadHub · موسوعة الوداد الرياضي",
    siteDescription: "ألقاب الوداد الرياضي ومواسمه ولاعبوه ومدربوه وأرقامه القياسية، في موقع واحد سريع وسهل البحث.",
    tagline: "موسوعة الوداد الرياضي",
  },
  common: {
    skip: "انتقل إلى المحتوى",
    home: "الرئيسية",
    homeAria: "الصفحة الرئيسية لـ WydadHub",
    search: "بحث",
    searchShort: "ابحث في الموقع…",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    language: "اللغة",
    source: "المصدر",
    notAvailable: "غير متوفر",
    champions: "البطل",
    legend: "أسطورة",
    clubLegend: "أسطورة النادي",
    firstTeam: "الفريق الأول",
    decade: (d: number) => DECADES[d] ?? `${d}`,
    ordinal,
    finished: (pos: number) => `المركز ${pos}`,
    inLeague: (pos: number) => `المركز ${pos} في البطولة`,
  },
  nav: {
    main: "القائمة الرئيسية",
    mobile: "قائمة الهاتف",
    footer: "روابط أسفل الصفحة",
    trophies: "الألقاب",
    seasons: "المواسم",
    squad: "اللاعبون",
    coaches: "المدربون",
    records: "الأرقام القياسية",
    facts: "هل تعلم؟",
    about: "حول الموقع",
    github: "GitHub",
  },
  footer: {
    blurbBefore:
      "موسوعة غير رسمية عن نادي الوداد الرياضي، من إنجاز المشجعين، ولا علاقة لها بالنادي. المعطيات مأخوذة من مصادر عامة، وكلها مذكورة في ",
    blurbLink: "صفحة حول الموقع",
    blurbAfter: ".",
  },
  share: {
    share: "مشاركة",
    copy: "نسخ الرابط",
    copied: "تم نسخ الرابط",
    whatsapp: "واتساب",
    x: "النشر على X",
    download: "تحميل البطاقة",
  },
  home: {
    badge: "الدار البيضاء · تأسس يوم 8 ماي 1937",
    heroBefore: "كل شيء عن ",
    heroAccent: "الوداد",
    heroAfter: " في مكان واحد.",
    heroText: "الألقاب، وكل مواسم البطولة منذ 1956، والتشكيلة الحالية، وأساطير النادي، والمدربون والأرقام القياسية. معطيات موثقة، وبحث سريع.",
    ctaSearch: "ابحث في الأرشيف",
    ctaTrophies: "ادخل خزانة الألقاب",
    statLeague: "لقب البطولة",
    statMostRecent: (season: string) => `آخرها: ${season}`,
    statCaf: "دوري أبطال إفريقيا",
    statThrone: "كأس العرش",
    statTotal: "لقبا منذ 1937",
    statContinental: (n: number) => `منها ${n} قارية`,
    trophyRoom: "خزانة الألقاب",
    allTrophies: (n: number) => `كل الكؤوس (${n})`,
    decades: "سبعة عقود في البطولة",
    allSeasons: "كل المواسم",
    longestRunLabel: "أطول سلسلة ألقاب:",
    longestRun: (n: number, from: string, to: string) => `${n} ألقاب متتالية، من ${from} إلى ${to}.`,
    podiumLabel: "المراكز الثلاثة الأولى:",
    podium: (pct: number) => `في ${pct}% من مواسم البطولة المسجلة.`,
    latestHonours: "آخر الألقاب",
    legends: "أساطير النادي",
    allLegends: "كل الأساطير",
  },
  didYouKnow: {
    title: "هل تعلم؟",
    another: "معلومة أخرى",
    all: (n: number) => `الكل (${n})`,
  },
  trophies: {
    metaTitle: "خزانة الألقاب",
    metaDescription: "كل الألقاب التي أحرزها الوداد الرياضي، حسب المسابقة والموسم.",
    eyebrow: "السجل الذهبي",
    title: "خزانة الألقاب",
    intro: (titles: number, competitions: number) =>
      `${titles} لقبا في ${competitions} مسابقة، من أول كأس سوبر سنة 1940 إلى التاج الإفريقي الثالث سنة 2022.`,
    scope: {
      DOMESTIC: "محليا",
      CONTINENTAL: "إفريقيا",
      INTERCONTINENTAL: "بين القارات",
      REGIONAL: "عربيا ومغاربيا",
    },
    titleCount: (n: number) => plural(n, titlesWord),
    sourceBefore: "كل الألقاب منذ تأسيس النادي سنة 1937 تُحتسب بالطريقة نفسها. المصادر مذكورة في ",
    sourceLink: "صفحة حول الموقع",
    sourceAfter: ".",
    decadeTitle: "الألقاب في كل عقد، في كل المسابقات",
    decadeSubtitle: "حسب السنة التي حُسم فيها كل لقب.",
    decadeAria: "رسم بياني لعدد الألقاب في كل عقد",
    open: "صفحة الكأس",
  },
  trophy: {
    eyebrow: "الكأس",
    wonTimes: (n: number) => `أحرزه ${plural(n, timesWord)}`,
    summary: (n: number, first: string, last: string) =>
      n === 1 ? `أحرزه الوداد مرة واحدة، في موسم ${first}.` : `أحرزه الوداد ${plural(n, timesWord)}. أول مرة في ${first}، وآخر مرة في ${last}.`,
    seasonsWon: "مواسم التتويج",
    first: "أول تتويج",
    last: "آخر تتويج",
    back: "خزانة الألقاب",
    others: "المزيد من خزانة الألقاب",
  },
  facts: {
    metaTitle: "هل تعلم؟",
    metaDescription: "معلومات عن الوداد الرياضي، مع مصدر كل واحدة منها.",
    eyebrow: "معلومات",
    title: "هل تعلم؟",
    intro: (n: number) => `${n} معلومة عن الوداد، من 1937 إلى اليوم. كل معلومة مرفقة برابط مصدرها.`,
    category: {
      club: "النادي",
      titles: "الألقاب",
      league: "البطولة",
      results: "المباريات",
      people: "اللاعبون والمدربون",
    },
  },
  fact: {
    eyebrow: "هل تعلم؟",
    back: "كل المعلومات",
    previous: "السابقة",
    next: "التالية",
    metaTitle: (n: number) => `هل تعلم؟ رقم ${n}`,
  },
  records: {
    metaTitle: "الأرقام القياسية",
    metaDescription: "الأرقام القياسية للوداد الرياضي: المواسم والنتائج واللاعبون.",
    eyebrow: "محطات",
    title: "أرقام النادي القياسية",
    intro: "أبرز الأرقام في تاريخ الوداد. فريق موسم 1985–86 ما زال يملك معظم أرقام البطولة.",
    category: { league: "مواسم البطولة", results: "أكبر الانتصارات", players: "اللاعبون" },
    source: "الأرقام كما وردت في مقال النادي على ويكيبيديا.",
  },
  players: {
    metaTitle: "اللاعبون والأساطير",
    metaDescription: "التشكيلة الحالية للوداد الرياضي وأساطير النادي.",
    eyebrow: "الرجال",
    title: "اللاعبون والأساطير",
    intro: (players: number, nations: number) => `${players} لاعبا في الفريق الأول من ${nations} دول، والأسماء التي صنعت مجد النادي.`,
    current: "التشكيلة الحالية",
    legends: "أساطير النادي",
    squadSource: (asOf: string) => `التشكيلة كما وردت في ويكيبيديا بتاريخ ${asOf}. التشكيلة تتغير كثيرا، والتحديث الأسبوعي للمعطيات يبقيها محيّنة.`,
    legendsSourceBefore:
      "لاعبون سابقون بارزون ورد ذكرهم في مقال النادي على ويكيبيديا. لا نعرض إحصائيات مسيرتهم بعد، لأننا لا ننشر إلا الأرقام الموثقة. اطلع على ",
    legendsSourceLink: "صفحة المعطيات",
    legendsSourceAfter: ".",
    position: { GK: "حارس مرمى", DF: "مدافع", MF: "لاعب وسط", FW: "مهاجم" },
    positionGroup: { GK: "حراس المرمى", DF: "المدافعون", MF: "لاعبو الوسط", FW: "المهاجمون" },
    all: "الكل",
    filterPlaceholder: "ابحث بالاسم أو الرقم",
    filterAria: "تصفية اللاعبين بالاسم أو رقم القميص",
    tabsAria: "تصفية حسب المركز",
    noMatch: "لا يوجد لاعب يطابق هذا البحث.",
  },
  player: {
    back: "اللاعبون والأساطير",
    atWydad: "مع الوداد",
    fallbackLegend: "من بين اللاعبين السابقين البارزين في النادي.",
    fallbackCurrent: "ضمن التشكيلة الحالية للفريق الأول.",
    readMore: "للمزيد",
    lookUp: (name: string) => `اطلع على المسيرة الكاملة لـ ${name} في ويكيبيديا.`,
    searchWikipedia: "ابحث في ويكيبيديا",
    moreLegends: "أساطير أخرى",
    morePosition: { GK: "حراس آخرون", DF: "مدافعون آخرون", MF: "لاعبو وسط آخرون", FW: "مهاجمون آخرون" },
  },
  seasons: {
    metaTitle: "المواسم",
    metaDescription: "ترتيب الوداد الرياضي في البطولة، موسما بموسم، منذ 1956–57.",
    eyebrow: "تاريخ البطولة",
    title: "المواسم",
    intro: (count: number, titles: number, pct: number, streak: number, from: string, to: string) =>
      `${count} موسما مسجلا في البطولة، من 1956–57 إلى اليوم. ${titles} لقبا، والمراكز الثلاثة الأولى في ${pct}% من المواسم، وأطول سلسلة ${streak} ألقاب متتالية (من ${from} إلى ${to}).`,
    byDecade: "عقدا بعقد",
    key: { champions: "البطل", second: "الثاني", third: "الثالث", fourthFifth: "الرابع أو الخامس", lower: "السادس أو أقل", xi: "تشكيلة أساسية موثقة" },
    noXi: "لا توجد بعد تشكيلة أساسية موثقة لهذا الموسم. لا نعرض إلا التشكيلات المأخوذة من تقرير مباراة.",
    source:
      "مرّر المؤشر على موسم لترى ألقابه، وتشكيلة أساسية إن وُجد تقرير مباراة. الترتيب النهائي مأخوذ من قائمة مواسم الوداد على ويكيبيديا؛ وفي موسم 1986–87 يظهر الترتيب في الدور الحاسم على اللقب.",
  },
  season: {
    metaTitle: (label: string) => `موسم ${label}`,
    eyebrow: "الموسم",
    champions: "بطل المغرب.",
    finished: (pos: number) => `أنهى البطولة في المركز ${pos}.`,
    notRecorded: "الترتيب غير مسجل.",
    trophiesWon: (n: number) => ` ${plural(n, titlesWord)} هذا الموسم.`,
    leagueFinish: "الترتيب النهائي",
    trophies: "ألقاب الموسم",
    noTrophy: "لا يوجد لقب كبير مسجل في هذا الموسم.",
    startingXi: "التشكيلة الأساسية",
    headCoach: "المدرب",
    noCoach: "لا يوجد مدرب مسجل لهذا الموسم بعد.",
    coachNote: "مستخرج من فترات كل مدرب، لذلك قد يظهر اسمان إذا تغيّر المدرب خلال الموسم.",
    navAria: "التنقل بين المواسم",
  },
  chart: {
    title: (from: string, to: string) => `الترتيب في البطولة من ${from} إلى ${to}`,
    subtitle: "كلما ارتفع الخط كان الترتيب أفضل. مرّر المؤشر أو المس موسما.",
    legend: "لقب البطولة",
    aria: (n: number) => `رسم بياني لترتيب الوداد في البطولة خلال ${n} موسما.`,
    table: "عرض كجدول",
  },
  lineup: { from: "التشكيلة الأساسية حسب" },
  coaches: {
    metaTitle: "المدربون",
    metaDescription: "كل مدربي الوداد الرياضي منذ 1939.",
    eyebrow: "دكة البدلاء",
    title: "المدربون",
    intro: (n: number, since: number) => `${n} مدربا منذ ${since}. تغيّر المدربون في السنوات الخمس عشرة الأخيرة أسرع بكثير مما كان عليه الحال في العقود الأولى.`,
    mostSpells: "أكثر عدد من الفترات",
    longestSpell: "أطول فترة متواصلة",
    years: (n: number) => `${n} س`,
    since2010: "مدربون تولوا المهمة منذ 2010",
    source: (min: number, max: number) =>
      `كل شريط يمثل فترة، على خط زمني واحد من ${min} إلى ${max}. القائمة من مقال النادي على ويكيبيديا، وقد تنقصها الفترات المؤقتة.`,
  },
  about: {
    metaTitle: "حول المعطيات",
    eyebrow: "المنهجية",
    title: "حول المعطيات",
    intro: "لا ينشر WydadHub إلا المعلومات التي يمكن ربطها بمصدر عام. الرقم الذي لا مصدر له لا مكان له في الموقع.",
    sources: "المصادر",
    retrieved: (date: string) => `تاريخ الاطلاع ${date}`,
    how: "كيف يعمل الموقع",
    steps: [
      { title: "1. الاستخراج.", text: "برنامج ETL بلغة Python يجلب الصفحات من واجهة ويكيبيديا كل أسبوع عبر GitHub Actions." },
      { title: "2. المعالجة.", text: "يقرأ جداول التشكيلة والمواسم، ويوحّد الأسماء والمواسم، ويتحقق من كل سطر وفق مخطط محدد." },
      { title: "3. التحميل.", text: "تُضاف ملفات JSON النظيفة إلى المستودع عبر pull request، ثم تُحمّل في Postgres باستعمال Prisma." },
      { title: "4. العرض.", text: "يولّد Next.js كل الصفحات مسبقا، فيكون الموقع سريعا ومجانيا في الاستضافة." },
    ],
    languagesTitle: "اللغات",
    languages: "الموقع متوفر بالإنجليزية والفرنسية والعربية. في قوائم اللاعبين وصفحاتهم وقائمة المدربين تبقى الأسماء بحروفها اللاتينية المعتادة كما في المصادر، وكل ما عدا ذلك مترجم.",
    disclaimerTitle: "تنبيه",
    disclaimer:
      "WydadHub مشروع غير رسمي من إنجاز المشجعين، ولا علاقة له بنادي الوداد الرياضي ولا يحظى بدعمه. لا يستعمل شعار النادي ولا أي صور محمية بحقوق النشر. وجدت خطأ؟ افتح issue على GitHub.",
  },
  notFound: {
    title: "تسلل",
    text: "هذه الصفحة غير موجودة في الأرشيف. جرّب البحث، أو عد إلى الصفحة الرئيسية.",
  },
  search: {
    placeholder: "ابحث عن لاعب أو موسم أو كأس أو مدرب…",
    dialog: "البحث في WydadHub",
    close: "إغلاق البحث",
    noMatch: (q: string) => `لا توجد نتيجة لـ «${q}».`,
    kind: { Player: "لاعب", Legend: "أسطورة", Season: "موسم", Trophy: "كأس", Coach: "مدرب", Fact: "معلومة", Page: "صفحة" },
    leagueChampions: "بطل المغرب",
    winners: "التتويج",
    headCoach: (spells: string) => `مدرب · ${spells}`,
    pages: {
      trophies: { title: "خزانة الألقاب", subtitle: "كل الألقاب منذ 1937، حسب المسابقة", keywords: "ألقاب كؤوس بطولات" },
      seasons: { title: "المواسم", subtitle: "الترتيب في كل موسم منذ 1956", keywords: "البطولة الترتيب" },
      players: { title: "اللاعبون", subtitle: "الفريق الأول وأساطير النادي", keywords: "لاعبين تشكيلة" },
      coaches: { title: "المدربون", subtitle: "كل المدربين منذ 1939", keywords: "مدرب" },
      records: { title: "الأرقام القياسية", subtitle: "أرقام النادي ومحطاته", keywords: "" },
      facts: { title: "هل تعلم؟", subtitle: "معلومات عن النادي مع مصادرها", keywords: "معلومات" },
      about: { title: "حول المعطيات", subtitle: "المصادر والمنهجية", keywords: "مصادر" },
    },
  },
  og: {
    didYouKnow: "هل تعلم؟",
    titles: (n: number) => (n === 1 ? "لقب" : n === 2 ? "لقبان" : n <= 10 ? "ألقاب" : "لقبا"),
    trophyRoom: "خزانة الألقاب",
    heroLine: "كل شيء عن الوداد في مكان واحد.",
  },
  countries: {
    MAR: "المغرب",
    CGO: "الكونغو",
    COD: "الكونغو الديمقراطية",
    BFA: "بوركينا فاسو",
    BOL: "بوليفيا",
    BRA: "البرازيل",
    JOR: "الأردن",
    NED: "هولندا",
    SEN: "السنغال",
    CMR: "الكاميرون",
    CIV: "كوت ديفوار",
    NGA: "نيجيريا",
    GAB: "الغابون",
    LBR: "ليبيريا",
  },
});
