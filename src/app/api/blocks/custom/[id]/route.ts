import { NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/server/cors";
import { deleteCustomBlock } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const decoded = decodeURIComponent(id).trim();
  if (!decoded) {
    return NextResponse.json(
      { ok: false, error: "Не указан id блока" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const deleted = await deleteCustomBlock(decoded);
  if (!deleted) {
    return NextResponse.json(
      { ok: false, error: "Блок не найден" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  return NextResponse.json(
    { ok: true, deleted: decoded },
    { headers: CORS_HEADERS }
  );
}
