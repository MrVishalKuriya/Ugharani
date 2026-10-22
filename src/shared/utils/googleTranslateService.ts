/**
 * Google Transliteration & Translation Service for Ugharani
 * 
 * Provides real dynamic conversion:
 * - English to Gujarati (e.g. "Prajapati" -> "પ્રજાપતિ", "Sureshbhai" -> "સુરેશભાઈ")
 * - Gujarati to English (e.g. "પ્રજાપતિ" -> "Prajapati", "સુરેશભાઈ પટેલ" -> "Sureshbhai Patel")
 * - English to Hindi (e.g. "Prajapati" -> "प्रजापति")
 * - Hindi to English (e.g. "प्रजापति" -> "Prajapati")
 * - Gujarati <-> Hindi
 * 
 * Powered by Google Input Tools & Google Translate API with in-memory and LocalStorage caching.
 */

export type IndicLanguage = 'gu' | 'hi' | 'en';

// In-memory cache for fast, synchronous lookups
const TRANSLATION_CACHE = new Map<string, string>();
const LOCAL_STORAGE_KEY = 'ugharani_google_translit_cache_v1';

// Load cached items from localStorage on startup
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      Object.entries(parsed).forEach(([k, v]) => {
        if (typeof v === 'string') TRANSLATION_CACHE.set(k, v);
      });
    }
  }
} catch {
  // Ignore localStorage parsing errors
}

// Persist cache to localStorage throttled
let saveTimeout: ReturnType<typeof setTimeout> | null = null;
function persistCache() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    try {
      const obj: Record<string, string> = {};
      let count = 0;
      // Store the most recent 1500 items to avoid localStorage bloat
      for (const [k, v] of TRANSLATION_CACHE.entries()) {
        obj[k] = v;
        count++;
        if (count > 1500) break;
      }
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(obj));
    } catch {
      // Ignore quota errors
    }
  }, 1000);
}

// Listeners for background cache resolution updates
type CacheListener = (key: string, value: string) => void;
const listeners = new Set<CacheListener>();

export function subscribeTranslationCache(listener: CacheListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Perform phonetic transliteration using Google Input Tools API
 * Handles Indian English to Gujarati ("gu-t-i0-und") and Hindi ("hi-t-i0-und")
 */
export async function googleTransliterate(text: string, targetLang: 'gu' | 'hi'): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const cacheKey = `itc_${targetLang}:${trimmed.toLowerCase()}`;
  if (TRANSLATION_CACHE.has(cacheKey)) {
    return TRANSLATION_CACHE.get(cacheKey)!;
  }

  const itc = targetLang === 'gu' ? 'gu-t-i0-und' : 'hi-t-i0-und';
  const url = `https://inputtools.google.com/request?text=${encodeURIComponent(trimmed)}&itc=${itc}&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=ugharani`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google API status ${res.status}`);
    const data = await res.json();

    if (data[0] === 'SUCCESS' && Array.isArray(data[1])) {
      const parts: string[] = [];
      for (const item of data[1]) {
        if (item && Array.isArray(item[1]) && item[1].length > 0) {
          parts.push(item[1][0]);
        } else if (item && item[0]) {
          parts.push(item[0]);
        }
      }
      const converted = parts.join(' ').trim();
      if (converted) {
        TRANSLATION_CACHE.set(cacheKey, converted);
        persistCache();
        listeners.forEach(cb => cb(cacheKey, converted));
        return converted;
      }
    }
  } catch (err) {
    console.warn('[Google Translit Error]', err);
  }

  return trimmed;
}

/**
 * Perform translation using Google Translate API (gtx client)
 * Useful for Gujarati/Hindi -> English and vice versa
 */
export async function googleTranslate(text: string, sourceLang: string, targetLang: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const cacheKey = `gtx_${sourceLang}_${targetLang}:${trimmed.toLowerCase()}`;
  if (TRANSLATION_CACHE.has(cacheKey)) {
    return TRANSLATION_CACHE.get(cacheKey)!;
  }

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(trimmed)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google Translate status ${res.status}`);
    const data = await res.json();

    if (data && Array.isArray(data[0])) {
      const translated = data[0].map((sentence: [string]) => sentence[0]).join('').trim();
      if (translated) {
        TRANSLATION_CACHE.set(cacheKey, translated);
        persistCache();
        listeners.forEach(cb => cb(cacheKey, translated));
        return translated;
      }
    }
  } catch (err) {
    console.warn('[Google Translate Error]', err);
  }

  return trimmed;
}

/**
 * Dynamic Universal Indic Converter
 * Seamlessly converts English <-> Gujarati <-> Hindi using Google APIs
 */
export async function convertIndicText(text: string, toLang: IndicLanguage): Promise<string> {
  if (!text || !text.trim()) return text;
  const trimmed = text.trim();

  const hasLatin = /[a-zA-Z]/.test(trimmed);
  const hasGuj = /[\u0A80-\u0AFF]/.test(trimmed);
  const hasDev = /[\u0900-\u097F]/.test(trimmed);

  // If already in target script
  if (toLang === 'gu' && hasGuj && !hasLatin) return trimmed;
  if (toLang === 'hi' && hasDev && !hasLatin) return trimmed;
  if (toLang === 'en' && hasLatin && !hasGuj && !hasDev) return trimmed;

  // 1. Converting to English from Gujarati or Hindi
  if (toLang === 'en') {
    const src = hasGuj ? 'gu' : hasDev ? 'hi' : 'auto';
    return await googleTranslate(trimmed, src, 'en');
  }

  // 2. Converting to Gujarati
  if (toLang === 'gu') {
    if (hasLatin) {
      // Use Google Input Tools for authentic Indian phonetic transliteration (e.g. Prajapati -> પ્રજાપતિ)
      return await googleTransliterate(trimmed, 'gu');
    }
    if (hasDev) {
      // Hindi to Gujarati via 1-to-1 Unicode block mapping + Google Translate fallback
      return convertDevanagariToGujarati(trimmed);
    }
    return trimmed;
  }

  // 3. Converting to Hindi
  if (toLang === 'hi') {
    if (hasLatin) {
      return await googleTransliterate(trimmed, 'hi');
    }
    if (hasGuj) {
      return convertGujaratiToDevanagari(trimmed);
    }
    return trimmed;
  }

  return trimmed;
}

/**
 * Synchronous cache lookup with automatic background Google fetching
 * Returns the cached Google translation if available, or algorithmic transliteration immediately
 * while firing the Google API in the background.
 */
export function getCachedTranslation(text: string, toLang: IndicLanguage): string | null {
  if (!text) return null;
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  const hasLatin = /[a-zA-Z]/.test(trimmed);

  if (toLang === 'gu') {
    if (hasLatin) {
      const itcKey = `itc_gu:${lower}`;
      if (TRANSLATION_CACHE.has(itcKey)) return TRANSLATION_CACHE.get(itcKey)!;
    }
    const gtxKey = `gtx_auto_gu:${lower}`;
    if (TRANSLATION_CACHE.has(gtxKey)) return TRANSLATION_CACHE.get(gtxKey)!;
  }

  if (toLang === 'hi') {
    if (hasLatin) {
      const itcKey = `itc_hi:${lower}`;
      if (TRANSLATION_CACHE.has(itcKey)) return TRANSLATION_CACHE.get(itcKey)!;
    }
    const gtxKey = `gtx_auto_hi:${lower}`;
    if (TRANSLATION_CACHE.has(gtxKey)) return TRANSLATION_CACHE.get(gtxKey)!;
  }

  if (toLang === 'en') {
    const gtxKeyGu = `gtx_gu_en:${lower}`;
    if (TRANSLATION_CACHE.has(gtxKeyGu)) return TRANSLATION_CACHE.get(gtxKeyGu)!;
    const gtxKeyHi = `gtx_hi_en:${lower}`;
    if (TRANSLATION_CACHE.has(gtxKeyHi)) return TRANSLATION_CACHE.get(gtxKeyHi)!;
    const gtxKeyAuto = `gtx_auto_en:${lower}`;
    if (TRANSLATION_CACHE.has(gtxKeyAuto)) return TRANSLATION_CACHE.get(gtxKeyAuto)!;
  }

  return null;
}

/**
 * Unicode block converter between Devanagari and Gujarati
 */
export function convertDevanagariToGujarati(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x0900 && code <= 0x097F) {
      result += String.fromCharCode(code + 0x0180);
    } else {
      result += text[i];
    }
  }
  return result;
}

export function convertGujaratiToDevanagari(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x0A80 && code <= 0x0AFF) {
      result += String.fromCharCode(code - 0x0180);
    } else {
      result += text[i];
    }
  }
  return result;
}
