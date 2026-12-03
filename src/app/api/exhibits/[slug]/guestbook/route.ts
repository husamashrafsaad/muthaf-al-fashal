import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { exhibits, guestbookNotes } from "@/db/schema";
import { SEED_EXHIBITS } from "@/lib/seed-data";
import { guestbookNoteSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "تعذر قراءة الرسالة." }, { status: 400 });
  }

  const parsed = guestbookNoteSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "يرجى التحقق من الحقول." },
      { status: 400 },
    );
  }

  if (parsed.data.website) {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      {
        error:
          "قاعدة البيانات غير متصلة بعد لحفظ توقيعات دفتر الزوار. اربط DATABASE_URL على Vercel.",
      },
      { status: 503 },
    );
  }

  try {
    let found = await db
      .select({ id: exhibits.id })
      .from(exhibits)
      .where(and(eq(exhibits.slug, slug), eq(exhibits.status, "approved")))
      .limit(1);

    if (found.length === 0) {
      const seedExhibit = SEED_EXHIBITS.find((item) => item.slug === slug);
      if (seedExhibit) {
        const existingAnyStatus = await db
          .select({ id: exhibits.id })
          .from(exhibits)
          .where(eq(exhibits.slug, slug))
          .limit(1);

        if (existingAnyStatus.length === 0) {
          let accessionNumber = seedExhibit.accessionNumber;
          if (accessionNumber !== null) {
            const takenAccession = await db
              .select({ id: exhibits.id })
              .from(exhibits)
              .where(eq(exhibits.accessionNumber, accessionNumber))
              .limit(1);

            if (takenAccession.length > 0) {
              const maxRes = await db
                .select({
                  maxAcc: sql<number>`coalesce(max(${exhibits.accessionNumber}), 0)::int`,
                })
                .from(exhibits);
              accessionNumber = (maxRes[0]?.maxAcc ?? 0) + 1;
            }
          }

          await db
            .insert(exhibits)
            .values({
              accessionNumber,
              slug: seedExhibit.slug,
              title: seedExhibit.title,
              shortTitle: seedExhibit.shortTitle,
              wing: seedExhibit.wing,
              sculptureKey: seedExhibit.sculptureKey,
              city: seedExhibit.city,
              year: seedExhibit.year,
              measure: seedExhibit.measure,
              materialCaption: seedExhibit.materialCaption,
              vision: seedExhibit.vision,
              challenges: seedExhibit.challenges,
              lastingImpact: seedExhibit.lastingImpact,
              epitaph: seedExhibit.epitaph,
              excerpt: seedExhibit.excerpt,
              artifactImageUrl: seedExhibit.artifactImageUrl,
              artifactModelUrl: seedExhibit.artifactModelUrl,
              attributionType: seedExhibit.attributionType,
              authorName: seedExhibit.authorName,
              contactLink: seedExhibit.contactLink,
              status: seedExhibit.status,
              featured: seedExhibit.featured,
              tributeCount: seedExhibit.tributeCount,
              approvedAt: new Date(seedExhibit.approvedAt ?? Date.now()),
            })
            .onConflictDoNothing({ target: exhibits.slug });

          found = await db
            .select({ id: exhibits.id })
            .from(exhibits)
            .where(and(eq(exhibits.slug, slug), eq(exhibits.status, "approved")))
            .limit(1);
        }
      }
    }

    if (found.length === 0) {
      return NextResponse.json({ error: "المعروض غير موجود." }, { status: 404 });
    }

    await db.insert(guestbookNotes).values({
      exhibitId: found[0].id,
      visitorName: parsed.data.visitorName?.trim() || "زائر",
      message: parsed.data.message.trim(),
      status: "pending",
    });

    return NextResponse.json(
      {
        ok: true,
        message: "وصلت كلمتك إلى دفتر الزوار، وستظهر بعد مراجعتها من أمين المتحف.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Guestbook insert failed:", error);
    return NextResponse.json(
      { error: "تعذر حفظ الرسالة حالياً." },
      { status: 500 },
    );
  }
}
