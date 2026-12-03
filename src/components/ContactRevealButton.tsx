"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import { useSound } from "@/lib/sound";

export function ContactRevealPanel({
  contactLink,
  className = "",
}: {
  contactLink: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const { playClick } = useSound();

  const cleanUrl = contactLink.trim();
  const displayUrl = cleanUrl.replace(/^mailto:/i, "");

  const handleCopy = async () => {
    playClick();
    try {
      await navigator.clipboard.writeText(displayUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored silently
    }
  };

  return (
    <div
      className={`animate-caption-arrive stone-slab w-full max-w-md border-r-[3px] border-r-[#12294D] p-5 ${className}`}
      role="region"
      aria-label="رابط التواصل"
    >
      <p className="mb-2.5 text-xs font-medium text-[#333D4D]">
        رابط التواصل المضاف من صاحب المحاولة:
      </p>
      <p
        dir="ltr"
        className="stone-niche mb-3.5 break-all px-3.5 py-2.5 text-left text-xs font-medium text-[#0F141C] select-all"
      >
        {displayUrl}
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] bg-[#EDF0F4] px-4 py-2 text-xs font-semibold text-[#0F141C] transition hover:border-[#12294D] hover:text-[#12294D]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#12294D]" />
              <span>تم النسخ</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>نسخ</span>
            </>
          )}
        </button>
        <a
          href={cleanUrl}
          target={cleanUrl.startsWith("mailto:") ? undefined : "_blank"}
          rel={cleanUrl.startsWith("mailto:") ? undefined : "noopener noreferrer"}
          onClick={() => playClick()}
          className="inline-flex items-center gap-1.5 bg-[#12294D] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785]"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#D9E4F5]" />
          <span>فتح</span>
        </a>
      </div>
    </div>
  );
}

export function ContactRevealButton({
  contactLink,
  variant = "pill",
  open: controlledOpen,
  onToggle,
}: {
  contactLink?: string | null;
  variant?: "pill" | "inline";
  open?: boolean;
  onToggle?: () => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const { playClick } = useSound();

  if (!contactLink?.trim()) return null;

  const isControlled = typeof onToggle === "function";
  const isOpen = isControlled ? Boolean(controlledOpen) : internalOpen;

  const button = (
    <button
      type="button"
      onClick={() => {
        playClick();
        if (isControlled) {
          onToggle();
        } else {
          setInternalOpen((prev) => !prev);
        }
      }}
      aria-expanded={isOpen}
      className={
        variant === "inline"
          ? "inline-flex items-center gap-2 border border-[var(--rule-strong)] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#0F141C] transition hover:border-[#12294D] hover:bg-[#12294D] hover:text-[#F8FAFC]"
          : `inline-flex items-center gap-2.5 border px-5 py-2.5 text-sm font-medium transition ${
              isOpen
                ? "border-[#12294D] bg-[#E1E6EE] text-[#0F141C]"
                : "border-[var(--rule-strong)] bg-[#F8FAFC] text-[#0F141C] hover:border-[#12294D] hover:text-[#12294D]"
            }`
      }
    >
      <MessageCircle className="h-4 w-4 text-[#12294D]" />
      <span>تواصل</span>
    </button>
  );

  if (isControlled) {
    return button;
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {button}
      {isOpen && <ContactRevealPanel contactLink={contactLink} />}
    </div>
  );
}
