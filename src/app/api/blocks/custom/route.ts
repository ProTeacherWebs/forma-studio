import { NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/server/cors";
import { listCustomBlocks } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  try {
    const blocks = await listCustomBlocks();
    return NextResponse.json({ ok: true, blocks }, { headers: CORS_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка чтения импортированных блоков";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
