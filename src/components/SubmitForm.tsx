"use client";

import Link from "next/link";
import { useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { formatSequence } from "@/lib/arabic";
import {
  IRAQI_CITIES,
  WINGS,
  type AttributionType,
  type WingId,
} from "@/lib/constants";
import { useSound } from "@/lib/sound";
import { BaghdadiStarMark, WitnessStarGlyph } from "./BrandElements";
import { CommunalBackdrop } from "./CommunalBackdrop";
import { SculptureEmblem } from "./SculptureEmblem";

export function SubmitForm({ initialWing }: { initialWing?: WingId }) {
  const { playClick } = useSound();
  const defaultWing: WingId = initialWing ?? "initiatives-projects";

  const [title, setTitle] = useState("");
  const [wing, setWing] = useState<WingId>(defaultWing);
  const [cityChoice, setCityChoice] = useState<string>("بغداد");
  const [customCity, setCustomCity] = useState("");
  const [year, setYear] = useState("٢٠٢٦");
  const [measure, setMeasure] = useState("");
  const [vision, setVision] = useState("");
  const [challenges, setChallenges] = useState("");
  const [lastingImpact, setLastingImpact] = useState("");
  const [epitaph, setEpitaph] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [attributionType, setAttributionType] = useState<AttributionType>("anonymous");
  const [authorName, setAuthorName] = useState("");
  const [contactLink, setContactLink] = useState("");
  const [artifactImageUrl, setArtifactImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleWingChange = (nextWing: WingId) => {
    playClick();
    setWing(nextWing);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > 4 * 1024 * 1024) {
      setUploadError("حجم الصورة يتجاوز ٤ ميغابايت.");
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("kind", "image");
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error || "تعذر رفع الصورة.");
      } else {
        setArtifactImageUrl(data.url);
      }
    } catch {
      setUploadError("حدث خطأ أثناء رفع الصورة.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    playClick();
    setError(null);
    setSubmitting(true);

    const resolvedCity =
      cityChoice === "مدينة أخرى في العراق" && customCity.trim()
        ? customCity.trim()
        : cityChoice;

    try {
      const res = await fetch("/api/exhibits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          wing,
          city: resolvedCity,
          year,
          measure,
          vision,
          challenges,
          lastingImpact,
          epitaph,
          excerpt,
          artifactImageUrl,
          attributionType,
          authorName,
          contactLink,
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "يرجى التحقق من الحقول وإعادة المحاولة.");
      } else {
        setSubmittedMessage(
          data.message ||
            "وصلت محاولتك إلى أمانة المتحف، وستنشر في الأرشيف فور مراجعتها.",
        );
      }
    } catch {
      setError("تعذر إرسال المساهمة، يرجى التحقق من الاتصال.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedMessage) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-[5%]">
        <div className="stone-slab border-t-2 border-t-[#12294D] p-10">
          <div className="mx-auto flex flex-col items-center gap-3">
            <BaghdadiStarMark size={56} variant="solid" showRays />
          </div>
          <h1 className="font-display mt-6 text-4xl font-bold leading-[1.35] text-[#0F141C]">
            شكرا لمشاركتك هذه المحاولة
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#333D4D]">
            {submittedMessage}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/archive"
              className="bg-[#12294D] px-6 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785]"
            >
              تصفح الأرشيف
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedMessage(null);
                setTitle("");
                setVision("");
                setChallenges("");
                setLastingImpact("");
                setExcerpt("");
                setEpitaph("");
                setArtifactImageUrl(null);
              }}
              className="border border-[var(--rule-strong)] bg-[#EDF0F4] px-5 py-2.5 text-xs font-semibold text-[#0F141C] transition hover:border-[#12294D]"
            >
              إضافة محاولة أخرى
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-[5%] md:py-14">
      <div className="relative overflow-hidden border-b-2 border-[#0F141C] pb-8">
        <CommunalBackdrop
          vignette="open-cafe-grouping"
          className="-top-4 -left-6 hidden w-[250px] opacity-[0.28] md:block lg:w-[290px]"
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-xs font-semibold text-[#12294D]">
            <span className="h-px w-7 bg-[#12294D]" aria-hidden="true" />
            <span>سجل المجتمع المفتوح</span>
          </div>
          <h1 className="font-display mt-4 text-4xl font-bold leading-[1.3] text-[#0F141C] md:text-5xl">
            أضف محاولتك إلى المتحف
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#333D4D]">
            سواء كانت مبادرة تطوعية، مجموعة قراءة، مسودة رواية في درجك، أو مقالا تود حفظ أثره،
            اكتبها بكرامة لتخليدها شاهدا على الجرأة لا على الهزيمة.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-9 space-y-10">
        <input
          type="text"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        {/* Step 1: Communal Wing Selection */}
        <section className="space-y-5">
          <div className="flex items-start gap-3">
            <span className="arabic-num inline-flex h-7 w-9 shrink-0 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
              {formatSequence(1)}
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#0F141C]">اختر الجناح</h2>
              <p className="mt-0.5 text-xs text-[#5D687A]">
                حدد الجناح الأقرب لطبيعة محاولتك في أرشيف المتحف.
              </p>
            </div>
          </div>

          <div
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            role="radiogroup"
            aria-label="اختر الجناح"
          >
            {WINGS.map((w, idx) => {
              const active = wing === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleWingChange(w.id)}
                  className={`stone-slab flex flex-col justify-between p-5 text-right transition ${
                    active
                      ? "bg-white ring-2 ring-[#12294D]"
                      : "opacity-90 hover:bg-white hover:opacity-100"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2">
                      <span
                        className={`arabic-num inline-flex h-6 w-8 items-center justify-center text-xs font-bold ${
                          active
                            ? "bg-[#12294D] text-[#F8FAFC]"
                            : "bg-[#E1E6EE] text-[#333D4D]"
                        }`}
                      >
                        {formatSequence(idx + 1)}
                      </span>
                      <div className="flex items-center gap-2">
                        <SculptureEmblem
                          sculptureKey={w.defaultSculpture}
                          className="h-7 w-7 text-[#12294D]/75"
                        />
                        {active && <WitnessStarGlyph lit className="h-4 w-4 text-[#12294D]" />}
                      </div>
                    </div>

                    <span className="font-display mt-2 block text-2xl font-bold leading-snug text-[#0F141C]">
                      {w.name}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5D687A]">
                    {w.description}
                  </p>
                </button>
              );
            })}
          </div>

          <p className="stone-slab border-r-[3px] border-r-[#12294D] px-5 py-3.5 text-xs leading-relaxed text-[#333D4D]">
            بعد قبول محاولتك، يوثق فريق المتحف مجسما معماريا من الحجر واللازورد يخلد رؤيتك في
            النور شاهدا على التجربة.
          </p>
        </section>

        {/* Step 2: Identity of the Exhibit */}
        <section className="space-y-4 border-t border-[var(--rule-strong)] pt-8">
          <div className="flex items-center gap-3">
            <span className="arabic-num inline-flex h-7 w-9 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
              {formatSequence(2)}
            </span>
            <h2 className="text-sm font-semibold text-[#0F141C]">بطاقة المحاولة</h2>
          </div>

          <div>
            <label htmlFor="title" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
              اسم المحاولة أو العمل *
            </label>
            <input
              id="title"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: مجلة دجلة الورقية، أو جمعية أصدقاء الحديقة"
              className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-4 py-3 text-sm text-[#0F141C] placeholder:text-[#5D687A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="city" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
                المدينة *
              </label>
              <select
                id="city"
                value={cityChoice}
                onChange={(e) => setCityChoice(e.target.value)}
                className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-3.5 py-3 text-sm text-[#0F141C]"
              >
                {IRAQI_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="year" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
                السنة / الفترة *
              </label>
              <input
                id="year"
                type="text"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="٢٠٢٤"
                className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-3.5 py-3 text-sm text-[#0F141C]"
              />
            </div>

            <div>
              <label htmlFor="measure" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
                مقياس التجربة *
              </label>
              <input
                id="measure"
                type="text"
                required
                value={measure}
                onChange={(e) => setMeasure(e.target.value)}
                placeholder="مثال: ٤ فصول / ٨ متطوعين"
                className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-3.5 py-3 text-sm text-[#0F141C] placeholder:text-[#5D687A]"
              />
            </div>
          </div>

          {cityChoice === "مدينة أخرى في العراق" && (
            <div>
              <label htmlFor="custom-city" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
                اسم المدينة أو القضاء
              </label>
              <input
                id="custom-city"
                type="text"
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder="اكتب اسم مدينتك..."
                className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-4 py-2.5 text-sm text-[#0F141C]"
              />
            </div>
          )}
        </section>

        {/* Step 3: The Three Chapters */}
        <section className="space-y-5 border-t border-[var(--rule-strong)] pt-8">
          <div className="flex items-center gap-3">
            <span className="arabic-num inline-flex h-7 w-9 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
              {formatSequence(3)}
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#0F141C]">القصة في ثلاثة أجزاء</h2>
              <p className="mt-0.5 text-xs text-[#5D687A]">
                اكتب بأسلوبك الطبيعي (بالفصحى أو باللهجة العراقية القريبة).
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="vision" className="mb-1.5 block text-xs font-medium text-[#0F141C]">
              ١. الرؤية *
            </label>
            <textarea
              id="vision"
              required
              rows={4}
              minLength={20}
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              placeholder="ما الذي كنت تحلم ببنائه أو كتابته أو تغييره في البداية؟"
              className="stone-niche w-full resize-none border-0 border-b border-[var(--rule-strong)] p-4 text-sm leading-relaxed text-[#0F141C] placeholder:text-[#5D687A]"
            />
          </div>

          <div>
            <label htmlFor="challenges" className="mb-1.5 block text-xs font-medium text-[#0F141C]">
              ٢. التحديات *
            </label>
            <textarea
              id="challenges"
              required
              rows={4}
              minLength={20}
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              placeholder="ما العقبات التي واجهتك أو الظروف التي رافقت مسارك؟"
              className="stone-niche w-full resize-none border-0 border-b border-[var(--rule-strong)] p-4 text-sm leading-relaxed text-[#0F141C] placeholder:text-[#5D687A]"
            />
          </div>

          <div>
            <label htmlFor="lasting-impact" className="mb-1.5 block text-xs font-medium text-[#0F141C]">
              ٣. الأثر الباقي *
            </label>
            <textarea
              id="lasting-impact"
              required
              rows={4}
              minLength={15}
              value={lastingImpact}
              onChange={(e) => setLastingImpact(e.target.value)}
              placeholder="ما الذي بقي معك أو تغير فيك أو في محيطك وتود حفظ أثره؟"
              className="stone-niche w-full resize-none border-0 border-b border-[var(--rule-strong)] p-4 text-sm leading-relaxed text-[#0F141C] placeholder:text-[#5D687A]"
            />
          </div>

          <div>
            <label htmlFor="excerpt" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
              مقطع من المسودة (اختياري — مناسب للمقالات أو الروايات أو الملاحظات)
            </label>
            <textarea
              id="excerpt"
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="فقرة من نص لم ينشر أو خطة أولية احتفظت بها..."
              className="stone-niche w-full resize-none border-0 border-b border-[var(--rule-strong)] p-4 text-sm leading-relaxed text-[#0F141C] placeholder:text-[#5D687A]"
            />
          </div>

          <div>
            <label htmlFor="epitaph" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
              عبارة ختامية / شاهد المحاولة (اختياري)
            </label>
            <input
              id="epitaph"
              type="text"
              maxLength={200}
              value={epitaph}
              onChange={(e) => setEpitaph(e.target.value)}
              placeholder="جملة قصيرة تلخص التجربة في سطر واحد..."
              className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-4 py-3 text-sm text-[#0F141C] placeholder:text-[#5D687A]"
            />
          </div>
        </section>

        {/* Step 4: Optional Artifact Photo */}
        <section className="space-y-4 border-t border-[var(--rule-strong)] pt-8">
          <div className="flex items-center gap-3">
            <span className="arabic-num inline-flex h-7 w-9 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
              {formatSequence(4)}
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#0F141C]">صورة للأثر (اختياري)</h2>
              <p className="mt-0.5 text-xs text-[#5D687A]">
                صورة لصفحة دفتر، إعلان فعالية قديم، شعار مبادرة، أو لقطة من العمل (JPG أو PNG، حد
                أقصى ٤ ميغابايت).
              </p>
            </div>
          </div>

          {artifactImageUrl ? (
            <div className="stone-slab flex items-center gap-4 p-3">
              <img
                src={artifactImageUrl}
                alt="معاينة الأثر المرفق"
                className="h-20 w-20 border border-[var(--rule)] object-cover"
              />
              <div className="flex-1 text-xs text-[#333D4D]">
                تم رفع صورة الأثر بنجاح.
              </div>
              <button
                type="button"
                onClick={() => setArtifactImageUrl(null)}
                aria-label="إزالة الصورة"
                className="border border-[var(--rule-strong)] p-2 text-[#5D687A] transition hover:border-[#12294D] hover:text-[#0F141C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="stone-niche flex cursor-pointer flex-col items-center justify-center border-b-2 border-[#12294D]/40 px-6 py-8 text-center transition hover:bg-[#E1E6EE]">
              {uploadingImage ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#12294D]" />
              ) : (
                <ImagePlus className="h-6 w-6 text-[#12294D]" />
              )}
              <span className="mt-2 text-xs font-semibold text-[#0F141C]">
                {uploadingImage ? "جاري رفع الصورة..." : "اختر صورة لإرفاقها مع القصة"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                disabled={uploadingImage}
                className="sr-only"
              />
            </label>
          )}
          {uploadError && <p className="text-xs font-medium text-[#0F141C]">{uploadError}</p>}
        </section>

        {/* Step 5: Attribution & Contact Link */}
        <section className="space-y-4 border-t border-[var(--rule-strong)] pt-8">
          <div className="flex items-center gap-3">
            <span className="arabic-num inline-flex h-7 w-9 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
              {formatSequence(5)}
            </span>
            <h2 className="text-sm font-semibold text-[#0F141C]">النسبة والتواصل (اختياري)</h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {(
              [
                { id: "real", label: "بالاسم الصريح" },
                { id: "pseudonym", label: "باسم مستعار" },
                { id: "anonymous", label: "مجهول الهوية" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playClick();
                  setAttributionType(opt.id);
                }}
                className={`border px-4 py-2 text-xs font-semibold transition ${
                  attributionType === opt.id
                    ? "border-[#12294D] bg-[#12294D] text-[#F8FAFC]"
                    : "border-[var(--rule-strong)] bg-[#F8FAFC] text-[#333D4D] hover:border-[#12294D]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {attributionType !== "anonymous" && (
            <div>
              <label htmlFor="author-name" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
                {attributionType === "real" ? "الاسم الكامل أو اسم الفريق" : "الاسم المستعار"}
              </label>
              <input
                id="author-name"
                type="text"
                maxLength={80}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="كيف تود أن يكتب اسمك على اللوحة؟"
                className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-4 py-3 text-sm text-[#0F141C]"
              />
            </div>
          )}

          <div>
            <label htmlFor="contact-link" className="mb-1.5 block text-xs font-medium text-[#333D4D]">
              رابط التواصل (اختياري)
            </label>
            <input
              id="contact-link"
              type="text"
              dir="ltr"
              maxLength={300}
              value={contactLink}
              onChange={(e) => setContactLink(e.target.value)}
              placeholder="https://t.me/username · email@example.com"
              className="stone-niche w-full border-0 border-b border-[var(--rule-strong)] px-4 py-3 text-left text-sm text-[#0F141C] placeholder:text-[#5D687A]"
            />
            <p className="mt-1.5 text-[11px] text-[#5D687A]">
              عند إضافته، يظهر زر تواصل في صفحة المحاولة لتمكين القراء المهتمين من نسخ الرابط أو
              فتحه.
            </p>
          </div>
        </section>

        {error && (
          <div className="border-r-2 border-[#0F141C] bg-[#E1E6EE] px-4 py-3 text-xs font-semibold text-[#0F141C]">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule-strong)] pt-6">
          <p className="text-xs text-[#5D687A]">
            تراجع المساهمات من قبل أمين المتحف قبل النشر العلني.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#12294D] px-8 py-3 text-sm font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785] disabled:opacity-50"
          >
            {submitting ? "جاري إرسال المحاولة..." : "إرسال إلى أمانة المتحف"}
          </button>
        </div>
      </form>
    </main>
  );
}
