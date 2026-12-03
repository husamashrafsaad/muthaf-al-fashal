"use client";

import Link from "next/link";
import { ArrowUpLeft, ExternalLink } from "lucide-react";
import { formatSequence } from "@/lib/arabic";
import {
  CHAPTER_LABELS,
  DEFAULT_SUBMIT_FORM_URL,
  WINGS,
  type WingId,
} from "@/lib/constants";
import { useSound } from "@/lib/sound";
import { BaghdadiStarMark, WitnessStarGlyph } from "./BrandElements";
import { MuseumScenePlate } from "./LivingMuseumScene";
import { SculptureEmblem } from "./SculptureEmblem";

const CHAPTER_PROMPTS = [
  "ما الذي كنت تحلم ببنائه أو كتابته أو تغييره في البداية؟ اكتب عن الشرارة الأولى والدافع الصادق وراء المحاولة التي تود تخليدها.",
  "ما العقبات التي واجهتك أو الظروف التي رافقت مسارك؟ صف اللحظة كما عشتها من دون تجميل أو قسوة.",
  "ما الذي بقي معك أو تغير فيك وفي محيطك وتود حفظ أثره هنا؟ كل محاولة تترك شاهدا لمن يبدأ بعدها.",
] as const;

export function SubmitGoogleFormCta({ initialWing }: { initialWing?: WingId }) {
  const { playClick } = useSound();

  return (
    <main className="relative mx-auto max-w-5xl overflow-x-clip px-4 py-10 sm:px-[5%] md:py-14">
      {/* Top Architectural Masthead */}
      <header className="relative border-b-2 border-[#0F141C] pb-8 md:pb-10">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#12294D]">
              <span className="h-px w-7 bg-[#12294D]" aria-hidden="true" />
              <span>استمارة الإيداع الأرشيفي — سجل المجتمع المفتوح</span>
            </div>

            <h1 className="font-display mt-4 text-4xl font-bold leading-[1.25] text-[#0F141C] md:text-5xl lg:text-[3.5rem]">
              أضف محاولتك للأرشيف
            </h1>

            <p className="mt-4 max-w-2xl border-r-[3px] border-[#12294D] pr-4 text-base leading-[1.9] text-[#333D4D] sm:text-[17px]">
              نرحب بالمساهمات من جميع محافظات العراق ومن العراقيين في الخارج، سواء كانت مبادرة محلية
              أو مجموعة قراءة أو مسودة كتاب أو مقالا أو سعيا شخصيا تود تخليده وحفظ أثره، وتراجع كل
              محاولة بعناية من قبل أمين المتحف قبل أن تأخذ مكانها في الأرشيف.
            </p>
          </div>

          <div className="lg:col-span-5">
            <MuseumScenePlate
              vignette="reading-table-tea"
              eager
              align="end"
              maxWidthClass="max-w-[355px]"
              imgClassName="max-h-[195px] opacity-92"
              className="mr-auto"
            />
          </div>
        </div>
      </header>

      {/* Main Focal Google Forms CTA Card */}
      <section
        aria-labelledby="google-form-cta-heading"
        className="stone-slab relative z-10 mt-9 grid grid-cols-1 border border-[var(--rule)] border-t-[3px] border-t-[#12294D] lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#12294D]">
              <WitnessStarGlyph lit className="h-4 w-4 text-[#12294D]" />
              <span>بوابة الإيداع المباشر</span>
            </div>

            <h2
              id="google-form-cta-heading"
              className="font-display mt-3 text-3xl font-bold leading-[1.3] text-[#0F141C] sm:text-4xl"
            >
              قدم محاولتك لحفظها في الأرشيف
            </h2>

            <p className="mt-4 text-base leading-[1.95] text-[#333D4D] sm:text-[17px]">
              اكتب قصة محاولتك بأسلوبك الطبيعي، بالفصحى أو باللهجة العراقية القريبة، واختر كيفية
              نسبتها بالاسم الصريح أو باسم مستعار أو بإخفاء الهوية، وبعد اعتمادها يوثق فريق المتحف
              لها بطاقة ومجسما معماريا يخلدها في النور شاهدا على الجرأة لا على الهزيمة.
            </p>
          </div>

          <p className="mt-6 border-r-2 border-[#12294D]/45 bg-[#EDF0F4]/85 px-4 py-3.5 text-sm leading-[1.85] text-[#333D4D]">
            تفتح الاستمارة عبر نماذج غوغل في نافذة جديدة، وتراجع جميع السجلات من قبل أمين المتحف
            قبل النشر العلني.
          </p>
        </div>

        <div className="lapis-courtyard-wall flex flex-col justify-between border-t border-white/15 p-6 text-[#F8FAFC] sm:p-8 lg:col-span-5 lg:border-r lg:border-t-0 lg:p-10">
          <div>
            <div className="flex items-center justify-between gap-4">
              <BaghdadiStarMark
                tone="light"
                size={44}
                variant="solid"
                showRays
              />
              <span className="border border-white/25 px-3 py-1 text-xs font-medium text-[#D9E4F5]">
                استمارة خارجية آمنة
              </span>
            </div>

            <p className="mt-6 text-base leading-[1.9] text-[#D9E4F5]">
              يمكنك إرفاق مقطع من المسودة أو رابط تواصل اختياري لتمكين القراء المهتمين من مراسلتك،
              كما يمكنك التعديل قبل الإرسال النهائي.
            </p>
          </div>

          <div className="mt-8">
            <a
              href={DEFAULT_SUBMIT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClick()}
              className="group inline-flex w-full items-center justify-center gap-3 bg-[#F8FAFC] px-6 py-4 text-sm font-bold text-[#12294D] transition hover:bg-[#D9E4F5]"
            >
              <span>افتح استمارة إضافة المحاولة</span>
              <ExternalLink
                className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
            <p className="mt-3 text-center text-xs text-[#D9E4F5]/80">
              يستغرق ملء الاستمارة نحو خمس دقائق
            </p>
          </div>
        </div>
      </section>

      {/* Preparation Guide — Part 1: Three Documentation Chapters */}
      <section aria-labelledby="chapters-guide-heading" className="mt-12 border-t border-[var(--rule-strong)] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#12294D]">
              <span className="h-px w-6 bg-[#12294D]" aria-hidden="true" />
              <span>دليل الإعداد — الجزء الأول</span>
            </div>
            <h2
              id="chapters-guide-heading"
              className="font-display mt-2.5 text-3xl font-bold leading-[1.3] text-[#0F141C]"
            >
              فصول التوثيق الثلاثة
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-[1.85] text-[#333D4D] sm:text-base">
              تحفظ كل محاولة في المتحف عبر ثلاثة محاور متكاملة، إليك ما ستسألك عنه الاستمارة
              لتستحضر ملامح تجربتك بهدوء قبل البدء.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {CHAPTER_LABELS.map((label, idx) => (
            <div
              key={label}
              className="stone-slab flex flex-col border border-[var(--rule)] p-6"
            >
              <div className="flex items-center gap-3 border-b border-[var(--rule)] pb-3.5">
                <span className="arabic-num inline-flex h-8 w-10 shrink-0 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
                  {formatSequence(idx + 1)}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#0F141C]">
                  {label}
                </h3>
              </div>
              <p className="mt-4 text-[15.5px] leading-[1.9] text-[#242D3B] sm:text-base">
                {CHAPTER_PROMPTS[idx]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Preparation Guide — Part 2: Four Museum Wings Reference Grid */}
      <section aria-labelledby="wings-guide-heading" className="mt-12 border-t border-[var(--rule-strong)] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#12294D]">
              <span className="h-px w-6 bg-[#12294D]" aria-hidden="true" />
              <span>دليل الإعداد — الجزء الثاني</span>
            </div>
            <h2
              id="wings-guide-heading"
              className="font-display mt-2.5 text-3xl font-bold leading-[1.3] text-[#0F141C]"
            >
              أجنحة المتحف الأربعة
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-[1.85] text-[#333D4D] sm:text-base">
              ستختار في الاستمارة الجناح الأقرب إلى طبيعة محاولتك، ليحفظ سجلك إلى جوار التجارب
              المشابهة له.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {WINGS.map((wing, idx) => {
            const highlighted = initialWing === wing.id;
            return (
              <div
                key={wing.id}
                className={`stone-slab flex flex-col justify-between border p-6 transition ${
                  highlighted
                    ? "border-[#12294D] bg-white ring-2 ring-[#12294D]"
                    : "border-[var(--rule)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--rule)] pb-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`arabic-num inline-flex h-7 w-9 items-center justify-center text-sm font-bold ${
                          highlighted
                            ? "bg-[#12294D] text-[#F8FAFC]"
                            : "bg-[#E1E6EE] text-[#12294D]"
                        }`}
                      >
                        {formatSequence(idx + 1)}
                      </span>
                      {highlighted && (
                        <span className="inline-flex items-center gap-1.5 bg-[#D9E4F5] px-2.5 py-1 text-xs font-semibold text-[#12294D]">
                          <WitnessStarGlyph lit className="h-3.5 w-3.5 text-[#12294D]" />
                          <span>الجناح المختار</span>
                        </span>
                      )}
                    </div>

                    <span className="stone-niche flex h-12 w-12 shrink-0 items-center justify-center text-[#12294D]">
                      <SculptureEmblem
                        sculptureKey={wing.defaultSculpture}
                        className="h-7 w-7"
                      />
                    </span>
                  </div>

                  <h3 className="font-display mt-4 text-2xl font-bold leading-snug text-[#0F141C]">
                    {wing.name}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.85] text-[#333D4D] sm:text-base">
                    {wing.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Link Back to Archive & Living Lectern Invitation */}
      <div className="mt-12 grid grid-cols-1 items-center gap-6 border-t border-[var(--rule-strong)] pt-8 md:grid-cols-12">
        <div className="flex flex-col items-start gap-4 md:col-span-7">
          <div className="flex items-center gap-3 text-sm text-[#333D4D]">
            <BaghdadiStarMark size={22} variant="outline" showRays={false} />
            <span>هل تود استكشاف التجارب المحفوظة قبل إرسال محاولتك؟</span>
          </div>

          <Link
            href="/archive"
            onClick={() => playClick()}
            className="group inline-flex items-center gap-2.5 border border-[#12294D] bg-[#F8FAFC] px-6 py-3 text-sm font-semibold text-[#12294D] transition hover:bg-[#12294D] hover:text-[#F8FAFC]"
          >
            <span>استعرض المحاولات المنشورة في الأرشيف</span>
            <ArrowUpLeft
              className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="md:col-span-5">
          <MuseumScenePlate
            vignette="guestbook-lectern-visitors"
            align="end"
            maxWidthClass="max-w-[235px]"
            imgClassName="max-h-[160px] opacity-88"
            className="mr-auto"
          />
        </div>
      </div>
    </main>
  );
}
