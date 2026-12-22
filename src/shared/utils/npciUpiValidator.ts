import { QrSecurityStatus, UpiPaymentData, UpiValidationResult } from '../types';

const VPA_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z0-9.\-_]{2,64}$/;

/**
 * Builds an NPCI-compliant `upi://pay?...` URI that works reliably across
 * Google Pay, PhonePe, Paytm, BHIM and all Indian bank UPI apps.
 *
 * Key compatibility fixes:
 * - Keeps `@` literal in `pa` (does NOT encode as `%40`, which breaks several apps)
 * - Uses `%20` for spaces via `encodeURIComponent` (NOT `+` from URLSearchParams)
 * - Strips apostrophes/control characters from `pn`/`tn` and invalid chars from `tr`
 */
export function buildUpiUri(data: Partial<UpiPaymentData> & { payeeVpa: string; payeeName: string }): string {
  const cleanPa = data.payeeVpa.trim().replace(/\s+/g, '');
  const cleanPn = (data.payeeName || 'Merchant')
    .replace(/['"`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);

  const parts: string[] = [
    `pa=${encodeURIComponent(cleanPa).replace(/%40/g, '@')}`,
    `pn=${encodeURIComponent(cleanPn || 'Merchant')}`,
  ];

  if (data.amount && data.amount > 0) {
    parts.push(`am=${data.amount.toFixed(2)}`);
  }

  parts.push(`cu=${encodeURIComponent((data.currency || 'INR').toUpperCase())}`);

  if (data.transactionNote) {
    const cleanTn = data.transactionNote
      .replace(/['"`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 50);
    if (cleanTn) {
      parts.push(`tn=${encodeURIComponent(cleanTn)}`);
    }
  }

  if (data.transactionRef) {
    const cleanTr = data.transactionRef.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 35);
    if (cleanTr) {
      parts.push(`tr=${encodeURIComponent(cleanTr)}`);
    }
  }

  if (data.merchantCode) {
    const cleanMc = data.merchantCode.replace(/[^0-9]/g, '').slice(0, 4);
    if (cleanMc) {
      parts.push(`mc=${cleanMc}`);
    }
  }

  return `upi://pay?${parts.join('&')}`;
}

export function validateAndParseUpiString(
  rawInput: string,
  registeredMerchantVpa?: string
): UpiValidationResult {
  const trimmed = rawInput.trim();
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!trimmed) {
    return {
      isValid: false,
      securityStatus: QrSecurityStatus.MALFORMED_URI,
      errors: ['QR string is completely empty'],
      warnings: [],
      parsedData: null,
      rawQrString: rawInput,
    };
  }

  let uriString = trimmed;
  if (!trimmed.toLowerCase().startsWith('upi://pay') && trimmed.toLowerCase().includes('upi://pay?')) {
    const startIndex = trimmed.toLowerCase().indexOf('upi://pay?');
    uriString = trimmed.substring(startIndex);
  } else if (!trimmed.toLowerCase().startsWith('upi://pay')) {
    return {
      isValid: false,
      securityStatus: QrSecurityStatus.MALFORMED_URI,
      errors: ["Invalid QR code: Missing 'upi://pay' scheme. Not a valid Indian NPCI UPI payment QR."],
      warnings: [],
      parsedData: null,
      rawQrString: rawInput,
    };
  }

  try {
    const url = new URL(uriString.replace('upi://pay', 'https://dummy.com'));
    const pa = url.searchParams.get('pa');
    const pn = url.searchParams.get('pn') || '';
    const amStr = url.searchParams.get('am');
    const cu = url.searchParams.get('cu') || 'INR';
    const tn = url.searchParams.get('tn') || '';
    const tr = url.searchParams.get('tr') || '';
    const mc = url.searchParams.get('mc') || undefined;

    if (!pa) {
      errors.push("Missing required payee address ('pa')");
    } else if (!VPA_REGEX.test(pa.trim())) {
      errors.push(`Invalid VPA format: '${pa}'. Must follow name@bank format.`);
    }

    if (!pn.trim()) {
      warnings.push("Payee name ('pn') is blank.");
    }

    let amount = 0;
    if (!amStr) {
      warnings.push("Amount ('am') is not preset. Customer can enter custom amount.");
    } else {
      amount = parseFloat(amStr);
      if (isNaN(amount) || amount <= 0) {
        errors.push(`Invalid amount: '${amStr}'.`);
      }
    }

    if (cu.toUpperCase() !== 'INR') {
      errors.push(`Invalid currency: '${cu}'. Indian UPI requires 'INR'.`);
    }

    let securityStatus = errors.length === 0 ? QrSecurityStatus.VERIFIED_SAFE : QrSecurityStatus.MISSING_REQUIRED_FIELDS;

    if (registeredMerchantVpa && pa) {
      if (pa.trim().toLowerCase() !== registeredMerchantVpa.trim().toLowerCase()) {
        securityStatus = QrSecurityStatus.VPA_MISMATCH_TAMPERED;
        errors.push(`SECURITY ALERT: QR Payee VPA (${pa}) does NOT match your registered business UPI ID (${registeredMerchantVpa}). Phishing/tamper risk!`);
      }
    }

    const parsedData: UpiPaymentData | null = pa
      ? {
          payeeVpa: pa.trim(),
          payeeName: decodeURIComponent(pn) || 'Merchant',
          amount,
          currency: cu.toUpperCase(),
          transactionNote: decodeURIComponent(tn),
          transactionRef: tr,
          merchantCode: mc,
        }
      : null;

    return {
      isValid: errors.length === 0,
      securityStatus,
      errors,
      warnings,
      parsedData,
      rawQrString: rawInput,
    };
  } catch {
    return {
      isValid: false,
      securityStatus: QrSecurityStatus.MALFORMED_URI,
      errors: ['Failed to parse UPI URL parameters.'],
      warnings: [],
      parsedData: null,
      rawQrString: rawInput,
    };
  }
}

/**
 * Extracts a clean `upi://pay?...` URI while preserving all original NPCI
 * parameters (including `sign`, `mode`, `orgid`, etc.) so GPay / PhonePe /
 * Paytm / BHIM accept merchant QRs without signature errors.
 */
export function extractRawUpiUri(rawInput: string): string | null {
  if (!rawInput) return null;
  const trimmed = rawInput.trim();
  const idx = trimmed.toLowerCase().indexOf('upi://pay');
  if (idx === -1) return null;
  return trimmed.slice(idx);
}

/**
 * Builds direct deep links for the system UPI chooser and popular Indian apps.
 */
export function buildUpiAppLinks(rawUpiUri: string, customAmount?: number) {
  const baseUri = extractRawUpiUri(rawUpiUri);
  if (!baseUri) return null;

  let query = baseUri.includes('?') ? baseUri.split('?').slice(1).join('?') : '';
  if (customAmount && customAmount > 0 && !/(^|&)am=/.test(query)) {
    query = query ? `${query}&am=${customAmount.toFixed(2)}` : `am=${customAmount.toFixed(2)}`;
  }

  const finalGenericUri = query ? `upi://pay?${query}` : 'upi://pay';
  return {
    any: finalGenericUri,
    gpay: query ? `tez://upi/pay?${query}` : 'tez://upi/pay',
    phonepe: query ? `phonepe://pay?${query}` : 'phonepe://pay',
    paytm: query ? `paytmmp://pay?${query}` : 'paytmmp://pay',
    bhim: query ? `bhim://upi/pay?${query}` : 'bhim://upi/pay',
  };
}

/**
 * Launches whichever UPI payment app the user has set (or opens the OS app chooser).
 */
export function launchUpiPaymentApp(upiUri: string): boolean {
  if (typeof window === 'undefined' || !upiUri) return false;
  try {
    const link = document.createElement('a');
    link.href = upiUri;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    try {
      window.location.href = upiUri;
      return true;
    } catch {
      return false;
    }
  }
}
