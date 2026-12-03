import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExhibitDossier } from "@/components/ExhibitDossier";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";
import { getApprovedExhibits, getExhibitBySlug } from "@/db/queries";
import { formatAccession } from "@/lib/arabic";
import { getWingName } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getExhibitBySlug(slug);
  if (!result) {
    return { title: "أثر غير موجود" };
  }

  const { exhibit } = result;
  const accessionStr = formatAccession(exhibit.accessionNumber ?? 1);
  const title = `${exhibit.title} — أثر ${accessionStr}`;
  const description = `${getWingName(exhibit.wing)} — ${exhibit.city} — ${exhibit.epitaph}`;
  const ogImage =
    exhibit.artifactImageUrl ||
    (exhibit.sculptureKey === "stained-glass-ray" ? "/exhibits/saint-ray/master.png" : null);

  return {
    title,
    description,
    openGraph: {
      title: `${title} | متحف الفشل`,
      description,
      locale: "ar_IQ",
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function ExhibitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [result, archiveData] = await Promise.all([
    getExhibitBySlug(slug),
    getApprovedExhibits(),
  ]);

  if (!result) {
    notFound();
  }

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between">
      <div>
        <SiteHeader
          totalCount={result.totalApproved}
          indexExhibits={archiveData.exhibits}
          activeExhibitSlug={result.exhibit.slug}
        />
        <ExhibitDossier
          key={result.exhibit.slug}
          exhibit={result.exhibit}
          initialNotes={result.notes}
          previous={result.previous}
          next={result.next}
          totalApproved={result.totalApproved}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
