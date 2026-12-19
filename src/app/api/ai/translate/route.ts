import { NextResponse } from "next/server";
import { translateFields } from "@/lib/server/translate";
import type { Lang } from "@/types/studio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isLang(v: unknown): v is Lang {
  return v === "ru" || v === "uz";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Некорректный JSON в теле запроса" },
      { status: 400 }
    );
  }

  const sourceLang = body.sourceLang;
  const targetLang = body.targetLang;
  const context = typeof body.context === "string" ? body.context : undefined;
  const rawFields = body.fields;

  if (!isLang(sourceLang) || !isLang(targetLang)) {
    return NextResponse.json(
      { ok: false, error: "sourceLang и targetLang должны быть 'ru' или 'uz'" },
      { status: 400 }
    );
  }

  if (!rawFields || typeof rawFields !== "object" || Array.isArray(rawFields)) {
    return NextResponse.json(
      { ok: false, error: "Ожидается объект fields: Record<string, string>" },
      { status: 400 }
    );
  }

  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawFields as Record<string, unknown>)) {
    if (typeof v === "string" && v.trim()) {
      fields[k] = v;
    }
  }

  if (Object.keys(fields).length === 0) {
    return NextResponse.json(
      { ok: false, error: "Нет непустых полей для перевода" },
      { status: 400 }
    );
  }

  const result = await translateFields({
    sourceLang,
    targetLang,
    fields,
    context,
  });

  return NextResponse.json({
    ok: result.ok,
    provider: result.provider,
    translations: result.translations,
    ...(result.warning ? { warning: result.warning } : {}),
  });
}
