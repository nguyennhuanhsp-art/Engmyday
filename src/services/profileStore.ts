import type { SkillKey } from '../data/types';
import type { RobloxAvatarProps } from '../components/RobloxAvatar';

export type AvatarVariant = NonNullable<RobloxAvatarProps['variant']>;

export interface KidProfile {
  id: string;
  name: string;
  avatar: AvatarVariant;
  gems: number;
  completedSkills: Record<number, SkillKey[]>;
  /** Saves current question index when a kid pauses mid-lesson, e.g. "1_listening": 9 */
  inProgress: Record<string, number>;
  unlockAllPreview: boolean;
  updatedAt: string;
}

export interface ProfileStoreState {
  activeProfileId: string;
  profiles: KidProfile[];
}

const STORE_KEY = 'engmyday_profiles_v2';
const LEGACY_KEY = 'engmyday_progress_v1';

export function createNewProfile(name: string, avatar: AvatarVariant = 'noob'): KidProfile {
  const cleanName = name.trim() || 'Bé Mới';
  const id = `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'kid'}_${Date.now().toString(36)}`;
  return {
    id,
    name: cleanName,
    avatar,
    gems: 30,
    completedSkills: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
    inProgress: {},
    unlockAllPreview: false,
    updatedAt: new Date().toISOString(),
  };
}

export function loadProfileStore(): ProfileStoreState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProfileStoreState;
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return parsed;
      }
    }

    // Migrate legacy single-user progress if present
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    const first = createNewProfile('Bé 1', 'noob');
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      first.gems = typeof legacy.gems === 'number' ? legacy.gems : 30;
      if (legacy.completedSkills) first.completedSkills = legacy.completedSkills;
      if (typeof legacy.unlockAllPreview === 'boolean') {
        first.unlockAllPreview = legacy.unlockAllPreview;
      }
    }
    return { activeProfileId: first.id, profiles: [first] };
  } catch {
    const fallback = createNewProfile('Bé 1', 'noob');
    return { activeProfileId: fallback.id, profiles: [fallback] };
  }
}

export function saveProfileStore(state: ProfileStoreState): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function encodeProfileSyncCode(profile: KidProfile): string {
  const json = JSON.stringify(profile);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return 'EMD1:' + btoa(bin);
}

export function decodeProfileSyncCode(code: string): KidProfile | null {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith('EMD1:')) return null;
    const b64 = trimmed.slice(5);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as KidProfile;
    if (!parsed.id || !parsed.name || !parsed.completedSkills) return null;
    return parsed;
  } catch {
    return null;
  }
}
