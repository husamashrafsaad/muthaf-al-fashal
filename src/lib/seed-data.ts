import type { AttributionType, ExhibitStatus, SculptureKey, WingId } from "./constants";

export interface GuestbookEntry {
  id: number;
  exhibitId: number;
  visitorName: string;
  message: string;
  status: ExhibitStatus;
  createdAt: string;
}

export interface MuseumExhibit {
  id: number;
  accessionNumber: number | null;
  slug: string;
  title: string;
  shortTitle: string;
  wing: WingId;
  sculptureKey: SculptureKey;
  city: string;
  year: string;
  measure: string;
  materialCaption: string;
  vision: string;
  challenges: string;
  lastingImpact: string;
  epitaph: string;
  excerpt: string | null;
  artifactImageUrl: string | null;
  artifactModelUrl: string | null;
  attributionType: AttributionType;
  authorName: string | null;
  contactLink: string | null;
  status: ExhibitStatus;
  featured: boolean;
  tributeCount: number;
  createdAt: string;
  approvedAt: string | null;
  guestbookCount?: number;
}

export const DEFAULT_MUSEUM_CONTACT_URL =
  process.env.NEXT_PUBLIC_MUSEUM_CONTACT_URL?.trim() || "mailto:hello@muthaf.iq";

export const OPENING_EXHIBIT: MuseumExhibit = {
  id: 1,
  accessionNumber: 1,
  slug: "museum-of-failure-itself",
  title: "متحف الفشل نفسه",
  shortTitle: "متحف الفشل\nنفسه",
  wing: "initiatives-projects",
  sculptureKey: "arch-plinth",
  city: "بغداد",
  year: "٢٠٢٦",
  measure: "أرشيف مفتوح للمحاولات",
  materialCaption:
    "مرمر أبيض مصقول، معدن رمادي مطفأ، وتطعيم بخزف اللازورد — مجسم يحفظ المحاولة في ضوء النهار",
  vision:
    "متحف الفشل مكان يضع الفشل في موقعه الطبيعي كجزء مهم من عملية التعلم الثقافي والمؤسسي، مساحة هادئة نخلد فيها التجارب التي تستحق أن تروى كما هي بلا بهرجة، والمفارقة اللطيفة أن هذا المتحف نفسه قد يفشل في أن يفشل، إن نجح فعلا في أن يصبح بيتا لهذه التجارب.",
  challenges:
    "الفشل بطبيعته ليس جذابا ولا مغريا للعرض، فمعظم الناس يفضلون طي التجارب غير الموفقة بدل الوقوف أمامها بهدوء، وفوق ذلك واجه المتحف نفسه تحديا بشريا جدا هو التسويف الطويل في إقامته وتأجيل بنائه مرة بعد أخرى، قبل أن يخرج أخيرا إلى النور.",
  lastingImpact:
    "يبقى هذا المتحف وثيقة حية تتطور وتتغير باستمرار مع كل تجربة يختار صاحبها تخليدها هنا، سجل مفتوح ينمو بأسئلة الناس ومحاولاتهم، سواء اكتملت صورته أم واصل فشله اللطيف في أن يفشل.",
  epitaph: "وثيقة حية نخلد فيها ما يستحق أن يبقى في الذاكرة.",
  excerpt: "كل نجاح ينتهي في متحف الفشل",
  artifactImageUrl: null,
  artifactModelUrl: null,
  attributionType: "real",
  authorName: "مبادرة ثقافية عراقية مستقلة",
  contactLink: DEFAULT_MUSEUM_CONTACT_URL,
  status: "approved",
  featured: true,
  tributeCount: 1,
  createdAt: "2026-01-01T00:00:00.000Z",
  approvedAt: "2026-01-01T00:00:00.000Z",
  guestbookCount: 0,
};

export const SAINT_RAY_EXHIBIT: MuseumExhibit = {
  id: 2,
  accessionNumber: 2,
  slug: "saint-ray-of-attempts",
  title: "القديسة راي — راعية المحاولات",
  shortTitle: "القديسة راي\nراعية المحاولات",
  wing: "personal-endeavors",
  sculptureKey: "stained-glass-ray",
  city: "أربيل",
  year: "١٩٩٦",
  measure: "ملاك حارس لكل من يحاول",
  materialCaption:
    "زجاج كاتدرائي منفوخ يدويا، ضلوع برونز داكن، وبلور مصقول متعدد الطبقات — جدارية تحفظ وهج المحاولة",
  vision:
    "حين تمضي في مسيرة المحاولة، قد تجد شخصا يثري مسعاك بتجاربه ومحاولاته، ويتمنى لك الخير، إن كنت طالبا، فربما يكون طالبا أكبر منك، وفي العمل زميلا أقدم، أو أي شخص أكثر خبرة يؤمن بما تقوم به، وضريح القديسة راي، راعية المحاولات، قائم هنا لتخليد أثر هؤلاء الذين يرافقوننا.",
  challenges:
    "هذه الأضرحة لا تقام بلا اتهامات مزعجة ووصف بالمبالغة، لكننا نرى في أخذها بجدية سبيلا إلى الرفقة في خضم وحدة المحاولات.",
  lastingImpact:
    "يقف هذا الضريح هنا، ويواصل رعاية المتحف على الدوام، ويبقى شاهدا هادئا على كل محاولة تحفظها القاعة، وعلى أثر من رافقوا أصحابها في الطريق.",
  epitaph: "ليست كل الهالات للذين وصلوا، بعض الضوء مكرس للذين تجرأوا على البدء.",
  excerpt: "ستكون برفقة كل من يحاول، وكل من يحاول سيَكونها...",
  artifactImageUrl: null,
  artifactModelUrl: null,
  attributionType: "real",
  authorName: "مقتنيات المتحف الافتتاحية",
  contactLink: DEFAULT_MUSEUM_CONTACT_URL,
  status: "approved",
  featured: true,
  tributeCount: 1,
  createdAt: "2026-01-02T00:00:00.000Z",
  approvedAt: "2026-01-02T00:00:00.000Z",
  guestbookCount: 0,
};

export const SEED_EXHIBITS: MuseumExhibit[] = [OPENING_EXHIBIT, SAINT_RAY_EXHIBIT];
