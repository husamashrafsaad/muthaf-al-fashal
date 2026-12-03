import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isNeonStorageConfigured, uploadToNeonStorage } from "@/lib/neon-services";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_MODEL_BYTES = 15 * 1024 * 1024;

export async function POST(request: Request) {
  const queryKind = new URL(request.url).searchParams.get("kind")?.trim();
  if (queryKind === "model" && !(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح بالوصول." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "تعذر قراءة الملف المرفوع." }, { status: 400 });
  }

  const formKind = formData.get("kind");
  const rawKind =
    typeof formKind === "string" && formKind.trim()
      ? formKind.trim()
      : queryKind || "image";

  if (rawKind !== "image" && rawKind !== "model") {
    return NextResponse.json({ error: "نوع الرفع غير مدعوم." }, { status: 400 });
  }

  if (rawKind === "model" && !(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح بالوصول." }, { status: 401 });
  }

  const useNeonStorage = isNeonStorageConfigured();
  const useVercelBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());

  if (!useNeonStorage && !useVercelBlob) {
    return NextResponse.json(
      {
        error:
          rawKind === "model"
            ? "خدمة رفع المجسمات غير مفعلة بعد. أضف إعدادات Neon Object Storage أو BLOB_READ_WRITE_TOKEN لتفعيل رفع ملفات GLB."
            : "خدمة رفع الصور غير مفعلة بعد. أضف إعدادات Neon Object Storage أو BLOB_READ_WRITE_TOKEN لتفعيل رفع صور الأثر.",
      },
      { status: 503 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        error:
          rawKind === "model"
            ? "يرجى اختيار ملف مجسم ثلاثي الأبعاد بصيغة GLB."
            : "يرجى اختيار صورة صالحة.",
      },
      { status: 400 },
    );
  }

  const randomSuffix = crypto.randomBytes(6).toString("hex");

  if (rawKind === "model") {
    const isGlbExt = file.name.toLowerCase().endsWith(".glb");
    const isAllowedModelMime =
      file.type === "model/gltf-binary" ||
      ((file.type === "application/octet-stream" || file.type === "") && isGlbExt);

    if (!isAllowedModelMime) {
      return NextResponse.json(
        { error: "الصيغة المدعومة للمجسمات هي GLB فقط." },
        { status: 400 },
      );
    }

    if (file.size > MAX_MODEL_BYTES) {
      return NextResponse.json(
        { error: "حجم المجسم يتجاوز الحد المسموح (١٥ ميغابايت)." },
        { status: 400 },
      );
    }

    const objectKey = `models/model-${Date.now()}-${randomSuffix}.glb`;
    if (useNeonStorage) {
      try {
        const buffer = new Uint8Array(await file.arrayBuffer());
        await uploadToNeonStorage(objectKey, buffer, "model/gltf-binary");
        return NextResponse.json(
          { url: `/api/storage/${objectKey}`, storage: "neon-object-storage" },
          { status: 201 },
        );
      } catch (error) {
        console.error("Neon Object Storage 3D model upload failed:", error);
        return NextResponse.json(
          { error: "تعذر رفع ملف المجسم إلى المخزن السحابي." },
          { status: 500 },
        );
      }
    }

    try {
      const blob = await put(objectKey, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: "model/gltf-binary",
      });
      return NextResponse.json({ url: blob.url, storage: "vercel-blob" }, { status: 201 });
    } catch (error) {
      console.error("Blob 3D model upload failed:", error);
      return NextResponse.json(
        { error: "تعذر رفع ملف المجسم إلى المخزن السحابي." },
        { status: 500 },
      );
    }
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "الصيغ المدعومة هي JPG وPNG وWebP فقط." },
      { status: 400 },
    );
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "حجم الصورة يتجاوز الحد المسموح (٤ ميغابايت)." },
      { status: 400 },
    );
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const objectKey = `artifacts/artifact-${Date.now()}-${randomSuffix}.${ext}`;

  if (useNeonStorage) {
    try {
      const buffer = new Uint8Array(await file.arrayBuffer());
      await uploadToNeonStorage(objectKey, buffer, file.type);
      return NextResponse.json(
        { url: `/api/storage/${objectKey}`, storage: "neon-object-storage" },
        { status: 201 },
      );
    } catch (error) {
      console.error("Neon Object Storage upload failed:", error);
      return NextResponse.json(
        { error: "تعذر رفع الصورة إلى المخزن السحابي." },
        { status: 500 },
      );
    }
  }

  try {
    const blob = await put(objectKey, file, {
      access: "public",
      addRandomSuffix: true,
    });
    return NextResponse.json({ url: blob.url, storage: "vercel-blob" }, { status: 201 });
  } catch (error) {
    console.error("Blob upload failed:", error);
    return NextResponse.json(
      { error: "تعذر رفع الصورة إلى المخزن السحابي." },
      { status: 500 },
    );
  }
}
