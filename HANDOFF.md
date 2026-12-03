# Session Handoff — متحف الفشل (Museum of Failure)

This document captures the technical architecture, environment rules, visual/editorial invariants, and remaining open items for **متحف الفشل** (`/home/husam/mof`) so a new engineering session can resume immediately without regressions.

---

## 1. Project Overview & Tech Stack

**متحف الفشل** is an independent Iraqi cultural web museum archiving and memorializing civic initiatives, reading circles, novel drafts, essays, and personal endeavors in sunlit architectural light.

- **Framework**: Next.js 15 App Router (`next` `^15.3.2` in `package.json`) with React 19 (`react` `^19.1.0`) and TypeScript (`^5.8.3`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss` `^4.1.7`) + custom CSS tokens in `src/app/globals.css`
- **Database**: Drizzle ORM (`drizzle-orm` `^0.45.1`) + Neon PostgreSQL (`@neondatabase/serverless` `^1.0.2`), with automatic seamless fallback to `SEED_EXHIBITS` (`src/lib/seed-data.ts`) when `DATABASE_URL` is unset or unreachable
- **Media / 3D**: Three.js WebGL (`three` `^0.176.0`) + procedural/textured stained-glass sanctuary shader and architectural maquette sculptures
- **Language & Typography**: Full Arabic RTL (`<html lang="ar" dir="rtl">` in `src/app/layout.tsx`), loaded via `next/font/google`:
  - `Amiri` (`--font-amiri`, display serif + `.arabic-num`)
  - `IBM Plex Sans Arabic` (`--font-plex-arabic`, UI/body sans)
- **Icons & Validation**: `lucide-react`, `zod`

---

## 2. Environment & Tooling Notes

- **Node.js / npm / npx PATH**:
  Node binaries are installed under `/home/husam/.nodejs/bin`. Always prefix shell commands with:
  ```bash
  export PATH="/home/husam/.nodejs/bin:$PATH"
  ```
- **Python Image Pipeline** (if regenerating stained-glass textures for `public/exhibits/saint-ray/`):
  ```bash
  uv run --with pillow --with numpy --with scipy ...
  ```
- **Dev / Production Server Port**:
  An external legacy server may occupy port `3000`. Run this workspace on port **`3001`**:
  ```bash
  export PATH="/home/husam/.nodejs/bin:$PATH"
  npx next dev --turbopack -p 3001
  # or after building:
  npx next start -p 3001
  ```
  **Important**: Always stop `next dev` before running `npm run build` (`next build`), then restart the server cleanly to avoid `.next` cache corruption.
- **Database Commands** (`package.json`):
  - `npm run typecheck` (`tsc --noEmit`)
  - `npm run db:push` (`dotenv -e .env.local -- drizzle-kit push`)
  - `npm run db:seed` (`dotenv -e .env.local -- tsx src/db/seed.ts`)
  - `npx tsx src/db/seed.ts --sync` (updates existing seeded rows such as `٠٠١` and `٠٠٢` in an existing database)
- **Environment Variables** (see `.env.example`):
  - `DATABASE_URL`: Neon PostgreSQL connection string
  - `BLOB_READ_WRITE_TOKEN`: Vercel Blob token for uploaded artifacts
  - `ADMIN_PASSWORD` & `SESSION_SECRET`: Curator dashboard (`/admin`) authentication
  - `NEXT_PUBLIC_SITE_URL`: Canonical public URL (default `https://muthaf.vercel.app`)
  - `NEXT_PUBLIC_MUSEUM_CONTACT_URL`: Default museum contact link (fallback `mailto:hello@muthaf.iq`, also editable in `/admin`)
  - **`NEXT_PUBLIC_SUBMIT_FORM_URL`**: Live Google Forms URL wired into `/submit` (`src/lib/constants.ts` -> `DEFAULT_SUBMIT_FORM_URL` / `IS_SUBMIT_FORM_CONFIGURED`)

---

## 3. Architecture & Key Files Map

### 3.1 Stained-Glass 3D Sanctuary Engine (Standalone)
- `src/components/SaintRayMuralStage.tsx`: Standalone Three.js WebGL sanctuary stage for Exhibit `٠٠٢` (`stained-glass-ray`). Features:
  - Locked **morning (`dawn`) lighting** (no twilight/dawn toggle pill)
  - Subtle hover parallax + damped drag orbit
  - `IntersectionObserver` + `document.visibilitychange` `requestAnimationFrame` pause/resume for battery/GPU efficiency
  - Supports `mode="compact"` (Hero stage) and full-bleed dossier/exhibit views
- `src/components/saint-ray/StainedGlassShader.ts`: Custom GLSL shader for layered cathedral glass, depth/normal/backlight/metallic texture sampling, and god-ray / transmitted light effects
- `src/components/saint-ray/GlassArchitecture.ts`: Procedural bronze ribs, arched framing, and architectural sanctuary geometry
- `public/exhibits/saint-ray/`:
  - `master.png`, `depth.png`, `normal.png`, `backlight.png`, `metallic.png`, `metadata.json`

### 3.2 Pages & Core UI Components
- `src/app/layout.tsx` & `src/app/globals.css`: RTL root shell, fonts, daylight/paper-grain washes, `.stone-slab`, `.stone-niche`, `.lapis-courtyard-wall`, `.arabic-num`
- `src/app/page.tsx` & `src/components/GalleryStage.tsx`:
  - `force-dynamic` homepage fetching featured exhibits, approved archive exhibits, wing counts, and shuffling `IRAQI_PROVINCES` server-side on every request
  - 4-section architectural homepage:
    1. Hero + interactive 3D stage (`SaintRayMuralStage` / `SculptureStage`) + 2-column selector cards
    2. Four Wings gallery (`أجنحة المتحف الأربعة`)
    3. Curatorial Monograph (`رسالة من أمين متحف الفشل` + stacked 3-pillar ledger)
    4. Deep Lapis closing courtyard + shuffled 19 Iraqi provinces
- `src/app/exhibit/[slug]/page.tsx` & `src/components/ExhibitDossier.tsx`: Exhibit dossier page with 3D/glass showcase, 5-column metadata bar, 3-chapter narrative, tribute button (`تحية للمحاولة`), guestbook, and linear non-wrapping Prev/Next navigation
- `src/app/archive/page.tsx` & `src/components/ArchiveExplorer.tsx`: Filterable museum archive using `SculptureEmblem` icons (never photo thumbnails)
- `src/app/submit/page.tsx` & `src/components/SubmitGoogleFormCta.tsx` (and legacy `SubmitForm.tsx`): Visitor submission guide + Google Forms CTA (`NEXT_PUBLIC_SUBMIT_FORM_URL`)
- `src/app/about/page.tsx`, `src/app/saint-ray/page.tsx`, `src/app/admin/page.tsx` & `src/components/AdminDashboard.tsx`
- Shared chrome & ornaments: `src/components/SiteShell.tsx`, `src/components/BrandElements.tsx`, `src/components/CommunalBackdrop.tsx`, `src/components/MuseumOrnaments.tsx`, `src/components/SculptureEmblem.tsx`, `src/components/ContactRevealButton.tsx`, `src/components/SculptureStage.tsx`

### 3.3 Data, Validation & API Layer
- `src/lib/constants.ts`: `WINGS`, `SCULPTURES`, `IRAQI_CITIES`, `IRAQI_PROVINCES` (19 provinces), `CHAPTER_LABELS`, `DEFAULT_SUBMIT_FORM_URL`, `IS_SUBMIT_FORM_CONFIGURED`
- `src/lib/seed-data.ts`: `OPENING_EXHIBIT` (`٠٠١`, `museum-of-failure-itself`), `SAINT_RAY_EXHIBIT` (`٠٠٢`, `saint-ray-of-attempts`), `SEED_EXHIBITS`
- `src/db/schema.ts` (**DO NOT MODIFY** without explicit instruction), `src/db/index.ts`, `src/db/queries.ts`, `src/db/seed.ts`
- `src/lib/arabic.ts`, `src/lib/auth.ts`, `src/lib/sound.ts`, `src/lib/validation.ts`
- API Routes:
  - `src/app/api/exhibits/route.ts`
  - `src/app/api/exhibits/[slug]/tribute/route.ts`
  - `src/app/api/exhibits/[slug]/guestbook/route.ts`
  - `src/app/api/upload/route.ts`
  - `src/app/api/admin/{login,logout,overview,settings}/route.ts`
  - `src/app/api/admin/exhibits/[id]/route.ts`
  - `src/app/api/admin/guestbook/[id]/route.ts`

---

## 4. Strict Design, Editorial & Codebase Rules Established by User

Future agents **must preserve** every invariant below:

### 4.1 Forbidden Legacy Code
- **NEVER read, import, touch, or copy anything from** `/home/husam/mof/saint-ray-wip/` (untracked legacy directory).
- **NEVER use or copy** the rejected `saint-ray` branch inside `src/components/SculptureStage.tsx`.
- Ask the user explicitly before deleting either `saint-ray-wip/` or the dead `saint-ray` block in `SculptureStage.tsx`.

### 4.2 Visual Identity & Flat Architectural Surfaces
- **Palette**: Sunlit limestone (`#EDF0F4` / `#F8FAFC`) + Mesopotamian deep lapis (`#12294D`), dark ink (`#0F141C`), hairline rules (`--rule`, `--rule-strong`).
- **Sharp `0px` architectural corners** and flat, crisp `1px` hairline borders.
- **ZERO hard-offset box shades (`shadow-[-...]`) or offset `box-shadow` bevels** behind cards, slabs, niches, or buttons (`.stone-slab`, `.stone-niche`, buttons, wing cards, and login box are strictly flat with clean 1px borders/rings).
- **NO golden diamond stickers** anywhere.
- **NO `master.png` photo thumbnails in `/archive`** — always render `SculptureEmblem`.

### 4.3 Homepage Logic (`GalleryStage.tsx` & `src/app/page.tsx`)
- **Hero Alignment**: The Hero 12-column grid uses `lg:items-start` with the editorial `lg:col-span-7` block top-aligned flush with the 3D showcase frame (no vertical centering gap, no stretched bottom hairline row).
- **Default Exhibits**: Hero defaults to the latest published work (`٠٠٢`, `saint-ray-of-attempts`).
- **Section 3 Contrast Rule**: Section 3 **ALWAYS** displays a *different* exhibit from the active Hero selection (defaults to second-to-last `٠٠١`, dynamically switching if the user selects `٠٠١` in the Hero).
- **Section 3 Content**:
  - `رسالة من أمين متحف الفشل` + Zahra Mohsen quote (`— زهراء محسن` in Arabic)
  - Full-width stacked 3-pillar ledger (`٠١ الرؤية`, `٠٢ التحديات`, `٠٣ الأثر الباقي`)
- **Section 4**: Shuffles all **19 Iraqi provinces** (`IRAQI_PROVINCES`) server-side on every page load (`export const dynamic = "force-dynamic"`).

### 4.4 Exhibit Dossier Logic (`ExhibitDossier.tsx` & `src/lib/seed-data.ts`)
- **Linear Prev/Next navigation**: Non-wrapping (no circular wrap from first to last or vice versa).
- **Saint Ray (`٠٠٢`)**:
  - Morning lighting only (`dawn` locked; no lighting toggle pill)
  - City: `أربيل`, Year: `١٩٩٦`, Measure: `ملاك حارس لكل من يحاول`
  - Excerpt: `"ستكون برفقة كل من يحاول، وكل من يحاول سيَكونها..."` (note: `سيَكونها` is the single intentional fatha diacritic exception)
- **Opening Exhibit (`٠٠١`)**:
  - City: `بغداد`, Year: `٢٠٢٦`
  - Tone: calm/chill copy covering cultural & institutional learning, unappealing failures + human procrastination, constantly evolving living document, and the gentle "fail to fail" twist
  - Excerpt: `"كل نجاح ينتهي في متحف الفشل"`
  - Do **not** include `البغدادي` in Exhibit `001` attribution/copy
- **Spec Bar & Closing**: Full-width 5-column spec bar (`الجناح`, `المدينة`, `السنة`, `المقياس`, `التصنيف`), and **NO redundant closing epitaph `<p>`** below the excerpt card.

### 4.5 Strict Arabic Copy & Typography Rules
- **Zero guillemets** (double angle quotation marks) anywhere in UI copy, seed data, or comments.
- **Zero `·` middots** next to Arabic digits (visually resembles Arabic zero `٠`); use thin vertical rules (`w-px`) or `—` instead.
- **Zero excessive tahreek (diacritics)** across the entire site (only exception: `سيَكونها` in Exhibit `٠٠٢`).
- **Arabic punctuation**: Use Arabic commas `،` within paragraphs, and a period `.` only at the end of a paragraph.
- **Preferred Terminology**:
  - Avoid `المعروض` / `معروض` in visitor UI — use `شاهد` / `محاولة` / `أثر` / `سجل`.
  - Use `اقرأ المحاولة` (not `اقرأ الحكاية`), `مقطع` (not `مقتطف`), `التصنيف` (not `نسبة المحاولة`).
  - Zero `م/ف` abbreviations.
  - Frame museum copy around **memorialization (`تخليد` / `حفظ الأثر`)** rather than "stopped/failed".
- **Readable Body Scale**: Generous Arabic body typography (`18px–21px` for dossier chapters and homepage archival pillars).

---

## 5. Remaining Open Items / Next Steps for Next Session

1. **Run Verification & Build Check**:
   - In the next session (with `PATH="/home/husam/.nodejs/bin:$PATH"`), run `npm run typecheck` and `npm run build` (ensuring any running `next dev` process is stopped first), then verify visually on port `3001`.
2. **Wire Live Google Forms URL**:
   - Set `NEXT_PUBLIC_SUBMIT_FORM_URL` in `.env.local` and Vercel Project Environment Variables (or update fallback in `src/lib/constants.ts`) so `/submit` opens the live Google Form (`SubmitGoogleFormCta.tsx`).
3. **Provision & Sync Production Database**:
   - Set `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and `BLOB_READ_WRITE_TOKEN` in `.env.local` / Vercel.
   - Run `npm run db:push` and `npx tsx src/db/seed.ts --sync` if migrating/updating an existing Neon Postgres database.
4. **Optional Dead-Code Cleanup (Confirm with User First)**:
   - Ask the user before deleting untracked `/home/husam/mof/saint-ray-wip/` and the unused `saint-ray` branch inside `src/components/SculptureStage.tsx`.
5. **Git Commit & Deployment**:
   - Review `git status` / `git diff`, commit verified changes, and deploy to Vercel when ready.
