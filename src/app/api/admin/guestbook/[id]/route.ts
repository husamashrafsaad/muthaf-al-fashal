import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { guestbookNotes } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

const noteModerationSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
});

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
  const noteId = Number(id);
  if (!Number.isInteger(noteId) || noteId <= 0) {
    return NextResponse.json({ error: "معرف الرسالة غير صالح." }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة." }, { status: 400 });
  }

  const parsed = noteModerationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "حالة غير صالحة." }, { status: 400 });
  }

  await db
    .update(guestbookNotes)
    .set({ status: parsed.data.status })
    .where(eq(guestbookNotes.id, noteId));

  return NextResponse.json({ ok: true });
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
  const noteId = Number(id);
  if (!Number.isInteger(noteId) || noteId <= 0) {
    return NextResponse.json({ error: "معرف الرسالة غير صالح." }, { status: 400 });
  }

  await db.delete(guestbookNotes).where(eq(guestbookNotes.id, noteId));
  return NextResponse.json({ ok: true });
}
