export type VignetteKey =
  | "seating-circle-hearth"
  | "amphitheater-steps-table"
  | "open-cafe-grouping"
  | "courtyard-studio-bench"
  | "single-gallery-bench"
  | "colonnade-plinth-visitors"
  | "courtyard-gathering-circle"
  | "draped-piano-atelier"
  | "reading-table-tea"
  | "amphitheater-listening-circle"
  | "archive-stacks-researchers"
  | "guestbook-lectern-visitors"
  | "courtyard-evening-lapis";

export interface VignetteMeta {
  src: string;
  plateAr: string;
  titleAr: string;
  captionAr: string;
  surface?: "light" | "lapis";
}

export const VIGNETTE_META: Record<VignetteKey, VignetteMeta> = {
  "colonnade-plinth-visitors": {
    src: "/illustrations/colonnade-plinth-visitors.webp",
    plateAr: "لوحة ٠١",
    titleAr: "الرواق والزوار",
    captionAr: "زوار يتأملون شاهدا على المنصة الحجرية في ضوء النهار",
  },
  "courtyard-gathering-circle": {
    src: "/illustrations/courtyard-gathering-circle.webp",
    plateAr: "لوحة ٠٢",
    titleAr: "حلقة الفناء والنجمة البغدادية",
    captionAr: "حوارات هادئة حول النجمة الثمانية وكؤوس الشاي",
  },
  "draped-piano-atelier": {
    src: "/illustrations/draped-piano-atelier.webp",
    plateAr: "لوحة ٠٣",
    titleAr: "البيانو المغطى بالسجادة والكيتار",
    captionAr: "البيانو والكيتار مغطى بسجادة بغدادية ومشمرة عليه أوراق",
  },
  "reading-table-tea": {
    src: "/illustrations/reading-table-tea.webp",
    plateAr: "لوحة ٠٤",
    titleAr: "طاولة القراءة والشاي",
    captionAr: "مسودات مفتوحة وإبريق شاي في ركن المطالعة المشترك",
  },
  "amphitheater-listening-circle": {
    src: "/illustrations/amphitheater-listening-circle.webp",
    plateAr: "لوحة ٠٥",
    titleAr: "مدرج الإنصات والحكاية",
    captionAr: "مقاعد متدرجة لرواية التجارب أمام الزوار",
  },
  "archive-stacks-researchers": {
    src: "/illustrations/archive-stacks-researchers.webp",
    plateAr: "لوحة ٠٦",
    titleAr: "خزائن الأرشيف والباحثون",
    captionAr: "زوار يطالعون السجلات المحفوظة والقطع الخزفية",
  },
  "guestbook-lectern-visitors": {
    src: "/illustrations/guestbook-lectern-visitors.webp",
    plateAr: "لوحة ٠٧",
    titleAr: "منصة دفتر الزوار",
    captionAr: "وقفة هادئة لكتابة كلمة وتحية لأصحاب المحاولات",
  },
  "courtyard-evening-lapis": {
    src: "/illustrations/courtyard-evening-lapis.webp",
    plateAr: "لوحة ٠٨",
    titleAr: "بوابة الفناء اللازوردية",
    captionAr: "ممر حجري مضاء يرحب بالمساهمات الجديدة من مدن العراق",
    surface: "lapis",
  },
  "seating-circle-hearth": {
    src: "/illustrations/seating-circle-hearth.webp",
    plateAr: "لوحة ٠٩",
    titleAr: "مجلس اللقاء الدائري",
    captionAr: "مقاعد حجرية متقابلة تحيط بمركز القاعة",
  },
  "amphitheater-steps-table": {
    src: "/illustrations/amphitheater-steps-table.webp",
    plateAr: "لوحة ١٠",
    titleAr: "مدرج الطاولة النصف دائرية",
    captionAr: "مدرج حجري مفتوح لجلسات القراءة والنقاش",
  },
  "open-cafe-grouping": {
    src: "/illustrations/open-cafe-grouping.webp",
    plateAr: "لوحة ١١",
    titleAr: "ركن الضيافة والدفاتر",
    captionAr: "جلسة مفتوحة في أروقة المتحف مع فنجان وكتاب",
  },
  "courtyard-studio-bench": {
    src: "/illustrations/courtyard-studio-bench.webp",
    plateAr: "لوحة ١٢",
    titleAr: "مقعد الفناء والكتاب المفتوح",
    captionAr: "مقعد منحن أمام طاولة منخفضة للكتابة والتأمل",
  },
  "single-gallery-bench": {
    src: "/illustrations/single-gallery-bench.webp",
    plateAr: "لوحة ١٣",
    titleAr: "مقعد التأمل في القاعة",
    captionAr: "استراحة هادئة في أروقة العرض المضيئة",
  },
};

/**
 * Pointer-safe ambient communal architectural illustration layer.
 * Uses true RGBA transparent WebPs with preserved alabaster highlights and
 * translucent cool slate shadows.
 */
export function CommunalBackdrop({
  vignette,
  className = "",
  imgClassName = "",
  flipX = false,
  eager = false,
  feather = "none",
}: {
  vignette: VignetteKey;
  className?: string;
  imgClassName?: string;
  flipX?: boolean;
  eager?: boolean;
  feather?: "none" | "soft";
}) {
  const meta = VIGNETTE_META[vignette];
  const maskStyle =
    feather === "soft"
      ? {
          WebkitMaskImage:
            "radial-gradient(ellipse 84% 84% at 50% 50%, #000 72%, transparent 100%)",
          maskImage:
            "radial-gradient(ellipse 84% 84% at 50% 50%, #000 72%, transparent 100%)",
        }
      : undefined;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-0 ${className}`}
      style={maskStyle}
    >
      <img
        src={meta.src}
        alt=""
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        draggable={false}
        className={`h-auto w-full object-contain ${flipX ? "-scale-x-100" : ""} ${imgClassName}`}
      />
    </div>
  );
}
