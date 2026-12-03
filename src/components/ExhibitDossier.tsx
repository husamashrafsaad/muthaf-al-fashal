"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Maximize2,
  Share2,
  X,
} from "lucide-react";
import { formatAccession, formatArabicDate, formatSequence, toArabicDigits } from "@/lib/arabic";
import { CHAPTER_LABELS, getSculptureInfo, getWingName } from "@/lib/constants";
import type { GuestbookEntry, MuseumExhibit } from "@/lib/seed-data";
import { useSound } from "@/lib/sound";
import { BaghdadiStarMark, WitnessStarGlyph } from "./BrandElements";
import { ContactRevealButton, ContactRevealPanel } from "./ContactRevealButton";
import { MuseumScenePlate } from "./LivingMuseumScene";
import { SculptureEmblem } from "./SculptureEmblem";

const SculptureStage = dynamic(() => import("./SculptureStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#12294D]/40">
      <div className="h-20 w-20 animate-pulse rounded-full border border-[#12294D]/25" />
      <span className="text-xs text-[#12294D]/65">يهيأ المجسم...</span>
    </div>
  ),
});

const SaintRayMuralStage = dynamic(() => import("./SaintRayMuralStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#060A13]/40 text-[#D9E4F5]/40">
      <div className="h-24 w-24 animate-pulse rounded-full border border-[#D9E4F5]/25" />
    </div>
  ),
});

export function ExhibitDossier({
  exhibit,
  initialNotes,
  previous,
  next,
  totalApproved,
}: {
  exhibit: MuseumExhibit;
  initialNotes: GuestbookEntry[];
  previous: { slug: string; title: string; accessionNumber: number | null } | null;
  next: { slug: string; title: string; accessionNumber: number | null } | null;
  totalApproved: number;
}) {
  const { playClick } = useSound();
  const [tributeCount, setTributeCount] = useState(exhibit.tributeCount);
  const [tributed, setTributed] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Guestbook form state
  const [visitorName, setVisitorName] = useState("");
  const [noteMessage, setNoteMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [noteSubmitting, setNoteSubmitting] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const sculptureInfo = getSculptureInfo(exhibit.sculptureKey);
  const isSaintRay = exhibit.sculptureKey === "stained-glass-ray";
  const chapters = [exhibit.vision, exhibit.challenges, exhibit.lastingImpact];

  const handleTribute = useCallback(async () => {
    if (tributed) return;
    playClick();
    setTributed(true);
    setTributeCount((c) => c + 1);

    try {
      const res = await fetch(`/api/exhibits/${encodeURIComponent(exhibit.slug)}/tribute`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as { tributeCount?: number };
        if (typeof data.tributeCount === "number") {
          setTributeCount(data.tributeCount);
        }
      }
    } catch {
      // Optimistic count already updated
    }
  }, [exhibit.slug, playClick, tributed]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (event.key.toLowerCase() === "f" || event.key === "ت") {
        void handleTribute();
      }
      if (event.key === "Escape") {
        setLightboxOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleTribute]);

  const handleShare = async () => {
    playClick();
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${exhibit.title} — متحف الفشل`,
          text: exhibit.epitaph,
          url,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleGuestbookSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    playClick();
    setNoteFeedback(null);
    setNoteSubmitting(true);

    try {
      const res = await fetch(`/api/exhibits/${encodeURIComponent(exhibit.slug)}/guestbook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName: visitorName.trim() || "زائر",
          message: noteMessage.trim(),
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setNoteFeedback({
          type: "error",
          text: data.error || "تعذر إرسال الكلمة.",
        });
      } else {
        setNoteFeedback({
          type: "ok",
          text:
            data.message ||
            "تم تسجيل كلمتك، وستظهر في دفتر الزوار بعد مراجعة أمين المتحف.",
        });
        setVisitorName("");
        setNoteMessage("");
      }
    } catch {
      setNoteFeedback({
        type: "error",
        text: "حدث خطأ في الاتصال، حاول مرة أخرى.",
      });
    } finally {
      setNoteSubmitting(false);
    }
  };

  const attributionLabel =
    exhibit.attributionType === "anonymous"
      ? "صاحب محاولة (فضل عدم ذكر اسمه)"
      : exhibit.authorName || "مساهم من المجتمع";

  return (
    <>
      {isSaintRay && (
        <section
          id="sanctuary-hero"
          aria-label={`منصة الجدارية الزجاجية — ${exhibit.title}`}
          className="relative flex w-full flex-col overflow-hidden border-b border-[#1E293B] bg-[radial-gradient(ellipse_at_50%_42%,#13203B_0%,#080D18_58%,#04070E_100%)] md:block md:h-[88svh] md:min-h-[660px] md:max-h-[980px]"
        >
          {/* Mobile top header row (flex, zero collision) */}
          <div className="relative z-20 flex w-full items-center justify-between gap-3 px-4 pt-4 pb-1 md:hidden">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-px w-4 shrink-0 bg-[#D9E4F5]/55" aria-hidden="true" />
              <span className="truncate text-[11px] font-semibold text-[#D9E4F5]">
                <span>
                  أثر{" "}
                  <span className="arabic-num font-bold text-[#F8FAFC]">
                    {formatAccession(exhibit.accessionNumber ?? 2)}
                  </span>
                </span>
                <span
                  className="mx-2.5 inline-block h-3.5 w-px bg-[#D9E4F5]/45 align-middle"
                  aria-hidden="true"
                />
                <span>{getWingName(exhibit.wing)}</span>
              </span>
            </div>
            <a
              href="#dossier-main"
              onClick={() => playClick()}
              className="inline-flex shrink-0 items-center gap-1.5 border border-[#D9E4F5]/25 bg-[#04070E]/65 px-3 py-1.5 text-[11px] font-medium text-[#D9E4F5] backdrop-blur-sm transition hover:border-[#D9E4F5]/60 hover:text-[#F8FAFC]"
            >
              <span>طالع السجل</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          {/* 3D WebGL Sanctuary Stage (explicit pixel height on mobile so h-full never collapses; full-bleed on desktop) */}
          <div className="relative h-[470px] w-full sm:h-[520px] md:h-full">
            <SaintRayMuralStage
              mode="hero"
              tributeLit={tributed}
              className="h-full w-full"
            />
          </div>

          {/* Mobile dedicated caption band below the glass (zero overlap with Saint Ray or mood pill) */}
          <div className="relative z-20 border-t border-[#D9E4F5]/10 bg-[#04070E]/75 px-5 py-4 text-right backdrop-blur-sm md:hidden">
            <h2 className="font-display text-2xl font-bold leading-snug text-[#F8FAFC]">
              {exhibit.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#D9E4F5]/85">
              {exhibit.epitaph}
            </p>
          </div>

          {/* Desktop whisper-quiet museum Arabic typography overlays (wide flanking wings) */}
          <div className="pointer-events-none absolute inset-0 z-20 mx-auto hidden max-w-[1440px] px-10 md:block">
            {/* Top-right accession marker */}
            <div className="absolute top-8 right-10 flex items-center gap-2.5">
              <span className="h-px w-6 bg-[#D9E4F5]/55" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wide text-[#D9E4F5] drop-shadow-[0_1px_6px_rgba(4,7,14,0.85)]">
                <span>
                  أثر{" "}
                  <span className="arabic-num font-bold text-[#F8FAFC]">
                    {formatAccession(exhibit.accessionNumber ?? 2)}
                  </span>
                </span>
                <span
                  className="mx-2.5 inline-block h-3.5 w-px bg-[#D9E4F5]/45 align-middle"
                  aria-hidden="true"
                />
                <span>{getWingName(exhibit.wing)}</span>
              </span>
            </div>

            {/* Bottom-right monumental title & epitaph whisper */}
            <div className="absolute right-10 bottom-10 max-w-xs lg:max-w-sm">
              <h2 className="font-display text-3xl font-bold leading-snug text-[#F8FAFC] drop-shadow-[0_2px_14px_rgba(4,7,14,0.9)] lg:text-4xl">
                {exhibit.title}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#D9E4F5]/85 drop-shadow-[0_1px_8px_rgba(4,7,14,0.9)]">
                {exhibit.epitaph}
              </p>
            </div>

            {/* Discreet scroll cue transitioning into the sunlit limestone dossier */}
            <a
              href="#dossier-main"
              onClick={() => playClick()}
              className="pointer-events-auto absolute bottom-10 left-10 inline-flex items-center gap-2 border border-[#D9E4F5]/25 bg-[#04070E]/65 px-3.5 py-2 text-[11px] font-medium text-[#D9E4F5] backdrop-blur-sm transition hover:border-[#D9E4F5]/60 hover:text-[#F8FAFC]"
            >
              <span>طالع السجل الأرشيفي</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>
      )}

      <main
        id="dossier-main"
        className="mx-auto max-w-[1440px] px-4 py-8 sm:px-[4.5%] md:py-12"
      >
      {/* Breadcrumb & Witness Counter */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rule-strong)] pb-4 text-xs text-[#5D687A] sm:text-sm">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            onClick={() => playClick()}
            className="inline-flex items-center gap-2 font-medium text-[#333D4D] transition hover:text-[#12294D]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى القاعة</span>
          </Link>
          <span className="text-[var(--rule-strong)]">/</span>
          <Link
            href="/archive"
            onClick={() => playClick()}
            className="transition hover:text-[#0F141C]"
          >
            الأرشيف
          </Link>
        </div>
        <span className="font-medium text-[#333D4D]">
          شاهد{" "}
          <span className="arabic-num font-bold text-[#12294D]">
            {formatAccession(exhibit.accessionNumber ?? 1)}
          </span>{" "}
          من أصل <span className="arabic-num">{toArabicDigits(totalApproved)}</span>
        </span>
      </div>

      {/* Full-Width Monograph Masthead */}
      <header className="animate-caption-arrive mb-10 lg:mb-12">
        <div className="flex items-center gap-3 text-sm font-semibold text-[#12294D]">
          <span className="h-px w-7 bg-[#12294D]" aria-hidden="true" />
          <span>
            سجل المحاولة رقم{" "}
            <span className="arabic-num">{formatAccession(exhibit.accessionNumber ?? 1)}</span>
          </span>
        </div>

        <h1 className="font-display mt-3 text-4xl font-bold leading-[1.25] text-[#0F141C] md:text-6xl">
          {exhibit.title}
        </h1>

        {/* Full-Width 5-Column Specification Bar */}
        <dl className="stone-slab mt-8 grid grid-cols-2 border-t-2 border-t-[#12294D] sm:grid-cols-3 lg:grid-cols-5">
          <div className="px-5 py-4 lg:px-6 lg:py-5">
            <dt className="text-xs font-medium text-[#5D687A] sm:text-[13px]">الجناح</dt>
            <dd className="mt-1.5 text-sm font-semibold text-[#0F141C] sm:text-base">
              <Link
                href={`/archive?wing=${exhibit.wing}`}
                className="transition hover:text-[#12294D]"
              >
                {getWingName(exhibit.wing)}
              </Link>
            </dd>
          </div>
          <div className="border-r border-[var(--rule)] px-5 py-4 lg:px-6 lg:py-5">
            <dt className="text-xs font-medium text-[#5D687A] sm:text-[13px]">المدينة</dt>
            <dd className="mt-1.5 text-sm font-semibold text-[#0F141C] sm:text-base">
              {exhibit.city}
            </dd>
          </div>
          <div className="border-t border-[var(--rule)] px-5 py-4 sm:border-t-0 sm:border-r lg:px-6 lg:py-5">
            <dt className="text-xs font-medium text-[#5D687A] sm:text-[13px]">السنة</dt>
            <dd className="arabic-num mt-1.5 text-base font-bold text-[#12294D] sm:text-lg">
              {toArabicDigits(exhibit.year)}
            </dd>
          </div>
          <div className="border-t border-r border-[var(--rule)] px-5 py-4 sm:border-r-0 lg:border-t-0 lg:border-r lg:px-6 lg:py-5">
            <dt className="text-xs font-medium text-[#5D687A] sm:text-[13px]">المقياس</dt>
            <dd className="mt-1.5 text-sm font-semibold text-[#12294D] sm:text-base">
              {exhibit.measure}
            </dd>
          </div>
          <div className="col-span-2 border-t border-[var(--rule)] px-5 py-4 sm:border-r lg:col-span-1 lg:border-t-0 lg:border-r lg:px-6 lg:py-5">
            <dt className="text-xs font-medium text-[#5D687A] sm:text-[13px]">التصنيف</dt>
            <dd className="mt-1.5 text-sm font-semibold text-[#0F141C] sm:text-base">
              {attributionLabel}
            </dd>
          </div>
        </dl>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Generous Reading Column (Right primary visual track in RTL) */}
        <article className="animate-caption-arrive order-2 min-w-0 lg:order-1 lg:col-span-8">
          {/* 3 Luminous Chapters: ٠١ الرؤية | ٠٢ التحديات | ٠٣ الأثر الباقي */}
          <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule-strong)]">
            {chapters.map((content, idx) => (
              <section
                key={CHAPTER_LABELS[idx]}
                className="py-8 sm:py-10"
              >
                <div className="mb-4 flex items-center gap-4">
                  <span className="arabic-num inline-flex h-10 w-12 shrink-0 items-center justify-center bg-[#12294D] text-lg font-bold text-[#F8FAFC]">
                    {formatSequence(idx + 1)}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#0F141C] sm:text-3xl">
                    {CHAPTER_LABELS[idx]}
                  </h2>
                </div>
                <p className="whitespace-pre-line text-lg leading-[2.0] text-[#242D3B] sm:text-[19px] lg:text-[20px]">
                  {content}
                </p>
              </section>
            ))}
          </div>

          {/* Optional Draft Excerpt Plate */}
          {exhibit.excerpt && (
            <div className="stone-slab mt-10 border-r-[4px] border-r-[#12294D] p-7 sm:p-8">
              <div className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-[#12294D]">
                <BaghdadiStarMark size={20} variant="solid" showRays className="shrink-0" />
                <span>مقطع من المسودة</span>
              </div>
              <blockquote className="font-display whitespace-pre-line text-xl leading-[1.9] text-[#0F141C] sm:text-2xl">
                {exhibit.excerpt}
              </blockquote>
            </div>
          )}

          {/* Action Bar — Unframed Baghdadi Star Witness Ritual + WebGL Light Sync */}
          <div className="mt-10 border-y border-[var(--rule-strong)] py-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleTribute()}
                aria-pressed={tributed}
                className={`inline-flex items-center gap-3 px-5 py-2.5 text-sm font-semibold transition ${
                  tributed
                    ? "bg-[#12294D] text-[#F8FAFC]"
                    : "bg-[#F8FAFC] text-[#0F141C] ring-1 ring-[var(--rule-strong)] hover:ring-[#12294D]"
                }`}
              >
                <BaghdadiStarMark
                  size={22}
                  variant="witness"
                  lit={tributed}
                  tone={tributed ? "light" : "lapis"}
                  showRays
                />
                <span>{tributed ? "أضيئت التحية" : "تحية للمحاولة"}</span>
                <span
                  className={`arabic-num px-2 py-0.5 text-xs font-bold ${
                    tributed
                      ? "bg-white/15 text-[#D9E4F5]"
                      : "bg-[#E1E6EE] text-[#12294D]"
                  }`}
                >
                  {toArabicDigits(tributeCount)}
                </span>
              </button>

              <ContactRevealButton
                contactLink={exhibit.contactLink}
                open={contactOpen}
                onToggle={() => setContactOpen((prev) => !prev)}
              />

              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex items-center gap-2 border border-[var(--rule-strong)] bg-[#F8FAFC] px-5 py-2.5 text-sm font-medium text-[#0F141C] transition hover:border-[#12294D] hover:text-[#12294D]"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-4 w-4 text-[#12294D]" />
                    <span>تم نسخ الرابط</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    <span>مشاركة</span>
                  </>
                )}
              </button>
            </div>

            {contactOpen && exhibit.contactLink?.trim() && (
              <div className="mt-4">
                <ContactRevealPanel contactLink={exhibit.contactLink} className="max-w-none" />
              </div>
            )}
          </div>

          {/* Guestbook Register: دفتر الزوار */}
          <section className="mt-10 pt-2" aria-labelledby="guestbook-heading">
            <div className="grid grid-cols-1 items-end gap-5 border-b border-[var(--rule)] pb-4 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <div className="flex items-center gap-3">
                  <WitnessStarGlyph lit={initialNotes.length > 0} className="h-4 w-4 text-[#12294D]" />
                  <h2 id="guestbook-heading" className="font-display text-2xl font-bold text-[#0F141C] md:text-3xl">
                    دفتر الزوار
                  </h2>
                </div>
                <p className="mt-2 text-xs text-[#5D687A] sm:text-sm">
                  <span className="arabic-num font-bold text-[#12294D]">{toArabicDigits(initialNotes.length)}</span> كلمة
                  منشورة في سجل هذا الشاهد
                </p>
              </div>
              <div className="sm:col-span-5">
                <MuseumScenePlate
                  vignette="guestbook-lectern-visitors"
                  maxWidthClass="max-w-[210px]"
                  imgClassName="max-h-[145px] opacity-92"
                  align="end"
                  className="mr-auto"
                />
              </div>
            </div>

            {initialNotes.length > 0 ? (
              <div className="stone-slab mt-4 divide-y divide-[var(--rule)]">
                {initialNotes.map((note) => (
                  <div key={note.id} className="p-5 sm:p-6">
                    <p className="text-[15px] leading-[1.85] text-[#242D3B]">
                      {note.message}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs text-[#5D687A]">
                      <span className="font-semibold text-[#0F141C]">{note.visitorName}</span>
                      <span>{formatArabicDate(note.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="stone-niche mt-4 px-5 py-4 text-sm leading-relaxed text-[#333D4D]">
                كن أول من يترك كلمة تشجيع أو تأمل في دفتر زوار هذا الشاهد.
              </p>
            )}

            <form
              onSubmit={handleGuestbookSubmit}
              className="stone-slab mt-5 space-y-4 border-t-2 border-t-[#12294D] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#0F141C]">اترك كلمة لصاحب المحاولة</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="اسمك (أو زائر)"
                  maxLength={60}
                  className="border border-[var(--rule-strong)] bg-[#EDF0F4]/65 px-3.5 py-2.5 text-sm text-[#0F141C] placeholder:text-[#5D687A] transition focus:border-[#12294D] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    required
                    value={noteMessage}
                    onChange={(e) => setNoteMessage(e.target.value)}
                    placeholder="كلمة هادئة، تجربة مشابهة، أو تحية..."
                    maxLength={600}
                    className="w-full border border-[var(--rule-strong)] bg-[#EDF0F4]/65 px-3.5 py-2.5 text-sm text-[#0F141C] placeholder:text-[#5D687A] transition focus:border-[#12294D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-4">
                <span className="text-xs text-[#5D687A]">
                  تخضع الكلمات لمراجعة أمين المتحف قبل النشر حفاظا على لطف الفضاء.
                </span>
                <button
                  type="submit"
                  disabled={noteSubmitting}
                  className="bg-[#12294D] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785] disabled:opacity-50"
                >
                  {noteSubmitting ? "جاري الإرسال..." : "إرسال إلى دفتر الزوار"}
                </button>
              </div>

              {noteFeedback && (
                <p
                  className={`px-3.5 py-2.5 text-sm ${
                    noteFeedback.type === "ok"
                      ? "border-r-2 border-[#12294D] bg-[#D9E4F5]/65 text-[#0F141C]"
                      : "border-r-2 border-[#0F141C] bg-[#E1E6EE] font-medium text-[#0F141C]"
                  }`}
                >
                  {noteFeedback.text}
                </p>
              )}
            </form>
          </section>

          {/* Next / Previous Navigation */}
          <nav
            className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule-strong)] pt-6 text-sm font-medium text-[#333D4D]"
            aria-label="التنقل بين الشواهد"
          >
            {previous ? (
              <Link
                href={`/exhibit/${previous.slug}`}
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 transition hover:text-[#12294D]"
              >
                <ArrowRight className="h-4 w-4" />
                <span>السابق: {previous.title}</span>
              </Link>
            ) : (
              <span className="text-[#5D687A]">بداية الأرشيف</span>
            )}

            {next ? (
              <Link
                href={`/exhibit/${next.slug}`}
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 transition hover:text-[#12294D]"
              >
                <span>التالي: {next.title}</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/submit"
                onClick={() => playClick()}
                className="font-semibold text-[#12294D] hover:underline"
              >
                + أضف المحاولة التالية إلى الأرشيف
              </Link>
            )}
          </nav>

          <div className="mt-8">
            <MuseumScenePlate
              vignette="open-cafe-grouping"
              align="end"
              maxWidthClass="max-w-[235px]"
              imgClassName="max-h-[130px] opacity-82"
              className="mr-auto"
            />
          </div>
        </article>

        {/* Companion Sticky Stage / Material Placard Column (Left track on desktop in RTL) */}
        <aside className="order-1 min-w-0 lg:order-2 lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-24">
            {isSaintRay ? (
              <div className="flex flex-col">
                <a
                  href="#sanctuary-hero"
                  onClick={() => playClick()}
                  className="group relative flex flex-col items-center justify-center overflow-hidden border border-[#12294D]/35 bg-[radial-gradient(ellipse_at_50%_42%,#16284C_0%,#070C17_100%)] px-6 pt-6 pb-4 shadow-[inset_0_0_40px_rgba(10,20,45,0.65)] transition hover:border-[#1F4785]"
                >
                  <img
                    src="/exhibits/saint-ray/master.png"
                    alt={`لوحة مرجعية — ${exhibit.title}`}
                    className="max-h-[280px] w-auto object-contain drop-shadow-[0_14px_32px_rgba(12,35,84,0.75)] transition duration-500 group-hover:scale-[1.02]"
                  />
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#D9E4F5]/85 transition group-hover:text-[#F8FAFC]">
                    <span>العودة إلى الجدارية التفاعلية ↑</span>
                  </span>
                </a>

                <div className="stone-slab border-t-2 border-[#0F141C] p-6 text-[#0F141C]">
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#12294D]">
                        <span className="h-px w-5 shrink-0 bg-[#12294D]" aria-hidden="true" />
                        <span>
                          أثر{" "}
                          <span className="arabic-num font-bold">
                            {formatAccession(exhibit.accessionNumber ?? 2)}
                          </span>
                        </span>
                      </div>
                      <p className="font-display mt-1.5 text-lg font-bold leading-snug text-[#0F141C]">
                        {sculptureInfo.name}
                      </p>
                      <p className="mt-3 text-sm leading-[1.85] text-[#242D3B] sm:text-[15.5px]">
                        {exhibit.materialCaption || sculptureInfo.defaultMaterial}
                      </p>
                    </div>
                    <SculptureEmblem
                      sculptureKey={exhibit.sculptureKey}
                      className="h-11 w-11 shrink-0 text-[#12294D]"
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-2.5 text-sm font-medium text-[#12294D]">
                    <WitnessStarGlyph lit={tributed || tributeCount > 0} className="h-4 w-4 shrink-0" />
                    <span>
                      {tributed ? (
                        "أضيئت تحيتك عبر الجدارية"
                      ) : tributeCount > 0 ? (
                        tributeCount === 1 ? (
                          "تتوهج الجدارية بتحية واحدة — أضف تحيتك"
                        ) : tributeCount === 2 ? (
                          "تتوهج الجدارية بتحيتين — أضف تحيتك"
                        ) : (
                          <>
                            تتوهج الجدارية بـ{" "}
                            <span className="arabic-num font-bold">
                              {toArabicDigits(tributeCount)}
                            </span>{" "}
                            تحايا — أضف تحيتك
                          </>
                        )
                      ) : (
                        "الجدارية بانتظار تحية تضيء وهجها"
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                {/* Open Sunlit Limestone Recessed Floor Stage (Free-drag 360 only, synced tribute illumination) */}
                <div className="stone-niche relative h-[320px] w-full sm:h-[380px] lg:h-[420px]">
                  <SculptureStage
                    sculptureKey={exhibit.sculptureKey}
                    modelUrl={exhibit.artifactModelUrl}
                    tributeLit={tributed}
                    interactive
                  />
                </div>

                {/* Dressed-Limestone Placard (cool slate, lapis, albedo — zero warm bronze/gold) */}
                <div className="stone-slab flex items-start justify-between gap-4 border-t-2 border-[#0F141C] p-6 text-[#0F141C]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#12294D]">
                      <span className="h-px w-5 shrink-0 bg-[#12294D]" aria-hidden="true" />
                      <span>
                        أثر{" "}
                        <span className="arabic-num font-bold">
                          {formatAccession(exhibit.accessionNumber ?? 1)}
                        </span>
                      </span>
                    </div>
                    <p className="font-display mt-1.5 text-lg font-bold leading-snug text-[#0F141C]">
                      {exhibit.artifactModelUrl ? "مجسم ثلاثي الأبعاد خاص" : sculptureInfo.name}
                    </p>
                    <p className="mt-3 text-sm leading-[1.85] text-[#242D3B] sm:text-[15.5px]">
                      {exhibit.materialCaption || sculptureInfo.defaultMaterial}
                    </p>
                    <p className="mt-2.5 text-xs text-[#5D687A] sm:text-sm">
                      اسحب <span className="arabic-num">٣٦٠°</span> لتدوير المجسم بحرية
                    </p>
                  </div>
                  <SculptureEmblem
                    sculptureKey={exhibit.sculptureKey}
                    className="h-10 w-10 shrink-0 text-[#12294D]"
                  />
                </div>
              </div>
            )}

            {exhibit.artifactImageUrl && (
              <div className="stone-slab p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between border-b border-[var(--rule)] pb-2 text-xs text-[#5D687A] sm:text-sm">
                  <span>لوحة الأثر المرفق من صاحب المحاولة</span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setLightboxOpen(true);
                    }}
                    className="inline-flex items-center gap-1 font-medium text-[#12294D] hover:underline"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>تكبير</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setLightboxOpen(true);
                  }}
                  className="stone-niche block w-full overflow-hidden p-1"
                >
                  <img
                    src={exhibit.artifactImageUrl}
                    alt={`أثر مرفق بسجل ${exhibit.title}`}
                    className="max-h-64 w-full object-cover transition duration-500 hover:scale-[1.015]"
                  />
                </button>
              </div>
            )}

            {/* Informal Bench Repose Beneath Sticky Stage */}
            <div className="hidden pt-2 lg:block">
              <MuseumScenePlate
                vignette="single-gallery-bench"
                align="end"
                maxWidthClass="max-w-[255px]"
                imgClassName="max-h-[110px] opacity-85"
                className="mr-auto"
              />
            </div>
          </div>
        </aside>
      </div>

      {/* Lightbox Modal for Artifact Image */}
      {lightboxOpen && exhibit.artifactImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F141C]/80 p-6 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="stone-slab relative max-h-[90vh] max-w-4xl overflow-hidden p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="إغلاق المعاينة"
              className="absolute left-5 top-5 flex h-9 w-9 items-center justify-center border border-[var(--rule-strong)] bg-[#F8FAFC]/95 text-[#0F141C] transition hover:border-[#12294D]"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={exhibit.artifactImageUrl}
              alt={`أثر ${exhibit.title}`}
              className="max-h-[82vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </main>
    </>
  );
}
