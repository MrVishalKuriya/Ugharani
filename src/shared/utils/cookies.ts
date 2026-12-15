/**
 * Browser Cookie & Storage Utility
 * Persists one-time landing page visibility and user preferences in browser cookies
 * with localStorage mirror fallback for sandboxed iframe environments.
 */

const LANDING_SEEN_KEY = 'ugharani_landing_seen';
const LANGUAGE_COOKIE_KEY = 'ugharani_language';
const SIDEBAR_COOKIE_KEY = 'ugharani_sidebar_collapsed';

export function setCookie(name: string, value: string, days = 365): void {
  if (typeof document !== 'undefined') {
    const maxAge = Math.floor(days * 24 * 60 * 60);
    const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const secureFlag = isSecure ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(name, value);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getCookie(name: string): string | null {
  if (typeof document !== 'undefined' && document.cookie) {
    const prefix = `${encodeURIComponent(name)}=`;
    const parts = document.cookie.split(';');
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        try {
          return decodeURIComponent(trimmed.slice(prefix.length));
        } catch {
          return trimmed.slice(prefix.length);
        }
      }
    }
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(name);
    }
  } catch {
    // Ignore
  }
  return null;
}

export function deleteCookie(name: string): void {
  if (typeof document !== 'undefined') {
    document.cookie = `${encodeURIComponent(name)}=; path=/; max-age=0; SameSite=Lax`;
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(name);
    }
  } catch {
    // Ignore
  }
}

export function hasSeenLandingPage(): boolean {
  return getCookie(LANDING_SEEN_KEY) === 'true';
}

export function markLandingPageSeen(): void {
  setCookie(LANDING_SEEN_KEY, 'true', 365);
}

export function getSavedLanguageCookie(): 'gu' | 'hi' | 'en' {
  const saved = getCookie(LANGUAGE_COOKIE_KEY);
  if (saved === 'gu' || saved === 'hi' || saved === 'en') {
    return saved;
  }
  return 'gu';
}

export function saveLanguageCookie(lang: 'gu' | 'hi' | 'en'): void {
  setCookie(LANGUAGE_COOKIE_KEY, lang, 365);
}

export function getSavedSidebarCookie(): boolean {
  return getCookie(SIDEBAR_COOKIE_KEY) === 'true';
}

export function saveSidebarCookie(collapsed: boolean): void {
  setCookie(SIDEBAR_COOKIE_KEY, collapsed ? 'true' : 'false', 365);
}
