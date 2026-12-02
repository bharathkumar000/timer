import { promises as fs } from 'node:fs';
import path from 'node:path';
import {
  type AdminSettings,
  DEFAULT_ADMIN_SETTINGS,
} from '@/utils/adminState';

const DATA_DIR = path.join(process.cwd(), 'public', 'uploads', 'backgrounds');
const SETTINGS_FILE = path.join(DATA_DIR, '_settings.json');
const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function listUploadedImages(): Promise<string[]> {
  await ensureUploadDir();
  const entries = await fs.readdir(DATA_DIR, { withFileTypes: true });
  return entries
    .filter((entry) => {
      if (!entry.isFile()) return false;
      const ext = path.extname(entry.name).toLowerCase();
      return ALLOWED_EXTS.has(ext);
    })
    .map((entry) => `/uploads/backgrounds/${entry.name}`)
    .sort()
    .reverse();
}

export async function readAdminSettings(): Promise<AdminSettings> {
  await ensureUploadDir();
  try {
    const raw = await fs.readFile(SETTINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminSettings>;
    return {
      ...DEFAULT_ADMIN_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_ADMIN_SETTINGS };
  }
}

export async function writeAdminSettings(
  next: Partial<AdminSettings>
): Promise<AdminSettings> {
  const current = await readAdminSettings();
  const merged: AdminSettings = {
    ...current,
    ...next,
  };
  await ensureUploadDir();
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

export function getUploadDirPath(): string {
  return DATA_DIR;
}
