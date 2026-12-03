import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { museumSettings } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { adminSettingsSchema, sanitizeContactLink } from "@/lib/validation";

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح بالوصول." }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "قاعدة البيانات غير متصلة." }, { status: 503 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "تعذر قراءة البيانات." }, { status: 400 });
  }

  const parsed = adminSettingsSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صالحة." }, { status: 400 });
  }

  const check = sanitizeContactLink(parsed.data.museumContactLink);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  await db
    .insert(museumSettings)
    .values({
      key: "museum_contact_link",
      value: check.normalized ?? "",
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: museumSettings.key,
      set: {
        value: check.normalized ?? "",
        updatedAt: new Date(),
      },
    });

  return NextResponse.json({ ok: true, museumContactLink: check.normalized ?? "" });
}
