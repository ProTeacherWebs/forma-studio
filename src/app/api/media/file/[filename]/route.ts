import { NextResponse } from "next/server";
import { isSafeFilename, readMediaFile } from "@/lib/server/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const decoded = decodeURIComponent(filename);

  if (!isSafeFilename(decoded)) {
    return new NextResponse("Invalid filename", { status: 400 });
  }

  const result = await readMediaFile(decoded);
  if (!result) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": String(result.buffer.byteLength),
    },
  });
}
