import {
  ChatDoc,
  ChatMessage,
  DailyLogEntry,
  DailyPlan,
  DriveBridgeSettings,
  UserLogsDoc,
  UserMode,
  UserProfile,
} from '../types';

const SETTINGS_KEY = 'bristol_coach_bridge_settings_v1';
const CACHE_KEY = 'bristol_coach_state_cache_v7';

export interface SyncedWorkspaceState {
  akash_plan: DailyPlan;
  sahana_plan: DailyPlan;
  akash_logs: UserLogsDoc;
  sahana_logs: UserLogsDoc;
  chat: ChatDoc;
  syncedAt?: string;
}

export const DEFAULT_BRIDGE_URL = '';
export const DEFAULT_BRIDGE_PIN = 'bristol2026';

export function isHostedOnVercel(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host.endsWith('.vercel.app') || host.includes('repfuel');
}

export function getEffectiveEndpoint(settings: DriveBridgeSettings): string {
  if (settings.bridgeUrl.trim()) return settings.bridgeUrl.trim();
  if (isHostedOnVercel()) return '/api/drive';
  return '';
}

export function isDriveConfigured(settings: DriveBridgeSettings): boolean {
  return Boolean(getEffectiveEndpoint(settings));
}

export function loadBridgeSettings(): DriveBridgeSettings {
  let stored: Partial<DriveBridgeSettings> = {};
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      stored = JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }

  let urlMode: UserMode | null = null;
  let urlBridge: string | null = null;
  let urlPin: string | null = null;
  try {
    const params = new URLSearchParams(window.location.search);
    const m = params.get('mode');
    if (m === 'sahana' || m === 'akash') urlMode = m;
    const b = params.get('bridge');
    if (b) urlBridge = b;
    const p = params.get('pin');
    if (p) urlPin = p;
  } catch {
    // ignore URL parse errors
  }

  const merged: DriveBridgeSettings = {
    bridgeUrl: urlBridge || stored.bridgeUrl || DEFAULT_BRIDGE_URL,
    pin: urlPin || stored.pin || DEFAULT_BRIDGE_PIN,
    defaultMode: urlMode || (stored.defaultMode === 'sahana' ? 'sahana' : 'akash'),
  };

  if (urlMode || urlBridge || urlPin) {
    saveBridgeSettings(merged);
  }

  return merged;
}

export function saveBridgeSettings(settings: DriveBridgeSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadCachedState(): Partial<SyncedWorkspaceState> | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCachedState(state: SyncedWorkspaceState): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export async function testDriveBridge(
  bridgeUrl: string,
  pin: string
): Promise<{ ok: boolean; error?: string; time?: string }> {
  const endpoint = bridgeUrl.trim() || (isHostedOnVercel() ? '/api/drive' : '');
  if (!endpoint) {
    return { ok: false, error: 'Enter your Google Apps Script Web App URL first.' };
  }
  try {
    const qs = endpoint.startsWith('/api/')
      ? '?action=ping'
      : `?action=ping&pin=${encodeURIComponent(pin)}`;
    const res = await fetch(`${endpoint}${qs}`, { method: 'GET', redirect: 'follow' });
    return await res.json();
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Connection failed' };
  }
}

export async function syncAllFromDrive(
  settings: DriveBridgeSettings
): Promise<{ ok: boolean; data?: Partial<SyncedWorkspaceState>; syncedAt?: string; error?: string }> {
  const endpoint = getEffectiveEndpoint(settings);
  if (!endpoint) {
    return { ok: false, error: 'Local mode (connect Google Drive bridge in Settings)' };
  }
  try {
    const qs = endpoint.startsWith('/api/')
      ? '?action=sync_all'
      : `?action=sync_all&pin=${encodeURIComponent(settings.pin)}`;
    const res = await fetch(`${endpoint}${qs}`, { method: 'GET', redirect: 'follow' });
    const json = await res.json();
    if (!json.ok) {
      return { ok: false, error: json.error || 'Sync failed' };
    }
    return { ok: true, data: json.data, syncedAt: json.syncedAt };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function pushDailyLogToDrive(
  settings: DriveBridgeSettings,
  userId: UserMode,
  entry: DailyLogEntry,
  profile?: UserProfile
): Promise<{ ok: boolean; error?: string }> {
  const endpoint = getEffectiveEndpoint(settings);
  if (!endpoint) {
    return { ok: false, error: 'Saved locally (connect Drive bridge in Settings to cloud-sync)' };
  }
  try {
    const isProxy = endpoint.startsWith('/api/');
    const res = await fetch(endpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': isProxy ? 'application/json' : 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        pin: settings.pin,
        action: 'save_daily_log',
        userId,
        entry,
        profile,
      }),
    });
    const json = await res.json();
    return { ok: Boolean(json.ok), error: json.error };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Sync failed' };
  }
}

export async function sendChatMessageToDrive(
  settings: DriveBridgeSettings,
  message: ChatMessage
): Promise<{ ok: boolean; chat?: ChatDoc; error?: string }> {
  const endpoint = getEffectiveEndpoint(settings);
  if (!endpoint) {
    return {
      ok: false,
      error: 'Saved locally — connect your Google Drive bridge in Settings so messages sync live!',
    };
  }
  try {
    const isProxy = endpoint.startsWith('/api/');
    const res = await fetch(endpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': isProxy ? 'application/json' : 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        pin: settings.pin,
        action: 'append_chat',
        message,
      }),
    });
    const json = await res.json();
    return { ok: Boolean(json.ok), chat: json.chat, error: json.error };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Send failed' };
  }
}

export async function pollChatFromDrive(
  settings: DriveBridgeSettings
): Promise<{ ok: boolean; chat?: ChatDoc; error?: string }> {
  const endpoint = getEffectiveEndpoint(settings);
  if (!endpoint) {
    return { ok: false, error: 'Not connected' };
  }
  try {
    const qs = endpoint.startsWith('/api/')
      ? '?action=read&key=chat'
      : `?action=read&key=chat&pin=${encodeURIComponent(settings.pin)}`;
    const res = await fetch(`${endpoint}${qs}`, { method: 'GET', redirect: 'follow' });
    const json = await res.json();
    if (!json.ok) return { ok: false, error: json.error };
    return { ok: true, chat: json.data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Poll error' };
  }
}

export async function askCloudAiCoach(params: {
  mode: UserMode;
  text: string;
  history: ChatMessage[];
  context: Record<string, unknown>;
}): Promise<{ ok: boolean; reply?: string; fallbackToMac?: boolean; error?: string }> {
  if (!isHostedOnVercel()) {
    return { ok: false, fallbackToMac: true };
  }
  try {
    const res = await fetch('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return { ok: false, fallbackToMac: true };
    return await res.json();
  } catch {
    return { ok: false, fallbackToMac: true };
  }
}
