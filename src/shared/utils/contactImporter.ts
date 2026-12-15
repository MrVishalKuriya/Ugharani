export interface ImportedContact {
  id: string;
  name: string;
  phone: string;
  normalizedPhone: string;
  notes?: string;
  source: 'phone' | 'vcard' | 'csv' | 'paste';
}

export type NativeContactPickerError =
  | 'UNSUPPORTED'
  | 'IFRAME_BLOCKED'
  | 'CANCELLED'
  | 'ERROR';

export interface NativeContactPickResult {
  contacts: ImportedContact[];
  errorCode?: NativeContactPickerError;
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

/**
 * Checks if the browser supports the Web Contact Picker API in a top-level context
 * (Android Chrome 80+ / Edge Android / Samsung Internet).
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
 * Launches Android's native Contacts picker to pick 1 or multiple contacts in one click.
 */
export async function pickNativePhoneContacts(
  multiple = true
): Promise<NativeContactPickResult> {
  const nav = navigator as NavigatorWithContacts;
  if (!nav.contacts || typeof nav.contacts.select !== 'function') {
    return { contacts: [], errorCode: 'UNSUPPORTED' };
  }

  if (!isTopLevelWindow()) {
    return { contacts: [], errorCode: 'IFRAME_BLOCKED' };
  }

  try {
    const rawList = await nav.contacts.select(['name', 'tel'], { multiple });
    if (!rawList || rawList.length === 0) {
      return { contacts: [], errorCode: 'CANCELLED' };
    }

    const parsed: ImportedContact[] = [];
    const seenKeys = new Set<string>();

    rawList.forEach((item, index) => {
      const name = (item.name?.[0] || '').trim();
      const tel = (item.tel?.[0] || '').trim();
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
    if (error?.name === 'AbortError') {
      return { contacts: [], errorCode: 'CANCELLED' };
    }
    if (
      error?.name === 'SecurityError' ||
      error?.name === 'NotAllowedError' ||
      error?.message?.toLowerCase().includes('top-level')
    ) {
      return { contacts: [], errorCode: 'IFRAME_BLOCKED' };
    }
    return { contacts: [], errorCode: 'ERROR' };
  }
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

  // Unfold folded vCard lines (CRLF or LF followed by single space/tab)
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
        // N is Last;First;Middle;Prefix;Suffix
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

    const dedupeKey =
      getPhoneCompareKey(formattedPhone) || finalName.toLowerCase();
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

  return results;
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

    const dedupeKey =
      getPhoneCompareKey(formattedPhone) || name.toLowerCase();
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

  return results;
}

/**
 * Extracts contacts from pasted text lines such as:
 * "Rameshbhai Patel 9825012345"
 * "Suresh Traders - +91 98765 43210 (Rajkot)"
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

  return results;
}

/**
 * Single-line helper for smart paste inside the Name field of AddCustomerDialog.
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
