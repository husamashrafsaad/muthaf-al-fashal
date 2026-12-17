import { after, NextResponse } from "next/server";
import { ensureDatabaseSchema, getDb } from "@/db";
import { exhibits } from "@/db/schema";
import { getApprovedExhibits } from "@/db/queries";
import { runAiCuratorEdit } from "@/lib/ai-curator";
import { createSlug } from "@/lib/arabic";
import { getSculptureInfo, WING_MAP } from "@/lib/constants";
import { sanitizeContactLink, submitExhibitSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const wing = searchParams.get("wing") ?? undefined;
  const city = searchParams.get("city") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const sortParam = searchParams.get("sort");
  const sort =
    sortParam === "tributes" || sortParam === "oldest" ? sortParam : "newest";

  const data = await getApprovedExhibits({ wing, city, q, sort });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "تعذر قراءة بيانات الطلب." }, { status: 400 });
  }

  const parsed = submitExhibitSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || "تحقق من صحة الحقول المطلوبة." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.website) {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const contactCheck = sanitizeContactLink(data.contactLink);
  if (!contactCheck.valid) {
    return NextResponse.json({ error: contactCheck.error }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      {
        error:
          "قاعدة بيانات المتحف (Neon Postgres) غير مرتبطة بعد. اربط DATABASE_URL على Vercel لحفظ المساهمات الجديدة.",
      },
      { status: 503 },
    );
  }

  let safeArtifactUrl: string | null = null;
  if (data.artifactImageUrl?.trim()) {
    try {
      const parsedImg = new URL(data.artifactImageUrl.trim());
      if (parsedImg.protocol === "https:" || parsedImg.protocol === "http:") {
        safeArtifactUrl = parsedImg.toString();
      }
    } catch {
      return NextResponse.json({ error: "رابط الصورة المرفقة غير صالح." }, { status: 400 });
    }
  }

  const assignedSculptureKey = WING_MAP[data.wing]?.defaultSculpture ?? "arch-plinth";
  const sculptureInfo = getSculptureInfo(assignedSculptureKey);
  const words = data.title.trim().split(/\s+/);
  const shortTitle =
    words.length >= 3
      ? `${words.slice(0, Math.ceil(words.length / 2)).join(" ")}\n${words
          .slice(Math.ceil(words.length / 2))
          .join(" ")}`
      : data.title.trim();

  const resolvedAuthorName =
    data.attributionType === "anonymous"
      ? null
      : data.authorName?.trim() || null;

  const slug = createSlug(data.title);

  try {
    await ensureDatabaseSchema();
    const inserted = await db
      .insert(exhibits)
      .values({
        accessionNumber: null,
        slug,
        title: data.title.trim(),
        shortTitle,
        wing: data.wing,
        sculptureKey: assignedSculptureKey,
        city: data.city.trim(),
        year: data.year.trim(),
        measure: data.measure.trim(),
        materialCaption: sculptureInfo.defaultMaterial,
        vision: data.vision.trim(),
        challenges: data.challenges.trim(),
        lastingImpact: data.lastingImpact.trim(),
        epitaph:
          data.epitaph?.trim() ||
          "كل محاولةٍ صادقة تترك أثراً ولو لم تكتمل.",
        excerpt: data.excerpt?.trim() || null,
        artifactImageUrl: safeArtifactUrl,
        artifactModelUrl: null,
        attributionType: data.attributionType,
        authorName: resolvedAuthorName,
        contactLink: contactCheck.normalized,
        status: "pending",
        featured: false,
        tributeCount: 0,
      })
      .returning({ id: exhibits.id, slug: exhibits.slug });

    const newId = inserted[0]?.id;
    const oidcToken = request.headers.get("x-vercel-oidc-token");
    if (newId) {
      after(async () => {
        try {
          await runAiCuratorEdit(
            newId,
            {
              title: data.title.trim(),
              vision: data.vision.trim(),
              challenges: data.challenges.trim(),
              lastingImpact: data.lastingImpact.trim(),
              epitaph:
                data.epitaph?.trim() ||
                "كل محاولةٍ صادقة تترك أثراً ولو لم تكتمل.",
              excerpt: data.excerpt?.trim() || null,
            },
            {
              oidcTokenHeader: oidcToken,
            },
          );
        } catch (err) {
          console.error("Background AI curator draft failed:", err);
        }
      });
    }

    return NextResponse.json(
      {
        ok: true,
        id: newId,
        slug: inserted[0]?.slug,
        message: "تم استلام محاولتك بنجاح، وهي الآن بانتظار مراجعة أمين المتحف قبل النشر.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to insert exhibit:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء حفظ المحاولة. يرجى المحاولة لاحقاً." },
      { status: 500 },
    );
  }
}
