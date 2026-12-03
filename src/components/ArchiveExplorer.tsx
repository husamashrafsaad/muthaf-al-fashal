"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpLeft, Check, ChevronDown, Plus, Search, X } from "lucide-react";
import { formatAccession, toArabicDigits } from "@/lib/arabic";
import { getWingName, WINGS } from "@/lib/constants";
import type { MuseumExhibit } from "@/lib/seed-data";
import { useSound } from "@/lib/sound";
import { BaghdadiStarMark, WitnessStarGlyph } from "./BrandElements";
import { type VignetteKey } from "./CommunalBackdrop";
import { MuseumScenePlate } from "./LivingMuseumScene";
import { SculptureEmblem } from "./SculptureEmblem";

const ARCHIVE_WING_VIGNETTES: Record<string, VignetteKey> = {
  "art-literature": "draped-piano-atelier",
  "initiatives-projects": "courtyard-gathering-circle",
  "personal-endeavors": "guestbook-lectern-visitors",
  articles: "reading-table-tea",
};

function formatArabicRecordCount(count: number) {
  if (count <= 0) {
    return <span>لا سجلات بعد</span>;
  }
  if (count === 1) {
    return <span>سجل واحد</span>;
  }
  if (count === 2) {
    return <span>سجلان</span>;
  }
  const mod100 = count % 100;
  const unit =
    mod100 >= 3 && mod100 <= 10
      ? "سجلات"
      : mod100 >= 11 && mod100 <= 99
        ? "سجلا"
        : "سجل";

  return (
    <span>
      <span className="arabic-num font-bold text-[#12294D]">
        {toArabicDigits(count)}
      </span>{" "}
      {unit}
    </span>
  );
}

function ArchiveExhibitVisual({
  item,
  variant,
}: {
  item: MuseumExhibit;
  variant: "folio" | "grid";
}) {
  if (item.artifactImageUrl) {
    return (
      <img
        src={item.artifactImageUrl}
        alt=""
        className={
          variant === "folio"
            ? "h-24 w-24 border border-[var(--rule-strong)] object-cover"
            : "h-12 w-12 border border-[var(--rule)] object-cover"
        }
      />
    );
  }

  return variant === "folio" ? (
    <span className="stone-niche flex h-24 w-24 items-center justify-center text-[#12294D] transition group-hover:bg-[#E1E6EE]">
      <SculptureEmblem sculptureKey={item.sculptureKey} className="h-12 w-12" />
    </span>
  ) : (
    <span className="stone-niche flex h-12 w-12 items-center justify-center text-[#12294D]">
      <SculptureEmblem sculptureKey={item.sculptureKey} className="h-7 w-7" />
    </span>
  );
}

function ArchivalSelect({
  label,
  value,
  options,
  ariaLabel,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  ariaLabel: string;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const triggerId = useId();

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen((prev) => {
          if (prev && rootRef.current?.contains(document.activeElement)) {
            buttonRef.current?.focus();
          }
          return false;
        });
      }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const activeLabel = options.find((opt) => opt.value === value)?.label ?? options[0]?.label ?? "";

  return (
    <div
      ref={rootRef}
      className={`relative px-4 py-3 transition-colors sm:px-5 sm:py-3.5 ${
        open ? "bg-[#EDF0F4]/65" : "hover:bg-[#EDF0F4]/40"
      }`}
    >
      <label
        htmlFor={triggerId}
        className="block cursor-pointer text-[11px] font-semibold text-[#12294D]"
      >
        {label}
      </label>

      <button
        ref={buttonRef}
        id={triggerId}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="mt-1 flex w-full items-center justify-between gap-2 bg-transparent py-1 text-right text-sm font-semibold text-[#0F141C] transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#12294D] sm:text-[15px]"
      >
        <span className="truncate">{activeLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#12294D] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="stone-slab absolute inset-x-0 top-full z-40 max-h-64 overflow-y-auto border border-[#12294D]/35 py-1"
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    buttonRef.current?.focus();
                  }}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-right text-sm transition ${
                    selected
                      ? "bg-[#12294D] font-semibold text-[#F8FAFC]"
                      : "text-[#333D4D] hover:bg-[#E1E6EE] hover:text-[#0F141C]"
                  }`}
                >
                  <span>{opt.label}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#D9E4F5]" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function ArchiveExplorer({
  initialExhibits,
  wingCounts,
  cities,
  initialWing = "all",
}: {
  initialExhibits: MuseumExhibit[];
  wingCounts: Record<string, number>;
  cities: string[];
  initialWing?: string;
}) {
  const { playClick } = useSound();
  const searchInputId = useId();
  const [selectedWing, setSelectedWing] = useState(initialWing);
  const [selectedCity, setSelectedCity] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "tributes" | "oldest">("newest");

  const activeWingInfo =
    selectedWing !== "all" ? WINGS.find((w) => w.id === selectedWing) ?? null : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialExhibits.filter((item) => {
      if (selectedWing !== "all" && item.wing !== selectedWing) return false;
      if (selectedCity !== "all" && item.city !== selectedCity) return false;
      if (q) {
        const hay = `${item.title} ${item.vision} ${item.challenges} ${item.city} ${item.measure} ${
          item.authorName ?? ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "tributes") {
        return b.tributeCount - a.tributeCount;
      }
      if (sort === "oldest") {
        return (a.accessionNumber ?? a.id) - (b.accessionNumber ?? b.id);
      }
      return (b.accessionNumber ?? b.id) - (a.accessionNumber ?? a.id);
    });
  }, [initialExhibits, query, selectedCity, selectedWing, sort]);

  return (
    <main className="relative mx-auto max-w-[1440px] overflow-x-clip px-4 py-10 sm:px-[4.5%] md:py-14">
      {/* Architectural Catalog Masthead */}
      <div className="relative z-10 grid grid-cols-1 items-end gap-8 border-b-2 border-[#0F141C] pb-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#12294D]">
            <span className="h-px w-7 bg-[#12294D]" aria-hidden="true" />
            <span>أرشيف المجتمع المفتوح</span>
            <span className="h-3.5 w-px bg-[var(--rule-strong)]" aria-hidden="true" />
            <span className="text-[#333D4D]">
              {formatArabicRecordCount(initialExhibits.length)}
            </span>
          </div>
          <h1 className="font-display mt-4 text-4xl font-bold leading-[1.3] text-[#0F141C] md:text-6xl">
            أرشيف المحاولات
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-[1.85] text-[#333D4D]">
            استكشف المبادرات، المسودات، المقالات، والمساعي الشخصية المحفوظة هنا، أو أضف محاولتك
            لتخليد أثرها وفتح فصل جديد في هذا الجناح.
          </p>
          <div className="mt-6">
            <Link
              href="/submit"
              onClick={() => playClick()}
              className="inline-flex shrink-0 items-center gap-2 bg-[#12294D] px-6 py-3 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785]"
            >
              <Plus className="h-4 w-4 text-[#D9E4F5]" />
              <span>أضف محاولتك للأرشيف</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <MuseumScenePlate
            vignette="archive-stacks-researchers"
            eager
            align="end"
            maxWidthClass="max-w-[380px]"
            imgClassName="max-h-[205px] opacity-92"
            className="mr-auto"
          />
        </div>
      </div>

      {/* Hairline-Underlined 4 Wing Tabs */}
      <div
        className="relative z-10 mt-8 flex items-center gap-x-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:gap-x-7 sm:gap-y-2 border-b border-[var(--rule)]"
        role="tablist"
        aria-label="أجنحة المتحف"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedWing === "all"}
          onClick={() => {
            playClick();
            setSelectedWing("all");
          }}
          className={`relative shrink-0 pb-3 text-xs font-medium transition ${
            selectedWing === "all"
              ? "font-semibold text-[#0F141C]"
              : "text-[#5D687A] hover:text-[#0F141C]"
          }`}
        >
          <span>الكل</span>{" "}
          <span className="arabic-num text-[#12294D]">
            ({toArabicDigits(initialExhibits.length)})
          </span>
          {selectedWing === "all" && (
            <span
              className="absolute inset-x-0 bottom-0 h-[2px] bg-[#12294D]"
              aria-hidden="true"
            />
          )}
        </button>

        {WINGS.map((wing) => {
          const count = wingCounts[wing.id] ?? 0;
          const active = selectedWing === wing.id;
          return (
            <button
              key={wing.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                playClick();
                setSelectedWing(wing.id);
              }}
              className={`relative shrink-0 pb-3 text-xs font-medium transition ${
                active
                  ? "font-semibold text-[#0F141C]"
                  : "text-[#5D687A] hover:text-[#0F141C]"
              }`}
            >
              <span>{wing.name}</span>{" "}
              <span className="arabic-num text-[#12294D]">
                ({toArabicDigits(count)})
              </span>
              {active && (
                <span
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#12294D]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Wing Overview Banner when filtering a single Wing */}
      {activeWingInfo && (
        <div className="stone-slab relative z-10 mt-6 flex flex-wrap items-center justify-between gap-5 border-r-[3px] border-r-[#12294D] p-5 sm:flex-nowrap">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#12294D]">
              <span className="h-px w-5 bg-[#12294D]" aria-hidden="true" />
              <span>الجناح المختار</span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#0F141C]">
              {activeWingInfo.name}
            </h2>
            <p className="mt-1 text-sm text-[#333D4D]">{activeWingInfo.description}</p>
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <MuseumScenePlate
              vignette={ARCHIVE_WING_VIGNETTES[activeWingInfo.id] ?? "single-gallery-bench"}
              breathe={false}
              maxWidthClass="w-[155px]"
              imgClassName="max-h-[100px]"
              className="hidden opacity-90 sm:flex"
            />
            <SculptureEmblem
              sculptureKey={activeWingInfo.defaultSculpture}
              className="hidden h-12 w-12 shrink-0 text-[#12294D]/80 sm:block"
            />
          </div>
        </div>
      )}

      {/* Museum Architectural Catalog Filter Bar */}
      <div className="stone-slab relative z-20 mt-6 grid grid-cols-1 divide-y divide-[var(--rule)] border border-[var(--rule)] border-t-2 border-t-[#12294D] md:grid-cols-12 md:divide-x md:divide-x-reverse md:divide-y-0">
        <div className="px-4 py-3 transition-colors focus-within:bg-[#EDF0F4]/65 sm:px-5 sm:py-3.5 md:col-span-6">
          <label
            htmlFor={searchInputId}
            className="block text-[11px] font-semibold text-[#12294D]"
          >
            البحث في السجل
          </label>
          <div className="mt-1 flex items-center gap-2.5">
            <Search
              className="h-4 w-4 shrink-0 text-[#12294D]/70"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في العناوين، المحاولات، أو المدن..."
              className="w-full bg-transparent py-1 text-sm font-medium text-[#0F141C] placeholder:text-[#5D687A] focus:outline-none sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="مسح نص البحث"
                className="flex h-6 w-6 shrink-0 items-center justify-center text-[#5D687A] transition hover:bg-[#E1E6EE] hover:text-[#12294D]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="md:col-span-3">
          <ArchivalSelect
            label="المدينة"
            ariaLabel="تصفية حسب المدينة"
            value={selectedCity}
            onChange={(val) => {
              playClick();
              setSelectedCity(val);
            }}
            options={[
              { value: "all", label: `كل المدن (${toArabicDigits(cities.length)})` },
              ...cities.map((city) => ({ value: city, label: city })),
            ]}
          />
        </div>

        <div className="md:col-span-3">
          <ArchivalSelect
            label="الترتيب"
            ariaLabel="ترتيب النتائج"
            value={sort}
            onChange={(val) => {
              playClick();
              setSort(val as "newest" | "tributes" | "oldest");
            }}
            options={[
              { value: "newest", label: "الأحدث إضافة" },
              { value: "tributes", label: "الأكثر تحية" },
              { value: "oldest", label: "الأقدم" },
            ]}
          />
        </div>
      </div>

      {/* Full-Width Monograph Folio Rows or Uniform Sunlit Archive Grid */}
      {filtered.length > 0 ? (
        filtered.length <= 2 ? (
          <div className="mt-8 grid grid-cols-1 gap-5">
            {filtered.map((item, idx) => (
              <Link
                key={item.slug}
                href={`/exhibit/${item.slug}`}
                onClick={() => playClick()}
                className="stone-slab group grid grid-cols-1 gap-6 p-6 transition duration-300 hover:bg-white md:grid-cols-12 md:items-center md:p-8"
              >
                <div className="flex items-center justify-start gap-4 border-b border-[var(--rule)] pb-4 md:col-span-2 md:flex-col md:items-start md:justify-center md:border-b-0 md:border-l md:pb-0 md:pl-5">
                  <span className="arabic-num inline-flex h-16 w-20 items-center justify-center bg-[#12294D] text-3xl font-bold text-[#F8FAFC] transition group-hover:bg-[#1F4785] md:h-20 md:w-24 md:text-4xl">
                    {formatAccession(item.accessionNumber ?? idx + 1)}
                  </span>
                  <span className="text-xs font-semibold text-[#333D4D]">
                    {getWingName(item.wing)}
                  </span>
                </div>

                <div className="md:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D687A] sm:text-[13px]">
                    <span className="font-semibold text-[#12294D]">{item.city}</span>
                    <span className="text-[var(--rule-strong)]">/</span>
                    <span className="arabic-num">{toArabicDigits(item.year)}</span>
                    <span className="text-[var(--rule-strong)]">/</span>
                    <span>{item.measure}</span>
                  </div>

                  <h2 className="font-display mt-3 text-3xl font-bold leading-[1.35] text-[#0F141C] transition group-hover:text-[#12294D] md:text-4xl">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 line-clamp-3 max-w-3xl text-[15.5px] leading-[1.9] text-[#333D4D]">
                    {item.vision}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] pt-4 text-xs text-[#5D687A]">
                    <span className="inline-flex items-center gap-1.5">
                      <WitnessStarGlyph
                        lit={item.tributeCount > 0}
                        className="h-4 w-4 text-[#12294D]"
                      />
                      <span>
                        <span className="arabic-num font-semibold text-[#0F141C]">
                          {toArabicDigits(item.tributeCount)}
                        </span>{" "}
                        تحية
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#12294D]">
                      <span>اقرأ المحاولة</span>
                      <ArrowUpLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[var(--rule)] pt-4 md:col-span-3 md:flex-col md:items-end md:border-r md:border-t-0 md:pr-6 md:pt-0">
                  <ArchiveExhibitVisual item={item} variant="folio" />
                  <span className="text-xs text-[#5D687A] md:text-left">
                    {item.authorName || "مجهول الهوية"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => (
              <Link
                key={item.slug}
                href={`/exhibit/${item.slug}`}
                onClick={() => playClick()}
                className="stone-slab group flex flex-col justify-between p-6 transition duration-300 hover:bg-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="arabic-num inline-flex h-11 w-12 shrink-0 items-center justify-center bg-[#12294D] text-lg font-bold text-[#F8FAFC] transition group-hover:bg-[#1F4785]">
                        {formatAccession(item.accessionNumber ?? idx + 1)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#12294D]">
                          {getWingName(item.wing)}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5D687A] sm:text-[13px]">
                          <span className="font-medium text-[#333D4D]">{item.city}</span>
                          <span className="h-3 w-px bg-[var(--rule-strong)]" aria-hidden="true" />
                          <span className="arabic-num">{toArabicDigits(item.year)}</span>
                        </div>
                        {item.measure && (
                          <p className="mt-1 truncate text-xs text-[#5D687A]">
                            {item.measure}
                          </p>
                        )}
                      </div>
                    </div>

                    <ArchiveExhibitVisual item={item} variant="grid" />
                  </div>

                  <h2 className="font-display mt-5 text-2xl font-bold leading-[1.35] text-[#0F141C] transition group-hover:text-[#12294D]">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 line-clamp-3 text-[15.5px] leading-[1.9] text-[#333D4D]">
                    {item.vision}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--rule)] pt-4 text-xs text-[#5D687A]">
                  <span className="inline-flex items-center gap-1.5">
                    <WitnessStarGlyph
                      lit={item.tributeCount > 0}
                      className="h-4 w-4 text-[#12294D]"
                    />
                    <span>
                      <span className="arabic-num font-semibold text-[#0F141C]">
                        {toArabicDigits(item.tributeCount)}
                      </span>{" "}
                      تحية
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#12294D]">
                    <span>اقرأ المحاولة</span>
                    <ArrowUpLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : (
        <div className="stone-slab relative z-10 mt-10 px-6 py-12 text-center">
          <div className="mx-auto flex flex-col items-center">
            <MuseumScenePlate
              vignette="courtyard-gathering-circle"
              maxWidthClass="max-w-[240px]"
              imgClassName="max-h-[150px] opacity-90"
              className="mb-4"
            />
            <div className="mx-auto flex flex-col items-center gap-3">
              <BaghdadiStarMark size={44} variant="outline" showRays />
            </div>
            <h2 className="font-display mt-4 text-3xl font-bold leading-[1.35] text-[#0F141C]">
              هذا الجناح بانتظار محاولته الأولى
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[15px] leading-[1.85] text-[#333D4D]">
              لم تضف محاولات مطابقة لهذا الاختيار بعد، وإن كانت لديك تجربة أو مبادرة في هذا المجال
              تود تخليدها وحفظ أثرها، فمكانها الأول مفتوح هنا.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={selectedWing !== "all" ? `/submit?wing=${selectedWing}` : "/submit"}
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 bg-[#12294D] px-6 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785]"
              >
                <Plus className="h-4 w-4 text-[#D9E4F5]" />
                <span>أضف المحاولة الأولى</span>
              </Link>
              {selectedWing !== "all" || selectedCity !== "all" || query ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWing("all");
                    setSelectedCity("all");
                    setQuery("");
                  }}
                  className="border border-[var(--rule-strong)] bg-[#EDF0F4] px-5 py-2.5 text-xs font-semibold text-[#0F141C] transition hover:border-[#12294D]"
                >
                  إعادة ضبط البحث
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mt-10">
          <MuseumScenePlate
            vignette="courtyard-studio-bench"
            align="end"
            maxWidthClass="max-w-[290px]"
            imgClassName="max-h-[155px] opacity-86"
            className="mr-auto"
          />
        </div>
      )}
    </main>
  );
}
