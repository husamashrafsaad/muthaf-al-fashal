import { eq, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "./index";
import { exhibits, museumSettings } from "./schema";
import { DEFAULT_MUSEUM_CONTACT_URL, SEED_EXHIBITS } from "../lib/seed-data";

async function seed() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL is missing. Set it in .env.local before seeding.");
    process.exit(1);
  }

  const db = getDb();
  if (!db) {
    console.error("Could not initialize database client.");
    process.exit(1);
  }

  const syncExisting = process.argv.includes("--sync");

  for (const exhibit of SEED_EXHIBITS) {
    const existingSlug = await db
      .select({ id: exhibits.id })
      .from(exhibits)
      .where(eq(exhibits.slug, exhibit.slug))
      .limit(1);

    if (existingSlug.length > 0) {
      if (syncExisting) {
        await db
          .update(exhibits)
          .set({
            city: exhibit.city,
            year: exhibit.year,
            measure: exhibit.measure,
            vision: exhibit.vision,
            challenges: exhibit.challenges,
            lastingImpact: exhibit.lastingImpact,
            excerpt: exhibit.excerpt,
            materialCaption: exhibit.materialCaption,
            authorName: exhibit.authorName,
            title: exhibit.title,
            shortTitle: exhibit.shortTitle,
            epitaph: exhibit.epitaph,
          })
          .where(eq(exhibits.id, existingSlug[0].id));
      }
      continue;
    }

    let accessionNumber = exhibit.accessionNumber;
    if (accessionNumber !== null) {
      const takenAccession = await db
        .select({ id: exhibits.id })
        .from(exhibits)
        .where(eq(exhibits.accessionNumber, accessionNumber))
        .limit(1);

      if (takenAccession.length > 0) {
        const maxRes = await db
          .select({ maxAcc: sql<number>`coalesce(max(${exhibits.accessionNumber}), 0)::int` })
          .from(exhibits);
        accessionNumber = (maxRes[0]?.maxAcc ?? 0) + 1;
      }
    }

    await db
      .insert(exhibits)
      .values({
        accessionNumber,
        slug: exhibit.slug,
        title: exhibit.title,
        shortTitle: exhibit.shortTitle,
        wing: exhibit.wing,
        sculptureKey: exhibit.sculptureKey,
        city: exhibit.city,
        year: exhibit.year,
        measure: exhibit.measure,
        materialCaption: exhibit.materialCaption,
        vision: exhibit.vision,
        challenges: exhibit.challenges,
        lastingImpact: exhibit.lastingImpact,
        epitaph: exhibit.epitaph,
        excerpt: exhibit.excerpt,
        artifactImageUrl: exhibit.artifactImageUrl,
        artifactModelUrl: exhibit.artifactModelUrl,
        attributionType: exhibit.attributionType,
        authorName: exhibit.authorName,
        contactLink: exhibit.contactLink,
        status: exhibit.status,
        featured: exhibit.featured,
        tributeCount: exhibit.tributeCount,
        approvedAt: new Date(exhibit.approvedAt ?? Date.now()),
      })
      .onConflictDoNothing({ target: exhibits.slug });
  }

  await db
    .insert(museumSettings)
    .values({
      key: "museum_contact_link",
      value: DEFAULT_MUSEUM_CONTACT_URL,
    })
    .onConflictDoNothing({ target: museumSettings.key });

  console.log(
    `Seeded متحف الفشل successfully with ${SEED_EXHIBITS.length} opening exhibits (${SEED_EXHIBITS.map((e) => e.slug).join(", ")}).`,
  );
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
