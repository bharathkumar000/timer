export type CeremonyStage = 'READY' | 'LAUNCHING' | 'RUNNING' | 'COMPLETED';

export interface AdminSettings {
  selectedBackground: string | null; // null = default dynamic VoxelEnvironment
  autoRotate: boolean;
  rotateIntervalSec: number;
  customStartISO: string | null;
  customEndISO: string | null;
  ceremonyStage: CeremonyStage;
  launchClickedAtMs: number | null;
}

export interface AdminStatePayload extends AdminSettings {
  uploadedImages: string[];
}

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  selectedBackground: '/uploads/backgrounds/sustain-iq-bg.png',
  autoRotate: false,
  rotateIntervalSec: 30,
  customStartISO: null,
  customEndISO: null,
  ceremonyStage: 'READY',
  launchClickedAtMs: null,
};

export const ADMIN_BROADCAST_CHANNEL = 'sustain-iq-admin';
export const ADMIN_LOCAL_STORAGE_KEY = 'sustain-iq-admin-settings';
export const CEREMONY_LOCAL_STORAGE_KEY = 'sustain-iq-ceremony-v1';

export interface LocalCeremonyState {
  stage: CeremonyStage;
  launchClickedAtMs: number | null;
  startTimestampMs: number | null;
  endTimestampMs: number | null;
}

export function broadcastAdminUpdate(settings: AdminSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ADMIN_LOCAL_STORAGE_KEY, JSON.stringify(settings));
    const channel = new BroadcastChannel(ADMIN_BROADCAST_CHANNEL);
    channel.postMessage(settings);
    channel.close();
  } catch {
    // Ignore storage/broadcast errors in restricted contexts
  }
}
