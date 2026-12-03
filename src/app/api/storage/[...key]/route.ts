import { NextResponse } from "next/server";
import { getFromNeonStorage, isNeonStorageConfigured } from "@/lib/neon-services";

const SAFE_KEY_RE = /^(artifacts|models)\/[a-zA-Z0-9._-]+$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  if (!isNeonStorageConfigured()) {
    return NextResponse.json(
      { error: "Neon Object Storage is not configured." },
      { status: 503 },
    );
  }

  const { key } = await context.params;
  const joinedKey = key.join("/");

  if (!joinedKey || joinedKey.includes("..") || !SAFE_KEY_RE.test(joinedKey)) {
    return NextResponse.json({ error: "Invalid storage key." }, { status: 400 });
  }

  try {
    const object = await getFromNeonStorage(joinedKey);
    if (!object.Body) {
      return NextResponse.json({ error: "Object not found." }, { status: 404 });
    }

    const bytes = await object.Body.transformToByteArray();
    const contentType =
      object.ContentType ||
      (joinedKey.endsWith(".glb") ? "model/gltf-binary" : "application/octet-stream");

    return new Response(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    const errName = (error as { name?: string; Code?: string })?.name;
    const errCode = (error as { Code?: string })?.Code;
    const statusCode = (error as { $metadata?: { httpStatusCode?: number } })?.$metadata
      ?.httpStatusCode;
    if (errName === "NoSuchKey" || errName === "NotFound" || errCode === "NoSuchKey" || statusCode === 404) {
      return NextResponse.json({ error: "Object not found." }, { status: 404 });
    }
    console.error("Neon Object Storage read failed:", error);
    return NextResponse.json(
      { error: "Failed to read object from storage." },
      { status: 500 },
    );
  }
}
