import { NextResponse } from "next/server";
import { deleteMediaAsset, isSafeFilename } from "@/lib/server/media";

export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const decoded = decodeURIComponent(filename);

  if (!isSafeFilename(decoded)) {
    return NextResponse.json(
      { ok: false, error: "Некорректное имя файла" },
      { status: 400 }
    );
  }

  const deleted = await deleteMediaAsset(decoded);
  if (!deleted) {
    return NextResponse.json(
      { ok: false, error: "Файл не найден" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, deleted: decoded });
}
