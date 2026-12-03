"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Plus, X } from "lucide-react";
import { formatSequence } from "@/lib/arabic";
import type { MuseumExhibit } from "@/lib/seed-data";
import { BaghdadiStarMark } from "./BrandElements";

export function SiteHeader({
  totalCount = 1,
}: {
  totalCount?: number;
  indexExhibits?: MuseumExhibit[];
  activeExhibitSlug?: string;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navItems = [
    { href: "/", label: "القاعة", match: (p: string) => p === "/" },
    {
      href: "/archive",
      label: "الأرشيف",
      badge: formatSequence(totalCount),
      match: (p: string) => p.startsWith("/archive") || p.startsWith("/exhibit"),
    },
    { href: "/about", label: "عن المتحف", match: (p: string) => p.startsWith("/about") },
  ];

  const submitActive = pathname.startsWith("/submit");

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--rule-strong)] border-t-[3px] border-t-[#12294D] bg-[var(--bg-paper)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          {/* Unframed Baghdadi Star & Pure Typographic Brand Lockup */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3"
            aria-label="الصفحة الرئيسية لمتحف الفشل"
          >
            <BaghdadiStarMark
              size={26}
              variant="solid"
              showRays
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-display text-2xl font-bold leading-none text-[#0F141C]">
              متحف الفشل
            </span>
          </Link>

          {/* Direct Desktop Navigation */}
          <nav className="hidden items-center gap-9 lg:flex" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2 py-2 text-sm transition ${
                    active
                      ? "font-semibold text-[#0F141C]"
                      : "font-medium text-[#5D687A] hover:text-[#0F141C]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="arabic-num text-xs text-[#12294D]">
                      {item.badge}
                    </span>
                  )}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-[19px] h-[2.5px] bg-[#12294D]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Primary Action & Mobile Drawer Trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/submit"
              className={`hidden items-center gap-2 px-4 py-2 text-xs font-semibold transition sm:inline-flex ${
                submitActive
                  ? "bg-[#0F141C] text-[#F8FAFC]"
                  : "bg-[#12294D] text-[#F8FAFC] hover:bg-[#1F4785]"
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>أضف محاولتك</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center border border-[var(--rule-strong)] bg-[var(--bg-paper)] text-[#0F141C] transition hover:border-[#12294D] hover:bg-[#12294D] hover:text-[#F8FAFC] lg:hidden"
              aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-[75px] z-40 border-b border-[var(--rule-strong)] bg-[var(--bg-paper)]/[0.98] px-4 py-4 shadow-lg backdrop-blur-md sm:px-7 lg:hidden">
          <nav className="flex flex-col divide-y divide-[var(--rule)]" aria-label="قائمة الجوال">
            {[
              ...navItems,
              { href: "/submit", label: "أضف محاولتك", match: (p: string) => p.startsWith("/submit") },
            ].map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between py-3.5 text-sm ${
                    active ? "font-semibold text-[#12294D]" : "text-[#333D4D]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {active && <span className="h-2 w-2 bg-[#12294D]" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </span>
                  {"badge" in item && item.badge && (
                    <span className="arabic-num text-xs text-[#12294D]">{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer
      className={`relative z-30 w-full border-t-[3px] border-t-[#1F4785] bg-[#0F141C] text-xs text-[#CBD5E1] ${
        compact ? "mt-0" : "mt-14"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-7 lg:px-10">
        <div className="flex items-center gap-3">
          <BaghdadiStarMark tone="light" size={20} variant="solid" showRays />
          <span className="font-display text-lg font-bold text-[#F8FAFC]">
            متحف الفشل
          </span>
          <span className="text-[#5D687A]">·</span>
          <span className="text-[#94A3B8]">مبادرة ثقافية عراقية مستقلة · بغداد</span>
        </div>

        <nav className="flex flex-wrap items-center gap-5 text-xs text-[#94A3B8]" aria-label="روابط التذييل">
          <Link href="/" className="transition hover:text-[#F8FAFC]">
            القاعة
          </Link>
          <Link href="/archive" className="transition hover:text-[#F8FAFC]">
            الأرشيف
          </Link>
          <Link href="/submit" className="transition hover:text-[#F8FAFC]">
            أضف محاولتك
          </Link>
          <Link href="/about" className="transition hover:text-[#F8FAFC]">
            عن المتحف
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="h-px w-5 bg-[#D9E4F5]/40" aria-hidden="true" />
          <span className="text-[#94A3B8]">لا شيء يكتسب بلا محاولة.</span>
        </div>
      </div>
    </footer>
  );
}
