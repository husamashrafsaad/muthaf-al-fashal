import type { Metadata } from "next";
import { ArchiveExplorer } from "@/components/ArchiveExplorer";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";
import { getApprovedExhibits } from "@/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الأرشيف",
  description:
    "تصفّح أرشيف المحاولات غير المكتملة في الفن والأدب، المبادرات والمشاريع، المساعي الشخصية، والمقالات.",
};

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ wing?: string }>;
}) {
  const [{ wing }, data] = await Promise.all([
    searchParams,
    getApprovedExhibits(),
  ]);

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between">
      <div>
        <SiteHeader
          totalCount={data.totalApproved}
          indexExhibits={data.exhibits}
        />
        <ArchiveExplorer
          initialExhibits={data.exhibits}
          wingCounts={data.wingCounts}
          cities={data.cities}
          initialWing={wing || "all"}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
