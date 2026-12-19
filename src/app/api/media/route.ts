import { NextResponse } from "next/server";
import { listMediaAssets } from "@/lib/server/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const files = await listMediaAssets();
    return NextResponse.json({ ok: true, files });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка чтения медиабиблиотеки";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
