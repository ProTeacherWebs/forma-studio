import { mkdir, readFile, rename, writeFile } from "fs/promises";
import os from "os";
import path from "path";
import { getPgPool, isPostgresEnabled } from "@/lib/server/pg";
import type { CustomBlockCategory, CustomChromeBlock } from "@/types/studio";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "forma-studio-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "studio-db.json");

interface StudioDbFile {
  customBlocks: CustomChromeBlock[];
}

interface CustomBlockRow {
  id: string;
  name: string;
  category: string;
  source_url: string;
  source_domain: string;
  preview_image: string | null;
  html: string;
  design_prompt: string;
  fields_ru: Record<string, string> | null;
  fields_uz: Record<string, string> | null;
  created_at: Date | string;
}

let writeQueue: Promise<void> = Promise.resolve();

function mapRowToCustomBlock(row: CustomBlockRow): CustomChromeBlock {
  return {
    id: row.id,
    name: row.name,
    category: row.category as CustomBlockCategory,
    sourceUrl: row.source_url ?? "",
    sourceDomain: row.source_domain ?? "",
    previewImage: row.preview_image ?? undefined,
    html: row.html,
    designPrompt: row.design_prompt ?? "",
    fields: {
      ru: row.fields_ru && typeof row.fields_ru === "object" ? row.fields_ru : {},
      uz: row.fields_uz && typeof row.fields_uz === "object" ? row.fields_uz : {},
    },
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

async function ensureDbFile(): Promise<StudioDbFile> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StudioDbFile>;
    return {
      customBlocks: Array.isArray(parsed.customBlocks) ? parsed.customBlocks : [],
    };
  } catch {
    return { customBlocks: [] };
  }
}

async function saveDbFile(data: StudioDbFile): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const serialized = JSON.stringify(data, null, 2);
  const tmpPath = `${DB_PATH}.${Date.now()}.tmp`;
  try {
    await writeFile(tmpPath, serialized, "utf-8");
    await rename(tmpPath, DB_PATH);
  } catch {
    await writeFile(DB_PATH, serialized, "utf-8");
  }
}

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

export async function listCustomBlocks(): Promise<CustomChromeBlock[]> {
  if (isPostgresEnabled()) {
    const pool = getPgPool();
    const res = await pool.query<CustomBlockRow>(
      `SELECT id, name, category, source_url, source_domain, preview_image, html, design_prompt, fields_ru, fields_uz, created_at
       FROM custom_blocks
       ORDER BY created_at DESC`
    );
    return res.rows.map(mapRowToCustomBlock);
  }

  const db = await ensureDbFile();
  return [...db.customBlocks].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function addCustomBlock(
  block: CustomChromeBlock
): Promise<CustomChromeBlock> {
  if (isPostgresEnabled()) {
    const pool = getPgPool();
    await pool.query(
      `INSERT INTO custom_blocks (
         id, name, category, source_url, source_domain, preview_image, html, design_prompt, fields_ru, fields_uz, created_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::timestamptz)`,
      [
        block.id,
        block.name,
        block.category,
        block.sourceUrl,
        block.sourceDomain,
        block.previewImage ?? null,
        block.html,
        block.designPrompt,
        JSON.stringify(block.fields?.ru ?? {}),
        JSON.stringify(block.fields?.uz ?? {}),
        block.createdAt,
      ]
    );
    return block;
  }

  return enqueue(async () => {
    const db = await ensureDbFile();
    db.customBlocks.unshift(block);
    await saveDbFile(db);
    return block;
  });
}

export async function deleteCustomBlock(id: string): Promise<boolean> {
  if (isPostgresEnabled()) {
    const pool = getPgPool();
    const res = await pool.query(`DELETE FROM custom_blocks WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  }

  return enqueue(async () => {
    const db = await ensureDbFile();
    const before = db.customBlocks.length;
    db.customBlocks = db.customBlocks.filter((b) => b.id !== id);
    if (db.customBlocks.length === before) return false;
    await saveDbFile(db);
    return true;
  });
}
