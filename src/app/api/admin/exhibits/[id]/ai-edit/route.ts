import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureDatabaseSchema, getDb } from "@/db";
import { exhibits } from "@/db/schema";
import { runAiCuratorEdit } from "@/lib/ai-curator";
import { isAdminAuthenticated } from "@/lib/auth";

export const maxDuration = 60;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح بالوصول." }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "قاعدة البيانات غير متصلة." }, { status: 503 });
  }

  const { id } = await context.params;
  const exhibitId = Number(id);
  if (!Number.isInteger(exhibitId) || exhibitId <= 0) {
    return NextResponse.json({ error: "معرف المعروض غير صالح." }, { status: 400 });
  }

  try {
    await ensureDatabaseSchema();
    const rows = await db
      .select()
      .from(exhibits)
      .where(eq(exhibits.id, exhibitId))
      .limit(1);

    const exhibit = rows[0];
    if (!exhibit) {
      return NextResponse.json({ error: "المعروض غير موجود." }, { status: 404 });
    }

    let body: {
      notes?: string;
      currentDraft?: {
        title?: string;
        vision?: string;
        challenges?: string;
        lastingImpact?: string;
        epitaph?: string;
        excerpt?: string | null;
      };
    } = {};
    try {
      const text = await request.text();
      if (text.trim()) {
        body = JSON.parse(text) as typeof body;
      }
    } catch {
      body = {};
    }

    const aiEdit = await runAiCuratorEdit(
      exhibitId,
      {
        title: exhibit.title,
        vision: exhibit.vision,
        challenges: exhibit.challenges,
        lastingImpact: exhibit.lastingImpact,
        epitaph: exhibit.epitaph,
        excerpt: exhibit.excerpt,
      },
      {
        oidcTokenHeader: request.headers.get("x-vercel-oidc-token"),
        curatorNotes: typeof body.notes === "string" ? body.notes.slice(0, 1500) : null,
        currentDraft: body.currentDraft ?? null,
      },
    );

    return NextResponse.json({ ok: true, aiEdit });
  } catch (error) {
    console.error("AI curator edit failed:", error);
    const message =
      error instanceof Error ? error.message : "تعذر تشغيل محرر الذكاء الاصطناعي.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
