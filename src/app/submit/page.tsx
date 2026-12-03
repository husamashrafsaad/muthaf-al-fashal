import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";
import { SubmitGoogleFormCta } from "@/components/SubmitGoogleFormCta";
import { getApprovedExhibits } from "@/db/queries";
import { WINGS, type WingId } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "أضف محاولتك",
  description:
    "شارك تجربة أو مبادرة محلية أو مسودة كتاب أو مقالا تود تخليده وحفظ أثره في أرشيف متحف الفشل.",
};

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ wing?: string }>;
}) {
  const [{ wing }, archiveData] = await Promise.all([
    searchParams,
    getApprovedExhibits(),
  ]);

  const validWing = WINGS.some((w) => w.id === wing) ? (wing as WingId) : undefined;

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between">
      <div>
        <SiteHeader
          totalCount={archiveData.totalApproved}
          indexExhibits={archiveData.exhibits}
        />
        <SubmitGoogleFormCta initialWing={validWing} />
      </div>
      <SiteFooter />
    </div>
  );
}
