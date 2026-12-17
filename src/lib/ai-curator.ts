import { neon } from "@neondatabase/serverless";
import { ensureDatabaseSchema, isDatabaseConfigured } from "@/db";

export interface ExhibitAiEditRecord {
  exhibitId: number;
  originalTitle: string;
  originalVision: string;
  originalChallenges: string;
  originalLastingImpact: string;
  originalEpitaph: string;
  originalExcerpt: string | null;
  aiTitle: string | null;
  aiVision: string | null;
  aiChallenges: string | null;
  aiLastingImpact: string | null;
  aiEpitaph: string | null;
  aiExcerpt: string | null;
  aiNotes: string | null;
  model: string | null;
  updatedAt: string;
}

export interface OriginalExhibitText {
  title: string;
  vision: string;
  challenges: string;
  lastingImpact: string;
  epitaph: string;
  excerpt: string | null;
}

interface AiCuratorOutput {
  title: string;
  vision: string;
  challenges: string;
  lastingImpact: string;
  epitaph: string;
  excerpt: string | null;
  notes: string;
}

const DEFAULT_AI_GATEWAY_MODEL = "google/gemini-2.5-flash";

const CURATOR_SYSTEM_PROMPT = `أنت محرر لغوي وأمين أرشيف أدبي في «متحف الفشل» — مبادرة ثقافية عراقية مستقلة تحتفي بجرأة المحاولة وتخلد الدروس المكتسبة ("ملاذ لكل الأحلام التي لم تحقق ما طمحت إليه، هنا نحتفي بجرأة المحاولة، ونخلد الدروس المكتسبة").

مهمتك:
تنقيح وتحرير نص مساهمة مرسلة إلى المتحف ليلائم النبرة اللغوية الهادئة والرصينة والدافئة للمتحف، مع الحفاظ التام على نزاهة المساهمة وصدقها.

قواعد صارمة يجب الالتزام بها:
1. الحفاظ الكامل على الأمانة والجوهر: لا تخترع أي وقائع أو تواريخ أو أسماء أو دروس أو تفاصيل لم يذكرها صاحب المساهمة.
2. احترام الصوت الشخصي: حافظ على نبرة الكاتب ومشاعره وروحه الإنسانية. إذا احتوى النص على عبارة إنجليزية أو تعبير عراقي حميمي أو شعري، حافظ على روحه وأصالته ولا تمحُ شخصيته بلغة إنشائية جامدة.
3. النبرة المتحفية: فصحى معاصرة رصينة، هادئة، واضحة، ودافئة؛ تحترم المحاولة وتخلدها في النور بلا سخرية ولا وعظ ولا مبالغة درامية.
4. إصلاح الأخطاء الإملائية والنحوية وعلامات الترقيم وتحسين التدفق والجمل فقط بالقدر الذي يرفع جودة القراءة دون تغيير المعنى.
5. إذا كان حقل المقتطف (excerpt) فارغاً أو null، أعده null. لا تؤلف مقتطفاً من عندك.
6. حافظ على حدود الطول المعقولة: العنوان ≤ 120 حرفاً، العبارة الختامية (epitaph) ≤ 200 حرف.

أرجع كائن JSON صالحاً فقط بهذه المفاتيح بالضبط دون أي نص خارج JSON:
{
  "title": "العنوان المنقح",
  "vision": "نص الرؤية المنقح",
  "challenges": "نص التحديات المنقح",
  "lastingImpact": "نص الأثر الباقي المنقح",
  "epitaph": "العبارة الختامية المنقحة",
  "excerpt": "المقتطف المنقح أو null إذا كان الأصل فارغاً",
  "notes": "ملاحظة موجزة من جملة أو جملتين لأمين المتحف توضح أبرز التعديلات اللغوية وكيف تم الحفاظ على صوت الكاتب."
}`;

function mapRow(row: Record<string, unknown>): ExhibitAiEditRecord {
  const updated = row.updated_at;
  return {
    exhibitId: Number(row.exhibit_id),
    originalTitle: String(row.original_title ?? ""),
    originalVision: String(row.original_vision ?? ""),
    originalChallenges: String(row.original_challenges ?? ""),
    originalLastingImpact: String(row.original_lasting_impact ?? ""),
    originalEpitaph: String(row.original_epitaph ?? ""),
    originalExcerpt: row.original_excerpt != null ? String(row.original_excerpt) : null,
    aiTitle: row.ai_title != null ? String(row.ai_title) : null,
    aiVision: row.ai_vision != null ? String(row.ai_vision) : null,
    aiChallenges: row.ai_challenges != null ? String(row.ai_challenges) : null,
    aiLastingImpact: row.ai_lasting_impact != null ? String(row.ai_lasting_impact) : null,
    aiEpitaph: row.ai_epitaph != null ? String(row.ai_epitaph) : null,
    aiExcerpt: row.ai_excerpt != null ? String(row.ai_excerpt) : null,
    aiNotes: row.ai_notes != null ? String(row.ai_notes) : null,
    model: row.model != null ? String(row.model) : null,
    updatedAt:
      updated instanceof Date ? updated.toISOString() : String(updated ?? new Date().toISOString()),
  };
}

export async function getAllExhibitAiEdits(): Promise<Record<number, ExhibitAiEditRecord>> {
  if (!isDatabaseConfigured()) return {};
  await ensureDatabaseSchema();
  const sql = neon(process.env.DATABASE_URL!.trim());
  const rows = (await sql`SELECT * FROM "exhibit_ai_edits"`) as Record<string, unknown>[];
  const map: Record<number, ExhibitAiEditRecord> = {};
  for (const row of rows) {
    const rec = mapRow(row);
    map[rec.exhibitId] = rec;
  }
  return map;
}

export async function getExhibitAiEdit(exhibitId: number): Promise<ExhibitAiEditRecord | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureDatabaseSchema();
  const sql = neon(process.env.DATABASE_URL!.trim());
  const rows = (await sql`
    SELECT * FROM "exhibit_ai_edits" WHERE "exhibit_id" = ${exhibitId} LIMIT 1
  `) as Record<string, unknown>[];
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function runAiCuratorEdit(
  exhibitId: number,
  currentText: OriginalExhibitText,
  options?: {
    oidcTokenHeader?: string | null;
    curatorNotes?: string | null;
    currentDraft?: Partial<OriginalExhibitText> | null;
  },
): Promise<ExhibitAiEditRecord> {
  if (!isDatabaseConfigured()) {
    throw new Error("قاعدة البيانات غير مهيأة.");
  }
  await ensureDatabaseSchema();

  const oidcTokenHeader = options?.oidcTokenHeader ?? null;
  const curatorNotes = options?.curatorNotes?.trim() || "";
  const currentDraft = options?.currentDraft ?? null;

  // Always preserve the very first original submission text
  const existing = await getExhibitAiEdit(exhibitId);
  const original: OriginalExhibitText = existing
    ? {
        title: existing.originalTitle,
        vision: existing.originalVision,
        challenges: existing.originalChallenges,
        lastingImpact: existing.originalLastingImpact,
        epitaph: existing.originalEpitaph,
        excerpt: existing.originalExcerpt,
      }
    : currentText;

  const userPayload = JSON.stringify(
    {
      title: original.title,
      vision: original.vision,
      challenges: original.challenges,
      lastingImpact: original.lastingImpact,
      epitaph: original.epitaph,
      excerpt: original.excerpt || null,
    },
    null,
    2,
  );

  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  const draftSection = currentDraft
    ? `\n\nالمسودة الحالية قيد المراجعة:\n${JSON.stringify(
        {
          title: currentDraft.title ?? original.title,
          vision: currentDraft.vision ?? original.vision,
          challenges: currentDraft.challenges ?? original.challenges,
          lastingImpact: currentDraft.lastingImpact ?? original.lastingImpact,
          epitaph: currentDraft.epitaph ?? original.epitaph,
          excerpt: currentDraft.excerpt ?? original.excerpt ?? null,
        },
        null,
        2,
      )}`
    : "";
  const notesSection = curatorNotes
    ? `\n\nتوجيهات وملاحظات أمين المتحف للتعديل (نفذها بدقة مع الالتزام التام بصدق النص الأصلي):\n${curatorNotes}`
    : "";
  const userPrompt = `الرجاء تحرير هذه المساهمة لمتحف الفشل مع الحفاظ التام على أمانتها وجوهرها.\n\nالنص الأصلي من المساهم:\n${userPayload}${draftSection}${notesSection}`;

  let rawContent: string | undefined;
  let usedModel: string;

  if (geminiApiKey) {
    const primaryModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const candidateModels = Array.from(
      new Set([
        primaryModel,
        "gemini-3.5-flash",
        "gemini-3.1-flash-lite-preview",
        "gemini-2.5-flash-lite",
      ]),
    );

    const requestBody = JSON.stringify({
      systemInstruction: {
        parts: [{ text: CURATOR_SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json",
      },
    });

    let lastError = "";
    usedModel = primaryModel;

    for (const candidate of candidateModels) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidate)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: requestBody,
          },
        );

        if (response.ok) {
          const data = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          rawContent = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          usedModel = candidate;
          break;
        }

        const errText = await response.text().catch(() => "");
        lastError = `تعذر الاتصال بمحرر Gemini (${response.status}): ${errText.slice(0, 220)}`;

        // Retry once on transient 503/429 before falling back to next model
        if ((response.status === 503 || response.status === 429) && attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          continue;
        }
        break;
      }
      if (rawContent) break;
    }

    if (!rawContent) {
      throw new Error(lastError || "تعذر الاتصال بمحرر Gemini.");
    }
  } else {
    const authToken =
      process.env.AI_GATEWAY_API_KEY?.trim() ||
      oidcTokenHeader?.trim() ||
      process.env.VERCEL_OIDC_TOKEN?.trim();

    if (!authToken) {
      throw new Error(
        "لم يتم العثور على مفتاح الذكاء الاصطناعي (GEMINI_API_KEY أو AI_GATEWAY_API_KEY).",
      );
    }

    usedModel = process.env.AI_GATEWAY_MODEL?.trim() || DEFAULT_AI_GATEWAY_MODEL;

    const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        model: usedModel,
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: CURATOR_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(
        `تعذر الاتصال بمحرر الذكاء الاصطناعي (${response.status}): ${errText.slice(0, 200)}`,
      );
    }

    const completion = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    rawContent = completion.choices?.[0]?.message?.content?.trim();
  }

  if (!rawContent) {
    throw new Error("أعاد محرر الذكاء الاصطناعي استجابة فارغة.");
  }

  const cleanedJson = rawContent
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: Partial<AiCuratorOutput>;
  try {
    parsed = JSON.parse(cleanedJson) as Partial<AiCuratorOutput>;
  } catch {
    throw new Error("تعذر تحليل مخرجات محرر الذكاء الاصطناعي.");
  }

  const aiTitle = String(parsed.title || original.title).trim().slice(0, 120);
  const aiVision = String(parsed.vision || original.vision).trim().slice(0, 4000);
  const aiChallenges = String(parsed.challenges || original.challenges).trim().slice(0, 4000);
  const aiLastingImpact = String(parsed.lastingImpact || original.lastingImpact).trim().slice(0, 4000);
  const aiEpitaph = String(parsed.epitaph || original.epitaph).trim().slice(0, 240);
  const aiExcerpt = original.excerpt
    ? String(parsed.excerpt ?? original.excerpt).trim().slice(0, 2500) || null
    : null;
  const aiNotes = String(parsed.notes || "تم تنقيح الصياغة اللغوية مع الحفاظ على المعنى الأصلي.").trim();

  const sql = neon(process.env.DATABASE_URL!.trim());
  const rows = (await sql`
    INSERT INTO "exhibit_ai_edits" (
      "exhibit_id",
      "original_title",
      "original_vision",
      "original_challenges",
      "original_lasting_impact",
      "original_epitaph",
      "original_excerpt",
      "ai_title",
      "ai_vision",
      "ai_challenges",
      "ai_lasting_impact",
      "ai_epitaph",
      "ai_excerpt",
      "ai_notes",
      "model",
      "updated_at"
    ) VALUES (
      ${exhibitId},
      ${original.title},
      ${original.vision},
      ${original.challenges},
      ${original.lastingImpact},
      ${original.epitaph},
      ${original.excerpt},
      ${aiTitle},
      ${aiVision},
      ${aiChallenges},
      ${aiLastingImpact},
      ${aiEpitaph},
      ${aiExcerpt},
      ${aiNotes},
      ${usedModel},
      now()
    )
    ON CONFLICT ("exhibit_id") DO UPDATE SET
      "ai_title" = EXCLUDED."ai_title",
      "ai_vision" = EXCLUDED."ai_vision",
      "ai_challenges" = EXCLUDED."ai_challenges",
      "ai_lasting_impact" = EXCLUDED."ai_lasting_impact",
      "ai_epitaph" = EXCLUDED."ai_epitaph",
      "ai_excerpt" = EXCLUDED."ai_excerpt",
      "ai_notes" = EXCLUDED."ai_notes",
      "model" = EXCLUDED."model",
      "updated_at" = now()
    RETURNING *
  `) as Record<string, unknown>[];

  return mapRow(rows[0]);
}
