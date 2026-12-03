import { promises as fs } from 'node:fs';
import path from 'node:path';
import {
  type AdminSettings,
  DEFAULT_ADMIN_SETTINGS,
} from '@/utils/adminState';

const PUBLIC_BG_DIR = path.join(process.cwd(), 'public', 'uploads', 'backgrounds');
const TMP_DATA_DIR = '/tmp/sustainiq-admin';
const PUBLIC_SETTINGS_FILE = path.join(PUBLIC_BG_DIR, '_settings.json');
const TMP_SETTINGS_FILE = path.join(TMP_DATA_DIR, '_settings.json');
const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const globalStore = globalThis as unknown as {
  __sustainiqSettings?: AdminSettings;
};

export async function listUploadedImages(): Promise<string[]> {
  try {
    const entries = await fs.readdir(PUBLIC_BG_DIR, { withFileTypes: true });
    return entries
      .filter((entry) => {
        if (!entry.isFile()) return false;
        const ext = path.extname(entry.name).toLowerCase();
        return ALLOWED_EXTS.has(ext);
      })
      .map((entry) => `/uploads/backgrounds/${entry.name}`)
      .sort()
      .reverse();
  } catch {
    return [];
  }
}

export async function readAdminSettings(): Promise<AdminSettings> {
  if (globalStore.__sustainiqSettings) {
    return globalStore.__sustainiqSettings;
  }

  for (const file of [TMP_SETTINGS_FILE, PUBLIC_SETTINGS_FILE]) {
    try {
      const raw = await fs.readFile(file, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AdminSettings>;
      const merged = { ...DEFAULT_ADMIN_SETTINGS, ...parsed };
      globalStore.__sustainiqSettings = merged;
      return merged;
    } catch {
      // Try next location
    }
  }

  return { ...DEFAULT_ADMIN_SETTINGS };
}

export async function writeAdminSettings(
  next: Partial<AdminSettings>
): Promise<AdminSettings> {
  const current = await readAdminSettings();
  const merged: AdminSettings = {
    ...current,
    ...next,
  };
  globalStore.__sustainiqSettings = merged;

  // Try writing to public/uploads/backgrounds (works locally), fall back to /tmp (works on Vercel)
  try {
    await fs.mkdir(PUBLIC_BG_DIR, { recursive: true });
    await fs.writeFile(PUBLIC_SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
  } catch {
    try {
      await fs.mkdir(TMP_DATA_DIR, { recursive: true });
      await fs.writeFile(TMP_SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
    } catch {
      // In-memory store already updated
    }
  }

  return merged;
}

export function getPublicBgDir(): string {
  return PUBLIC_BG_DIR;
}
