import { NextResponse } from "next/server";
import { isNeonRealtimeConfigured, sealExhibitTributesQuery } from "@/lib/neon-services";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isNeonRealtimeConfigured()) {
    return NextResponse.json(
      { error: "Neon Realtime is not configured." },
      { status: 503 },
    );
  }

  try {
    const { url, sealedQuery } = await sealExhibitTributesQuery();
    return NextResponse.json({ url, query: sealedQuery }, { status: 200 });
  } catch (error) {
    console.error("Failed to seal Neon Realtime query:", error);
    return NextResponse.json(
      { error: "Failed to seal Neon Realtime query." },
      { status: 500 },
    );
  }
}
