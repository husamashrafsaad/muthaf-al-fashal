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
