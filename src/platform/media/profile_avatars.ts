export interface ProfileAvatarPreset {
  readonly id: string;
  readonly url: string;
  readonly labelFa: string;
  readonly labelEn: string;
  readonly roleFa: string;
  readonly roleEn: string;
}

export const DEFAULT_PROFILE_AVATARS: readonly ProfileAvatarPreset[] = [
  {
    id: 'structural_engineer',
    url: '/images/avatars/structural_engineer.webp',
    labelFa: 'مهندس سازه',
    labelEn: 'Structural Engineer',
    roleFa: 'پل و قاب‌های فولادی',
    roleEn: 'Bridges & Steel Frames',
  },
  {
    id: 'geotech_researcher',
    url: '/images/avatars/geotech_researcher.webp',
    labelFa: 'پژوهشگر ژئوتکنیک',
    labelEn: 'Geotech Researcher',
    roleFa: 'مکانیک خاک و پی',
    roleEn: 'Soil Mechanics & Foundations',
  },
  {
    id: 'bridge_architect',
    url: '/images/avatars/bridge_architect.webp',
    labelFa: 'طراح پل',
    labelEn: 'Bridge Designer',
    roleFa: 'پل‌های کابلی و قوسی',
    roleEn: 'Cable-Stayed & Arch Bridges',
  },
  {
    id: 'site_surveyor',
    url: '/images/avatars/site_surveyor.webp',
    labelFa: 'مهندس اجرا و نقشه‌برداری',
    labelEn: 'Site & Survey Engineer',
    roleFa: 'کارگاه و ژئوماتیک',
    roleEn: 'Site & Geomatics',
  },
  {
    id: 'seismic_scholar',
    url: '/images/avatars/seismic_scholar.webp',
    labelFa: 'پژوهشگر زلزله',
    labelEn: 'Seismic Researcher',
    roleFa: 'دینامیک سازه و زلزله',
    roleEn: 'Structural Dynamics',
  },
  {
    id: 'hydraulics_designer',
    url: '/images/avatars/hydraulics_designer.webp',
    labelFa: 'مهندس آب و بتن',
    labelEn: 'Hydraulics & Concrete',
    roleFa: 'سدسازی و منابع آب',
    roleEn: 'Dams & Water Resources',
  },
] as const;

const PRESET_URL_SET = new Set<string>(DEFAULT_PROFILE_AVATARS.map((a) => a.url));
const RASTER_DATA_URL_RE = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
export const MAX_CUSTOM_AVATAR_DATA_URL_CHARS = 90_000;
export const GUEST_AVATAR_STORAGE_KEY = 'omran_guest_profile_avatar_v1';

export function isValidProfileAvatarUrl(url: string | null | undefined): boolean {
  if (url === null || url === undefined || url === '') return true;
  if (url.length > MAX_CUSTOM_AVATAR_DATA_URL_CHARS) return false;
  return PRESET_URL_SET.has(url) || RASTER_DATA_URL_RE.test(url);
}

export function findProfileAvatarPreset(url: string | null | undefined): ProfileAvatarPreset | null {
  if (!url) return null;
  return DEFAULT_PROFILE_AVATARS.find((a) => a.url === url) ?? null;
}

export function getProfileInitials(displayName?: string | null, email?: string | null): string {
  const name = (displayName ?? '').trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${Array.from(parts[0])[0] ?? ''}${Array.from(parts[1])[0] ?? ''}`.toUpperCase();
    }
    return Array.from(name).slice(0, 2).join('').toUpperCase();
  }
  const local = (email ?? '').split('@')[0]?.trim() ?? '';
  if (local) {
    return Array.from(local).slice(0, 2).join('').toUpperCase();
  }
  return 'ع';
}

export function readGuestAvatarUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(GUEST_AVATAR_STORAGE_KEY);
    if (!raw || !isValidProfileAvatarUrl(raw)) return null;
    return raw;
  } catch {
    return null;
  }
}

export function writeGuestAvatarUrl(url: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!url) {
      window.localStorage.removeItem(GUEST_AVATAR_STORAGE_KEY);
      return;
    }
    if (!isValidProfileAvatarUrl(url)) return;
    window.localStorage.setItem(GUEST_AVATAR_STORAGE_KEY, url);
  } catch {
    // Ignore private-mode storage quota errors
  }
}
