import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type DatabaseInstance = ReturnType<typeof createDb>;

function createDb() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  const sql = neon(url);
  return drizzle(sql, { schema });
}

let cachedDb: DatabaseInstance | null = null;
let schemaPromise: Promise<void> | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDb(): DatabaseInstance | null {
  if (!isDatabaseConfigured()) return null;
  if (!cachedDb) {
    cachedDb = createDb();
  }
  return cachedDb;
}

export async function ensureDatabaseSchema(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const url = process.env.DATABASE_URL!.trim();
      const sql = neon(url);
      await sql`
        CREATE TABLE IF NOT EXISTS "exhibits" (
          "id" serial PRIMARY KEY NOT NULL,
          "accession_number" integer UNIQUE,
          "slug" text NOT NULL UNIQUE,
          "title" text NOT NULL,
          "short_title" text NOT NULL,
          "wing" text NOT NULL,
          "sculpture_key" text NOT NULL,
          "city" text NOT NULL,
          "year" text NOT NULL,
          "measure" text NOT NULL,
          "material_caption" text NOT NULL,
          "vision" text NOT NULL,
          "challenges" text NOT NULL,
          "lasting_impact" text NOT NULL,
          "epitaph" text NOT NULL,
          "excerpt" text,
          "artifact_image_url" text,
          "artifact_model_url" text,
          "attribution_type" text DEFAULT 'anonymous' NOT NULL,
          "author_name" text,
          "contact_link" text,
          "status" text DEFAULT 'pending' NOT NULL,
          "featured" boolean DEFAULT false NOT NULL,
          "tribute_count" integer DEFAULT 0 NOT NULL,
          "created_at" timestamp with time zone DEFAULT now() NOT NULL,
          "approved_at" timestamp with time zone
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS "guestbook_notes" (
          "id" serial PRIMARY KEY NOT NULL,
          "exhibit_id" integer NOT NULL REFERENCES "exhibits"("id") ON DELETE CASCADE,
          "visitor_name" text DEFAULT 'زائر' NOT NULL,
          "message" text NOT NULL,
          "status" text DEFAULT 'pending' NOT NULL,
          "created_at" timestamp with time zone DEFAULT now() NOT NULL
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS "museum_settings" (
          "key" text PRIMARY KEY NOT NULL,
          "value" text NOT NULL,
          "updated_at" timestamp with time zone DEFAULT now() NOT NULL
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS "exhibit_ai_edits" (
          "exhibit_id" integer PRIMARY KEY NOT NULL REFERENCES "exhibits"("id") ON DELETE CASCADE,
          "original_title" text NOT NULL,
          "original_vision" text NOT NULL,
          "original_challenges" text NOT NULL,
          "original_lasting_impact" text NOT NULL,
          "original_epitaph" text NOT NULL,
          "original_excerpt" text,
          "ai_title" text,
          "ai_vision" text,
          "ai_challenges" text,
          "ai_lasting_impact" text,
          "ai_epitaph" text,
          "ai_excerpt" text,
          "ai_notes" text,
          "model" text,
          "updated_at" timestamp with time zone DEFAULT now() NOT NULL
        );
      `;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  await schemaPromise;
}
