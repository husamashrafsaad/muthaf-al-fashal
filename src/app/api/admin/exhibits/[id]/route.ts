import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { assignNextAccessionIfApproved } from "@/db/queries";
import { exhibits } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  adminExhibitUpdateSchema,
  sanitizeContactLink,
  sanitizeModelUrl,
} from "@/lib/validation";

export async function PATCH(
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

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "تعذر قراءة البيانات." }, { status: 400 });
  }

  const parsed = adminExhibitUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "بيانات التحديث غير صالحة." },
      { status: 400 },
    );
  }

  const updates = parsed.data;
  let normalizedContactLink: string | null | undefined = undefined;
  if (updates.contactLink !== undefined) {
    const check = sanitizeContactLink(updates.contactLink);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
    normalizedContactLink = check.normalized;
  }

  let normalizedModelUrl: string | null | undefined = undefined;
  if (updates.artifactModelUrl !== undefined) {
    const modelCheck = sanitizeModelUrl(updates.artifactModelUrl);
    if (!modelCheck.valid) {
      return NextResponse.json({ error: modelCheck.error }, { status: 400 });
    }
    normalizedModelUrl = modelCheck.normalized;
  }

  const patchPayload: Record<string, unknown> = { ...updates };
  if (normalizedContactLink !== undefined) {
    patchPayload.contactLink = normalizedContactLink;
  }
  if (normalizedModelUrl !== undefined) {
    patchPayload.artifactModelUrl = normalizedModelUrl;
  }

  if (updates.status === "approved") {
    patchPayload.accessionNumber = await assignNextAccessionIfApproved(exhibitId);
    patchPayload.approvedAt = new Date();
  }

  try {
    const result = await db
      .update(exhibits)
      .set(patchPayload)
      .where(eq(exhibits.id, exhibitId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "المعروض غير موجود." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, exhibit: result[0] });
  } catch (error) {
    console.error("Admin exhibit update failed:", error);
    return NextResponse.json({ error: "تعذر تحديث المعروض." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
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

  await db.delete(exhibits).where(eq(exhibits.id, exhibitId));
  return NextResponse.json({ ok: true });
}
