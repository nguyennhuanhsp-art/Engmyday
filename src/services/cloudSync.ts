import type { KidProfile } from './profileStore';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const SUPABASE_CFG_KEY = 'engmyday_supabase_cfg_v1';

export function loadSupabaseConfig(): SupabaseConfig {
  const envUrl =
    (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
    (import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined);
  const envKey =
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    (import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string | undefined) ||
    (import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string | undefined);
  if (envUrl && envKey) {
    return { url: envUrl.replace(/\/$/, ''), anonKey: envKey };
  }
  try {
    const raw = localStorage.getItem(SUPABASE_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SupabaseConfig;
      return { url: (parsed.url || '').replace(/\/$/, ''), anonKey: parsed.anonKey || '' };
    }
  } catch {
    // ignore
  }
  return { url: '', anonKey: '' };
}

export function saveSupabaseConfig(cfg: SupabaseConfig): void {
  localStorage.setItem(
    SUPABASE_CFG_KEY,
    JSON.stringify({ url: cfg.url.trim().replace(/\/$/, ''), anonKey: cfg.anonKey.trim() })
  );
}

export function isSupabaseConfigured(): boolean {
  const cfg = loadSupabaseConfig();
  return Boolean(cfg.url && cfg.anonKey);
}

function buildSupabaseHeaders(anonKey: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: anonKey,
    ...extra,
  };
  // New Supabase sb_publishable_ keys are not JWTs; sending them as Bearer triggers HTTP 401
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

export async function pushProfileToCloud(profile: KidProfile): Promise<{ ok: boolean; error?: string }> {
  const cfg = loadSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) {
    return { ok: false, error: 'Chưa cấu hình Supabase URL/Key.' };
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/engmyday_profiles`, {
      method: 'POST',
      headers: buildSupabaseHeaders(cfg.anonKey, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      }),
      body: JSON.stringify({
        id: profile.id,
        name: profile.name,
        data: profile,
        updated_at: new Date().toISOString(),
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return { ok: false, error: `HTTP ${res.status} ${errBody}`.trim() };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function pullProfilesFromCloud(): Promise<{ ok: boolean; profiles?: KidProfile[]; error?: string }> {
  const cfg = loadSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) {
    return { ok: false, error: 'Chưa cấu hình Supabase URL/Key.' };
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/engmyday_profiles?select=data&order=updated_at.desc`, {
      headers: buildSupabaseHeaders(cfg.anonKey),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      return { ok: false, error: `HTTP ${res.status} ${errBody}`.trim() };
    }
    const rows = (await res.json()) as { data: KidProfile }[];
    const profiles = rows.map((r) => r.data).filter((p) => p && p.id && p.name);
    return { ok: true, profiles };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}
