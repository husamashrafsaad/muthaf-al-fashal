import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, Plus } from "lucide-react";
import { BaghdadiStarMark, WitnessStarGlyph } from "@/components/BrandElements";
import { ContactRevealButton } from "@/components/ContactRevealButton";
import { MuseumScenePlate } from "@/components/LivingMuseumScene";
import { SculptureEmblem } from "@/components/SculptureEmblem";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";
import { getApprovedExhibits, getMuseumStats } from "@/db/queries";
import { formatSequence } from "@/lib/arabic";
import { WINGS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "عن المتحف",
  description:
    "ليس نصبا للأخطاء، بل سجل للمحاولة — مبادرة ثقافية عراقية مستقلة لتخليد المشاريع والمسودات وحفظ أثرها.",
};

const WING_ORDINALS = [
  "الجناح الأول",
  "الجناح الثاني",
  "الجناح الثالث",
  "الجناح الرابع",
] as const;

export default async function AboutPage() {
  const [stats, archiveData] = await Promise.all([
    getMuseumStats(),
    getApprovedExhibits(),
  ]);

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between">
      <div>
        <SiteHeader
          totalCount={stats.totalApproved}
          indexExhibits={archiveData.exhibits}
        />

        <main className="mx-auto max-w-5xl px-4 py-12 sm:px-[5%] md:py-16">
          <div className="flex items-center gap-3 text-xs font-semibold text-[#12294D]">
            <span className="h-px w-7 bg-[#12294D]" aria-hidden="true" />
            <span>عن قيمة أن نخطئ وأن نحاول</span>
          </div>

          <div className="mt-6 flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <h1 className="font-display text-4xl font-bold leading-[1.38] text-[#0F141C] md:text-6xl">
              ليس نصبا للأخطاء.
              <span className="font-display mt-3 block font-normal leading-[1.38] text-[#12294D]">
                بل سجل للمحاولة.
              </span>
            </h1>

            {/* Independent Unframed Baghdadi Star Mark (zero box / zero legacy image logo) */}
            <div className="flex shrink-0 flex-col items-start gap-3 md:items-center">
              <BaghdadiStarMark size={108} variant="solid" showRays />
              <div className="flex items-center gap-2 text-xs text-[#5D687A]">
                <span className="font-display text-sm font-bold text-[#12294D]">مبادرة ثقافية عراقية مستقلة</span>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 border-t-2 border-[#0F141C] pt-10 md:grid-cols-12">
            <div className="space-y-3 md:col-span-4">
              <div className="flex items-center gap-2.5">
                <span className="h-px w-5 bg-[#12294D]" aria-hidden="true" />
                <p className="text-xs font-semibold text-[#0F141C]">المؤسسة</p>
              </div>
              <p className="text-sm leading-[1.85] text-[#333D4D]">
                متحف رقمي مفتوح ينمو بمساهمات المجتمع الطموح.
              </p>
              <div className="pt-3">
                <ContactRevealButton contactLink={stats.museumContactLink} variant="inline" />
              </div>
              <div className="hidden pt-6 md:block">
                <MuseumScenePlate
                  vignette="courtyard-gathering-circle"
                  align="start"
                  maxWidthClass="max-w-[235px]"
                  imgClassName="max-h-[160px] opacity-88"
                />
              </div>
            </div>

            <div className="space-y-5 text-base leading-[2.05] text-[#333D4D] md:col-span-8">
              <p>
                يميل التاريخ إلى حفظ القصص التي وصلت إلى الواجهة فقط، بينما تختفي تجارب كثيرة
                تستحق أن تبقى في الذاكرة: المبادرة التطوعية التي بذلت جهدها في الحي، مجموعة
                القراءة التي جمعت أصدقاءها حول طاولة، المسودة الأولى لرواية بقيت في الدرج، أو
                الورقة التي لم تبلغ المطبعة.
              </p>
              <p>
                نؤمن أن هذه المحاولات تستحق مكانا مضيئا تخلد فيه ويحفظ أثرها، لا بوصفها طرائف
                للسخرية أو دروسا جافة، بل كشواهد حية على أمر إنساني نبيل هو الجرأة على البدء في
                صناعة شيء لم يكن موجودا من قبل.
              </p>
              <p>
                في النسخة العربية من متحف الفشل، تبدأ القاعة بشاهدين افتتاحيين: أولهما{" "}
                <Link
                  href="/exhibit/museum-of-failure-itself"
                  className="font-semibold text-[#12294D] underline-offset-4 hover:underline"
                >
                  متحف الفشل نفسه
                </Link>{" "}
                بوصفه وثيقة حية تنمو مع الزمن، وثانيهما الجدارية الزجاجية{" "}
                <Link
                  href="/exhibit/saint-ray-of-attempts"
                  className="font-semibold text-[#12294D] underline-offset-4 hover:underline"
                >
                  القديسة راي — راعية المحاولات
                </Link>{" "}
                المكرسة للمساعي الشخصية، ثم تفتح أجنحتها الأربعة لتستقبل حكاياتكم وتخلد أثرها وتصل
                بين أصحاب المحاولات المتشابهة.
              </p>
            </div>
          </div>

          {/* Sunlit 4-Wing Communal Architectural Index */}
          <section className="relative mt-14 border-t border-[var(--rule-strong)] pt-10 pb-6">
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-3xl font-bold leading-[1.35] text-[#0F141C]">
                  أجنحة المتحف الأربعة
                </h2>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {WINGS.map((wing, idx) => (
                  <Link
                    key={wing.id}
                    href={`/archive?wing=${wing.id}`}
                    className="stone-slab group flex flex-col justify-between p-6 transition duration-300 hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="arabic-num inline-flex h-7 w-9 items-center justify-center bg-[#12294D] text-sm font-bold text-[#F8FAFC]">
                            {formatSequence(idx + 1)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#12294D]">
                            {WING_ORDINALS[idx]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <SculptureEmblem
                            sculptureKey={wing.defaultSculpture}
                            className="h-8 w-8 text-[#12294D]/75 transition-transform group-hover:scale-105"
                          />
                          <ArrowUpLeft className="h-4 w-4 shrink-0 text-[#12294D] transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </div>

                      <h3 className="font-display mt-3 text-2xl font-bold leading-[1.35] text-[#0F141C] transition group-hover:text-[#12294D]">
                        {wing.name}
                      </h3>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#5D687A]">
                      {wing.description}
                    </p>
                  </Link>
                ))}
              </div>

              <div className="mt-8">
                <MuseumScenePlate
                  vignette="amphitheater-steps-table"
                  align="end"
                  maxWidthClass="max-w-[360px]"
                  imgClassName="max-h-[165px] opacity-88"
                  className="mr-auto"
                />
              </div>
            </div>
          </section>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule-strong)] pt-8">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/submit"
                className="inline-flex items-center gap-2 bg-[#12294D] px-6 py-3 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785]"
              >
                <Plus className="h-4 w-4 text-[#D9E4F5]" />
                <span>أضف محاولتك الآن</span>
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 border border-[var(--rule-strong)] bg-[#F8FAFC] px-6 py-3 text-xs font-semibold text-[#0F141C] transition hover:border-[#12294D]"
              >
                <span>العودة إلى القاعة الرئيسية</span>
              </Link>
            </div>
            <p className="flex items-center gap-2 text-xs text-[#5D687A]">
              <WitnessStarGlyph lit className="h-3.5 w-3.5 text-[#12294D]" />
              <span>لا شيء يكتسب بلا محاولة.</span>
            </p>
          </div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
