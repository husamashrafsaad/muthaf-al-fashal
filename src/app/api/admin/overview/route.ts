import { NextResponse } from "next/server";
import { getAdminDashboardData } from "@/db/queries";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "غير مصرح بالوصول." }, { status: 401 });
  }

  const data = await getAdminDashboardData();
  return NextResponse.json(data);
}
