import { mkdir, readdir, readFile, stat, unlink } from "fs/promises";
import os from "os";
import path from "path";
import sharp from "sharp";
import { getPgPool, isPostgresEnabled } from "@/lib/server/pg";
import type { MediaAsset } from "@/types/studio";

export const UPLOADS_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "forma-studio-uploads")
  : path.join(process.cwd(), "public", "uploads");
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_DIMENSION = 1600;

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/avif",
  "image/gif",
]);

interface MediaAssetRow {
  filename: string;
  original_name: string;
  size_bytes: number;
  width: number;
  height: number;
  url: string;
  created_at: Date | string;
}

interface MediaFileRow {
  data: Buffer | null;
  mime_type: string;
}

export function isSafeFilename(filename: string): boolean {
  return /^[a-zA-Z0-9._-]+$/.test(filename) && !filename.includes("..");
}

function slugifyBaseName(originalName: string): string {
  const withoutExt = originalName.replace(/\.[^/.]+$/, "");
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return cleaned || "image";
}

export async function ensureUploadsDir(): Promise<void> {
  await mkdir(UPLOADS_DIR, { recursive: true });
}

export async function processAndSaveUpload(file: File): Promise<MediaAsset> {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new Error("Файл не передан");
  }
  if (file.size <= 0) {
    throw new Error("Файл пустой");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Максимальный размер файла — 10 МБ");
  }
  if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error(
      `Неподдерживаемый формат: ${file.type}. Разрешены PNG, JPG, WebP, AVIF, GIF.`
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  const base = slugifyBaseName(file.name || "photo");
  const uniqueSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const filename = `${base}-${uniqueSuffix}.webp`;
  const url = `/api/media/file/${encodeURIComponent(filename)}`;
  const createdAt = new Date().toISOString();

  const { data: webpBuffer, info: outputInfo } = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: MAX_IMAGE_DIMENSION,
      height: MAX_IMAGE_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  if (isPostgresEnabled()) {
    const pool = getPgPool();
    await pool.query(
      `INSERT INTO media_assets (
         filename, original_name, mime_type, size_bytes, width, height, url, data, created_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz)`,
      [
        filename,
        file.name || filename,
        "image/webp",
        outputInfo.size,
        outputInfo.width,
        outputInfo.height,
        url,
        webpBuffer,
        createdAt,
      ]
    );
  } else {
    await ensureUploadsDir();
    const targetPath = path.join(UPLOADS_DIR, filename);
    const { writeFile } = await import("fs/promises");
    await writeFile(targetPath, webpBuffer);
  }

  return {
    filename,
    originalName: file.name || filename,
    url,
    size: outputInfo.size,
    width: outputInfo.width,
    height: outputInfo.height,
    createdAt,
  };
}

export async function listMediaAssets(): Promise<MediaAsset[]> {
  if (isPostgresEnabled()) {
    const pool = getPgPool();
    const res = await pool.query<MediaAssetRow>(
      `SELECT filename, original_name, size_bytes, width, height, url, created_at
       FROM media_assets
       ORDER BY created_at DESC`
    );
    return res.rows.map((row) => ({
      filename: row.filename,
      originalName: row.original_name,
      url: row.url,
      size: row.size_bytes,
      width: row.width,
      height: row.height,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
    }));
  }

  await ensureUploadsDir();
  const entries = await readdir(UPLOADS_DIR);
  const files = entries.filter(
    (name) => isSafeFilename(name) && /\.(webp|png|jpe?g|avif|gif)$/i.test(name)
  );

  const assets = await Promise.all(
    files.map(async (filename): Promise<MediaAsset | null> => {
      try {
        const fullPath = path.join(UPLOADS_DIR, filename);
        const fileStat = await stat(fullPath);
        const meta = await sharp(fullPath).metadata();
        return {
          filename,
          originalName: filename,
          url: `/api/media/file/${encodeURIComponent(filename)}`,
          size: fileStat.size,
          width: meta.width ?? 0,
          height: meta.height ?? 0,
          createdAt: fileStat.mtime.toISOString(),
        };
      } catch {
        return null;
      }
    })
  );

  return assets
    .filter((a): a is MediaAsset => a !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteMediaAsset(filename: string): Promise<boolean> {
  if (!isSafeFilename(filename)) {
    return false;
  }

  if (isPostgresEnabled()) {
    const pool = getPgPool();
    const res = await pool.query(`DELETE FROM media_assets WHERE filename = $1`, [
      filename,
    ]);
    return (res.rowCount ?? 0) > 0;
  }

  const fullPath = path.join(UPLOADS_DIR, filename);
  try {
    await unlink(fullPath);
    return true;
  } catch {
    return false;
  }
}

export async function readMediaFile(
  filename: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (!isSafeFilename(filename)) {
    return null;
  }

  if (isPostgresEnabled()) {
    const pool = getPgPool();
    const res = await pool.query<MediaFileRow>(
      `SELECT data, mime_type FROM media_assets WHERE filename = $1`,
      [filename]
    );
    const row = res.rows[0];
    if (!row || !row.data) return null;
    return {
      buffer: Buffer.isBuffer(row.data) ? row.data : Buffer.from(row.data),
      contentType: row.mime_type || "image/webp",
    };
  }

  const fullPath = path.join(UPLOADS_DIR, filename);
  try {
    const buffer = await readFile(fullPath);
    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === ".webp"
        ? "image/webp"
        : ext === ".png"
          ? "image/png"
          : ext === ".jpg" || ext === ".jpeg"
            ? "image/jpeg"
            : ext === ".avif"
              ? "image/avif"
              : ext === ".gif"
                ? "image/gif"
                : "application/octet-stream";
    return { buffer, contentType };
  } catch {
    return null;
  }
}
