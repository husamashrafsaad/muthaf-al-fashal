export type WingId =
  | "art-literature"
  | "initiatives-projects"
  | "personal-endeavors"
  | "articles";

export type SculptureKey =
  | "arch-plinth"
  | "gathering-circle"
  | "open-manuscript"
  | "draped-frame"
  | "compass-hourglass"
  | "ceramic-vessel"
  | "folio-nib"
  | "folded-zine"
  | "stained-glass-ray";

export type AttributionType = "real" | "pseudonym" | "anonymous";
export type ExhibitStatus = "pending" | "approved" | "rejected";

export interface WingInfo {
  id: WingId;
  name: string;
  shortLabel: string;
  description: string;
  defaultSculpture: SculptureKey;
}

export interface SculptureInfo {
  key: SculptureKey;
  wing: WingId;
  name: string;
  description: string;
  defaultMaterial: string;
}

export const WINGS: WingInfo[] = [
  {
    id: "art-literature",
    name: "الفن والأدب",
    shortLabel: "الفن والأدب",
    description:
      "القصيدة التي لم تكتب, الرواية التي لم تكتمل, واللوحة التي جفت ألوانها- هنا نخلد رؤية الفنان",
    defaultSculpture: "open-manuscript",
  },
  {
    id: "initiatives-projects",
    name: "المبادرات والمشاريع",
    shortLabel: "المبادرات والمشاريع",
    description:
      "مبادرات مجتمعية, مشاريع طموحة, وأفكار سابقة لأوانها- هنا نكرم الطموح",
    defaultSculpture: "arch-plinth",
  },
  {
    id: "personal-endeavors",
    name: "المساعي الشخصية",
    shortLabel: "المساعي الشخصية",
    description:
      "تجربة التغيير الشخصي, العادة التي لم تلتزم بها, او لم تتركها, النمط الذي عالجته بالتحليل النفسي لاحقا- هنا نكرم الوعي الذاتي",
    defaultSculpture: "compass-hourglass",
  },
  {
    id: "articles",
    name: "الأبحاث والمقالات",
    shortLabel: "الأبحاث والمقالات",
    description:
      "ان تجرأت على السؤال, فانك ستجد شيئا يتحدى الخوف, للابحاث والمقالات والأطاريح التي لم تنشر- هنا نكرم الجرأة والفضول",
    defaultSculpture: "folio-nib",
  },
];

export const WING_MAP: Record<WingId, WingInfo> = Object.fromEntries(
  WINGS.map((w) => [w.id, w]),
) as Record<WingId, WingInfo>;

export const SCULPTURES: SculptureInfo[] = [
  {
    key: "open-manuscript",
    wing: "art-literature",
    name: "المخطوطة المفتوحة على الحامل",
    description: "صفحتان من الحجر الجيري المصقول تنتظران استكمال السطر الأخير",
    defaultMaterial: "حجر جيري أبيض، مداد رمادي داكن، وتفاصيل من اللازورد المزجج",
  },
  {
    key: "draped-frame",
    wing: "art-literature",
    name: "بوابة النجمة البغدادية",
    description: "بوابة ثلاثية من الحجر الهادئ تتوسطها نجمة ثمانية من اللازورد",
    defaultMaterial: "حجر جيري مصقول، خزف لازوردي، ومعدن رمادي مطفأ",
  },
  {
    key: "arch-plinth",
    wing: "initiatives-projects",
    name: "المصطبة والرواق المضيء",
    description:
      "رواق مفتوح باثني عشر عمودا من المرمر الأبيض والخزف اللازوردي، يحفظ المحاولة في ضوء النهار شاهدا على الجرأة لا على الهزيمة",
    defaultMaterial:
      "مرمر أبيض مصقول، معدن رمادي مطفأ، وتطعيم بخزف اللازورد",
  },
  {
    key: "gathering-circle",
    wing: "initiatives-projects",
    name: "مجلس اللقاء الدائري",
    description: "جلسة دائرية من الحجر المصقول حول حلقة مركزية مضاءة بنور السماء",
    defaultMaterial: "حجر جيري فاتح، بلاط لازورد داكن، ومعدن رمادي مصقول",
  },
  {
    key: "compass-hourglass",
    wing: "personal-endeavors",
    name: "المدار الفلكي المفتوح",
    description: "حلقات قياس معدنية تدور حول كرة لازوردية فوق قاعدة حجرية",
    defaultMaterial: "معدن رمادي مطفأ، حجر جيري مصقول، وخزف لازورد",
  },
  {
    key: "ceramic-vessel",
    wing: "personal-endeavors",
    name: "الجرة البغدادية المزججة",
    description: "إناء من الطين المصقول واللازورد بعلامة وقوف في منتصفه",
    defaultMaterial: "خزف لازوردي مزجج، صلصال فاتح، وحلقات معدن رمادي",
  },
  {
    key: "stained-glass-ray",
    wing: "personal-endeavors",
    name: "جدارية الزجاج المعشق",
    description:
      "جدارية زجاجية ثلاثية الأبعاد بطبقات متدرجة من اللازورد والزمرد والعقيق، تعبرها خيوط النور بين الأقواس المتراجعة",
    defaultMaterial:
      "زجاج كاتدرائي منفوخ يدويا، ضلوع برونز داكن، وبلور مصقول متعدد الطبقات",
  },
  {
    key: "folio-nib",
    wing: "articles",
    name: "منبر الريشة والكراسة",
    description: "كراسات محفوظة يعلوها سن قلم من المعدن الرمادي واللازورد",
    defaultMaterial: "مجلدات رمادية داكنة، حجر أبيض، وخزف لازوردي",
  },
  {
    key: "folded-zine",
    wing: "articles",
    name: "جناح النشرة الثقافية",
    description: "أوراق نشرة ثقافية مفرودة حول نواة لازوردية في ضوء النهار",
    defaultMaterial: "ورق حجري مصقول، معدن داكن، وتطعيم لازورد",
  },
];

export const SCULPTURE_MAP: Record<SculptureKey, SculptureInfo> = Object.fromEntries(
  SCULPTURES.map((s) => [s.key, s]),
) as Record<SculptureKey, SculptureInfo>;

export const IRAQI_CITIES = [
  "بغداد",
  "البصرة",
  "الموصل",
  "أربيل",
  "السليمانية",
  "النجف",
  "كربلاء",
  "كركوك",
  "الناصرية",
  "الحلة",
  "الديوانية",
  "العمارة",
  "الرمادي",
  "الكوت",
  "بعقوبة",
  "تكريت",
  "السماوة",
  "دهوك",
  "حلبجة",
  "الفلوجة",
  "سامراء",
  "الزبير",
  "مدينة أخرى في العراق",
  "خارج العراق",
] as const;

export const IRAQI_PROVINCES = [
  "بغداد",
  "البصرة",
  "نينوى",
  "أربيل",
  "السليمانية",
  "دهوك",
  "حلبجة",
  "كركوك",
  "الأنبار",
  "بابل",
  "كربلاء",
  "النجف",
  "القادسية",
  "ذي قار",
  "ميسان",
  "واسط",
  "ديالى",
  "صلاح الدين",
  "المثنى",
] as const;

export const IS_SUBMIT_FORM_CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUBMIT_FORM_URL?.trim(),
);

export const DEFAULT_SUBMIT_FORM_URL =
  process.env.NEXT_PUBLIC_SUBMIT_FORM_URL?.trim() ||
  "https://docs.google.com/forms/d/e/REPLACE_WITH_YOUR_FORM_ID/viewform";

export const CHAPTER_LABELS = ["الرؤية", "التحديات", "الأثر الباقي"] as const;

export function getWingName(wing: string): string {
  return WING_MAP[wing as WingId]?.name ?? wing;
}

export function getSculptureInfo(key: string): SculptureInfo {
  return SCULPTURE_MAP[key as SculptureKey] ?? SCULPTURES[2];
}
