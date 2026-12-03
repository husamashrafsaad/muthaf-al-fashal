import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const exhibits = pgTable("exhibits", {
  id: serial("id").primaryKey(),
  accessionNumber: integer("accession_number").unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  shortTitle: text("short_title").notNull(),
  wing: text("wing").notNull(),
  sculptureKey: text("sculpture_key").notNull(),
  city: text("city").notNull(),
  year: text("year").notNull(),
  measure: text("measure").notNull(),
  materialCaption: text("material_caption").notNull(),
  vision: text("vision").notNull(),
  challenges: text("challenges").notNull(),
  lastingImpact: text("lasting_impact").notNull(),
  epitaph: text("epitaph").notNull(),
  excerpt: text("excerpt"),
  artifactImageUrl: text("artifact_image_url"),
  artifactModelUrl: text("artifact_model_url"),
  attributionType: text("attribution_type").notNull().default("anonymous"),
  authorName: text("author_name"),
  contactLink: text("contact_link"),
  status: text("status").notNull().default("pending"),
  featured: boolean("featured").notNull().default(false),
  tributeCount: integer("tribute_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
});

export const guestbookNotes = pgTable("guestbook_notes", {
  id: serial("id").primaryKey(),
  exhibitId: integer("exhibit_id")
    .notNull()
    .references(() => exhibits.id, { onDelete: "cascade" }),
  visitorName: text("visitor_name").notNull().default("زائر"),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const museumSettings = pgTable("museum_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
