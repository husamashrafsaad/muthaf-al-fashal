import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ensureDatabaseSchema, getDb, isDatabaseConfigured } from "./index";
import { exhibits, guestbookNotes, museumSettings } from "./schema";
import { getAllExhibitAiEdits, type ExhibitAiEditRecord } from "@/lib/ai-curator";
import {
  DEFAULT_MUSEUM_CONTACT_URL,
  SEED_EXHIBITS,
  type GuestbookEntry,
  type MuseumExhibit,
} from "@/lib/seed-data";
import type { AttributionType, ExhibitStatus, SculptureKey, WingId } from "@/lib/constants";

function getMissingSeedExhibits(existingSlugs: Set<string>): MuseumExhibit[] {
  return SEED_EXHIBITS.filter((item) => !existingSlugs.has(item.slug));
}

function getFallbackStatsSummary() {
  const wingCounts: Record<string, number> = {};
  const citySet = new Set<string>();
  for (const item of SEED_EXHIBITS) {
    wingCounts[item.wing] = (wingCounts[item.wing] ?? 0) + 1;
    citySet.add(item.city);
  }
  return {
    totalApproved: SEED_EXHIBITS.length,
    wingCounts,
    cities: Array.from(citySet),
  };
}

function serializeExhibit(
  row: typeof exhibits.$inferSelect,
  guestbookCount = 0,
): MuseumExhibit {
  return {
    id: row.id,
    accessionNumber: row.accessionNumber,
    slug: row.slug,
    title: row.title,
    shortTitle: row.shortTitle,
    wing: row.wing as WingId,
    sculptureKey: row.sculptureKey as SculptureKey,
    city: row.city,
    year: row.year,
    measure: row.measure,
    materialCaption: row.materialCaption,
    vision: row.vision,
    challenges: row.challenges,
    lastingImpact: row.lastingImpact,
    epitaph: row.epitaph,
    excerpt: row.excerpt,
    artifactImageUrl: row.artifactImageUrl,
    artifactModelUrl: row.artifactModelUrl,
    attributionType: row.attributionType as AttributionType,
    authorName: row.authorName,
    contactLink: row.contactLink,
    status: row.status as ExhibitStatus,
    featured: row.featured,
    tributeCount: row.tributeCount,
    createdAt: row.createdAt.toISOString(),
    approvedAt: row.approvedAt ? row.approvedAt.toISOString() : null,
    guestbookCount,
  };
}

function serializeGuestbook(row: typeof guestbookNotes.$inferSelect): GuestbookEntry {
  return {
    id: row.id,
    exhibitId: row.exhibitId,
    visitorName: row.visitorName,
    message: row.message,
    status: row.status as ExhibitStatus,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getMuseumContactLink(): Promise<string> {
  const db = getDb();
  if (!db) return DEFAULT_MUSEUM_CONTACT_URL;
  try {
    const rows = await db
      .select()
      .from(museumSettings)
      .where(eq(museumSettings.key, "museum_contact_link"))
      .limit(1);
    return rows[0]?.value?.trim() || DEFAULT_MUSEUM_CONTACT_URL;
  } catch {
    return DEFAULT_MUSEUM_CONTACT_URL;
  }
}

export async function getMuseumStats(): Promise<{
  totalApproved: number;
  wingCounts: Record<string, number>;
  museumContactLink: string;
}> {
  const museumContactLink = await getMuseumContactLink();
  const db = getDb();
  if (!db) {
    const fallback = getFallbackStatsSummary();
    return {
      totalApproved: fallback.totalApproved,
      wingCounts: fallback.wingCounts,
      museumContactLink,
    };
  }

  try {
    const [rows, allSlugRows] = await Promise.all([
      db
        .select({
          wing: exhibits.wing,
          count: sql<number>`count(*)::int`,
        })
        .from(exhibits)
        .where(eq(exhibits.status, "approved"))
        .groupBy(exhibits.wing),
      db.select({ slug: exhibits.slug }).from(exhibits),
    ]);

    const missingSeeds = getMissingSeedExhibits(new Set(allSlugRows.map((r) => r.slug)));

    if (rows.length === 0 && missingSeeds.length === 0) {
      const fallback = getFallbackStatsSummary();
      return {
        totalApproved: fallback.totalApproved,
        wingCounts: fallback.wingCounts,
        museumContactLink,
      };
    }

    const wingCounts: Record<string, number> = {};
    let totalApproved = 0;
    for (const r of rows) {
      wingCounts[r.wing] = r.count;
      totalApproved += r.count;
    }
    for (const seed of missingSeeds) {
      if (seed.status === "approved") {
        wingCounts[seed.wing] = (wingCounts[seed.wing] ?? 0) + 1;
        totalApproved += 1;
      }
    }
    return { totalApproved, wingCounts, museumContactLink };
  } catch {
    const fallback = getFallbackStatsSummary();
    return {
      totalApproved: fallback.totalApproved,
      wingCounts: fallback.wingCounts,
      museumContactLink,
    };
  }
}

function sortExhibitsNewestFirst(list: MuseumExhibit[]): MuseumExhibit[] {
  return [...list].sort(
    (a, b) => (b.accessionNumber ?? b.id) - (a.accessionNumber ?? a.id),
  );
}

export async function getFeaturedExhibits(): Promise<MuseumExhibit[]> {
  const db = getDb();
  if (!db) return sortExhibitsNewestFirst(SEED_EXHIBITS);

  try {
    const [featuredRows, allSlugRows] = await Promise.all([
      db
        .select()
        .from(exhibits)
        .where(and(eq(exhibits.status, "approved"), eq(exhibits.featured, true)))
        .orderBy(desc(exhibits.accessionNumber), desc(exhibits.id)),
      db.select({ slug: exhibits.slug }).from(exhibits),
    ]);

    const missingFeatured = getMissingSeedExhibits(
      new Set(allSlugRows.map((r) => r.slug)),
    ).filter((s) => s.featured);

    if (featuredRows.length > 0 || missingFeatured.length > 0) {
      const merged = [...featuredRows.map((row) => serializeExhibit(row)), ...missingFeatured];
      return sortExhibitsNewestFirst(merged);
    }

    const allApproved = await db
      .select()
      .from(exhibits)
      .where(eq(exhibits.status, "approved"))
      .orderBy(desc(exhibits.accessionNumber), desc(exhibits.id))
      .limit(8);

    if (allApproved.length > 0) {
      return allApproved.map((row) => serializeExhibit(row));
    }

    return sortExhibitsNewestFirst(SEED_EXHIBITS);
  } catch {
    return sortExhibitsNewestFirst(SEED_EXHIBITS);
  }
}

export async function getApprovedExhibits(filters?: {
  wing?: string;
  city?: string;
  q?: string;
  sort?: "newest" | "tributes" | "oldest";
}): Promise<{
  exhibits: MuseumExhibit[];
  totalApproved: number;
  wingCounts: Record<string, number>;
  cities: string[];
}> {
  const db = getDb();
  if (!db) {
    const fallback = getFallbackStatsSummary();
    return {
      exhibits: filterFallbackExhibits(SEED_EXHIBITS, filters),
      totalApproved: fallback.totalApproved,
      wingCounts: fallback.wingCounts,
      cities: fallback.cities,
    };
  }

  try {
    const [allApprovedRows, allSlugRows] = await Promise.all([
      db
        .select()
        .from(exhibits)
        .where(eq(exhibits.status, "approved")),
      db.select({ slug: exhibits.slug }).from(exhibits),
    ]);

    if (allApprovedRows.length === 0) {
      const fallback = getFallbackStatsSummary();
      return {
        exhibits: filterFallbackExhibits(SEED_EXHIBITS, filters),
        totalApproved: fallback.totalApproved,
        wingCounts: fallback.wingCounts,
        cities: fallback.cities,
      };
    }

    const missingSeeds = getMissingSeedExhibits(new Set(allSlugRows.map((r) => r.slug)));

    const wingCounts: Record<string, number> = {};
    const citySet = new Set<string>();
    for (const r of allApprovedRows) {
      wingCounts[r.wing] = (wingCounts[r.wing] ?? 0) + 1;
      citySet.add(r.city);
    }
    for (const seed of missingSeeds) {
      wingCounts[seed.wing] = (wingCounts[seed.wing] ?? 0) + 1;
      citySet.add(seed.city);
    }

    const conditions = [eq(exhibits.status, "approved")];
    if (filters?.wing && filters.wing !== "all") {
      conditions.push(eq(exhibits.wing, filters.wing));
    }
    if (filters?.city && filters.city !== "all") {
      conditions.push(eq(exhibits.city, filters.city));
    }
    if (filters?.q?.trim()) {
      const term = `%${filters.q.trim()}%`;
      const searchCond = or(
        ilike(exhibits.title, term),
        ilike(exhibits.vision, term),
        ilike(exhibits.challenges, term),
        ilike(exhibits.lastingImpact, term),
        ilike(exhibits.city, term),
        ilike(exhibits.authorName, term),
      );
      if (searchCond) conditions.push(searchCond);
    }

    const orderClause =
      filters?.sort === "tributes"
        ? [desc(exhibits.tributeCount), desc(exhibits.accessionNumber)]
        : filters?.sort === "oldest"
          ? [asc(exhibits.accessionNumber), asc(exhibits.id)]
          : [desc(exhibits.accessionNumber), desc(exhibits.id)];

    const filteredRows = await db
      .select()
      .from(exhibits)
      .where(and(...conditions))
      .orderBy(...orderClause);

    const noteCountsRows = await db
      .select({
        exhibitId: guestbookNotes.exhibitId,
        count: sql<number>`count(*)::int`,
      })
      .from(guestbookNotes)
      .where(eq(guestbookNotes.status, "approved"))
      .groupBy(guestbookNotes.exhibitId);

    const noteCountMap = new Map(noteCountsRows.map((r) => [r.exhibitId, r.count]));

    const combined = [
      ...filteredRows.map((row) => serializeExhibit(row, noteCountMap.get(row.id) ?? 0)),
      ...filterFallbackExhibits(missingSeeds, filters),
    ];

    combined.sort((a, b) => {
      if (filters?.sort === "tributes") {
        return (
          b.tributeCount - a.tributeCount ||
          (b.accessionNumber ?? b.id) - (a.accessionNumber ?? a.id)
        );
      }
      if (filters?.sort === "oldest") {
        return (a.accessionNumber ?? a.id) - (b.accessionNumber ?? b.id);
      }
      return (b.accessionNumber ?? b.id) - (a.accessionNumber ?? a.id);
    });

    return {
      exhibits: combined,
      totalApproved: allApprovedRows.length + missingSeeds.length,
      wingCounts,
      cities: Array.from(citySet),
    };
  } catch {
    const fallback = getFallbackStatsSummary();
    return {
      exhibits: filterFallbackExhibits(SEED_EXHIBITS, filters),
      totalApproved: fallback.totalApproved,
      wingCounts: fallback.wingCounts,
      cities: fallback.cities,
    };
  }
}

function filterFallbackExhibits(
  list: MuseumExhibit[],
  filters?: { wing?: string; city?: string; q?: string; sort?: "newest" | "tributes" | "oldest" },
): MuseumExhibit[] {
  const filtered = list.filter((item) => {
    if (filters?.wing && filters.wing !== "all" && item.wing !== filters.wing) return false;
    if (filters?.city && filters.city !== "all" && item.city !== filters.city) return false;
    if (filters?.q?.trim()) {
      const q = filters.q.trim().toLowerCase();
      const hay = `${item.title} ${item.vision} ${item.challenges} ${item.lastingImpact} ${item.city} ${item.authorName ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (filters?.sort === "tributes") {
    sorted.sort(
      (a, b) =>
        b.tributeCount - a.tributeCount ||
        (b.accessionNumber ?? b.id) - (a.accessionNumber ?? a.id),
    );
  } else if (filters?.sort === "oldest") {
    sorted.sort((a, b) => (a.accessionNumber ?? a.id) - (b.accessionNumber ?? b.id));
  } else {
    sorted.sort((a, b) => (b.accessionNumber ?? b.id) - (a.accessionNumber ?? a.id));
  }
  return sorted;
}

function getFallbackExhibitBySlug(slug: string) {
  const ordered = [...SEED_EXHIBITS].sort(
    (a, b) => (a.accessionNumber ?? a.id) - (b.accessionNumber ?? b.id),
  );
  const idx = ordered.findIndex((item) => item.slug === slug);
  if (idx === -1) return null;

  const exhibit = ordered[idx];
  const prevItem = idx > 0 ? ordered[idx - 1] : null;
  const nextItem =
    idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;

  return {
    exhibit,
    notes: [] as GuestbookEntry[],
    previous: prevItem
      ? {
          slug: prevItem.slug,
          title: prevItem.title,
          accessionNumber: prevItem.accessionNumber,
        }
      : null,
    next: nextItem
      ? {
          slug: nextItem.slug,
          title: nextItem.title,
          accessionNumber: nextItem.accessionNumber,
        }
      : null,
    totalApproved: ordered.length,
  };
}

export async function getExhibitBySlug(slug: string): Promise<{
  exhibit: MuseumExhibit;
  notes: GuestbookEntry[];
  previous: { slug: string; title: string; accessionNumber: number | null } | null;
  next: { slug: string; title: string; accessionNumber: number | null } | null;
  totalApproved: number;
} | null> {
  const db = getDb();
  if (!db) {
    return getFallbackExhibitBySlug(slug);
  }

  try {
    const [rows, allSlugRows, sequenceRows] = await Promise.all([
      db
        .select()
        .from(exhibits)
        .where(and(eq(exhibits.slug, slug), eq(exhibits.status, "approved")))
        .limit(1),
      db.select({ slug: exhibits.slug }).from(exhibits),
      db
        .select({
          slug: exhibits.slug,
          title: exhibits.title,
          accessionNumber: exhibits.accessionNumber,
        })
        .from(exhibits)
        .where(eq(exhibits.status, "approved"))
        .orderBy(asc(exhibits.accessionNumber), asc(exhibits.id)),
    ]);

    const missingSeeds = getMissingSeedExhibits(new Set(allSlugRows.map((r) => r.slug)));
    const fullSequence = [
      ...sequenceRows,
      ...missingSeeds.map((s) => ({
        slug: s.slug,
        title: s.title,
        accessionNumber: s.accessionNumber,
      })),
    ].sort(
      (a, b) =>
        (a.accessionNumber ?? Number.MAX_SAFE_INTEGER) -
        (b.accessionNumber ?? Number.MAX_SAFE_INTEGER),
    );

    if (rows.length > 0) {
      const row = rows[0];
      const notesRows = await db
        .select()
        .from(guestbookNotes)
        .where(and(eq(guestbookNotes.exhibitId, row.id), eq(guestbookNotes.status, "approved")))
        .orderBy(desc(guestbookNotes.createdAt));

      const idx = fullSequence.findIndex((item) => item.slug === row.slug);
      const previous = idx > 0 ? fullSequence[idx - 1] : null;
      const next =
        idx >= 0 && idx < fullSequence.length - 1 ? fullSequence[idx + 1] : null;

      return {
        exhibit: serializeExhibit(row, notesRows.length),
        notes: notesRows.map(serializeGuestbook),
        previous: previous
          ? {
              slug: previous.slug,
              title: previous.title,
              accessionNumber: previous.accessionNumber,
            }
          : null,
        next: next
          ? {
              slug: next.slug,
              title: next.title,
              accessionNumber: next.accessionNumber,
            }
          : null,
        totalApproved: fullSequence.length,
      };
    }

    const missingSeed = missingSeeds.find((s) => s.slug === slug);
    if (!missingSeed) {
      return null;
    }

    const idx = fullSequence.findIndex((item) => item.slug === missingSeed.slug);
    const previous = idx > 0 ? fullSequence[idx - 1] : null;
    const next =
      idx >= 0 && idx < fullSequence.length - 1 ? fullSequence[idx + 1] : null;

    return {
      exhibit: missingSeed,
      notes: [] as GuestbookEntry[],
      previous: previous
        ? {
            slug: previous.slug,
            title: previous.title,
            accessionNumber: previous.accessionNumber,
          }
        : null,
      next: next
        ? {
            slug: next.slug,
            title: next.title,
            accessionNumber: next.accessionNumber,
          }
        : null,
      totalApproved: fullSequence.length,
    };
  } catch {
    return getFallbackExhibitBySlug(slug);
  }
}

export async function getAdminDashboardData() {
  const configured = isDatabaseConfigured();
  const db = getDb();
  if (!db) {
    return {
      dbConfigured: configured,
      exhibits: [] as MuseumExhibit[],
      aiEdits: {} as Record<number, ExhibitAiEditRecord>,
      guestbookNotes: [] as (GuestbookEntry & { exhibitTitle: string; exhibitSlug: string })[],
      museumContactLink: DEFAULT_MUSEUM_CONTACT_URL,
    };
  }

  await ensureDatabaseSchema();

  const [exhibitRows, noteRows, museumContactLink, aiEdits] = await Promise.all([
    db.select().from(exhibits).orderBy(desc(exhibits.createdAt)),
    db
      .select({
        note: guestbookNotes,
        exhibitTitle: exhibits.title,
        exhibitSlug: exhibits.slug,
      })
      .from(guestbookNotes)
      .innerJoin(exhibits, eq(guestbookNotes.exhibitId, exhibits.id))
      .orderBy(desc(guestbookNotes.createdAt)),
    getMuseumContactLink(),
    getAllExhibitAiEdits().catch(() => ({} as Record<number, ExhibitAiEditRecord>)),
  ]);

  return {
    dbConfigured: true,
    exhibits: exhibitRows.map((row) => serializeExhibit(row)),
    aiEdits,
    guestbookNotes: noteRows.map((r) => ({
      ...serializeGuestbook(r.note),
      exhibitTitle: r.exhibitTitle,
      exhibitSlug: r.exhibitSlug,
    })),
    museumContactLink,
  };
}

export async function assignNextAccessionIfApproved(exhibitId: number): Promise<number> {
  const db = getDb();
  if (!db) throw new Error("Database not configured");

  const existing = await db
    .select({ accessionNumber: exhibits.accessionNumber })
    .from(exhibits)
    .where(eq(exhibits.id, exhibitId))
    .limit(1);

  if (existing[0]?.accessionNumber) {
    return existing[0].accessionNumber;
  }

  const maxRes = await db
    .select({ maxAcc: sql<number>`coalesce(max(${exhibits.accessionNumber}), 0)::int` })
    .from(exhibits);

  return Math.max(maxRes[0]?.maxAcc ?? 0, SEED_EXHIBITS.length) + 1;
}
