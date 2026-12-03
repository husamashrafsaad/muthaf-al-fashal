import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";
import { getApprovedExhibits } from "@/db/queries";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة المتحف",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [authenticated, configured, archiveData] = await Promise.all([
    isAdminAuthenticated(),
    Promise.resolve(isAdminConfigured()),
    getApprovedExhibits(),
  ]);

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between">
      <div>
        <SiteHeader
          totalCount={archiveData.totalApproved}
          indexExhibits={archiveData.exhibits}
        />
        <AdminDashboard
          initialAuthenticated={authenticated}
          adminConfigured={configured}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
