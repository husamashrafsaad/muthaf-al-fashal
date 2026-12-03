import { z } from "zod";
import { SCULPTURES, WINGS, type SculptureKey, type WingId } from "./constants";

const WING_IDS = WINGS.map((w) => w.id) as [WingId, ...WingId[]];
const SCULPTURE_KEYS = SCULPTURES.map((s) => s.key) as [SculptureKey, ...SculptureKey[]];

const BLOCKED_PROTOCOLS = ["javascript:", "data:", "vbscript:", "file:"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const BARE_DOMAIN_RE = /^[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i;

export function sanitizeContactLink(raw?: string | null): {
  valid: boolean;
  normalized: string | null;
  error?: string;
} {
  if (!raw) return { valid: true, normalized: null };
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, normalized: null };

  if (trimmed.length > 300) {
    return {
      valid: false,
      normalized: null,
      error: "رابط التواصل طويل جدا (الحد الأقصى ٣٠٠ حرف).",
    };
  }

  const lower = trimmed.toLowerCase();
  if (BLOCKED_PROTOCOLS.some((proto) => lower.startsWith(proto))) {
    return {
      valid: false,
      normalized: null,
      error: "صيغة رابط التواصل غير مسموحة.",
    };
  }

  let candidate = trimmed;
  if (EMAIL_RE.test(trimmed) && !lower.startsWith("mailto:")) {
    candidate = `mailto:${trimmed}`;
  } else if (trimmed.startsWith("@") && trimmed.length > 1) {
    // Handle social handles gracefully only if clearly invalid? No, keep strict or reject ambiguous @
    return {
      valid: false,
      normalized: null,
      error: "يرجى إدخال رابط كامل (مثل https://t.me/username أو بريد إلكتروني).",
    };
  } else if (!lower.startsWith("http://") && !lower.startsWith("https://") && !lower.startsWith("mailto:")) {
    if (BARE_DOMAIN_RE.test(trimmed)) {
      candidate = `https://${trimmed}`;
    } else {
      return {
        valid: false,
        normalized: null,
        error: "يرجى إدخال رابط صحيح يبدأ بـ https:// أو بريد إلكتروني.",
      };
    }
  }

  try {
    const parsed = new URL(candidate);
    if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
      return {
        valid: false,
        normalized: null,
        error: "صيغة رابط التواصل غير صالحة.",
      };
    }
    if (parsed.protocol === "mailto:" && !EMAIL_RE.test(parsed.pathname)) {
      return {
        valid: false,
        normalized: null,
        error: "عنوان البريد الإلكتروني غير صالح.",
      };
    }
    if ((parsed.protocol === "http:" || parsed.protocol === "https:") && !parsed.hostname.includes(".")) {
      return {
        valid: false,
        normalized: null,
        error: "اسم النطاق في رابط التواصل غير صالح.",
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalized: null,
      error: "تعذر التحقق من رابط التواصل، تأكد من كتابته بشكل صحيح.",
    };
  }
}

export function sanitizeModelUrl(raw?: string | null): {
  valid: boolean;
  normalized: string | null | undefined;
  error?: string;
} {
  if (raw === undefined) return { valid: true, normalized: undefined };
  if (raw === null) return { valid: true, normalized: null };
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, normalized: null };

  if (trimmed.length > 500) {
    return {
      valid: false,
      normalized: null,
      error: "رابط المجسم طويل جدا (الحد الأقصى ٥٠٠ حرف).",
    };
  }

  const lower = trimmed.toLowerCase();
  if (BLOCKED_PROTOCOLS.some((proto) => lower.startsWith(proto))) {
    return {
      valid: false,
      normalized: null,
      error: "صيغة رابط المجسم غير مسموحة.",
    };
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { valid: true, normalized: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        valid: false,
        normalized: null,
        error: "يجب أن يبدأ رابط المجسم بـ https:// أو http:// أو /.",
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalized: null,
      error: "تعذر التحقق من رابط المجسم ثلاثي الأبعاد.",
    };
  }
}

export const submitExhibitSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "يرجى كتابة عنوان واضح للمحاولة (٣ أحرف على الأقل).")
    .max(120, "العنوان طويل جدا (الحد الأقصى ١٢٠ حرفا)."),
  wing: z.enum(WING_IDS, { message: "يرجى اختيار الجناح المناسب." }),
  city: z
    .string()
    .trim()
    .min(2, "يرجى تحديد المدينة.")
    .max(60, "اسم المدينة طويل جدا."),
  year: z
    .string()
    .trim()
    .min(2, "يرجى كتابة السنة أو الفترة.")
    .max(24, "حقل السنة طويل جدا."),
  measure: z
    .string()
    .trim()
    .min(2, "يرجى كتابة مقياس المحاولة (مثلا: ٤ فصول / بغداد).")
    .max(90, "حقل المقياس طويل جدا."),
  vision: z
    .string()
    .trim()
    .min(20, "يرجى كتابة نبذة أعمق في قسم الرؤية (٢٠ حرفا على الأقل).")
    .max(3000, "قسم الرؤية تجاوز الحد المسموح."),
  challenges: z
    .string()
    .trim()
    .min(20, "يرجى كتابة نبذة أعمق في قسم التحديات (٢٠ حرفا على الأقل).")
    .max(3000, "قسم التحديات تجاوز الحد المسموح."),
  lastingImpact: z
    .string()
    .trim()
    .min(15, "يرجى كتابة نبذة في قسم الأثر الباقي (١٥ حرفا على الأقل).")
    .max(3000, "قسم الأثر الباقي تجاوز الحد المسموح."),
  epitaph: z
    .string()
    .trim()
    .max(200, "العبارة الختامية طويلة جدا (الحد الأقصى ٢٠٠ حرف).")
    .optional()
    .default(""),
  excerpt: z
    .string()
    .trim()
    .max(2000, "المقطع طويل جدا (الحد الأقصى ٢٠٠٠ حرف).")
    .optional()
    .default(""),
  artifactImageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable(),
  attributionType: z.enum(["real", "pseudonym", "anonymous"]).default("anonymous"),
  authorName: z
    .string()
    .trim()
    .max(80, "الاسم طويل جدا.")
    .optional()
    .default(""),
  contactLink: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default(""),
  website: z.string().max(0, "طلب غير صالح.").optional().default(""),
});

export const guestbookNoteSchema = z.object({
  visitorName: z
    .string()
    .trim()
    .max(60, "الاسم طويل جدا.")
    .optional()
    .default("زائر"),
  message: z
    .string()
    .trim()
    .min(4, "يرجى كتابة رسالة قصيرة (٤ أحرف على الأقل).")
    .max(600, "الرسالة طويلة جدا (الحد الأقصى ٦٠٠ حرف)."),
  website: z.string().max(0, "طلب غير صالح.").optional().default(""),
});

export const adminExhibitUpdateSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  shortTitle: z.string().trim().min(2).max(120).optional(),
  wing: z.enum(WING_IDS).optional(),
  sculptureKey: z.enum(SCULPTURE_KEYS).optional(),
  city: z.string().trim().min(2).max(60).optional(),
  year: z.string().trim().min(2).max(24).optional(),
  measure: z.string().trim().min(2).max(90).optional(),
  materialCaption: z.string().trim().min(2).max(140).optional(),
  vision: z.string().trim().min(10).max(4000).optional(),
  challenges: z.string().trim().min(10).max(4000).optional(),
  lastingImpact: z.string().trim().min(10).max(4000).optional(),
  epitaph: z.string().trim().max(240).optional(),
  excerpt: z.string().trim().max(2500).nullable().optional(),
  artifactImageUrl: z.string().trim().max(500).nullable().optional(),
  artifactModelUrl: z.string().trim().max(500).nullable().optional(),
  attributionType: z.enum(["real", "pseudonym", "anonymous"]).optional(),
  authorName: z.string().trim().max(80).nullable().optional(),
  contactLink: z.string().trim().max(300).nullable().optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  featured: z.boolean().optional(),
});

export const adminSettingsSchema = z.object({
  museumContactLink: z.string().trim().max(300).optional().default(""),
});
