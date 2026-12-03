import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { exhibits } from "@/db/schema";
import { SEED_EXHIBITS } from "@/lib/seed-data";

export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const seedExhibit = SEED_EXHIBITS.find((item) => item.slug === slug);
  const db = getDb();

  if (!db) {
    if (seedExhibit) {
      return NextResponse.json({
        tributeCount: seedExhibit.tributeCount + 1,
        persisted: false,
      });
    }
    return NextResponse.json({ error: "المعروض غير موجود." }, { status: 404 });
  }

  try {
    const updated = await db
      .update(exhibits)
      .set({
        tributeCount: sql`${exhibits.tributeCount} + 1`,
      })
      .where(and(eq(exhibits.slug, slug), eq(exhibits.status, "approved")))
      .returning({ tributeCount: exhibits.tributeCount });

    if (updated.length === 0) {
      if (seedExhibit) {
        return NextResponse.json({
          tributeCount: seedExhibit.tributeCount + 1,
          persisted: false,
        });
      }
      return NextResponse.json({ error: "المعروض غير موجود." }, { status: 404 });
    }

    return NextResponse.json({
      tributeCount: updated[0].tributeCount,
      persisted: true,
    });
  } catch (error) {
    console.error("Tribute increment failed:", error);
    if (seedExhibit) {
      return NextResponse.json({
        tributeCount: seedExhibit.tributeCount + 1,
        persisted: false,
      });
    }
    return NextResponse.json(
      { error: "تعذر تسجيل التحية حالياً." },
      { status: 500 },
    );
  }
}
