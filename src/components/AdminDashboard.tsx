"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Box,
  Check,
  Edit3,
  ExternalLink,
  Loader2,
  LogOut,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { ExhibitAiEditRecord } from "@/lib/ai-curator";
import { formatAccession, formatArabicDate, toArabicDigits } from "@/lib/arabic";
import {
  getSculptureInfo,
  getWingName,
  SCULPTURES,
  WINGS,
  type SculptureKey,
  type WingId,
} from "@/lib/constants";
import type { GuestbookEntry, MuseumExhibit } from "@/lib/seed-data";

type AdminNote = GuestbookEntry & {
  exhibitTitle: string;
  exhibitSlug: string;
};

interface OverviewPayload {
  dbConfigured: boolean;
  exhibits: MuseumExhibit[];
  aiEdits?: Record<number, ExhibitAiEditRecord>;
  guestbookNotes: AdminNote[];
  museumContactLink: string;
}

interface AiDraftForm {
  title: string;
  vision: string;
  challenges: string;
  lastingImpact: string;
  epitaph: string;
  excerpt: string;
}

export function AdminDashboard({
  initialAuthenticated,
  adminConfigured,
}: {
  initialAuthenticated: boolean;
  adminConfigured: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState(initialAuthenticated);
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [tab, setTab] = useState<"pending" | "approved" | "guestbook" | "settings">("pending");
  const [editing, setEditing] = useState<MuseumExhibit | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [uploadingModel, setUploadingModel] = useState(false);
  const [modelUploadError, setModelUploadError] = useState<string | null>(null);
  const [museumContact, setMuseumContact] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [aiReviewExhibit, setAiReviewExhibit] = useState<MuseumExhibit | null>(null);
  const [aiRecord, setAiRecord] = useState<ExhibitAiEditRecord | null>(null);
  const [aiDraft, setAiDraft] = useState<AiDraftForm | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSaving, setAiSaving] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCuratorNotes, setAiCuratorNotes] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as OverviewPayload;
        setData(json);
        setMuseumContact(json.museumContactLink || "");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void loadOverview();
    }
  }, [authenticated, loadOverview]);

  const openEditor = (exhibit: MuseumExhibit) => {
    setEditError(null);
    setModelUploadError(null);
    setEditing(exhibit);
  };

  const generateAiEdit = async (
    exhibit: MuseumExhibit,
    notes?: string,
    draft?: AiDraftForm | null,
  ) => {
    setAiLoading(true);
    setAiError(null);
    try {
      const trimmedNotes = notes?.trim() || "";
      const res = await fetch(`/api/admin/exhibits/${exhibit.id}/ai-edit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: trimmedNotes || undefined,
          currentDraft: trimmedNotes && draft ? draft : undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        aiEdit?: ExhibitAiEditRecord;
        error?: string;
      };
      if (!res.ok || !json.aiEdit) {
        setAiError(json.error || "تعذر توليد التحرير بالذكاء الاصطناعي.");
        return;
      }
      const rec = json.aiEdit;
      setAiRecord(rec);
      setAiDraft({
        title: rec.aiTitle || rec.originalTitle,
        vision: rec.aiVision || rec.originalVision,
        challenges: rec.aiChallenges || rec.originalChallenges,
        lastingImpact: rec.aiLastingImpact || rec.originalLastingImpact,
        epitaph: rec.aiEpitaph || rec.originalEpitaph,
        excerpt: rec.aiExcerpt ?? rec.originalExcerpt ?? "",
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              aiEdits: { ...(prev.aiEdits ?? {}), [exhibit.id]: rec },
            }
          : prev,
      );
    } catch {
      setAiError("حدث خطأ أثناء الاتصال بمحرر الذكاء الاصطناعي.");
    } finally {
      setAiLoading(false);
    }
  };

  const openAiReview = (exhibit: MuseumExhibit) => {
    setAiReviewExhibit(exhibit);
    setAiError(null);
    setAiCuratorNotes("");
    const existing = data?.aiEdits?.[exhibit.id] ?? null;
    if (existing) {
      setAiRecord(existing);
      setAiDraft({
        title: existing.aiTitle || existing.originalTitle,
        vision: existing.aiVision || existing.originalVision,
        challenges: existing.aiChallenges || existing.originalChallenges,
        lastingImpact: existing.aiLastingImpact || existing.originalLastingImpact,
        epitaph: existing.aiEpitaph || existing.originalEpitaph,
        excerpt: existing.aiExcerpt ?? existing.originalExcerpt ?? "",
      });
    } else {
      setAiRecord(null);
      setAiDraft({
        title: exhibit.title,
        vision: exhibit.vision,
        challenges: exhibit.challenges,
        lastingImpact: exhibit.lastingImpact,
        epitaph: exhibit.epitaph,
        excerpt: exhibit.excerpt ?? "",
      });
      void generateAiEdit(exhibit);
    }
  };

  const saveAiReview = async (approve: boolean) => {
    if (!aiReviewExhibit || !aiDraft) return;
    setAiSaving(true);
    setAiError(null);
    try {
      const payload: Record<string, unknown> = {
        title: aiDraft.title,
        vision: aiDraft.vision,
        challenges: aiDraft.challenges,
        lastingImpact: aiDraft.lastingImpact,
        epitaph: aiDraft.epitaph,
        excerpt: aiDraft.excerpt.trim() || null,
      };
      if (approve) {
        payload.status = "approved";
      }
      const res = await fetch(`/api/admin/exhibits/${aiReviewExhibit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setAiError(json.error || "تعذر حفظ التحرير.");
        return;
      }
      setStatusMessage(
        approve
          ? "تم اعتماد التحرير ونشر الشاهد في المتحف."
          : "تم حفظ التعديلات على الشاهد (بانتظار النشر).",
      );
      setAiReviewExhibit(null);
      await loadOverview();
    } catch {
      setAiError("حدث خطأ أثناء حفظ التحرير.");
    } finally {
      setAiSaving(false);
    }
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setLoginError(json.error || "تعذر تسجيل الدخول.");
      return;
    }
    setPassword("");
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setData(null);
  };

  const patchExhibit = async (
    id: number,
    body: Record<string, unknown>,
    msg: string,
    fromModal = false,
  ) => {
    setStatusMessage(null);
    if (fromModal) setEditError(null);
    const res = await fetch(`/api/admin/exhibits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      setStatusMessage(msg);
      setEditing(null);
      await loadOverview();
    } else if (fromModal) {
      setEditError(json.error || "تعذر حفظ التعديلات.");
    } else {
      setStatusMessage(json.error || "تعذر تحديث الشاهد.");
    }
  };

  const handleModelUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editing) return;
    setModelUploadError(null);

    if (!file.name.toLowerCase().endsWith(".glb")) {
      setModelUploadError("يرجى اختيار ملف بصيغة GLB فقط.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setModelUploadError("حجم المجسم يتجاوز الحد المسموح (١٥ ميغابايت).");
      return;
    }

    setUploadingModel(true);
    try {
      const formData = new FormData();
      formData.append("kind", "model");
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setModelUploadError(json.error || "تعذر رفع ملف المجسم.");
      } else {
        setEditing((prev) => (prev ? { ...prev, artifactModelUrl: json.url ?? null } : prev));
      }
    } catch {
      setModelUploadError("حدث خطأ أثناء رفع ملف المجسم.");
    } finally {
      setUploadingModel(false);
    }
  };

  const deleteExhibitItem = async (id: number) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الشاهد نهائيا؟")) return;
    const res = await fetch(`/api/admin/exhibits/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMessage("تم حذف الشاهد.");
      await loadOverview();
    }
  };

  const patchNote = async (id: number, status: "approved" | "rejected") => {
    const res = await fetch(`/api/admin/guestbook/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setStatusMessage("تم تحديث حالة الرسالة في دفتر الزوار.");
      await loadOverview();
    }
  };

  const deleteNote = async (id: number) => {
    const res = await fetch(`/api/admin/guestbook/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMessage("تم حذف الرسالة.");
      await loadOverview();
    }
  };

  const saveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ museumContactLink: museumContact }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMessage(json.error || "تعذر حفظ الإعدادات.");
      return;
    }
    setStatusMessage("تم حفظ رابط تواصل المتحف بنجاح.");
    await loadOverview();
  };

  if (!authenticated) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 sm:px-[5%]">
        <div className="rounded-[2px] border border-[var(--rule-strong)] border-t-2 border-t-[#12294D] bg-[var(--bg-paper)] p-8">
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#12294D]">
            <span className="h-px w-5 bg-[#1F4785]" aria-hidden="true" />
            <span>أمانة المتحف</span>
          </div>
          <h1 className="font-display mt-3 text-3xl leading-[1.35] text-[var(--ink)]">
            دخول المشرف
          </h1>

          {!adminConfigured ? (
            <p className="mt-4 rounded-[2px] border border-[#1F4785]/45 bg-[var(--bg-tint)] p-4 text-xs leading-relaxed text-[var(--ink)]">
              لم يتم تعيين متغير البيئة{" "}
              <code
                dir="ltr"
                className="mx-0.5 inline-block rounded-[2px] border border-[var(--rule)] bg-[var(--bg-paper)] px-1.5 py-0.5 text-[11px] font-medium text-[#12294D]"
              >
                ADMIN_PASSWORD
              </code>{" "}
              بعد. أضفه في إعدادات Vercel أو ملف البيئة لتفعيل لوحة الإدارة.
            </p>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-xs text-[var(--ink-secondary)]">
                  كلمة مرور أمانة المتحف
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm text-[var(--ink)]"
                />
              </div>
              {loginError && <p className="text-xs text-[#0F141C] font-semibold">{loginError}</p>}
              <button
                type="submit"
                className="w-full rounded-[2px] border border-[#12294D] bg-[#12294D] py-2.5 text-sm font-medium text-[#F8FAFC] transition hover:border-[#12294D] hover:bg-[#12294D]"
              >
                دخول
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[var(--rule)] pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] transition hover:text-[#12294D]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة إلى القاعة</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const pendingExhibits = data?.exhibits.filter((e) => e.status === "pending") ?? [];
  const approvedExhibits = data?.exhibits.filter((e) => e.status === "approved") ?? [];
  const pendingNotes = data?.guestbookNotes.filter((n) => n.status === "pending") ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-[5%]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#12294D] pb-6">
        <div>
          <p className="flex items-center gap-2.5 text-xs font-medium text-[#12294D]">
            <span className="h-px w-5 bg-[#1F4785]" aria-hidden="true" />
            <span>لوحة أمين المتحف</span>
          </p>
          <h1 className="font-display mt-2 text-4xl leading-[1.35] text-[var(--ink)]">
            إدارة الأرشيف والمجسمات
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] transition hover:border-[#12294D] hover:bg-[#12294D] hover:text-[#F8FAFC]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      {data && !data.dbConfigured && (
        <div className="mt-6 rounded-[2px] border border-[#1F4785]/40 bg-[var(--bg-tint)] p-4 text-xs leading-relaxed text-[var(--ink)]">
          قاعدة بيانات Neon Postgres (
          <code
            dir="ltr"
            className="mx-0.5 inline-block rounded-[2px] border border-[var(--rule)] bg-[var(--bg-paper)] px-1.5 py-0.5 text-[11px] font-medium text-[#12294D]"
          >
            DATABASE_URL
          </code>
          ) غير مرتبطة بعد. بعد ربطها وتشغيل{" "}
          <code
            dir="ltr"
            className="mx-0.5 inline-block rounded-[2px] border border-[var(--rule)] bg-[var(--bg-paper)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink)]"
          >
            npm run db:push && npm run db:seed
          </code>{" "}
          ستظهر جميع المساهمات هنا.
        </div>
      )}

      {statusMessage && (
        <div className="mt-5 rounded-[2px] border border-[#12294D]/40 bg-[var(--bg-tint)] px-4 py-3 text-xs font-medium text-[var(--ink)]">
          {statusMessage}
        </div>
      )}

      {/* Architectural Underline Tabs */}
      <div className="mt-7 flex flex-wrap gap-6 border-b border-[var(--rule)]">
        {(
          [
            {
              id: "pending",
              label: "بانتظار المراجعة",
              count: toArabicDigits(pendingExhibits.length),
            },
            {
              id: "approved",
              label: "المنشورة",
              count: toArabicDigits(approvedExhibits.length),
            },
            {
              id: "guestbook",
              label: "دفتر الزوار",
              count: `${toArabicDigits(pendingNotes.length)} جديد`,
            },
            { id: "settings", label: "إعدادات المتحف", count: null },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`relative pb-3 text-xs font-medium transition ${
              tab === item.id
                ? "text-[var(--ink)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            <span>{item.label}</span>
            {item.count !== null && (
              <span className="text-[#1F4785]">
                {" "}
                (<span className="arabic-num">{item.count}</span>)
              </span>
            )}
            {tab === item.id && (
              <span
                className="absolute inset-x-0 -bottom-px h-[2px] bg-[#12294D]"
                aria-hidden="true"
              />
            )}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <p className="mt-10 text-sm text-[var(--ink-muted)]">جاري تحميل البيانات...</p>
      ) : (
        <div className="mt-8">
          {tab === "pending" && (
            <div className="space-y-4">
              {pendingExhibits.length === 0 ? (
                <p className="rounded-[2px] border border-dashed border-[var(--rule-strong)] p-8 text-center text-sm text-[var(--ink-muted)]">
                  لا توجد مساهمات بانتظار المراجعة حاليا.
                </p>
              ) : (
                pendingExhibits.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <span className="text-xs text-[#12294D]">
                          {getWingName(item.wing)} / {item.city} /{" "}
                          <span className="arabic-num">{toArabicDigits(item.year)}</span>
                        </span>
                        <h2 className="font-display mt-1 text-2xl text-[var(--ink)]">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs text-[var(--ink-muted)]">
                          {item.authorName || "مجهول الهوية"} / {formatArabicDate(item.createdAt)} /{" "}
                          {item.artifactModelUrl
                            ? "مجسم GLB مخصص"
                            : item.sculptureKey === "stained-glass-ray"
                              ? "جدارية زجاجية ثلاثية الأبعاد (القديسة راي)"
                              : `قالب احتياطي: ${getSculptureInfo(item.sculptureKey).name}`}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openAiReview(item)}
                          className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#12294D] bg-[#EDF0F4] px-3.5 py-1.5 text-xs font-semibold text-[#12294D] transition hover:bg-[#12294D] hover:text-[#F8FAFC]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>
                            {data?.aiEdits?.[item.id]
                              ? "مراجعة تحرير الذكاء الاصطناعي"
                              : "تحرير بالذكاء الاصطناعي"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void patchExhibit(item.id, { status: "approved" }, "تم نشر الشاهد.")
                          }
                          className="inline-flex items-center gap-1 rounded-[2px] border border-[#12294D] bg-[#12294D] px-4 py-1.5 text-xs font-medium text-[#F8FAFC] transition hover:border-[#12294D] hover:bg-[#12294D]"
                        >
                          <Check className="h-3.5 w-3.5 text-[#D9E4F5]" />
                          <span>اعتماد ونشر</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(item)}
                          className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs text-[var(--ink)] transition hover:border-[#1F4785]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>تعديل وإدارة المجسم</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void patchExhibit(item.id, { status: "rejected" }, "تم رفض المساهمة.")
                          }
                          className="inline-flex items-center gap-1 rounded-[2px] border border-[#0F141C]/35 px-3.5 py-1.5 text-xs text-[#0F141C] font-semibold transition hover:bg-[#E1E6EE]"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>رفض</span>
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {item.vision}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "approved" && (
            <div className="space-y-4">
              {approvedExhibits.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] p-5"
                >
                  <div className="flex items-center gap-4">
                    <span className="arabic-num inline-flex h-12 w-14 shrink-0 items-center justify-center rounded-[2px] border border-[#1F4785]/45 bg-[#12294D] text-lg text-[#D9E4F5]">
                      {formatAccession(item.accessionNumber ?? item.id)}
                    </span>
                    <div>
                      <p className="text-xs text-[#12294D]">
                        {getWingName(item.wing)} / {item.city}
                      </p>
                      <h2 className="font-display mt-0.5 text-2xl text-[var(--ink)]">{item.title}</h2>
                      <p className="mt-1 flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                        <Box className="h-3.5 w-3.5 text-[#1F4785]" />
                        <span>
                          {item.artifactModelUrl
                            ? "مجسم ثلاثي الأبعاد مخصص (.glb)"
                            : item.sculptureKey === "stained-glass-ray"
                              ? "جدارية زجاجية ثلاثية الأبعاد (القديسة راي)"
                              : `قالب احتياطي: ${getSculptureInfo(item.sculptureKey).name}`}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void patchExhibit(
                          item.id,
                          { featured: !item.featured },
                          item.featured ? "أزيل من القاعة الرئيسية." : "أبرز في القاعة الرئيسية.",
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-[2px] border px-3.5 py-1.5 text-xs transition ${
                        item.featured
                          ? "border-[#12294D] bg-[#12294D] text-[#D9E4F5]"
                          : "border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:border-[#1F4785]"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                      <span>{item.featured ? "بارز في القاعة" : "إبراز في القاعة"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openAiReview(item)}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[#12294D]/45 bg-[#EDF0F4] px-3 py-1.5 text-xs font-medium text-[#12294D] transition hover:bg-[#12294D] hover:text-[#F8FAFC]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>مراجعة AI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditor(item)}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs text-[var(--ink)] transition hover:border-[#1F4785]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>تعديل / 3D</span>
                    </button>
                    <Link
                      href={`/exhibit/${item.slug}`}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--rule-strong)] px-3.5 py-1.5 text-xs text-[var(--ink)] transition hover:border-[#12294D]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>عرض</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => void deleteExhibitItem(item.id)}
                      aria-label={`حذف ${item.title}`}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[#0F141C]/35 px-3 py-1.5 text-xs text-[#0F141C] font-semibold transition hover:bg-[#E1E6EE]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "guestbook" && (
            <div className="space-y-3">
              {data?.guestbookNotes.length === 0 ? (
                <p className="rounded-[2px] border border-dashed border-[var(--rule-strong)] p-8 text-center text-sm text-[var(--ink-muted)]">
                  لا توجد رسائل في دفتر الزوار بعد.
                </p>
              ) : (
                data?.guestbookNotes.map((note) => (
                  <div
                    key={note.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] p-4"
                  >
                    <div>
                      <p className="text-xs text-[#12294D]">
                        على شاهد: {note.exhibitTitle} / الحالة:{" "}
                        {note.status === "approved"
                          ? "منشورة"
                          : note.status === "rejected"
                            ? "مرفوضة"
                            : "بانتظار المراجعة"}
                      </p>
                      <p className="mt-1 text-sm text-[var(--ink)]">{note.message}</p>
                      <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{note.visitorName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {note.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => void patchNote(note.id, "approved")}
                          className="rounded-[2px] border border-[#12294D] bg-[#12294D] px-3.5 py-1.5 text-xs text-[#F8FAFC] transition hover:border-[#12294D] hover:bg-[#12294D]"
                        >
                          نشر
                        </button>
                      )}
                      {note.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => void patchNote(note.id, "rejected")}
                          className="rounded-[2px] border border-[var(--rule-strong)] px-3.5 py-1.5 text-xs text-[var(--ink)] transition hover:border-[#12294D]"
                        >
                          إخفاء
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void deleteNote(note.id)}
                        aria-label="حذف الرسالة"
                        className="rounded-[2px] border border-[#0F141C]/35 p-1.5 text-[#0F141C] font-semibold transition hover:bg-[#E1E6EE]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "settings" && (
            <form
              onSubmit={saveSettings}
              className="max-w-xl space-y-4 rounded-[2px] border border-[var(--rule-strong)] border-t-2 border-t-[#12294D] bg-[var(--bg-paper)] p-6"
            >
              <h2 className="font-display text-2xl text-[var(--ink)]">
                رابط التواصل الخاص بالمتحف
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                يظهر هذا الرابط في صفحة عن المتحف عبر زر تواصل.
              </p>
              <input
                type="text"
                dir="ltr"
                value={museumContact}
                onChange={(e) => setMuseumContact(e.target.value)}
                placeholder="mailto:hello@muthaf.iq"
                className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 text-left text-sm"
              />
              <button
                type="submit"
                className="rounded-[2px] border border-[#12294D] bg-[#12294D] px-6 py-2 text-xs font-medium text-[#F8FAFC] transition hover:border-[#12294D] hover:bg-[#12294D]"
              >
                حفظ الإعدادات
              </button>
            </form>
          )}
        </div>
      )}

      {/* Side-by-Side Original vs. AI Edit Review Modal */}
      {aiReviewExhibit && aiDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-[2px] border border-[var(--rule-strong)] border-t-2 border-t-[#12294D] bg-[var(--bg-paper)] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#12294D]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>مراجعة التحرير اللغوي بالذكاء الاصطناعي — مقارنة مع النص الأصلي</span>
                </p>
                <h2 className="font-display mt-1 text-2xl text-[var(--ink)]">
                  {aiRecord?.originalTitle || aiReviewExhibit.title}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void generateAiEdit(aiReviewExhibit)}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[#12294D] transition hover:border-[#12294D] disabled:opacity-50"
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" />
                  )}
                  <span>{aiLoading ? "جاري التحرير..." : "إعادة التحرير بالذكاء الاصطناعي"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAiReviewExhibit(null)}
                  aria-label="إغلاق"
                  className="rounded-[2px] border border-[var(--rule)] p-1.5 text-[var(--ink-muted)] hover:border-[#12294D] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {aiRecord?.aiNotes && (
              <div className="mt-4 border-r-[3px] border-[#12294D] bg-[#EDF0F4] px-4 py-3 text-xs leading-relaxed text-[#12294D]">
                <span className="font-semibold">ملاحظة المحرر الذكي: </span>
                <span>{aiRecord.aiNotes}</span>
                {aiRecord.model && (
                  <span className="mr-2 text-[10px] text-[#5D687A]" dir="ltr">
                    ({aiRecord.model})
                  </span>
                )}
              </div>
            )}

            {aiError && (
              <p className="mt-4 rounded-[2px] border border-[#0F141C]/35 bg-[#E1E6EE] px-4 py-2.5 text-xs font-semibold text-[#0F141C]">
                {aiError}
              </p>
            )}

            {/* Curator Instructions to AI Agent */}
            <div className="mt-4 rounded-[2px] border border-[#12294D]/35 bg-[#EDF0F4]/60 p-4">
              <label className="block text-xs font-semibold text-[#12294D]">
                توجيهات أو ملاحظات للمحرر الذكي (اختياري)
              </label>
              <p className="mt-0.5 text-[11px] text-[#5D687A]">
                اطلب منه التوسع في فقرة معينة، أو الحفاظ على تعبير معين، أو تغيير العنوان أو النبرة.
              </p>
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-stretch">
                <textarea
                  rows={2}
                  value={aiCuratorNotes}
                  onChange={(e) => setAiCuratorNotes(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !aiLoading && aiCuratorNotes.trim()) {
                      e.preventDefault();
                      void generateAiEdit(aiReviewExhibit, aiCuratorNotes, aiDraft);
                    }
                  }}
                  placeholder="مثال: فصّل أكثر في قسم الأثر الباقي، وحافظ على العبارة الإنجليزية كما هي..."
                  className="flex-1 resize-none rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-3 py-2 text-xs leading-relaxed text-[#0F141C]"
                />
                <button
                  type="button"
                  disabled={aiLoading || !aiCuratorNotes.trim()}
                  onClick={() => void generateAiEdit(aiReviewExhibit, aiCuratorNotes, aiDraft)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[2px] border border-[#12294D] bg-[#12294D] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785] disabled:opacity-50"
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-[#D9E4F5]" />
                  )}
                  <span>{aiLoading ? "جاري التعديل..." : "تطبيق الملاحظات"}</span>
                </button>
              </div>
            </div>

            {aiLoading && !aiRecord ? (
              <div className="my-12 flex flex-col items-center justify-center gap-3 text-sm text-[#12294D]">
                <Loader2 className="h-6 w-6 animate-spin" />
                <p>يقوم المحرر الذكي الآن بمراجعة المساهمة وتنقيحها مع الحفاظ على روحها الأصلية...</p>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Right Column (RTL): Original Submission (Read-Only) */}
                <div className="space-y-4 rounded-[2px] border border-[var(--rule-strong)] bg-[#EDF0F4]/70 p-5 text-sm">
                  <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2.5">
                    <h3 className="text-xs font-bold text-[#0F141C]">
                      النص الأصلي (كما أرسله المساهم)
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setAiDraft({
                          title: aiRecord?.originalTitle || aiReviewExhibit.title,
                          vision: aiRecord?.originalVision || aiReviewExhibit.vision,
                          challenges: aiRecord?.originalChallenges || aiReviewExhibit.challenges,
                          lastingImpact:
                            aiRecord?.originalLastingImpact || aiReviewExhibit.lastingImpact,
                          epitaph: aiRecord?.originalEpitaph || aiReviewExhibit.epitaph,
                          excerpt: aiRecord?.originalExcerpt ?? aiReviewExhibit.excerpt ?? "",
                        })
                      }
                      className="text-[11px] font-medium text-[#12294D] underline underline-offset-2 hover:text-[#1F4785]"
                    >
                      نسخ الأصل إلى المحرر
                    </button>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#5D687A]">العنوان</p>
                    <p className="mt-1 font-display text-lg text-[#0F141C]">
                      {aiRecord?.originalTitle || aiReviewExhibit.title}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#5D687A]">١. الرؤية</p>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[#333D4D]">
                      {aiRecord?.originalVision || aiReviewExhibit.vision}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#5D687A]">٢. التحديات</p>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[#333D4D]">
                      {aiRecord?.originalChallenges || aiReviewExhibit.challenges}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#5D687A]">٣. الأثر الباقي</p>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[#333D4D]">
                      {aiRecord?.originalLastingImpact || aiReviewExhibit.lastingImpact}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#5D687A]">العبارة الختامية</p>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[#333D4D]">
                      {aiRecord?.originalEpitaph || aiReviewExhibit.epitaph}
                    </p>
                  </div>

                  {(aiRecord?.originalExcerpt || aiReviewExhibit.excerpt) && (
                    <div>
                      <p className="text-[11px] font-semibold text-[#5D687A]">المقتطف</p>
                      <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[#333D4D]">
                        {aiRecord?.originalExcerpt ?? aiReviewExhibit.excerpt}
                      </p>
                    </div>
                  )}
                </div>

                {/* Left Column (RTL): Editable AI Version */}
                <div className="space-y-4 rounded-[2px] border border-[#12294D]/40 bg-[var(--bg-paper)] p-5 text-sm">
                  <div className="flex items-center justify-between border-b border-[var(--rule)] pb-2.5">
                    <h3 className="text-xs font-bold text-[#12294D]">
                      التحرير المقترح (قابل للتعديل قبل الاعتماد)
                    </h3>
                    {aiLoading && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#12294D]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>جاري التحديث...</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#5D687A]">
                      العنوان
                    </label>
                    <input
                      type="text"
                      value={aiDraft.title}
                      onChange={(e) => setAiDraft({ ...aiDraft, title: e.target.value })}
                      className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[#0F141C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#5D687A]">
                      ١. الرؤية
                    </label>
                    <textarea
                      rows={4}
                      value={aiDraft.vision}
                      onChange={(e) => setAiDraft({ ...aiDraft, vision: e.target.value })}
                      className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[#0F141C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#5D687A]">
                      ٢. التحديات
                    </label>
                    <textarea
                      rows={4}
                      value={aiDraft.challenges}
                      onChange={(e) => setAiDraft({ ...aiDraft, challenges: e.target.value })}
                      className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[#0F141C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#5D687A]">
                      ٣. الأثر الباقي
                    </label>
                    <textarea
                      rows={4}
                      value={aiDraft.lastingImpact}
                      onChange={(e) => setAiDraft({ ...aiDraft, lastingImpact: e.target.value })}
                      className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[#0F141C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#5D687A]">
                      العبارة الختامية
                    </label>
                    <input
                      type="text"
                      value={aiDraft.epitaph}
                      onChange={(e) => setAiDraft({ ...aiDraft, epitaph: e.target.value })}
                      className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[#0F141C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#5D687A]">
                      المقتطف (اختياري)
                    </label>
                    <textarea
                      rows={2}
                      value={aiDraft.excerpt}
                      onChange={(e) => setAiDraft({ ...aiDraft, excerpt: e.target.value })}
                      className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[#0F141C]"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--rule)] pt-4">
              <button
                type="button"
                onClick={() => setAiReviewExhibit(null)}
                className="rounded-[2px] border border-[var(--rule-strong)] px-4 py-2 text-xs text-[var(--ink)]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={aiSaving || aiLoading}
                onClick={() => void saveAiReview(false)}
                className="rounded-[2px] border border-[#12294D] bg-[#EDF0F4] px-5 py-2 text-xs font-semibold text-[#12294D] transition hover:bg-[#D9E4F5] disabled:opacity-50"
              >
                {aiSaving ? "جاري الحفظ..." : "حفظ التعديلات فقط"}
              </button>
              <button
                type="button"
                disabled={aiSaving || aiLoading}
                onClick={() => void saveAiReview(true)}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#12294D] bg-[#12294D] px-6 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#1F4785] disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5 text-[#D9E4F5]" />
                <span>{aiSaving ? "جاري الاعتماد..." : "اعتماد ونشر التحرير"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Curator Edit Modal with Bespoke 3D Artifact (.glb) Management */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2px] border border-[var(--rule-strong)] border-t-2 border-t-[#12294D] bg-[var(--bg-paper)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
              <h2 className="font-display text-2xl text-[var(--ink)]">تعديل: {editing.title}</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="إغلاق"
                className="rounded-[2px] border border-[var(--rule)] p-1.5 text-[var(--ink-muted)] hover:border-[#12294D] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                  عنوان المحاولة
                </label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3.5 py-2"
                  placeholder="العنوان"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                    الجناح
                  </label>
                  <select
                    value={editing.wing}
                    onChange={(e) => setEditing({ ...editing, wing: e.target.value as WingId })}
                    className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3 py-2"
                  >
                    {WINGS.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                    المجسم الاحتياطي (في حال عدم رفع GLB)
                  </label>
                  <select
                    value={editing.sculptureKey}
                    onChange={(e) =>
                      setEditing({ ...editing, sculptureKey: e.target.value as SculptureKey })
                    }
                    className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3 py-2"
                  >
                    {SCULPTURES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bespoke 3D Artifact (.glb) Section */}
              <div className="space-y-3 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-tint)]/55 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">
                      المجسم ثلاثي الأبعاد المخصص (GLB)
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      ارفع ملف بصيغة .glb (حد أقصى ١٥ ميغابايت) أو ألصق رابطا مباشرا للنموذج.
                    </p>
                  </div>
                  {editing.artifactModelUrl && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, artifactModelUrl: null })}
                      className="rounded-[2px] border border-[#0F141C]/35 px-2.5 py-1 text-[11px] text-[#0F141C] font-semibold hover:bg-[#E1E6EE]"
                    >
                      إزالة المجسم
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition hover:border-[#12294D]">
                    {uploadingModel ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#12294D]" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#1F4785]" />
                    )}
                    <span>{uploadingModel ? "جاري رفع الملف..." : "رفع ملف .glb"}</span>
                    <input
                      type="file"
                      accept=".glb,model/gltf-binary"
                      onChange={handleModelUpload}
                      disabled={uploadingModel}
                      className="sr-only"
                    />
                  </label>
                  {editing.artifactModelUrl && (
                    <span className="text-[11px] font-medium text-[#12294D]">
                      تم ربط مجسم مخصص
                    </span>
                  )}
                </div>

                {modelUploadError && <p className="text-xs text-[#0F141C] font-semibold">{modelUploadError}</p>}

                <div>
                  <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                    رابط المجسم (artifactModelUrl)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editing.artifactModelUrl ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, artifactModelUrl: e.target.value })
                    }
                    placeholder="https://...blob.vercel-storage.com/models/...glb أو /models/custom.glb"
                    className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-3 py-2 text-left text-xs text-[var(--ink)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-[var(--ink-muted)]">
                    وصف الخامة على اللوحة (materialCaption)
                  </label>
                  <input
                    type="text"
                    value={editing.materialCaption}
                    onChange={(e) =>
                      setEditing({ ...editing, materialCaption: e.target.value })
                    }
                    placeholder="مثال: حجر جيري أبيض مصقول، معدن رمادي، وخزف لازوردي"
                    className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                  ١. الرؤية
                </label>
                <textarea
                  rows={3}
                  value={editing.vision}
                  onChange={(e) => setEditing({ ...editing, vision: e.target.value })}
                  className="w-full resize-none rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                  ٢. التحديات
                </label>
                <textarea
                  rows={3}
                  value={editing.challenges}
                  onChange={(e) => setEditing({ ...editing, challenges: e.target.value })}
                  className="w-full resize-none rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                  ٣. الأثر الباقي
                </label>
                <textarea
                  rows={3}
                  value={editing.lastingImpact}
                  onChange={(e) => setEditing({ ...editing, lastingImpact: e.target.value })}
                  className="w-full resize-none rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                  رابط التواصل
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editing.contactLink ?? ""}
                  onChange={(e) => setEditing({ ...editing, contactLink: e.target.value })}
                  placeholder="https://t.me/username"
                  className="w-full rounded-[2px] border border-[var(--rule-strong)] bg-[var(--bg-canvas)] px-3.5 py-2 text-left"
                />
              </div>

              {editError && (
                <p className="rounded-[2px] border border-[#0F141C]/35 bg-[#E1E6EE] px-3 py-2 text-xs text-[#0F141C] font-semibold">
                  {editError}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-[var(--rule)] pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-[2px] border border-[var(--rule-strong)] px-5 py-2 text-xs text-[var(--ink)]"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void patchExhibit(
                      editing.id,
                      {
                        title: editing.title,
                        wing: editing.wing,
                        sculptureKey: editing.sculptureKey,
                        artifactModelUrl: editing.artifactModelUrl?.trim() || null,
                        materialCaption: editing.materialCaption,
                        vision: editing.vision,
                        challenges: editing.challenges,
                        lastingImpact: editing.lastingImpact,
                        contactLink: editing.contactLink || null,
                      },
                      "تم حفظ تعديلات الشاهد.",
                      true,
                    )
                  }
                  className="rounded-[2px] border border-[#12294D] bg-[#12294D] px-6 py-2 text-xs font-medium text-[#F8FAFC] transition hover:border-[#12294D] hover:bg-[#12294D]"
                >
                  حفظ التغييرات
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
