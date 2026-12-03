import { GalleryStage } from "@/components/GalleryStage";
import { getApprovedExhibits, getFeaturedExhibits, getMuseumStats } from "@/db/queries";
import { IRAQI_PROVINCES } from "@/lib/constants";

export const dynamic = "force-dynamic";

function shuffleProvinces(items: readonly string[]): string[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default async function HomePage() {
  const [featuredExhibits, stats, approvedData] = await Promise.all([
    getFeaturedExhibits(),
    getMuseumStats(),
    getApprovedExhibits(),
  ]);

  const shuffledProvinces = shuffleProvinces(IRAQI_PROVINCES);

  return (
    <GalleryStage
      featuredExhibits={featuredExhibits}
      archiveExhibits={approvedData.exhibits}
      totalApproved={stats.totalApproved}
      wingCounts={stats.wingCounts}
      provinces={shuffledProvinces}
    />
  );
}
