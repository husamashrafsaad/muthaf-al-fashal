"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpLeft, Plus } from "lucide-react";
import { formatAccession, formatSequence, toArabicDigits } from "@/lib/arabic";
import {
  CHAPTER_LABELS,
  getWingName,
  IRAQI_PROVINCES,
  WINGS,
} from "@/lib/constants";
import type { MuseumExhibit } from "@/lib/seed-data";
import { BaghdadiStarMark, WitnessStarGlyph } from "./BrandElements";
import { CommunalBackdrop, type VignetteKey } from "./CommunalBackdrop";
import { LivingVignette, MuseumScenePlate } from "./LivingMuseumScene";
import { SculptureEmblem } from "./SculptureEmblem";
import { SiteFooter, SiteHeader } from "./SiteShell";

const SculptureStage = dynamic(() => import("./SculptureStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#12294D]/40">
      <div className="h-24 w-24 animate-pulse rounded-full border border-[#12294D]/25" />
      <span className="text-xs text-[#12294D]/65">يهيأ المجسم...</span>
    </div>
  ),
});

const SaintRayMuralStage = dynamic(() => import("./SaintRayMuralStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#070B14]/60 text-[#D9E4F5]/40">
      <div className="h-24 w-24 animate-pulse rounded-full border border-[#D9E4F5]/25" />
    </div>
  ),
});

const ARCHIVAL_PILLARS = [
  {
    title: CHAPTER_LABELS[0],
    description:
      "تبدأ كل محاولة بتصور صادق عما يمكن بناؤه أو كتابته أو تغييره، وفي هذا الركن نخلد النية الأولى والدافع الذي أطلق التجربة في مطلعها، فالرؤية التي تجرأت على مغادرة الذهن إلى الواقع جديرة بأن يبقى أثرها حيا.",
  },
  {
    title: CHAPTER_LABELS[1],
    description:
      "بين الفكرة والواقع تقف لحظات الاحتكاك والشك وضيق الإمكانات وتبدل الظروف، وهنا تذكر العقبات بأسمائها الصريحة دون تجميل أو مواربة، لأن فهم مواضع التعثر يمنح التجربة وزنها الصادق.",
  },
  {
    title: CHAPTER_LABELS[2],
    description:
      "لا يزول كل شيء مهما كان مصير التجربة، فثمة معرفة نضجت، أو رفقة تكونت، أو أثر بقي دليلا لمن يأتي بعدها، وفي هذا الركن نرصد ما صمد في نفوس الناس وفي أروقة المتحف مما يستحق التخليد.",
  },
] as const;

const WING_VIGNETTES: Record<string, VignetteKey> = {
  "art-literature": "draped-piano-atelier",
  "initiatives-projects": "courtyard-gathering-circle",
  "personal-endeavors": "single-gallery-bench",
  articles: "reading-table-tea",
};

function formatWingAttemptCount(count: number): { num: string | null; label: string } {
  if (count === 1) return { num: null, label: "محاولة واحدة" };
  if (count === 2) return { num: null, label: "محاولتان" };
  const arabic = toArabicDigits(count);
  if (count >= 3 && count <= 10) return { num: arabic, label: "محاولات" };
  return { num: arabic, label: "محاولة" };
}

export function GalleryStage({
  featuredExhibits,
  archiveExhibits,
  totalApproved,
  wingCounts = {},
  provinces,
}: {
  featuredExhibits: MuseumExhibit[];
  archiveExhibits?: MuseumExhibit[];
  totalApproved: number;
  wingCounts?: Record<string, number>;
  provinces?: readonly string[];
}) {
  const exhibitsList = useMemo(
    () => (featuredExhibits.length > 0 ? featuredExhibits : []),
    [featuredExhibits],
  );
  const [index, setIndex] = useState(0);

  const provinceList =
    provinces && provinces.length > 0 ? provinces : IRAQI_PROVINCES;

  const newestPool = useMemo(() => {
    const seen = new Set<string>();
    const combined: MuseumExhibit[] = [];
    for (const item of [...(archiveExhibits ?? []), ...exhibitsList]) {
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        combined.push(item);
      }
    }
    return combined.sort(
      (a, b) => (b.accessionNumber ?? b.id) - (a.accessionNumber ?? a.id),
    );
  }, [archiveExhibits, exhibitsList]);

  const current = exhibitsList[index] ?? exhibitsList[0];
  const count = exhibitsList.length;

  useEffect(() => {
    if (!exhibitsList.some((item) => item.sculptureKey === "stained-glass-ray")) {
      return;
    }
    void import("./SaintRayMuralStage");
    void fetch("/exhibits/saint-ray/metadata.json").catch(() => undefined);
    for (const file of [
      "master.png",
      "depth.png",
      "normal.png",
      "backlight.png",
      "metallic.png",
    ]) {
      const img = new window.Image();
      img.src = `/exhibits/saint-ray/${file}`;
    }
  }, [exhibitsList]);

  const navigate = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setIndex((prev) => (prev + delta + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count <= 1) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigate(1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        navigate(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, navigate]);

  if (!current) return null;

  const currentAccession = formatAccession(current.accessionNumber ?? index + 1);
  const nextWaitingAccession = formatAccession(Math.max(2, totalApproved + 1));

  const candidateMonograph = newestPool[1];
  const monographExhibit =
    candidateMonograph && candidateMonograph.slug !== current.slug
      ? candidateMonograph
      : (newestPool.find((item) => item.slug !== current.slug) ?? current);
  const monographAccession = formatAccession(
    monographExhibit.accessionNumber ?? monographExhibit.id,
  );

  const wingSpans = [
    "lg:col-span-7",
    "lg:col-span-5",
    "lg:col-span-5",
    "lg:col-span-7",
  ] as const;

  return (
    <div className="gallery-shell flex flex-col justify-between">
      <SiteHeader totalCount={totalApproved} />

      <main className="relative flex-1">
        {/* SECTION 1 — Airy Sunlit Hero & Free-Drag 3D Stage */}
        <section
          aria-label="القاعة الافتتاحية"
          className="relative overflow-hidden border-b border-[var(--rule-strong)] bg-[#EDF0F4]"
        >
          <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
            <div className="grid grid-cols-1 gap-7 sm:gap-9 lg:grid-cols-12 lg:items-start lg:gap-12">
              {/* Right 7 Columns — Monumental Arabic Typography & Top-Aligned Editorial Anchor */}
              <div className="lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <BaghdadiStarMark
                      size={22}
                      variant="solid"
                      showRays
                      className="shrink-0"
                    />
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#12294D]">
                      <span>بغداد</span>
                      <span className="h-3 w-px bg-[#12294D]/35" aria-hidden="true" />
                      <span className="arabic-num">٢٠٢٦</span>
                    </span>
                    <span className="h-px w-6 bg-[#0F141C]/20" aria-hidden="true" />
                    <span className="text-xs font-medium text-[#5D687A]">
                      مبادرة ثقافية عراقية مستقلة
                    </span>
                  </div>

                  <h1
                    className="font-display mt-4 font-bold leading-[1.08] text-[#0F141C] sm:mt-5"
                    style={{ fontSize: "clamp(2.9rem, 6.4vw, 5.75rem)" }}
                  >
                    متحف الفشل
                  </h1>

                  <p className="font-display mt-3 text-xl font-normal leading-snug text-[#12294D] sm:mt-4 sm:text-3xl">
                    أرشيف المحاولات والتجارب التي تستحق التخليد
                  </p>

                  <p className="mt-4 max-w-xl border-r-[3px] border-[#12294D] pr-4 text-sm leading-[1.85] text-[#333D4D] sm:mt-6 sm:text-[15.5px] sm:leading-[1.95]">
                    ملاذ معماري للمبادرات المدنية ومجموعات القراءة ومسودات الروايات
                    والمقالات والتجارب التي بدأت بشغف صادق وتستحق أن تخلد في النور،
                    شاهدا على الجرأة وعلى ما يبقى من أثر.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
                    <Link
                      href={`/exhibit/${current.slug}`}
                      className="group inline-flex items-center justify-center gap-3 bg-[#12294D] px-6 py-3.5 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785]"
                    >
                      <span>
                        ادخل إلى الشاهد{" "}
                        <span className="arabic-num font-bold text-[#D9E4F5]">
                          {currentAccession}
                        </span>
                      </span>
                      <ArrowUpLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>

                    <Link
                      href="/submit"
                      className="inline-flex items-center justify-center gap-2 bg-[#F8FAFC] px-5 py-3.5 text-xs font-semibold text-[#0F141C] ring-1 ring-[var(--rule-strong)] transition hover:bg-[#0F141C] hover:text-[#F8FAFC]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>أضف محاولتك للأرشيف</span>
                    </Link>
                  </div>

                  {/* Informal Living Museum Corner Scene */}
                  <MuseumScenePlate
                    vignette="colonnade-plinth-visitors"
                    eager
                    align="end"
                    maxWidthClass="max-w-[390px]"
                    imgClassName="max-h-[195px] sm:max-h-[215px] opacity-92"
                    className="mt-6 mr-auto lg:mt-7 lg:mr-4"
                  />
                </div>
              </div>

              {/* Left 5 Columns — Clean Unboxed Free-Drag 3D Maquette & Dressed Stone Placard */}
              <div className="relative lg:col-span-5">
                <div
                  key={current.slug}
                  className={`animate-artifact-arrive relative z-[5] w-full ${
                    current.sculptureKey === "stained-glass-ray"
                      ? "h-[330px] sm:h-[380px] lg:h-[430px]"
                      : "h-[245px] sm:h-[345px] lg:h-[430px]"
                  }`}
                >
                  {current.sculptureKey === "stained-glass-ray" ? (
                    <div className="h-full w-full overflow-hidden border border-[#12294D]/30 bg-[radial-gradient(circle_at_50%_45%,#13203B_0%,#070B14_100%)] shadow-inner">
                      <SaintRayMuralStage mode="compact" className="h-full w-full" />
                    </div>
                  ) : (
                    <SculptureStage
                      sculptureKey={current.sculptureKey}
                      modelUrl={current.artifactModelUrl}
                      interactive
                    />
                  )}
                </div>

                {/* Stepped Dressed-Limestone Placard (zero overlapping stamps or clutter) */}
                <div
                  key={`plaque-${current.slug}`}
                  className="animate-caption-arrive stone-slab relative z-10 border-t-2 border-[#0F141C] px-5 py-4"
                  aria-live="polite"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D687A]">
                    <div className="flex items-center gap-2.5">
                      <span className="arabic-num font-bold text-[#12294D]">
                        {currentAccession}
                      </span>
                      <span className="h-3.5 w-px bg-[var(--rule-strong)]" aria-hidden="true" />
                      <span className="font-semibold text-[#12294D]">
                        {getWingName(current.wing)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[11px]">
                        {current.sculptureKey === "stained-glass-ray" ? (
                          "اسحب لتحريك الزجاج"
                        ) : (
                          <>
                            اسحب <span className="arabic-num">٣٦٠°</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <Link
                      href={`/exhibit/${current.slug}`}
                      className="group inline-flex items-baseline gap-2"
                    >
                      <h2 className="font-display text-2xl font-bold leading-snug text-[#0F141C] transition group-hover:text-[#12294D] sm:text-[1.7rem]">
                        {current.title}
                      </h2>
                      <ArrowUpLeft className="h-4 w-4 shrink-0 text-[#12294D] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>

                    {count > 1 && (
                      <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-auto">
                        <span className="arabic-num ml-1 text-xs font-semibold text-[#12294D]">
                          {formatSequence(index + 1)} / {formatSequence(count)}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(-1)}
                          aria-label="الشاهد السابق"
                          className="flex h-7 w-7 items-center justify-center border border-[#0F141C]/25 bg-[#EDF0F4] text-[#0F141C] transition hover:border-[#12294D] hover:bg-[#12294D] hover:text-[#F8FAFC]"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(1)}
                          aria-label="الشاهد التالي"
                          className="flex h-7 w-7 items-center justify-center border border-[#0F141C]/25 bg-[#EDF0F4] text-[#0F141C] transition hover:border-[#12294D] hover:bg-[#12294D] hover:text-[#F8FAFC]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs leading-[1.75] text-[#333D4D] sm:text-[13px]">
                    {current.epitaph}
                  </p>
                </div>

                {count > 1 && (
                  <div
                    role="group"
                    aria-label="الشواهد المختارة في القاعة"
                    className="relative z-10 mt-2.5 grid grid-cols-2 gap-2"
                  >
                    {exhibitsList.map((item, idx) => {
                      const active = idx === index;
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setIndex(idx)}
                          className={`flex flex-col items-start gap-1 border px-3.5 py-2.5 text-right transition ${
                            active
                              ? "border-[#12294D] bg-[#12294D] text-[#F8FAFC]"
                              : "stone-slab border-[var(--rule)] bg-[#F8FAFC] text-[#333D4D] hover:border-[#12294D]/45 hover:bg-white"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2 text-[10.5px]">
                            <span
                              className={`arabic-num font-bold ${
                                active ? "text-[#D9E4F5]" : "text-[#12294D]"
                              }`}
                            >
                              {formatAccession(item.accessionNumber ?? idx + 1)}
                            </span>
                            <span
                              className={`truncate ${
                                active ? "text-[#D9E4F5]/85" : "text-[#5D687A]"
                              }`}
                            >
                              {getWingName(item.wing)}
                            </span>
                          </div>
                          <span
                            className={`font-display line-clamp-1 w-full text-sm font-bold ${
                              active ? "text-[#F8FAFC]" : "text-[#0F141C]"
                            }`}
                          >
                            {item.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — Uniform Sunlit Limestone Communal Four-Wings Gallery */}
        <section
          aria-label="أجنحة المتحف الأربعة"
          className="relative overflow-hidden border-b border-[var(--rule-strong)] bg-[#F8FAFC]"
        >
          <LivingVignette
            vignette="amphitheater-listening-circle"
            parallax={10}
            className="bottom-2 right-4 hidden w-[260px] opacity-[0.84] md:block lg:right-12 lg:w-[330px]"
          />
          <LivingVignette
            vignette="seating-circle-hearth"
            parallax={-8}
            className="bottom-4 left-4 hidden w-[200px] opacity-[0.72] md:block lg:left-14 lg:w-[255px]"
          />
          <div className="relative z-10 mx-auto max-w-[1440px] px-5 pt-12 pb-14 sm:px-8 sm:pt-16 sm:pb-24 lg:px-12 lg:pb-44">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--rule-strong)] pb-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-[#12294D]" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#12294D]">
                    مساحات اللقاء والأثر — أروقة المتحف
                  </p>
                </div>
                <h2 className="font-display mt-3 text-3xl font-bold leading-tight text-[#0F141C] sm:text-4xl lg:text-[2.75rem]">
                  أجنحة المتحف الأربعة
                </h2>
              </div>

              <div className="flex flex-wrap items-end gap-6">
                <MuseumScenePlate
                  vignette="courtyard-gathering-circle"
                  maxWidthClass="w-[210px] lg:w-[255px]"
                  imgClassName="max-h-[155px] opacity-90"
                  className="-mb-3 hidden md:flex"
                />
                <Link
                  href="/archive"
                  className="group inline-flex items-center gap-2 bg-[#EDF0F4] px-4 py-2.5 text-xs font-semibold text-[#0F141C] ring-1 ring-[var(--rule-strong)] transition hover:bg-[#12294D] hover:text-[#F8FAFC]"
                >
                  <span>استعراض الأرشيف الكامل</span>
                  <ArrowUpLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {WINGS.map((wing, idx) => {
                const wingCount = wingCounts[wing.id] ?? 0;
                const wingAttemptCount =
                  wingCount > 0 ? formatWingAttemptCount(wingCount) : null;
                const wingVignette = WING_VIGNETTES[wing.id] ?? "single-gallery-bench";
                return (
                <Link
                  key={wing.id}
                  href={`/archive?wing=${wing.id}`}
                  className={`group relative flex flex-col justify-between overflow-hidden border border-[var(--rule)] bg-[#EDF0F4] p-6 transition duration-300 hover:bg-[#F8FAFC] sm:p-8 ${
                    wingSpans[idx] ?? "lg:col-span-6"
                  }`}
                >
                  <CommunalBackdrop
                    vignette={wingVignette}
                    className="-bottom-1 left-2 w-[140px] opacity-[0.14] transition-opacity duration-500 group-hover:opacity-[0.28] sm:w-[175px]"
                  />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3">
                      <span className="arabic-num inline-flex h-7 w-9 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
                        {formatSequence(idx + 1)}
                      </span>
                      <div className="flex items-center gap-3">
                        <SculptureEmblem
                          sculptureKey={wing.defaultSculpture}
                          className="h-9 w-9 text-[#12294D]/80 transition-transform duration-300 group-hover:scale-105"
                        />
                        <BaghdadiStarMark
                          size={20}
                          variant="outline"
                          showRays={false}
                          className="opacity-70 transition-opacity group-hover:opacity-100"
                        />
                      </div>
                    </div>

                    <h3 className="font-display mt-5 text-2xl font-bold leading-snug text-[#0F141C] transition-colors group-hover:text-[#12294D] sm:text-[1.8rem]">
                      {wing.name}
                    </h3>
                    <p className="mt-1.5 max-w-lg text-sm leading-[1.85] text-[#333D4D]">
                      {wing.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex items-center justify-between border-t border-[var(--rule)] pt-3.5 text-xs font-semibold text-[#12294D]">
                    <span className="flex items-center gap-2.5">
                      <span>تصفح مقتنيات الجناح</span>
                      {wingAttemptCount && (
                        <>
                          <span
                            className="h-3.5 w-px bg-[var(--rule-strong)]"
                            aria-hidden="true"
                          />
                          <span className="inline-flex items-baseline gap-1 text-xs font-medium text-[#333D4D]">
                            {wingAttemptCount.num ? (
                              <>
                                <span className="arabic-num font-bold text-[#12294D]">
                                  {wingAttemptCount.num}
                                </span>
                                <span>{wingAttemptCount.label}</span>
                              </>
                            ) : (
                              <span>{wingAttemptCount.label}</span>
                            )}
                          </span>
                        </>
                      )}
                    </span>
                    <ArrowUpLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </Link>
                );
              })}
            </div>

            <div className="mt-8 mr-auto max-w-[280px] opacity-90 md:hidden">
              <MuseumScenePlate
                vignette="amphitheater-listening-circle"
                maxWidthClass="max-w-[280px]"
                imgClassName="max-h-[165px]"
              />
            </div>
          </div>
        </section>

        {/* SECTION 3 — Penultimate Archival Exhibit Monograph & Editorial Pillars */}
        <section
          aria-label="صحيفة الشاهد الافتتاحي"
          className="relative overflow-hidden border-b border-[var(--rule-strong)] bg-[#EDF0F4]"
        >
          <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
            {/* Solid Deep Lapis Accession Block & Open Specification Bar */}
            <div className="stone-slab grid grid-cols-1 lg:grid-cols-12">
              <div className="flex items-center justify-between gap-4 bg-[#12294D] px-6 py-5 text-[#F8FAFC] lg:col-span-4">
                <div>
                  <p className="text-xs font-medium text-[#D9E4F5]">
                    {monographExhibit.accessionNumber === 1
                      ? "الوثيقة التأسيسية — شاهد"
                      : "شاهد مختار في القاعة — رقم"}
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-bold leading-snug sm:text-3xl">
                    {monographExhibit.title}
                  </h2>
                </div>
                <span className="arabic-num text-4xl font-bold leading-none text-[#D9E4F5] sm:text-5xl">
                  {monographAccession}
                </span>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-4 lg:col-span-8">
                <div className="px-5 py-4">
                  <dt className="text-xs font-medium text-[#5D687A]">الجناح</dt>
                  <dd className="mt-1.5 text-sm font-semibold text-[#0F141C] sm:text-[15px]">
                    {getWingName(monographExhibit.wing)}
                  </dd>
                </div>
                <div className="border-r border-[var(--rule)] px-5 py-4">
                  <dt className="text-xs font-medium text-[#5D687A]">المدينة</dt>
                  <dd className="mt-1.5 text-sm font-semibold text-[#0F141C] sm:text-[15px]">
                    {monographExhibit.city}
                  </dd>
                </div>
                <div className="border-t border-[var(--rule)] px-5 py-4 sm:border-t-0 sm:border-r">
                  <dt className="text-xs font-medium text-[#5D687A]">السنة</dt>
                  <dd className="arabic-num mt-1.5 text-sm font-bold text-[#12294D] sm:text-[15px]">
                    {toArabicDigits(monographExhibit.year)}
                  </dd>
                </div>
                <div className="border-t border-r border-[var(--rule)] px-5 py-4 sm:border-t-0">
                  <dt className="text-xs font-medium text-[#5D687A]">التصنيف</dt>
                  <dd className="mt-1.5 text-sm font-semibold text-[#0F141C] sm:text-[15px]">
                    {monographExhibit.authorName || "مبادرة عراقية مستقلة"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Architectural Curator's Letter Spread */}
            <div className="stone-slab relative mt-9 border-r-[4px] border-r-[#12294D] px-6 py-7 sm:px-9 sm:py-9">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
                <div className="lg:col-span-7">
                  <p className="flex items-center gap-2.5 text-xs font-semibold text-[#12294D] sm:text-sm">
                    <BaghdadiStarMark
                      size={20}
                      variant="solid"
                      showRays
                      className="shrink-0"
                    />
                    <span>رسالة من أمين متحف الفشل</span>
                  </p>
                  <blockquote className="font-display mt-3.5 max-w-3xl text-[21px] font-normal leading-[1.75] text-[#0F141C] sm:text-3xl sm:leading-[1.7]">
                    البيانو والكيتار بمتحف الفشل، لدرجة البيانو مغطى بسجادة، ومشمرة عليه أوراق
                  </blockquote>
                  <p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#5D687A]">
                    <span aria-hidden="true">—</span>
                    <span>زهراء محسن</span>
                  </p>
                </div>

                <div className="pt-2 lg:col-span-5 lg:pt-0">
                  <MuseumScenePlate
                    vignette="draped-piano-atelier"
                    align="end"
                    maxWidthClass="max-w-[310px]"
                    imgClassName="max-h-[215px] opacity-95"
                    className="mr-auto"
                  />
                </div>
              </div>
            </div>

            {/* Three Universal Archival Pillars */}
            <div className="mt-10 flex items-center gap-3">
              <span className="h-px w-8 bg-[#12294D]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#12294D]">
                ركائز التخليد الثلاث — ما الذي يعنيه كل فصل في أرشيف المحاولات؟
              </p>
            </div>

            <div className="stone-slab mt-5 divide-y divide-[var(--rule)] border-t-2 border-t-[#12294D]">
              {ARCHIVAL_PILLARS.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="grid grid-cols-1 gap-4 p-6 sm:p-8 lg:grid-cols-12 lg:items-baseline lg:gap-8"
                >
                  <div className="flex items-center gap-3.5 lg:col-span-3">
                    <span className="arabic-num inline-flex h-11 w-12 shrink-0 items-center justify-center bg-[#12294D] text-lg font-bold text-[#F8FAFC]">
                      {formatSequence(idx + 1)}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#0F141C] sm:text-3xl">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="text-[18.5px] leading-[1.95] text-[#0F141C] sm:text-[20px] lg:col-span-9 lg:text-[21px]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-6 border-t border-[var(--rule-strong)] pt-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
                <p className="flex items-center gap-2 text-sm font-medium text-[#333D4D]">
                  <WitnessStarGlyph lit className="h-4 w-4 shrink-0 text-[#12294D]" />
                  <span>طالع السجل كاملا أو اترك تحية وكلمة في دفتر الزوار المفتوح.</span>
                </p>
                <Link
                  href={`/exhibit/${monographExhibit.slug}`}
                  className="group inline-flex shrink-0 items-center gap-3 bg-[#0F141C] px-6 py-3 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#12294D]"
                >
                  <span>اقرأ السجل الكامل واترك تحية</span>
                  <ArrowUpLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>

              <MuseumScenePlate
                vignette="reading-table-tea"
                align="end"
                maxWidthClass="max-w-[270px]"
                imgClassName="max-h-[160px] opacity-90"
                className="mr-auto w-full lg:w-[270px] lg:shrink-0"
              />
            </div>
          </div>
        </section>

        {/* SECTION 4 — Monolithic Solid Deep Lapis Closing Courtyard */}
        <section
          aria-label="دعوة المشاركة"
          className="lapis-courtyard-wall relative overflow-hidden text-[#F8FAFC]"
        >
          <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
            {/* Iraqi Provinces Baseline */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/20 py-3.5">
              <div
                aria-label="محافظات العراق المفتوحة للأرشيف"
                className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-2 text-[13px] leading-relaxed font-medium text-[#D9E4F5] sm:text-sm xl:justify-between"
              >
                {provinceList.map((province, idx) => (
                  <span key={province} className="inline-flex items-center gap-2.5">
                    <span>{province}</span>
                    {idx < provinceList.length - 1 && (
                      <span className="text-white/30" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-3">
                  <WitnessStarGlyph lit className="h-4 w-4 text-[#D9E4F5]" />
                  <p className="text-xs font-semibold text-[#D9E4F5]">
                    القاعة التالية بانتظار مساهمتك
                  </p>
                </div>
                <h2 className="font-display mt-3 text-4xl font-bold leading-[1.2] text-[#F8FAFC] sm:text-5xl lg:text-6xl">
                  محاولة{" "}
                  <span className="arabic-num text-[#D9E4F5]">
                    {nextWaitingAccession}
                  </span>{" "}
                  تنتظر قصتك
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-[1.9] text-[#D9E4F5]/85 sm:text-base">
                  سواء كانت مبادرة محلية أردت حفظ أثرها، أو مسودة كتاب ما زالت في الدرج،
                  أو حلما شخصيا تود تخليده، فمكانها محفوظ في هذا الأرشيف المضيء لتلهم من
                  يبدأ بعدك.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/submit"
                    className="inline-flex items-center gap-2.5 bg-[#F8FAFC] px-6 py-3.5 text-xs font-bold text-[#12294D] transition hover:bg-[#D9E4F5]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>أضف محاولتك الآن</span>
                  </Link>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 border border-white/40 px-5 py-3.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-white hover:bg-white/10"
                  >
                    <span>عن المتحف ورسالته</span>
                    <ArrowUpLeft className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col items-end gap-4 lg:col-span-5">
                <BaghdadiStarMark
                  tone="light"
                  size={44}
                  variant="solid"
                  showRays
                  className="opacity-90"
                />
                <div className="living-vignette-float pointer-events-none select-none w-full max-w-[360px]">
                  <img
                    src="/illustrations/courtyard-evening-lapis.webp"
                    alt=""
                    decoding="async"
                    loading="lazy"
                    draggable={false}
                    className="mr-auto h-auto max-h-[240px] w-full object-contain opacity-92"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter compact />
    </div>
  );
}
