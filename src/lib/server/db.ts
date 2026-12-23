import { mkdir, readFile, rename, writeFile } from "fs/promises";
import os from "os";
import path from "path";
import type { CustomChromeBlock } from "@/types/studio";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "forma-studio-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "studio-db.json");

interface StudioDbFile {
  customBlocks: CustomChromeBlock[];
}

let writeQueue: Promise<void> = Promise.resolve();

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
  const db = await ensureDbFile();
  return [...db.customBlocks].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function addCustomBlock(
  block: CustomChromeBlock
): Promise<CustomChromeBlock> {
  return enqueue(async () => {
    const db = await ensureDbFile();
    db.customBlocks.unshift(block);
    await saveDbFile(db);
    return block;
  });
}

export async function deleteCustomBlock(id: string): Promise<boolean> {
  return enqueue(async () => {
    const db = await ensureDbFile();
    const before = db.customBlocks.length;
    db.customBlocks = db.customBlocks.filter((b) => b.id !== id);
    if (db.customBlocks.length === before) return false;
    await saveDbFile(db);
    return true;
  });
}
