import { GOOGLE_CLIENT_ID } from '../../features/auth/utils/googleIdentity';

export interface ImportedContact {
  id: string;
  name: string;
  phone: string;
  normalizedPhone: string;
  notes?: string;
  photoUrl?: string;
  source: 'phone' | 'google' | 'vcard' | 'csv' | 'paste';
}

export type NativeContactPickerError =
  | 'UNSUPPORTED'
  | 'IFRAME_BLOCKED'
  | 'CANCELLED'
  | 'PERMISSION_DENIED'
  | 'ERROR';

export interface NativeContactPickResult {
  contacts: ImportedContact[];
  errorCode?: NativeContactPickerError;
}

export type GoogleContactsSyncError =
  | 'GIS_NOT_LOADED'
  | 'CANCELLED'
  | 'POPUP_BLOCKED'
  | 'OAUTH_NOT_CONFIGURED'
  | 'API_ERROR';

export interface GoogleContactsSyncResult {
  contacts: ImportedContact[];
  errorCode?: GoogleContactsSyncError;
  errorMessage?: string;
}

interface NavigatorWithContacts extends Navigator {
  contacts?: {
    select: (
      properties: string[],
      options?: { multiple?: boolean }
    ) => Promise<Array<{ name?: string[]; tel?: string[]; email?: string[] }>>;
    getProperties?: () => Promise<string[]>;
  };
}

const PHONEBOOK_CACHE_PREFIX = 'ugharani_phonebook_v2_';
const CONTACTS_PERM_PREFIX = 'ugharani_contacts_perm_v2_';

// In-memory only Google Contacts access token (never stored in localStorage/sessionStorage)
let inMemoryContactsToken: string | null = null;

/**
 * Extract pure digits (preferring the last 10 Indian digits for deduplication).
 */
export function getPhoneCompareKey(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

/**
 * Format phone numbers cleanly for Indian business ledgers (+91 XXXXX XXXXX).
 */
export function normalizeIndianPhone(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    const d = digits.slice(1);
    return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    const d = digits.slice(2);
    return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
  }
  if (digits.length > 0 && trimmed.startsWith('+')) {
    return trimmed.replace(/\s+/g, ' ');
  }
  return digits || trimmed;
}

export function isTopLevelWindow(): boolean {
  try {
    return window.self === window.top;
  } catch {
    return false;
  }
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent || '');
}

/**
 * Checks if the browser exposes the Web Contact Picker API (Android Chrome 80+ / Edge Android).
 */
export function isNativeContactPickerSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as NavigatorWithContacts;
  return Boolean(nav.contacts && typeof nav.contacts.select === 'function');
}

export function canInvokeNativeContactPicker(): boolean {
  return isNativeContactPickerSupported() && isTopLevelWindow();
}

/**
 * Persistent Phonebook Cache (saves synced/picked phone contacts locally so the Khatabook
 * A-Z Contact Directory stays ready every time you tap + Add Customer).
 */
export function loadCachedPhonebook(userId: string): ImportedContact[] {
  try {
    const raw = localStorage.getItem(`${PHONEBOOK_CACHE_PREFIX}${userId || 'default'}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCachedPhonebook(userId: string, contacts: ImportedContact[]): ImportedContact[] {
  const merged = deduplicateContacts(contacts);
  try {
    localStorage.setItem(
      `${PHONEBOOK_CACHE_PREFIX}${userId || 'default'}`,
      JSON.stringify(merged.slice(0, 2000))
    );
  } catch {
    // Ignore storage quota errors
  }
  return merged;
}

export function mergeIntoCachedPhonebook(
  userId: string,
  incoming: ImportedContact[]
): ImportedContact[] {
  const existing = loadCachedPhonebook(userId);
  return saveCachedPhonebook(userId, [...incoming, ...existing]);
}

export function clearCachedPhonebook(userId: string): void {
  try {
    localStorage.removeItem(`${PHONEBOOK_CACHE_PREFIX}${userId || 'default'}`);
    localStorage.removeItem(`${CONTACTS_PERM_PREFIX}${userId || 'default'}`);
  } catch {
    // Ignore
  }
}

export function hasContactsPermissionFlag(userId: string): boolean {
  try {
    return localStorage.getItem(`${CONTACTS_PERM_PREFIX}${userId || 'default'}`) === 'granted';
  } catch {
    return false;
  }
}

export function setContactsPermissionFlag(userId: string, granted: boolean): void {
  try {
    if (granted) {
      localStorage.setItem(`${CONTACTS_PERM_PREFIX}${userId || 'default'}`, 'granted');
    } else {
      localStorage.removeItem(`${CONTACTS_PERM_PREFIX}${userId || 'default'}`);
    }
  } catch {
    // Ignore
  }
}

export function deduplicateContacts(list: ImportedContact[]): ImportedContact[] {
  const seen = new Set<string>();
  const out: ImportedContact[] = [];

  for (const item of list) {
    const key =
      item.normalizedPhone ||
      getPhoneCompareKey(item.phone) ||
      item.name.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }

  return out.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

export function groupContactsAlphabetically(
  contacts: ImportedContact[]
): Array<{ letter: string; items: ImportedContact[] }> {
  const map = new Map<string, ImportedContact[]>();

  contacts.forEach((contact) => {
    const firstChar = (contact.name || '#').trim().charAt(0).toUpperCase();
    const bucket = /^[A-Z]$/.test(firstChar)
      ? firstChar
      : /^[\u0A80-\u0AFF\u0900-\u097F]$/.test(firstChar)
      ? firstChar
      : '#';

    const list = map.get(bucket) || [];
    list.push(contact);
    map.set(bucket, list);
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => {
      if (a === '#') return 1;
      if (b === '#') return -1;
      return a.localeCompare(b);
    })
    .map(([letter, items]) => ({ letter, items }));
}

/**
 * Launches the device's default Phone Contacts app (Web Contact Picker API).
 * Must be called directly inside a user click/tap handler to satisfy browser user-gesture rules.
 */
export async function pickNativePhoneContacts(
  multiple = true
): Promise<NativeContactPickResult> {
  const nav = navigator as NavigatorWithContacts;
  if (!nav.contacts || typeof nav.contacts.select !== 'function') {
    return { contacts: [], errorCode: 'UNSUPPORTED' };
  }

  try {
    // Request ['name', 'tel'] directly within the user gesture (avoid extra awaits before select()
    // because some Android WebViews/Chrome versions expire transient user activation across awaits)
    const rawList = await nav.contacts.select(['name', 'tel'], { multiple });
    if (!rawList || rawList.length === 0) {
      return { contacts: [], errorCode: 'CANCELLED' };
    }

    const parsed: ImportedContact[] = [];
    const seenKeys = new Set<string>();

    rawList.forEach((item, index) => {
      const name = (item.name?.[0] || '').trim();
      const telList = Array.isArray(item.tel) ? item.tel : [];
      // On Android Chrome Contact Picker, tel[0] can be empty/blank while a later
      // entry holds the real mobile number — always prefer the first valid number.
      const tel = (
        telList.find(t => (t || '').replace(/\D/g, '').length >= 10) ||
        telList.find(t => (t || '').replace(/\D/g, '').length >= 7) ||
        telList.find(t => (t || '').trim().length > 0) ||
        ''
      ).trim();
      const formattedPhone = normalizeIndianPhone(tel);
      const displayName = name || formattedPhone;

      if (!displayName) return;

      const dedupeKey = getPhoneCompareKey(formattedPhone) || displayName.toLowerCase();
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);

      parsed.push({
        id: `phone_${Date.now()}_${index}`,
        name: displayName,
        phone: formattedPhone,
        normalizedPhone: getPhoneCompareKey(formattedPhone),
        source: 'phone',
      });
    });

    return { contacts: parsed };
  } catch (err) {
    const error = err as { name?: string; message?: string };
    const msg = (error?.message || '').toLowerCase();
    if (error?.name === 'AbortError') {
      return { contacts: [], errorCode: 'CANCELLED' };
    }
    if (error?.name === 'SecurityError' || msg.includes('top-level') || !isTopLevelWindow()) {
      return { contacts: [], errorCode: 'IFRAME_BLOCKED' };
    }
    if (error?.name === 'NotAllowedError') {
      return { contacts: [], errorCode: 'PERMISSION_DENIED' };
    }
    return { contacts: [], errorCode: 'ERROR' };
  }
}

/**
 * Fetches the user's real Android/Google synced phone contacts via Google People API
 * after requesting explicit read-only contacts permission (`contacts.readonly`).
 */
async function fetchPeopleConnections(accessToken: string): Promise<ImportedContact[]> {
  const url =
    'https://people.googleapis.com/v1/people/me/connections' +
    '?personFields=names,phoneNumbers,photos,organizations' +
    '&pageSize=1000&sortOrder=FIRST_NAME_ASCENDING';

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401) {
    inMemoryContactsToken = null;
    throw new Error('UNAUTHORIZED');
  }

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(errBody || `HTTP ${res.status}`);
  }

  const data = await res.json();
  const connections: Array<{
    resourceName?: string;
    names?: Array<{ displayName?: string }>;
    phoneNumbers?: Array<{ value?: string; canonicalForm?: string }>;
    photos?: Array<{ url?: string; default?: boolean }>;
    organizations?: Array<{ name?: string }>;
  }> = data?.connections || [];

  const parsed: ImportedContact[] = [];

  connections.forEach((person, idx) => {
    const rawName = (person.names?.[0]?.displayName || '').trim();
    const rawPhone = (
      person.phoneNumbers?.[0]?.canonicalForm ||
      person.phoneNumbers?.[0]?.value ||
      ''
    ).trim();

    if (!rawPhone && !rawName) return;
    // Prioritize contacts that actually have a phone number for Khatabook ledger
    if (!rawPhone) return;

    const formattedPhone = normalizeIndianPhone(rawPhone);
    const org = (person.organizations?.[0]?.name || '').trim();
    const photo = person.photos?.find((p) => p.url && !p.default)?.url;

    parsed.push({
      id: `google_${person.resourceName || idx}`,
      name: rawName || formattedPhone,
      phone: formattedPhone,
      normalizedPhone: getPhoneCompareKey(formattedPhone),
      notes: org && org !== rawName ? org : undefined,
      photoUrl: photo,
      source: 'google',
    });
  });

  return deduplicateContacts(parsed);
}

export async function syncGooglePhoneContacts(): Promise<GoogleContactsSyncResult> {
  // Reuse in-memory token if already granted in this session
  if (inMemoryContactsToken) {
    try {
      const contacts = await fetchPeopleConnections(inMemoryContactsToken);
      return { contacts };
    } catch {
      inMemoryContactsToken = null;
    }
  }

  const google = (window as unknown as { google?: any }).google;
  if (!google?.accounts?.oauth2?.initTokenClient) {
    return {
      contacts: [],
      errorCode: 'GIS_NOT_LOADED',
      errorMessage: 'Google Contacts service is still loading. Please try again in a moment.',
    };
  }

  return new Promise<GoogleContactsSyncResult>((resolve) => {
    let settled = false;
    const finish = (res: GoogleContactsSyncResult) => {
      if (settled) return;
      settled = true;
      resolve(res);
    };

    try {
      const tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/contacts.readonly',
        callback: async (tokenResponse: any) => {
          if (tokenResponse?.error) {
            const errStr = String(tokenResponse.error || '').toLowerCase();
            if (errStr.includes('access_denied') || errStr.includes('popup_closed')) {
              finish({ contacts: [], errorCode: 'CANCELLED' });
              return;
            }
            finish({
              contacts: [],
              errorCode: 'OAUTH_NOT_CONFIGURED',
              errorMessage: tokenResponse.error_description || tokenResponse.error,
            });
            return;
          }

          if (!tokenResponse?.access_token) {
            finish({ contacts: [], errorCode: 'CANCELLED' });
            return;
          }

          inMemoryContactsToken = tokenResponse.access_token;
          try {
            const contacts = await fetchPeopleConnections(tokenResponse.access_token);
            finish({ contacts });
          } catch (fetchErr: any) {
            finish({
              contacts: [],
              errorCode: 'API_ERROR',
              errorMessage: fetchErr?.message || 'Failed to read Google Contacts.',
            });
          }
        },
        error_callback: (err: any) => {
          const type = String(err?.type || '').toLowerCase();
          if (type === 'popup_closed') {
            finish({ contacts: [], errorCode: 'CANCELLED' });
          } else if (type === 'popup_failed_to_open') {
            finish({
              contacts: [],
              errorCode: 'POPUP_BLOCKED',
              errorMessage: 'Browser blocked the Google permission popup. Please allow popups and try again.',
            });
          } else {
            finish({
              contacts: [],
              errorCode: 'OAUTH_NOT_CONFIGURED',
              errorMessage: err?.message || 'Could not authorize Google Contacts on this origin.',
            });
          }
        },
      });

      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err: any) {
      finish({
        contacts: [],
        errorCode: 'OAUTH_NOT_CONFIGURED',
        errorMessage: err?.message || 'Unable to launch Google Contacts permission popup.',
      });
    }
  });
}

/**
 * Decodes vCard QUOTED-PRINTABLE UTF-8 strings (common in Android/Samsung .vcf exports).
 */
function decodeQuotedPrintableUtf8(input: string): string {
  const cleaned = input.replace(/=\r?\n/g, '');
  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    if (
      cleaned[i] === '=' &&
      i + 2 < cleaned.length &&
      /^[0-9A-Fa-f]{2}$/.test(cleaned.slice(i + 1, i + 3))
    ) {
      bytes.push(parseInt(cleaned.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(cleaned.charCodeAt(i));
    }
  }
  try {
    return new TextDecoder('utf-8').decode(new Uint8Array(bytes));
  } catch {
    return input;
  }
}

/**
 * Parses standard .vcf (vCard 2.1 / 3.0 / 4.0) files exported from Android / Google / iOS Contacts.
 */
export function parseVCardText(vcfText: string): ImportedContact[] {
  if (!vcfText || !vcfText.trim()) return [];

  const unfolded = vcfText.replace(/\r?\n[ \t]/g, '');
  const blocks = unfolded.split(/BEGIN:VCARD/i).slice(1);
  const results: ImportedContact[] = [];
  const seenKeys = new Set<string>();

  blocks.forEach((block, idx) => {
    const endIdx = block.search(/END:VCARD/i);
    const body = endIdx >= 0 ? block.slice(0, endIdx) : block;
    const lines = body.split(/\r?\n/);

    let fnName = '';
    let structuredName = '';
    let phone = '';
    let org = '';
    let note = '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;

      const keyPart = line.slice(0, colonIdx).toUpperCase();
      let valPart = line.slice(colonIdx + 1).trim();

      if (keyPart.includes('QUOTED-PRINTABLE')) {
        valPart = decodeQuotedPrintableUtf8(valPart);
      }
      valPart = valPart.replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\n/gi, ' ').trim();

      const baseKey = keyPart.split(';')[0].replace(/^ITEM\d+\./, '');

      if (baseKey === 'FN' && valPart && !fnName) {
        fnName = valPart;
      } else if (baseKey === 'N' && valPart && !structuredName) {
        const parts = valPart.split(';').map((p) => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          structuredName = `${parts[1]} ${parts[0]}`.trim();
        } else if (parts.length === 1) {
          structuredName = parts[0];
        }
      } else if (baseKey === 'TEL' && valPart && !phone) {
        phone = valPart;
      } else if (baseKey === 'ORG' && valPart && !org) {
        org = valPart.replace(/;+/g, ' ').trim();
      } else if (baseKey === 'NOTE' && valPart && !note) {
        note = valPart;
      }
    }

    const finalName = (fnName || structuredName || org).trim();
    const formattedPhone = normalizeIndianPhone(phone);
    if (!finalName && !formattedPhone) return;

    const dedupeKey = getPhoneCompareKey(formattedPhone) || finalName.toLowerCase();
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);

    const combinedNotes = [org && org !== finalName ? org : '', note]
      .filter(Boolean)
      .join(' · ');

    results.push({
      id: `vcf_${Date.now()}_${idx}`,
      name: finalName || formattedPhone,
      phone: formattedPhone,
      normalizedPhone: getPhoneCompareKey(formattedPhone),
      notes: combinedNotes || undefined,
      source: 'vcard',
    });
  });

  return deduplicateContacts(results);
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

/**
 * Parses Google Contacts CSV or simple "Name, Phone, Notes" CSV files.
 */
export function parseContactsCsv(csvText: string): ImportedContact[] {
  if (!csvText || !csvText.trim()) return [];
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const firstRow = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const hasHeader = firstRow.some(
    (h) =>
      h.includes('name') ||
      h.includes('phone') ||
      h.includes('mobile') ||
      h.includes('tel')
  );

  const nameIdx = hasHeader
    ? firstRow.findIndex((h) => h === 'name' || h === 'full name' || h === 'party name')
    : 0;
  const firstNameIdx = hasHeader
    ? firstRow.findIndex((h) => h.includes('first name') || h.includes('given name'))
    : -1;
  const lastNameIdx = hasHeader
    ? firstRow.findIndex((h) => h.includes('last name') || h.includes('family name'))
    : -1;
  const phoneIdx = hasHeader
    ? firstRow.findIndex(
        (h) =>
          h.includes('phone 1 - value') ||
          h.includes('phone') ||
          h.includes('mobile') ||
          h.includes('tel')
      )
    : 1;
  const notesIdx = hasHeader
    ? firstRow.findIndex(
        (h) => h.includes('note') || h.includes('organization') || h.includes('company')
      )
    : 2;

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const results: ImportedContact[] = [];
  const seenKeys = new Set<string>();

  dataLines.forEach((line, idx) => {
    const cols = splitCsvLine(line);
    let name = nameIdx >= 0 ? cols[nameIdx] || '' : '';
    if (!name && (firstNameIdx >= 0 || lastNameIdx >= 0)) {
      name = [
        firstNameIdx >= 0 ? cols[firstNameIdx] : '',
        lastNameIdx >= 0 ? cols[lastNameIdx] : '',
      ]
        .filter(Boolean)
        .join(' ')
        .trim();
    }

    const rawPhone = phoneIdx >= 0 ? (cols[phoneIdx] || '').split(':::')[0].trim() : '';
    const formattedPhone = normalizeIndianPhone(rawPhone);
    const notes = notesIdx >= 0 ? (cols[notesIdx] || '').trim() : '';

    if (!name && !formattedPhone) return;

    const dedupeKey = getPhoneCompareKey(formattedPhone) || name.toLowerCase();
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);

    results.push({
      id: `csv_${Date.now()}_${idx}`,
      name: name || formattedPhone,
      phone: formattedPhone,
      normalizedPhone: getPhoneCompareKey(formattedPhone),
      notes: notes || undefined,
      source: 'csv',
    });
  });

  return deduplicateContacts(results);
}

/**
 * Extracts contacts from pasted text lines such as:
 * "Rameshbhai Patel 9825012345"
 * "Suresh Traders - +91 98765 43210"
 */
export function parseQuickPasteContacts(text: string): ImportedContact[] {
  if (!text || !text.trim()) return [];
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const results: ImportedContact[] = [];
  const seenKeys = new Set<string>();

  lines.forEach((line, idx) => {
    const phoneMatch = line.match(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|\+?\d[\d\s-]{8,14}\d/);
    const rawPhone = phoneMatch ? phoneMatch[0] : '';
    const formattedPhone = normalizeIndianPhone(rawPhone);

    const remaining = rawPhone
      ? line.replace(rawPhone, ' ').replace(/[-–—:|,]+/g, ' ').replace(/\s+/g, ' ').trim()
      : line.trim();

    const name = remaining || formattedPhone;
    if (!name) return;

    const dedupeKey = getPhoneCompareKey(formattedPhone) || name.toLowerCase();
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);

    results.push({
      id: `paste_${Date.now()}_${idx}`,
      name,
      phone: formattedPhone,
      normalizedPhone: getPhoneCompareKey(formattedPhone),
      source: 'paste',
    });
  });

  return deduplicateContacts(results);
}

/**
 * Single-line helper for smart paste inside the Name field.
 */
export function extractNameAndPhoneFromPaste(
  text: string
): { name: string; phone: string } | null {
  const parsed = parseQuickPasteContacts(text);
  if (parsed.length === 1 && parsed[0].phone) {
    return {
      name: parsed[0].name === parsed[0].phone ? '' : parsed[0].name,
      phone: parsed[0].phone,
    };
  }
  return null;
}
