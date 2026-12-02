import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import {
  ensureUploadDir,
  getUploadDirPath,
  listUploadedImages,
  readAdminSettings,
  writeAdminSettings,
} from '@/utils/serverAdminStore';

export const dynamic = 'force-dynamic';

const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase() || '.png';
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json(
        { error: 'Unsupported image format. Use PNG, JPG, WEBP, or GIF.' },
        { status: 400 }
      );
    }

    await ensureUploadDir();
    const baseName = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    const fileName = `${Date.now()}-${baseName || 'bg'}${ext}`;
    const filePath = path.join(getUploadDirPath(), fileName);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filePath, buffer);

    const url = `/uploads/backgrounds/${fileName}`;
    const settings = await writeAdminSettings({ selectedBackground: url });
    const uploadedImages = await listUploadedImages();

    return NextResponse.json({
      url,
      ...settings,
      uploadedImages,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to upload background image' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');
    if (!url || !url.startsWith('/uploads/backgrounds/')) {
      return NextResponse.json({ error: 'Invalid image path' }, { status: 400 });
    }

    const fileName = path.basename(url);
    const filePath = path.join(getUploadDirPath(), fileName);
    await fs.unlink(filePath).catch(() => {});

    const current = await readAdminSettings();
    const updated =
      current.selectedBackground === url
        ? await writeAdminSettings({ selectedBackground: null })
        : current;

    const uploadedImages = await listUploadedImages();
    return NextResponse.json({
      ...updated,
      uploadedImages,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to delete background image' },
      { status: 500 }
    );
  }
}
