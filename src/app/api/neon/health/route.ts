import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { exhibits } from "@/db/schema";
import {
  headNeonUploadsBucket,
  invokeNeonFunction,
  isNeonFunctionsConfigured,
  isNeonRealtimeConfigured,
  isNeonStorageConfigured,
  NEON_UPLOADS_BUCKET,
  sealExhibitTributesQuery,
} from "@/lib/neon-services";

export const dynamic = "force-dynamic";

export async function GET() {
  const results: {
    postgres: { ok: boolean; exhibitCount?: number; error?: string };
    objectStorage: { ok: boolean; bucket?: string; error?: string };
    functions: { ok: boolean; status?: number; url?: string; body?: string; error?: string };
    realtime: { ok: boolean; url?: string; sealed?: boolean; error?: string };
  } = {
    postgres: { ok: false },
    objectStorage: { ok: false },
    functions: { ok: false },
    realtime: { ok: false },
  };

  try {
    const db = getDb();
    if (!db) {
      results.postgres = { ok: false, error: "DATABASE_URL is not configured" };
    } else {
      const rows = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(exhibits);
      results.postgres = { ok: true, exhibitCount: rows[0]?.count ?? 0 };
    }
  } catch (error) {
    results.postgres = {
      ok: false,
      error: error instanceof Error ? error.message : "Postgres check failed",
    };
  }

  try {
    if (!isNeonStorageConfigured()) {
      results.objectStorage = { ok: false, error: "Object Storage env vars missing" };
    } else {
      await headNeonUploadsBucket();
      results.objectStorage = { ok: true, bucket: NEON_UPLOADS_BUCKET };
    }
  } catch (error) {
    results.objectStorage = {
      ok: false,
      error: error instanceof Error ? error.message : "Object Storage check failed",
    };
  }

  try {
    if (!isNeonFunctionsConfigured()) {
      results.functions = { ok: false, error: "Neon Functions env vars missing" };
    } else {
      const fnRes = await invokeNeonFunction("hello");
      results.functions = {
        ok: fnRes.status === 200 && fnRes.body.includes("Hello from Neon Functions"),
        status: fnRes.status,
        url: fnRes.url,
        body: fnRes.body,
      };
    }
  } catch (error) {
    results.functions = {
      ok: false,
      error: error instanceof Error ? error.message : "Functions check failed",
    };
  }

  try {
    if (!isNeonRealtimeConfigured()) {
      results.realtime = { ok: false, error: "Neon Realtime env vars missing" };
    } else {
      const { url, sealedQuery } = await sealExhibitTributesQuery();
      results.realtime = {
        ok: Boolean(url && sealedQuery),
        url,
        sealed: Boolean(sealedQuery),
      };
    }
  } catch (error) {
    results.realtime = {
      ok: false,
      error: error instanceof Error ? error.message : "Realtime check failed",
    };
  }

  const allHealthy =
    results.postgres.ok &&
    results.objectStorage.ok &&
    results.functions.ok &&
    results.realtime.ok;

  return NextResponse.json(
    { ok: allHealthy, services: results },
    { status: allHealthy ? 200 : 503 },
  );
}
