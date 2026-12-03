const EASTERN_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const EASTERN_TO_ASCII: Record<string, string> = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

export function toArabicDigits(input: number | string): string {
  return String(input).replace(/\d/g, (digit) => EASTERN_DIGITS[Number(digit)] ?? digit);
}

export function toAsciiDigits(input: string): string {
  return input.replace(/[٠-٩]/g, (digit) => EASTERN_TO_ASCII[digit] ?? digit);
}

export function formatAccession(n: number | null | undefined): string {
  const num = typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  return toArabicDigits(String(num).padStart(3, "0"));
}

export function formatSequence(n: number): string {
  const num = Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
  return toArabicDigits(String(num).padStart(2, "0"));
}

export function formatArabicDate(date: Date | string): string {
  try {
    const parsed = typeof date === "string" ? new Date(date) : date;
    return new Intl.DateTimeFormat("ar-IQ", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(parsed);
  } catch {
    return "";
  }
}

const ARABIC_TRANSLIT: Record<string, string> = {
  ا: "a",
  أ: "a",
  إ: "i",
  آ: "a",
  ب: "b",
  ت: "t",
  ث: "th",
  ج: "j",
  ح: "h",
  خ: "kh",
  د: "d",
  ذ: "dh",
  ر: "r",
  ز: "z",
  س: "s",
  ش: "sh",
  ص: "s",
  ض: "d",
  ط: "t",
  ظ: "z",
  ع: "a",
  غ: "gh",
  ف: "f",
  ق: "q",
  ك: "k",
  ل: "l",
  م: "m",
  ن: "n",
  ه: "h",
  ة: "a",
  و: "w",
  ؤ: "o",
  ي: "y",
  ى: "a",
  ئ: "y",
  ء: "",
};

export function createSlug(title: string, suffix?: string): string {
  const normalized = toAsciiDigits(title.trim().toLowerCase());
  let out = "";
  for (const ch of normalized) {
    if (/[a-z0-9]/.test(ch)) {
      out += ch;
    } else if (ARABIC_TRANSLIT[ch] !== undefined) {
      out += ARABIC_TRANSLIT[ch];
    } else if (/[\s\-_/.]+/.test(ch)) {
      out += "-";
    }
  }
  const cleaned = out
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  const uniquePart = suffix || Math.random().toString(36).slice(2, 7);
  if (!cleaned) {
    return `exhibit-${uniquePart}`;
  }
  return suffix === "" ? cleaned : `${cleaned}-${uniquePart}`;
}
