import { NextResponse } from "next/server";
import { processAndSaveUpload } from "@/lib/server/media";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Ожидается файл в поле 'file'" },
        { status: 400 }
      );
    }

    const asset = await processAndSaveUpload(file);
    return NextResponse.json({ ok: true, file: asset }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Ошибка загрузки файла";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
