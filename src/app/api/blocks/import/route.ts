import { NextResponse } from "next/server";
import { extractDataFieldsFromHtml, sanitizeHtml } from "@/lib/sanitize";
import { CORS_HEADERS, isAuthorizedImport } from "@/lib/server/cors";
import { addCustomBlock } from "@/lib/server/db";
import { translateFields } from "@/lib/server/translate";
import type { CustomBlockCategory, CustomChromeBlock } from "@/types/studio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES = new Set<CustomBlockCategory>([
  "hero",
  "features",
  "pricing",
  "testimonials",
  "cta",
  "footer",
  "custom",
]);

function extractDomain(sourceUrl: string): string {
  if (!sourceUrl) return "chrome-import";
  try {
    return new URL(sourceUrl).hostname.replace(/^www\./, "");
  } catch {
    return sourceUrl.replace(/^https?:\/\//i, "").split("/")[0] || "chrome-import";
  }
}

function toStringRecord(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (typeof v === "string") out[k] = v;
  }
  return out;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  if (!isAuthorizedImport(request)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized: неверный x-cms-token или Bearer-токен" },
      { status: 401, headers: CORS_HEADERS }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Некорректный JSON в теле запроса" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const rawHtml = typeof body.html === "string" ? body.html : "";
  if (!name || !rawHtml.trim()) {
    return NextResponse.json(
      { ok: false, error: "Поля 'name' и 'html' обязательны" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const rawCategory =
    typeof body.category === "string" ? body.category.trim().toLowerCase() : "custom";
  const category: CustomBlockCategory = ALLOWED_CATEGORIES.has(
    rawCategory as CustomBlockCategory
  )
    ? (rawCategory as CustomBlockCategory)
    : "custom";

  const sourceUrl = typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : "";
  const sourceDomain = extractDomain(sourceUrl);
  const previewImage =
    typeof body.previewImage === "string" && body.previewImage.trim()
      ? body.previewImage.trim()
      : undefined;
  const designPrompt =
    typeof body.designPrompt === "string" ? body.designPrompt.trim() : "";

  const cleanHtml = sanitizeHtml(rawHtml);
  const extracted = extractDataFieldsFromHtml(cleanHtml);

  const rawFields =
    body.fields && typeof body.fields === "object" && !Array.isArray(body.fields)
      ? (body.fields as Record<string, unknown>)
      : {};

  const fieldsRu: Record<string, string> = {
    ...extracted,
    ...toStringRecord(rawFields.ru),
  };
  const fieldsUz: Record<string, string> = {
    ...toStringRecord(rawFields.uz),
  };

  let translationStatus: "none" | "translated" | "skipped" = "none";
  let translationWarning: string | undefined;

  if (body.autoTranslate === true) {
    const missingForUz: Record<string, string> = {};
    for (const [k, v] of Object.entries(fieldsRu)) {
      if (v.trim() && !fieldsUz[k]?.trim()) {
        missingForUz[k] = v;
      }
    }

    if (Object.keys(missingForUz).length > 0) {
      const tr = await translateFields({
        sourceLang: "ru",
        targetLang: "uz",
        fields: missingForUz,
        context: `Imported website section "${name}" (${category})`,
      });
      if (tr.ok && Object.keys(tr.translations).length > 0) {
        for (const [k, v] of Object.entries(tr.translations)) {
          if (v.trim()) fieldsUz[k] = v;
        }
        translationStatus = "translated";
      } else {
        translationStatus = "skipped";
        translationWarning = tr.warning;
      }
    } else {
      translationStatus = "translated";
    }
  }

  const block: CustomChromeBlock = {
    id: `chr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    category,
    sourceUrl,
    sourceDomain,
    previewImage,
    html: cleanHtml,
    designPrompt,
    fields: {
      ru: fieldsRu,
      uz: fieldsUz,
    },
    createdAt: new Date().toISOString(),
  };

  await addCustomBlock(block);

  return NextResponse.json(
    {
      ok: true,
      block,
      translationStatus,
      ...(translationWarning ? { warning: translationWarning } : {}),
    },
    { status: 201, headers: CORS_HEADERS }
  );
}
