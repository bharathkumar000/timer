import { NextResponse } from 'next/server';
import { HACKATHON_CONFIG } from '@/config/hackathon.config';
import {
  listUploadedImages,
  readAdminSettings,
  writeAdminSettings,
} from '@/utils/serverAdminStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [settings, uploadedImages] = await Promise.all([
      readAdminSettings(),
      listUploadedImages(),
    ]);
    return NextResponse.json({
      ...settings,
      uploadedImages,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to read admin settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?:
        | 'start_now'
        | 'reset_schedule'
        | 'ceremony_launch'
        | 'ceremony_running'
        | 'ceremony_reset'
        | 'update';
      selectedBackground?: string | null;
      autoRotate?: boolean;
      rotateIntervalSec?: number;
      customStartISO?: string | null;
      customEndISO?: string | null;
      launchClickedAtMs?: number | null;
    };

    let updated;
    if (body.action === 'ceremony_launch') {
      const clickedAt = body.launchClickedAtMs ?? Date.now();
      const startAt = clickedAt + 7500;
      const duration = HACKATHON_CONFIG.schedule.totalDurationMs;
      updated = await writeAdminSettings({
        ceremonyStage: 'LAUNCHING',
        launchClickedAtMs: clickedAt,
        customStartISO: new Date(startAt).toISOString(),
        customEndISO: new Date(startAt + duration).toISOString(),
      });
    } else if (body.action === 'ceremony_running') {
      const current = await readAdminSettings();
      const startAt =
        current.customStartISO !== null
          ? Date.parse(current.customStartISO)
          : Date.now();
      const duration = HACKATHON_CONFIG.schedule.totalDurationMs;
      updated = await writeAdminSettings({
        ceremonyStage: 'RUNNING',
        customStartISO: new Date(startAt).toISOString(),
        customEndISO: new Date(startAt + duration).toISOString(),
      });
    } else if (body.action === 'ceremony_reset') {
      updated = await writeAdminSettings({
        ceremonyStage: 'READY',
        launchClickedAtMs: null,
        customStartISO: null,
        customEndISO: null,
      });
    } else if (body.action === 'start_now') {
      const now = Date.now();
      const duration = HACKATHON_CONFIG.schedule.totalDurationMs;
      updated = await writeAdminSettings({
        ceremonyStage: 'RUNNING',
        launchClickedAtMs: now - 7500,
        customStartISO: new Date(now).toISOString(),
        customEndISO: new Date(now + duration).toISOString(),
      });
    } else if (body.action === 'reset_schedule') {
      updated = await writeAdminSettings({
        ceremonyStage: 'READY',
        launchClickedAtMs: null,
        customStartISO: null,
        customEndISO: null,
      });
    } else {
      updated = await writeAdminSettings({
        ...(body.selectedBackground !== undefined && {
          selectedBackground: body.selectedBackground,
        }),
        ...(body.autoRotate !== undefined && { autoRotate: body.autoRotate }),
        ...(body.rotateIntervalSec !== undefined && {
          rotateIntervalSec: Math.max(5, Number(body.rotateIntervalSec) || 30),
        }),
        ...(body.customStartISO !== undefined && {
          customStartISO: body.customStartISO,
        }),
        ...(body.customEndISO !== undefined && {
          customEndISO: body.customEndISO,
        }),
      });
    }

    const uploadedImages = await listUploadedImages();
    return NextResponse.json({
      ...updated,
      uploadedImages,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to update admin settings' },
      { status: 500 }
    );
  }
}
